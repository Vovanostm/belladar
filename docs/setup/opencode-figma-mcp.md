# Figma MCP with OpenCode

## Project default (this repo)

`opencode.json` uses **Figma Desktop** local MCP:

- URL: `http://127.0.0.1:3845/mcp`
- Server id: `figma-desktop`

Enable it in **Figma desktop** → open a Design file → **Dev Mode** (Shift+D) → Inspect panel → **Enable desktop MCP server**. Keep the file open while using MCP.

See [Figma: local server installation](https://developers.figma.com/docs/figma-mcp-server/local-server-installation/).

---

## Remote Figma MCP (403 on `opencode mcp auth figma`)

### What you see

`HTTP 403`, body `Forbidden`, OAuth step fails with JSON parse errors because the server returns **plain text** instead of a JSON error payload.

## Why

Remote Figma MCP at `https://mcp.figma.com/mcp` uses OAuth **dynamic client registration**. Figma effectively **allowlists** which MCP clients may register. **OpenCode is not approved yet**, so registration returns **403** (see [OpenCode #5636](https://github.com/anomalyco/opencode/issues/5636), [OpenCode #3984](https://github.com/anomalyco/opencode/issues/3984)).

This is **not** a misconfiguration in this repo’s `opencode.json` alone.

## Options

### 1) Waitlist / approval

- Figma MCP catalog: [figma.com/mcp-catalog](https://www.figma.com/mcp-catalog/) — remote access waitlist if offered.

### 2) Register a client Figma already allows (workaround, no fork)

Community workaround: register using an **allowed client name** and OpenCode’s default callback, then put **client id / secret** into OpenCode config (store only locally; never commit).

1. Create a [Figma personal access token](https://developers.figma.com/docs/rest-api/authentication/#use-the-personal-access-token) (Settings → Security → Personal access tokens).

2. Register MCP OAuth client (adjust `redirect_uris` only if your OpenCode build uses a different OAuth callback; default is often `http://127.0.0.1:19876/mcp/oauth/callback` — confirm with `opencode debug config` / docs):

```bash
curl -sS -X POST 'https://api.figma.com/v1/oauth/mcp/register' \
  -H 'Content-Type: application/json' \
  -H "X-Figma-Token: ${FIGMA_PERSONAL_ACCESS_TOKEN}" \
  -d '{
  "client_name": "Claude Code (figma)",
  "redirect_uris": ["http://127.0.0.1:19876/mcp/oauth/callback"],
  "grant_types": ["authorization_code", "refresh_token"],
  "response_types": ["code"],
  "token_endpoint_auth_method": "none"
}'
```

3. From the JSON response, set in **your user** `opencode.json` (e.g. project or `~/.config/opencode/opencode.json`) under `mcp.figma`:

```json
{
  "type": "remote",
  "url": "https://mcp.figma.com/mcp",
  "enabled": true,
  "oauth": {
    "clientId": "<from response>",
    "clientSecret": "<from response if present, else omit>"
  }
}
```

4. Clear cached MCP auth for Figma, then authenticate again:

- Remove the `figma` entry from `~/.local/share/opencode/mcp-auth.json` (or the file your install uses — see `opencode debug paths`), then run `opencode mcp auth figma`.

Details and screenshots: [comment on OpenCode #988](https://github.com/anomalyco/opencode/issues/988#issuecomment-4022520800).

### 3) Figma Desktop (local MCP)

With Figma desktop, Dev Mode can expose a **local** MCP (no remote OAuth). Point MCP config to the local URL (commonly `http://127.0.0.1:3845/mcp` — confirm in your Figma version’s docs). `type` is usually `remote` or `local` depending on OpenCode version; use what matches [OpenCode MCP docs](https://opencode.ai/docs/mcp-servers).

### 4) Fork / patched OpenCode (last resort)

Some users use a maintained branch that adjusts OAuth client metadata — see [connorads/opencode mcp-auth-workaround](https://github.com/connorads/opencode/tree/mcp-auth-workaround). Prefer (2) or (3) if possible.

## Security

- Never commit PATs, `clientId`, or `clientSecret`.
- Mask tokens in logs (`${TOKEN.slice(0,5)}...`).
