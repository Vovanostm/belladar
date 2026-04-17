---
name: Footer consent checkbox — exposed as invalid before interaction
overview: >-
  HTML required on footer consent checkboxes marks controls invalid while unchecked; Chromium a11y exposes invalid before any user action.
  Remove spurious constraint validation without breaking contacts POST: server already enforces agreed; add client guard or form error surfacing if HTML5 blocking is removed on /contacts.
branch: feature/responsive-migration
created: 2026-04-16
updated: 2026-04-16
version: 3
complexity: S
confidence: 92
confidenceSources:
  - Read app/src/lib/components/Footer.svelte (props, formAction derived, both form branches, lines 17-22, 124-196)
  - Read app/src/routes/contacts/+page.server.ts submit action agreed check (lines 10, 32-40)
  - Read app/src/routes/contacts/+page.svelte Footer enableForm={true} (line 100)
  - Grep Footer usage — only contacts passes enableForm=true; all other routes use stub form
  - Grep app for $page.form / form prop — none; action fail() messages not wired to Footer UI today
  - Chrome DevTools desktop QA — checkbox invalid=true on load (homepage = stub branch)
confidenceGaps:
  - Exact SvelteKit fail(400) UX for contacts form without enhance (full document reload vs inline) — confirm manually once after change.
impactScore: Low
impactScoreValue: 6
riskLevel: Low
isProject: false
assumptions:
  - Legal/consent must remain enforced on real submit (/contacts); server-side check is authoritative.
  - Figma node 1:853 is visual reference only; no conflicting spec found in repo for “invalid until touched”.
reflections:
  - .cursor/reflections/feature-responsive-migration--review-2026-04-16-footer-consent-a11y.reflection.md
todos:
  - id: fix-stub-consent-checkbox
    content: Stub form (else branch) — remove required; optional onsubmit consent message
    status: pending
    dependencies: []
  - id: fix-post-consent-checkbox
    content: POST branch — remove required; add client onsubmit guard OR pass form from contacts +page
    status: pending
    dependencies: [fix-stub-consent-checkbox]
  - id: verify-a11y-and-contacts-submit
    content: a11y snapshot home+contacts; submit without consent shows explicit error
    status: pending
    dependencies: [fix-post-consent-checkbox]
---

## Version History

### v3 — 2026-04-16

Deep pass: documented **why** invalid appears (HTML constraint validation), **exact branch conditions** (`formAction` + `enableForm`), **server** `agreed` check, **grep** showing only `/contacts` uses POST form, and **critical gap**: no `$page.form` / action error UI — removing `required` on POST without a client guard may yield poor UX on `fail(400)`. Split todos stub vs POST; raised impactScoreValue slightly.

### v2 — 2026-04-16

Review: ContactForm not a precedent; two branches clarified.

### v1 — 2026-04-16

Initial.

## Goal

- **Primary:** On initial load, the footer consent checkbox must **not** appear as **invalid** in the accessibility tree (no false “error” before user interaction).
- **Secondary:** Submitting the real contacts form **without** consent must still be **blocked** with a **clear** message to the user, and the server must still reject missing consent.

## Business Context

Marketing footer is on every page; spurious `invalid` hurts Lighthouse accessibility and assistive-tech perception. Contacts funnel must stay legally and technically sound.

## Root cause (technical)

- In HTML, a **checkbox** with the **`required`** attribute is **not valid** when unchecked. User agents apply **constraint validation**; in Chromium this surfaces in the **a11y tree** as something equivalent to **invalid**, even if no submit occurred.
- This is **not** a Svelte bug; it follows the platform model. The fix is to **avoid `required` on the consent control** if you do not want “invalid until checked” semantics in the tree, and enforce consent **at submit time** (client and/or server).

## Implementation context (codebase)

### Component

- **File:** `app/src/lib/components/Footer.svelte`
- **Props:** `enableForm` defaults **`false`**; `categoryLinks` optional (else from `$page.data.footerCategoryLinks`).
- **`formAction` (derived):** `($page.url.pathname === '/contacts') ? '?/submit' : null` — see lines **21–22**.

### Which form renders?

| Condition | Branch | Checkbox location | Notes |
|-----------|--------|-------------------|--------|
| `enableForm && formAction` | POST form | Lines **149–154**, `name="agreed"`, `required` | Only when both true |
| Else | Stub form | Line **186**, `required`, **no `name`** | Default on almost all pages |

