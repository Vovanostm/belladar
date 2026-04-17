---
name: belledar-chrome-devtools-mobile-qa
description: >-
  QA live sites with Chrome DevTools MCP at mobile viewport (touch, throttling,
  a11y snapshot, screenshots) and cross-check layout against Figma exports.
  Use for mobile-only passes, ≤1023px responsive behavior, tap targets, and
  Figma mobile-frame verification on Belledar or similar stacks.
---

# Belledar Chrome DevTools MCP — mobile QA

## Preconditions

- Dev server or deployed URL is reachable; use the project default base URL if the user omits one.
- Before any `call_mcp_tool` to Chrome DevTools MCP, read the tool descriptor under `mcps/user-chrome-devtools/tools/<tool>.json` (schema and required fields).
- MCP server id in this workspace: `user-chrome-devtools`.

## Default viewport (Belledar)

- Width × height: **375 × 812** (primary mobile); repeat spot-check at **390 × 844** if layout is tight.
- Match Figma: set **the same width** as the Figma frame before screenshots; do not scale Figma reference images to arbitrary sizes when doing pixel reasoning.

## Run order

1. **`navigate_page`** — `type: url` to the target route; handle cookies/overlays via snapshot-driven `click` if needed.
2. **`resize_page`** — `width`/`height` to the chosen mobile size (logical CSS px).
3. **`emulate`** — optional: `viewport` string per tool schema, e.g. `375x812x2,mobile,touch`; optional `networkConditions: "Slow 3G"` or `"Fast 3G"` for load behavior; `colorScheme` if testing theme.
4. **`take_snapshot`** — prefer over screenshot for structure; use returned `uid` for `click`, `fill`, `hover` (mobile: mostly `click`/`type_text`). Re-snapshot after navigation or large DOM updates.
5. **`take_screenshot`** — viewport capture for Figma comparison; use `fullPage: true` only when the checklist covers below-the-fold; avoid `uid` + `fullPage` together.
6. **`list_console_messages`** — fail or file issues for errors/warnings relevant to the route.
7. **`lighthouse_audit`** — `device: mobile`; `mode: navigation` for cold load or `snapshot` for current state; performance scores are **not** from Lighthouse here (use trace below for perf).
8. **`performance_start_trace`** — when checking LCP/INP/CLS; **`navigate_page` to the URL first** if `reload` is true; then `performance_analyze_insight` on reported insight ids/names.

## Figma alignment (mobile)

- Use Figma MCP **`get_screenshot`** (and **`get_design_context`** when specs are ambiguous) for the **same node** and width as the implementation.
- Compare: heading scale and line breaks, section spacing rhythm, grid columns (expect **2** on mobile per Belledar), image aspect ratios, CTA prominence, truncation/overflow.
- Red flags: horizontal scroll, clipped text, misaligned icons, wrong **touch** hit areas.

## Mobile checklist

- [ ] No unintended horizontal overflow (snapshot + screenshot scan).
- [ ] Primary tap targets feel ≥ **44px** edge (approximate via bounding context in snapshot; flag if cramped).
- [ ] Sticky header / menu / sheet does not trap focus or cover CTAs.
- [ ] Forms: labels, errors, keyboard open behavior (spot-check if applicable).
- [ ] Network-throttled load: no blank hero, skeletons or LCP element acceptable per product bar.

## Prompt patterns (for LLM-driven review)

- Feed **implementation screenshot + Figma screenshot + short route context**; ask for a **structured diff**: layout, typography, color, spacing, missing states.
- Ask for **severity** (blocker / major / minor) and **repro viewport**; forbid vague “looks off” without naming regions.
- When using snapshots: ask whether **semantic/a11y names** match visible UI (visible text vs accessible name mismatches).

## Anti-patterns

- Do not compare desktop Figma frames against a 375px screenshot without noting the mismatch.
- Do not rely on stale snapshots after navigation.
- Do not paste secrets or full auth tokens into prompts or tool args.
