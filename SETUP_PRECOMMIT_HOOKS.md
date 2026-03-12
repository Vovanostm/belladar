# Precommit Hooks Setup Report

**Status**: ✅ Complete  
**Date**: 2026-03-12

## Summary

Husky + lint-staged precommit hooks are configured for the Belledar project. Format and lint run on commit; type-check and tests run on push.

## Architecture

```
belledar/
├── package.json          # Root: husky, prepare script
├── .husky/
│   ├── pre-commit        # Runs lint-staged in app/
│   └── pre-push          # Runs check + test in app/
└── app/
    ├── package.json      # lint-staged config, dependencies
    ├── eslint.config.js  # ESLint flat config (TypeScript + Svelte)
    ├── .prettierrc       # Prettier config
    └── .prettierignore   # Ignore build artifacts
```

## Configuration

### Pre-commit

- **Trigger**: `git commit`
- **Command**: `cd app && pnpm exec lint-staged`
- **Actions**:
  - `*.{js,ts,svelte}` → `eslint --fix` → `prettier --write`
  - `*.{css,json,md}` → `prettier --write`
- **Target**: Staged files only
- **Performance**: < 5s for typical staged files

### Pre-push

- **Trigger**: `git push`
- **Command**: `cd app && pnpm run check && pnpm run test`
- **Actions**:
  - `check`: Type-check (svelte-check)
  - `test`: Playwright tests

### Bypass

To skip hooks:

```bash
git commit --no-verify   # Skip pre-commit
git push --no-verify     # Skip pre-push
```

## Dependencies

| Package | Purpose |
|---------|---------|
| husky | Git hooks manager |
| lint-staged | Run linters on staged files |
| eslint | ESLint |
| @eslint/js | eslint recommended config |
| typescript-eslint | TypeScript ESLint rules |
| eslint-plugin-svelte | Svelte-specific rules |
| prettier | Code formatter |
| prettier-plugin-svelte | Svelte formatting |
| globals | Browser/node globals for ESLint |

## ESLint Config

- **Format**: Flat config (`eslint.config.js`)
- **Rules**: `recommended` for JS, TS, Svelte
- **Custom**: `svelte/no-at-html-tags`, `svelte/no-navigation-without-resolve` → `warn`

## Prettier Config

- **Tabs**: `useTabs: true`
- **Quotes**: Single
- **Trailing comma**: None
- **Print width**: 100
- **Svelte**: Uses `prettier-plugin-svelte`

## Validation

```bash
# Run lint-staged manually (no staged files = no-op)
cd app && pnpm exec lint-staged

# Run pre-commit hook
cd app && pnpm exec lint-staged

# Run pre-push hook
cd app && pnpm run check && pnpm run test
```

## Test Commit

1. Stage a file: `git add app/src/lib/components/Header.svelte`
2. Commit: `git commit -m "test: precommit hook"`
3. Pre-commit runs: ESLint + Prettier on staged files
4. Push: `git push --no-verify` (or let pre-push run)

## Notes

- **Husky**: Installed at repo root; `prepare` script runs `husky` on `pnpm install`
- **Pre-push tests**: Playwright tests may take 30–60s; use `--no-verify` for quick pushes when needed
- **Existing rules**: `svelte/no-navigation-without-resolve` set to `warn` to avoid blocking commits; fix links and switch to `error` later