**Facts from repo:**

- **Only** `app/src/routes/contacts/+page.svelte` passes **`<Footer enableForm={true} />`** (line 100).
- On `/contacts`, `formAction` is **`?/submit`** → POST branch is active there.
- On all other routes, **`enableForm` is false** → **stub** branch (e.g. homepage QA snapshot).

### Server-side enforcement (contacts)

- **File:** `app/src/routes/contacts/+page.server.ts`
- **Action `submit`:** reads `agreed = data.get('agreed') === 'on'`; if false → **`fail(400, { error: 'agreed', message: 'Примите политику конфиденциальности' })`** — lines **32–40**.

So **removing HTML `required` on the POST checkbox does not remove legal enforcement** — the action already validates.

### Client-side error surfacing gap (important)

- **Grep:** no `form`, `$page.form`, or `use:enhance` usage for this footer form.
- **`contacts/+page.svelte`** does not destructure a **`form`** prop from the framework; **Footer** cannot show `fail()` messages unless extended.
- **Today:** HTML5 **`required`** on name, phone, and checkbox likely prevents many invalid POSTs in the browser. If **`required` is removed only from the checkbox**, the browser may **POST** without consent → server **`fail(400)`** → user may get **no inline explanation** unless the framework still renders something visible (verify after change).

**Implication for implementers:** When changing the POST branch, **either**:

1. Add a small **client `onsubmit`** on the POST form: if `agreed` not checked, `preventDefault()` and show inline error / `setCustomValidity`; or  
2. Plumb **`form`** from `contacts/+page.svelte` into **Footer** (SvelteKit action data) and render `message` when `error === 'agreed'`; or  
3. Use **`use:enhance`** with `applyAction` and toast — heavier.

Stub branch already uses **`onsubmit={(e) => e.preventDefault()}`** — no server; removing `required` only improves a11y; optional UX: same client check if you want a message on click.

## Decisions (recommended)

1. **Stub branch:** Remove **`required`** from the checkbox (line **186**). No server; a11y win on most pages.
2. **POST branch:** Remove **`required`** from the checkbox (lines **149–154**) **and** add **client submit guard** **or** **form error display** so missing consent never feels like a silent failure.
3. **Do not** use `ContactForm.svelte` as a checkbox pattern — it has **no** checkbox (verified).

## File Changes

### `app/src/lib/components/Footer.svelte`

- **Stub:** Remove `required` from checkbox ~line **186**; keep `preventDefault` on form.
- **POST:** Remove `required` from checkbox ~lines **149–154**; add minimal validation UX per Implementation context (onsubmit or props).
- **Optional:** `aria-invalid` + `aria-describedby` only when user attempted submit and consent missing — keeps tree clean on load.

### `app/src/routes/contacts/+page.svelte` (if choosing form prop path)

- **What:** Pass action result into Footer, e.g. `form` from page props (align with SvelteKit-generated `PageProps` after `pnpm run check`).
- **Why:** Surface `fail(400)` messages for `agreed`, `name`, `phone` consistently.

### `app/src/lib/components/Footer.stories.svelte`

- **What:** Story uses default stub form; after change, re-run Storybook / visual tests if snapshots include the form.

## Related tests (existing)

- `app/tests/responsive/footer.spec.ts` — layout width `#contact-form`, not consent; still run after change.
- `app/tests/regression/sections/footer.spec.ts`, `app/tests/figma-validation/sections/footer.spec.ts`, `app/tests/visual-regression/components/Footer.spec.ts` — may need baseline updates if checkbox a11y snapshot or pixels change.

## Verification

- **a11y:** Chrome DevTools snapshot — footer checkbox **no** `invalid` on load on **`/`** and **`/contacts`**.
- **Functional:** `/contacts` — submit with empty consent → user sees **explicit** error (new guard or `form` message); with consent + valid fields → success path unchanged.
- **`cd app && pnpm run check`**

## Risk Mitigation

- **Silent 400 on contacts:** Address in the same PR as removing POST `required` (guard or `form` UI).
- **Do not** remove server-side `agreed` check in `+page.server.ts`.

## Commits

### Commit 1: [frontend] Убрал ложный invalid у чекбокса согласия в футере

- fix-stub-consent-checkbox
- fix-post-consent-checkbox

### Commit 2: [frontend] Проверил a11y и отправку формы контактов

- verify-a11y-and-contacts-submit
