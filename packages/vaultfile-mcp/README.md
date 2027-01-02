# 🛡️ VaultFile MCP (`vaultfile-mcp`)

> **Zero-upload local privacy & file utility MCP Server for AI Coding Agents** — official open-source companion to **[VaultFile by ddukkit (https://ddukkit.com/files/)](https://ddukkit.com/files/)** (56 100% browser-executed file tools in 10 languages with 0 bytes uploaded).

[![Live Web Studio](https://img.shields.io/badge/Live_Web_Tools-56_Zero--Upload_Tools-10b981?style=for-the-badge)](https://ddukkit.com/files/)
[![10 Languages](https://img.shields.io/badge/Languages-10_Locales_863_Pages-4f46e5?style=for-the-badge)](https://ddukkit.com/files/global-hub/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0_npm_deps-0ea5e9?style=for-the-badge)](./package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-334155?style=for-the-badge)](./LICENSE)

[![VaultFile MCP server](https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp/badges/score.svg)](https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp)

> **🌐 Quick Language Launch**: [🇺🇸 English (56 Tools)](https://ddukkit.com/files/) · [🇯🇵 日本語 (56種・送信0バイト)](https://ddukkit.com/files/ja/) · [🇰🇷 한국어 (56종)](https://ddukkit.com/files/ko/) · [🇹🇼 繁體中文](https://ddukkit.com/files/zh-tw/) · [🇩🇪 Deutsch (DSGVO)](https://ddukkit.com/files/de/) · [🇫🇷 Français (RGPD)](https://ddukkit.com/files/fr/) · [⚡ Pricing & 3-Year ROI ($29 Lifetime / $199 Team)](https://ddukkit.com/files/pro/)

---

## ⚡ 1-Command Install (Zero npm Dependencies · Node.js 20+ · npm 10+ Verified)

### Claude Code (Commit-Pinned Tarball — Works on npm 10+ Without Local `git`)
```bash
claude mcp add vaultfile -- npx -y --package=https://github.com/yonggunyoung/vaultfile-mcp/archive/33cd11fc5bd1f8e6f847f30a308cdd3dcf36c191.tar.gz vaultfile-mcp
```

### Cursor / Google Antigravity / Windsurf / Claude Desktop (`mcp_config.json`)
```json
{
  "mcpServers": {
    "vaultfile": {
      "command": "npx",
      "args": [
        "-y",
        "--package=https://github.com/yonggunyoung/vaultfile-mcp/archive/33cd11fc5bd1f8e6f847f30a308cdd3dcf36c191.tar.gz",
        "vaultfile-mcp"
      ]
    }
  }
}
```

---

## 🧰 Built-In Local MCP Tools (7 Tools · 0 External API Calls · 100% Local stdio)

| Tool | What It Does Locally | Visual Browser Companion |
| :--- | :--- | :--- |
| `redact_pii` | Scrubs emails, US SSNs, Luhn-validated credit cards, ISO 13616 Mod-97 EU IBANs (preserving adjacent currency labels like `EUR`), phone numbers & AWS/OpenAI/Stripe/GitHub API keys from text or a local `filePath` (read-only: returns `redactedText` without modifying the source file) before prompting external LLMs | [AI Prompt Privacy Scrubber](https://ddukkit.com/files/pii-text-redactor/) |
| `anonymize_csv_pii` | GDPR/HIPAA column-aware CSV PII anonymizer (auto-detects email, name, phone, SSN, IBAN, card, IP, address, DOB while preserving numeric IDs like `customer_id`; supports consistent AI tokens, deterministic salted SHA-256 SQL join keys, partial masks, synthetic QA mocks, or column drops + local Re-ID key map; read-only) | [GDPR / HIPAA CSV Anonymizer](https://ddukkit.com/files/csv-pii-anonymizer/) |
| `sanitize_har_env` | Structurally scrubs Chrome/Firefox/Datadog `.HAR` 1.2 traces & `.env` files locally (strips `Authorization`, `Cookie`, `Set-Cookie`, OAuth query params, JWTs, API keys & passwords while preserving HTTP status codes, timings & safe env vars like `NODE_ENV`/`PORT`; read-only) | [HAR & .env Secret Sanitizer](https://ddukkit.com/files/har-secret-sanitizer/) |
| `hash_file_checksum` | Hardware-fast SHA-256, SHA-512 & MD5 binary verification on local files | [File Hash Checksum Verifier](https://ddukkit.com/files/file-hash-checksum/) |
| `parse_ofx_to_csv` | Converts bank OFX, QFX & QBO exports directly into clean QuickBooks/Xero CSV | [Bank Statement QBO/OFX Cleaner](https://ddukkit.com/files/bank-statement-csv-cleaner/) |
| `shift_subtitles` | Converts SRT ↔ WebVTT ↔ plain text and shifts cue timestamps by `±ms` | [Subtitle SRT/VTT Shifter](https://ddukkit.com/files/subtitle-srt-vtt-converter/) |
| `create_ics_invite` | Generates RFC 5545 `.ics` calendar invites compatible with Apple/Google/Outlook | [Universal ICS Generator](https://ddukkit.com/files/ics-calendar-generator/) |

---

## 🌐 Visual Browser Companion — 56 Free Zero-Upload Tools in 10 Languages

Need visual PDF diffing, legal Bates numbering, GDPR CSV anonymization, HAR/.env secret scrubbing, Amazon 2000×2000 pure-white product photos, or 1-click multi-step pipelines? Every tool below runs **100% inside browser RAM (verifiable in Chrome DevTools Offline Mode)**:

- **Legal & PDF Studio**: [Legal Bates Numbering PDF Stamper](https://ddukkit.com/files/bates-stamp-pdf/), [Compress PDF to 100KB](https://ddukkit.com/files/compress-pdf-to-100kb/), [Merge PDF](https://ddukkit.com/files/merge-pdf/), [Visual 2-PDF Contract Diff](https://ddukkit.com/files/pdf-compare-diff/), [Permanent Blackout PDF Redactor](https://ddukkit.com/files/redact-sanitize-pdf/), [Free PDF Invoice Generator](https://ddukkit.com/files/invoice-pdf-generator/)
- **GDPR, E-Com & Images**: [GDPR / HIPAA CSV PII Anonymizer](https://ddukkit.com/files/csv-pii-anonymizer/), [Amazon / Shopify / Etsy Pure-White Photo Studio](https://ddukkit.com/files/ecommerce-product-photo-studio/), [Lossless EXIF/GPS Scrubber](https://ddukkit.com/files/remove-exif-metadata/), [HEIC to JPG/PNG](https://ddukkit.com/files/heic-to-jpg/), [US Visa & EU Passport Resizer](https://ddukkit.com/files/passport-photo-resizer/)
- **DevOps, Diff & Cryptography**: [Chrome .HAR & .env Secret Sanitizer](https://ddukkit.com/files/har-secret-sanitizer/), [Offline JSON/YAML & JWT Decoder](https://ddukkit.com/files/json-jwt-formatter/), [Text & Contract Visual Diff](https://ddukkit.com/files/text-code-diff-checker/), [Word/Byte & LLM Token Counter](https://ddukkit.com/files/word-byte-token-counter/), [WebCrypto 256-Bit Secret & UUID v7 Generator](https://ddukkit.com/files/secret-password-key-generator/)
- **Media & Pipelines**: [Pure-JS Video to GIF89a](https://ddukkit.com/files/video-to-gif-webp/), [Audio Silence Cutter](https://ddukkit.com/files/audio-silence-remover-speed/), [1-Click Multi-Step Workflow Pipeline](https://ddukkit.com/files/workflow-pipeline/)
- **Zero-Upload Comparisons**: [VaultFile vs iLovePDF](https://ddukkit.com/files/vs/ilovepdf/) · [VaultFile vs Smallpdf](https://ddukkit.com/files/vs/smallpdf/) · [VaultFile vs Adobe Acrobat](https://ddukkit.com/files/vs/adobe-acrobat/) · [VaultFile vs TinyPNG](https://ddukkit.com/files/vs/tinypng/)

### 🌍 Native 10-Language Editions
| English | 한국어 | 日本語 | 繁體中文 | Deutsch | Français | Italiano | Polski | Español | Português |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| [/files/](https://ddukkit.com/files/) | [/files/ko/](https://ddukkit.com/files/ko/) | [/files/ja/](https://ddukkit.com/files/ja/) | [/files/zh-tw/](https://ddukkit.com/files/zh-tw/) | [/files/de/](https://ddukkit.com/files/de/) | [/files/fr/](https://ddukkit.com/files/fr/) | [/files/it/](https://ddukkit.com/files/it/) | [/files/pl/](https://ddukkit.com/files/pl/) | [/files/es/](https://ddukkit.com/files/es/) | [/files/pt/](https://ddukkit.com/files/pt/) |

---

## 🔍 Glama MCP Server Listing & Online Testing

VaultFile MCP is officially listed on **[Glama MCP Servers](https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp)**, where you can try it before installing locally:

- Browse the server's 7 built-in tools and check its quality score on [Glama (`yonggunyoung/vaultfile-mcp`)](https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp)
- Test the server online using [MCP Inspector](https://glama.ai/mcp/inspector) (or locally via `npx @modelcontextprotocol/inspector node index.mjs`)
- Press & Reviewer Verification Kit: [https://ddukkit.com/files/global-hub/](https://ddukkit.com/files/global-hub/)
- Official MCP Documentation: [https://ddukkit.com/files/mcp/](https://ddukkit.com/files/mcp/)

## 📄 License
MIT © [SummonPet Studio / ddukkit](https://ddukkit.com/)
