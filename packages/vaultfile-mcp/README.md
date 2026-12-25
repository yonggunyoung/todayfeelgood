# VaultFile MCP Server (`vaultfile-mcp`)

> **Zero-upload local file & privacy toolkit for AI Coding Agents** — companion MCP server to **[VaultFile (https://ddukkit.com/files/)](https://ddukkit.com/files/)** (48 browser-local PDF, Image, EXIF, Audio, Video/GIF & B2B tools).

## Why `vaultfile-mcp`?
- **Zero external API calls**: Runs 100% on local Node.js 20+ with zero third-party dependencies.
- **5 Built-in Agent Tools**:
  1. `redact_pii` — Mask emails, US SSNs, Luhn-validated credit cards, EU IBANs & API keys before external sharing.
  2. `hash_file_checksum` — Instant local SHA-256, SHA-512 & MD5 verification.
  3. `parse_ofx_to_csv` — Convert OFX/QFX/QBO bank exports to QuickBooks/Xero clean CSV.
  4. `shift_subtitles` — Convert SRT ↔ VTT ↔ TXT and resync timestamps by ±ms.
  5. `create_ics_invite` — Generate RFC 5545 `.ics` calendar invites.

## Quick Setup (Claude Code / Cursor / Antigravity / Windsurf)

```json
{
  "mcpServers": {
    "vaultfile": {
      "command": "node",
      "args": ["packages/vaultfile-mcp/index.mjs"]
    }
  }
}
```

Explore all **48 zero-upload browser tools** at **[https://ddukkit.com/files/](https://ddukkit.com/files/)**.
