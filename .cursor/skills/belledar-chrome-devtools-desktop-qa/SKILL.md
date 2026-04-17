---
name: belledar-chrome-devtools-desktop-qa
description: >-
  QA live sites with Chrome DevTools MCP at desktop viewport (multi-column
  layouts, hover, performance traces, Lighthouse desktop) and cross-check
  against Figma desktop frames. Use for ≥1024px behavior and wide layouts on
  Belledar or similar stacks.
---

# Belledar Chrome DevTools MCP — desktop QA

## Preconditions

- Dev server or deployed URL is reachable; use the project default base URL if the user omits one.
- Before any `call_mcp_tool` to Chrome DevTools MCP, read the tool descriptor under `mcps/user-chrome-devtools/tools/<tool>.json` (schema and required fields).
- MCP server id in this workspace: `user-chrome-devtools`.

## Default viewport (Belledar)

- Width × height: **1440 × 900** (primary desk); boundary spot-check **1024 × 768** for breakpoint quirks.
- Match Figma: set browser size to the **desktop frame width** before screenshots; keep device pixel ratio consistent when reasoning about sharpness (Figma export vs PNG screenshot).

## Run order

1. **`navigate_page`** — `type: url`; dismiss overlays that block the hero if needed.
2. **`resize_page`** — desktop `width`/`height`.
3. **`emulate`** — optional: `colorScheme`; clear mobile emulation (omit `viewport` mobile/touch unless testing responsive toggles); optional `cpuThrottlingRate` for CPU-bound pages.
4. **`take_snapshot`** — map landmarks, headings, grids; use `uid` for `click` / `fill` / `hover`. Re-snapshot after navigation or layout-changing actions.
5. **`hover`** — verify hover-dependent menus/cards where specs require it.
6. **`take_screenshot`** — viewport and, if needed, `fullPage` for section-by-section Figma comparison.
7. **`list_console_messages`** — capture blocking errors.
8. **`lighthouse_audit`** — `device: desktop`; use for **accessibility**, **best-practices**, **SEO** signals (not primary performance).
9. **`performance_start_trace`** — load and interaction path; **`navigate_page` first** when trace uses reload; drill with **`performance_analyze_insight`** on listed insight sets.

## Figma alignment (desktop)

- Pull Figma **`get_screenshot`** for the target node at desktop width; use **`get_design_context`** for spacing/token fidelity when screenshots are inconclusive.
- Compare: **4-column** grids vs spec, max content width, alignment to key baselines, hero typography, nav height, footer rule placement, card density.
- Red flags: ragged grids, inconsistent vertical rhythm, hover states missing, mega-menu clipping.

## Desktop checklist

- [ ] Breakpoint behavior at **1024** matches intended column spans (e.g. `lg:` layouts).
- [ ] Large surfaces are readable (line length, heading hierarchy in snapshot).
- [ ] Pointer interactions: hover/focus visible; no obscure menus.
- [ ] No layout shift regressions on load worth filing as CLS issues when trace data is available.
- [ ] Critical routes: console clean of errors; network waterfalls sane via **`list_network_requests`** when investigating.

## Prompt patterns (for LLM-driven review)

- Provide **paired** images (Figma + implementation) plus **viewport size** and **URL**.
- Request output sections: **Layout**, **Typography**, **Color**, **Components**, **Motion** (if applicable), **Accessibility** (contrast only if tool-assisted; do not guess exact ratios without data).
- Ask for **concrete coordinates/regions** or element roles from the snapshot to anchor fixes.

## Anti-patterns

- Do not evaluate mobile-only issues on a 1440px screenshot without resizing.
- Do not claim performance wins without a trace or agreed metric threshold.
- Do not paste secrets into URLs, scripts, or prompts.
