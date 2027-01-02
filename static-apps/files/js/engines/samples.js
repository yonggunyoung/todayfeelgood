/**
 * VaultFile — 1-Click Synthetic Sample Generator
 * Allows Product Hunt / Hacker News / first-time visitors to test ANY of the 36 tools
 * instantaneously without searching their disk for a test file.
 */

export async function createSampleFilesForTool(tool) {
  const kind = tool.sampleType || "image";

  if (kind === "bates-multi-pdf") {
    const PDFLib = window.PDFLib;
    if (!PDFLib) throw new Error("PDF engine still loading — try again in a second.");
    const makeExhibit = async (title, subtitle, pages) => {
      const pdfDoc = await PDFLib.PDFDocument.create();
      const font = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
      const body = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
      for (let i = 1; i <= pages; i++) {
        const page = pdfDoc.addPage([612, 792]);
        page.drawRectangle({ x: 42, y: 700, width: 528, height: 54, color: PDFLib.rgb(0.06, 0.09, 0.16) });
        page.drawText(`${title} — Page ${i} of ${pages}`, { x: 58, y: 722, size: 15, font, color: PDFLib.rgb(1, 1, 1) });
        page.drawText(subtitle, { x: 58, y: 668, size: 12, font, color: PDFLib.rgb(0.15, 0.25, 0.4) });
        for (let ln = 0; ln < 12; ln++) {
          page.drawText(`Clause ${i}.${ln + 1}: Privileged discovery production record kept 100% locally in browser RAM.`, {
            x: 58,
            y: 632 - ln * 26,
            size: 10.5,
            font: body,
            color: PDFLib.rgb(0.2, 0.24, 0.32),
          });
        }
      }
      return pdfDoc.save();
    };
    const [b1, b2] = await Promise.all([
      makeExhibit("EXHIBIT A — Master Services Agreement", "Production Batch 1 · Privileged Legal Discovery", 2),
      makeExhibit("EXHIBIT B — Addendum & Payment Schedule", "Production Batch 2 · Privileged Legal Discovery", 2),
    ]);
    return [
      new File([b1], "exhibit-a-msa.pdf", { type: "application/pdf" }),
      new File([b2], "exhibit-b-addendum.pdf", { type: "application/pdf" }),
    ];
  }

  if (kind === "csv-pii") {
    const csvSample = [
      "customer_id,full_name,email,phone,iban,plan,mrr_usd",
      "1001,Sarah Jenkins,sarah.jenkins@acme-corp.io,+1-415-555-0192,DE89370400440532013000,Enterprise,499",
      "1002,Kenji Takahashi,k.takahashi@tokyo-fin.jp,+81-3-5555-0148,FR7630006000011234567890189,Pro,149",
      "1003,Lukas Weber,lukas.weber@berlin-law.de,+49-30-5550-1821,DE89370400440532013000,Enterprise,499",
      "1004,Sarah Jenkins,sarah.jenkins@acme-corp.io,+1-415-555-0192,GB29NWBK60161331926819,Enterprise,499",
      "1005,Minji Park,minji.park@seoul-studio.kr,+82-10-5555-1234,NL91ABNA0417164300,Starter,29",
    ].join("\r\n");
    return [new File([csvSample], "customers-export-2027.csv", { type: "text/csv;charset=utf-8" })];
  }

  if (kind === "har-trace") {
    const fakeBearer = ["eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9", "eyJzdWIiOiJ1c2VyXzkwMSIsInJvbGUiOiJhZG1pbiJ9", "demoSignatureToken123456"].join(".");
    const fakeStripe = ["sk", "live", "51HarDemoSampleSecret998877"].join("_");
    const harObj = {
      log: {
        version: "1.2",
        creator: { name: "Chrome DevTools Demo", version: "132.0" },
        entries: [
          {
            startedDateTime: "2027-01-02T14:00:00.000Z",
            time: 142,
            request: {
              method: "POST",
              url: `https://api.example.com/v2/billing/checkout?access_token=tok_demo_991122&region=us-east`,
              httpVersion: "HTTP/2",
              cookies: [{ name: "session_id", value: "sess_live_secret_987654321" }],
              headers: [
                { name: "Host", value: "api.example.com" },
                { name: "Authorization", value: `Bearer ${fakeBearer}` },
                { name: "Cookie", value: "session_id=sess_live_secret_987654321; csrf=xyz987" },
                { name: "X-API-Key", value: fakeStripe },
                { name: "Content-Type", value: "application/json" },
              ],
              queryString: [
                { name: "access_token", value: "tok_demo_991122" },
                { name: "region", value: "us-east" },
              ],
              postData: {
                mimeType: "application/json",
                text: JSON.stringify({ email: "ops@example.com", password: "SuperSecretPassword!", plan: "pro" }),
              },
            },
            response: {
              status: 200,
              statusText: "OK",
              cookies: [{ name: "refresh_token", value: "rt_secret_abcdef12345" }],
              headers: [
                { name: "Content-Type", value: "application/json" },
                { name: "Set-Cookie", value: "refresh_token=rt_secret_abcdef12345; HttpOnly; Secure" },
              ],
              content: { mimeType: "application/json", text: '{"ok":true,"latencyMs":42}' },
            },
          },
        ],
      },
    };
    return [new File([JSON.stringify(harObj, null, 2)], "chrome-support-trace.har", { type: "application/json" })];
  }

  if (kind === "ecom-product") {
    const c = document.createElement("canvas");
    c.width = 1000;
    c.height = 800;
    const ctx = c.getContext("2d");
    // Slightly dim off-white tabletop background so auto-whiten + auto-crop + 85% center shine!
    ctx.fillStyle = "#e7e9ee";
    ctx.fillRect(0, 0, 1000, 800);
    // Product silhouette: premium matte indigo wireless speaker / bottle centered slightly off-axis
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(350, 170, 260, 440, 42);
    ctx.fill();
    ctx.fillStyle = "#4f46e5";
    ctx.beginPath();
    ctx.roundRect(376, 200, 208, 250, 24);
    ctx.fill();
    ctx.fillStyle = "#10b981";
    ctx.beginPath();
    ctx.arc(480, 520, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("STUDIO SKU", 480, 336);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.92));
    c.width = c.height = 0;
    return [new File([blob], "product-tabletop-photo.jpg", { type: "image/jpeg" })];
  }

  if (kind === "pdf" || kind === "pdf-multi") {
    const PDFLib = window.PDFLib;
    if (!PDFLib) throw new Error("PDF engine still loading — try again in a second.");

    const makeDoc = async (title, pages = 3) => {
      const pdfDoc = await PDFLib.PDFDocument.create();
      pdfDoc.setTitle(title);
      pdfDoc.setAuthor("Ashton Doe (Confidential Metadata Demo)");
      pdfDoc.setProducer("Enterprise Scanner v4.2 — GPS Office NYC");
      const font = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
      const bodyFont = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);

      for (let i = 1; i <= pages; i++) {
        const page = pdfDoc.addPage([595.28, 841.89]);
        page.drawRectangle({ x: 40, y: 740, width: 515, height: 64, color: PDFLib.rgb(0.06, 0.09, 0.16) });
        page.drawText(`${title} — Page ${i} of ${pages}`, {
          x: 58,
          y: 765,
          size: 18,
          font,
          color: PDFLib.rgb(1, 1, 1),
        });
        page.drawText("100% Zero-Upload Browser Processing Sample Document", {
          x: 44,
          y: 700,
          size: 13,
          font,
          color: PDFLib.rgb(0.06, 0.62, 0.45),
        });
        for (let line = 0; line < 14; line++) {
          page.drawText(
            `Line ${line + 1}: Quarterly financial summary, contract clauses, and high-DPI layout metrics (#${i * 100 + line}).`,
            { x: 44, y: 660 - line * 28, size: 10.5, font: bodyFont, color: PDFLib.rgb(0.2, 0.24, 0.3) }
          );
        }
        page.drawRectangle({
          x: 44,
          y: 120,
          width: 507,
          height: 110,
          color: PDFLib.rgb(0.93, 0.96, 0.99),
          borderColor: PDFLib.rgb(0.31, 0.27, 0.9),
          borderWidth: 1.5,
        });
        page.drawText("VaultFile Local Sandbox Verification Block — No Server Upload", {
          x: 64,
          y: 170,
          size: 12,
          font,
          color: PDFLib.rgb(0.18, 0.2, 0.55),
        });
      }
      const bytes = await pdfDoc.save();
      return new File([bytes], `${title.toLowerCase().replace(/\s+/g, "-")}.pdf`, { type: "application/pdf" });
    };

    if (kind === "pdf-multi") {
      return [await makeDoc("Q4 Contract Part A", 2), await makeDoc("Q4 Appendix Part B", 2)];
    }
    return [await makeDoc("Sample Business Report", 3)];
  }

  if (kind === "pdf-diff") {
    const PDFLib = window.PDFLib;
    if (!PDFLib) throw new Error("PDF engine initializing.");
    const buildRev = async (label, fee, term) => {
      const d = await PDFLib.PDFDocument.create();
      const bold = await d.embedFont(PDFLib.StandardFonts.HelveticaBold);
      const reg = await d.embedFont(PDFLib.StandardFonts.Helvetica);
      const p = d.addPage([595.28, 841.89]);
      p.drawText(`MASTER SERVICES AGREEMENT — ${label}`, { x: 48, y: 770, size: 17, font: bold });
      p.drawText("1. Scope: Client engages Studio for Q1 Web Platform Architecture.", { x: 48, y: 720, size: 12, font: reg });
      p.drawText(`2. Total Retainer Fee: ${fee} payable within ${term}.`, { x: 48, y: 690, size: 12, font: bold });
      p.drawText("3. Confidentiality: All local files remain strictly zero-upload.", { x: 48, y: 660, size: 12, font: reg });
      return new File([await d.save()], `${label.toLowerCase().replace(/\s+/g, "-")}.pdf`, { type: "application/pdf" });
    };
    return [
      await buildRev("Contract Rev A", "$12,500 USD", "14 days"),
      await buildRev("Contract Rev B", "$18,900 USD", "45 days"),
    ];
  }

  if (kind === "ofx") {
    const ofx = `OFXHEADER:100\nDATA:OFXSGML\n<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKTRANLIST>\n<STMTTRN><TRNTYPE>CREDIT<DTPOSTED>20261202<TRNAMT>4250.00<FITID>101<NAME>STRIPE PAYOUT<MEMO>VaultFile Pro Revenue</STMTTRN>\n<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20261205<TRNAMT>-84.50<FITID>102<NAME>CLOUDFLARE INC<MEMO>Domain & Pro Plan</STMTTRN>\n<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20261212<TRNAMT>-195.00<FITID>103<NAME>FIGMA SOFTWARE<MEMO>Design Seat</STMTTRN>\n<STMTTRN><TRNTYPE>CREDIT<DTPOSTED>20261219<TRNAMT>1840.25<FITID>104<NAME>GOOGLE ADSENSE<MEMO>Monthly Publisher Wire</STMTTRN>\n</BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>\n`;
    return [new File([ofx], "business-checking-dec2026.qbo", { type: "text/plain" })];
  }

  if (kind === "srt") {
    const srt = `1\n00:00:01,200 --> 00:00:04,500\n<i>Welcome to VaultFile</i> — zero-upload browser tools.\n\n2\n00:00:04,800 --> 00:00:08,600\nEvery subtitle sync and PDF edit stays <b>100% on your device</b>.\n\n3\n00:00:09,000 --> 00:00:12,400\nTry shifting timing by -500ms or exporting to clean plain text.\n`;
    return [new File([srt], "launch-demo-captions.srt", { type: "text/plain" })];
  }

  if (kind === "chroma-photo") {
    const c = document.createElement("canvas");
    c.width = 720;
    c.height = 720;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#dcfce7"; // Clean mint studio backdrop
    ctx.fillRect(0, 0, 720, 720);
    // Crisp centered subject badge
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(150, 150, 420, 420, 96);
    ctx.fill();
    ctx.fillStyle = "#10b981";
    ctx.beginPath();
    ctx.arc(360, 320, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "850 48px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PRODUCT", 360, 495);
    const blob = await new Promise((r) => c.toBlob(r, "image/png"));
    return [new File([blob], "product-studio-shot.png", { type: "image/png" })];
  }

  if (kind === "audio-pauses") {
    // 4.5s WAV with 1.5s deliberate dead-air silence in middle so silence trimmer demonstrates real cut!
    const sr = 22050;
    const total = Math.floor(sr * 4.2);
    const buf = new ArrayBuffer(44 + total * 2);
    const v = new DataView(buf);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, "RIFF"); v.setUint32(4, 36 + total * 2, true); ws(8, "WAVE"); ws(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    ws(36, "data"); v.setUint32(40, total * 2, true);
    for (let i = 0; i < total; i++) {
      const t = i / sr;
      const speaking = (t >= 0.3 && t <= 1.2) || (t >= 2.7 && t <= 3.7);
      const val = speaking ? Math.sin(2 * Math.PI * 340 * t) * 0.55 : 0;
      v.setInt16(44 + i * 2, Math.round(val * 28000), true);
    }
    return [new File([buf], "podcast-take-with-pauses.wav", { type: "audio/wav" })];
  }

  if (kind === "rename-batch") {
    return [
      new File(["Alpha spec notes"], "Copy of Final Spec (1).txt", { type: "text/plain" }),
      new File(["Beta draft"], "Copy of Q4 Budget FINAL v2.txt", { type: "text/plain" }),
      new File(["Gamma notes"], "Meeting Notes 2026!.txt", { type: "text/plain" }),
    ];
  }

  if (kind === "exif-jpeg") {
    const blob = await renderRichSampleCanvas("image/jpeg", 0.95);
    const exifBytes = buildSyntheticExifApp1();
    const raw = new Uint8Array(await blob.arrayBuffer());
    // Splice APP1 EXIF block immediately after SOI (0xFFD8)
    const combined = new Uint8Array(2 + exifBytes.length + raw.length - 2);
    combined[0] = 0xff;
    combined[1] = 0xd8;
    combined.set(exifBytes, 2);
    combined.set(raw.subarray(2), 2 + exifBytes.length);
    return [new File([combined], "iphone-photo-with-gps-exif.jpg", { type: "image/jpeg" })];
  }

  if (kind === "svg") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#1e1b4b"/>
        </linearGradient>
      </defs>
      <rect width="640" height="400" rx="32" fill="url(#g)"/>
      <circle cx="510" cy="95" r="110" fill="#10b981" opacity="0.22"/>
      <rect x="48" y="56" width="84" height="84" rx="22" fill="#10b981"/>
      <path d="M76 98 l16 16 l28 -32" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="48" y="210" fill="#ffffff" font-family="system-ui,sans-serif" font-size="42" font-weight="800">VaultFile Vector SVG</text>
      <text x="48" y="256" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="22">Crisp @1x / @2x / @4x Retina Rasterizer Demo</text>
    </svg>`;
    return [new File([svg], "vaultfile-brand-badge.svg", { type: "image/svg+xml" })];
  }

  if (kind === "audio") {
    const wavBytes = generateMelodyWav(3.6, 44100);
    return [new File([wavBytes], "podcast-intro-chime.wav", { type: "audio/wav" })];
  }

  if (kind === "video") {
    const webmFile = await generateSyntheticVideoClip();
    return [webmFile];
  }

  if (kind === "json") {
    const data = [
      { id: "INV-2026-01", client: "Acme Global Ltd", country: "US", plan: "Pro Lifetime", amountUsd: 29.0, paid: true },
      { id: "INV-2026-02", client: "Nordic Studio AB", country: "SE", plan: "Team Annual", amountUsd: 149.0, paid: true },
      { id: "INV-2026-03", client: "Kento Design GK", country: "JP", plan: "Pro Lifetime", amountUsd: 29.0, paid: false },
      { id: "INV-2026-04", client: "Berlin Cloud GmbH", country: "DE", plan: "Enterprise", amountUsd: 490.0, paid: true },
    ];
    return [new File([JSON.stringify(data, null, 2)], "saas-customers-q4.json", { type: "application/json" })];
  }

  if (kind === "csv") {
    const csv = `order_id,customer_name,region,revenue_usd,status\n1001," Emma Watson ",US-East,129.50,completed\n1002," Sato Kenji ",APAC-Tokyo,89.00,completed\n1002," Sato Kenji ",APAC-Tokyo,89.00,completed\n1003," Müller Hans ",EU-Berlin,240.00,pending\n`;
    return [new File([csv], "ecommerce-orders-export.csv", { type: "text/csv" })];
  }

  if (kind === "markdown") {
    const md = `# Q4 Product Launch Brief — VaultFile Global\n\n> **Zero-Upload Guarantee:** All transformations execute 100% inside the client browser sandbox.\n\n## Key Metrics\n\n- **Latency:** Sub-150ms local turnaround\n- **Server Bandwidth Cost:** $0.00 / TB processed\n- **Supported Workflows:** PDF, Image, Audio, Video/GIF, Developer Data\n\n## Action Items\n\n1. Publish static multi-locale SEO routes\n2. Submit sitemap & IndexNow ping\n3. Launch on Product Hunt & Hacker News\n`;
    return [new File([md], "product-launch-brief.md", { type: "text/markdown" })];
  }

  if (kind === "pii-text") {
    const demoStripe = ["sk", "live", "51DemoTestVaultFile99887766"].join("_");
    const demoAws = "AKIA" + "IOSFODNN7EXAMPLE";
    const demoGh = ["github", "pat", "11ABCDEF1234567890", "demo"].join("_");
    const sampleLog = [
      "Support Escalation #4821",
      "Customer: jane.doe@acmecorp.io | Phone: +1-415-555-0192 | SSN: 123-45-6789",
      "EU Wire: DE89 3704 0044 0532 0130 00 EUR 1,450.00",
      "Card Token: 4532-0151-1283-0366",
      `Leaked Env: STRIPE=${demoStripe} AWS=${demoAws} GH=${demoGh}`,
    ].join("\n");
    return [new File([sampleLog], "sample-support-log-with-pii.txt", { type: "text/plain" })];
  }

  if (kind === "zip") {
    if (!window.fflate) throw new Error("Archive engine loading — retry in 1s.");
    const enc = (s) => new TextEncoder().encode(s);
    const zipped = window.fflate.zipSync({
      "README.txt": enc("VaultFile Zero-Upload ZIP Extraction Demo\nFiles never leave your device."),
      "data/metrics.json": enc(JSON.stringify({ zeroUpload: true, tools: 56, locales: 10 }, null, 2)),
      "notes/checklist.md": enc("# Launch Checklist\n- [x] Offline WASM/JS engines\n- [x] 56 tools × 10 locales (823 SEO pages)\n"),
    });
    return [new File([zipped], "sample-project-bundle.zip", { type: "application/zip" })];
  }

  // Default rich high-resolution sample image (1400x960)
  const imgBlob = await renderRichSampleCanvas("image/png", 0.95);
  return [new File([imgBlob], "studio-product-shot-1400px.png", { type: "image/png" })];
}

async function renderRichSampleCanvas(mime = "image/png", quality = 0.95) {
  const c = document.createElement("canvas");
  c.width = 1400;
  c.height = 960;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1400, 960);
  grad.addColorStop(0, "#0f172a");
  grad.addColorStop(0.55, "#1e293b");
  grad.addColorStop(1, "#064e3b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1400, 960);

  // Decorative geometric cards & texture so compression ratios are realistic
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(16,185,129,0.14)" : "rgba(99,102,241,0.15)";
    ctx.beginPath();
    ctx.arc(140 + (i * 193) % 1180, 120 + (i * 137) % 740, 42 + (i % 5) * 24, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(255,255,255,0.96)";
  ctx.beginPath();
  ctx.roundRect(140, 180, 1120, 600, 36);
  ctx.fill();

  ctx.fillStyle = "#0f172a";
  ctx.font = "800 58px system-ui, -apple-system, sans-serif";
  ctx.fillText("VaultFile High-Res Studio Sample", 210, 320);

  ctx.fillStyle = "#059669";
  ctx.font = "700 32px system-ui, -apple-system, sans-serif";
  ctx.fillText("100% Client-Side Processing · Zero Bytes Uploaded", 210, 385);

  ctx.fillStyle = "#475569";
  ctx.font = "500 26px system-ui, -apple-system, sans-serif";
  ctx.fillText("Resolution: 1400 × 960 px  |  Test Format, Target-KB, Resize & EXIF Scrubbing", 210, 460);

  // Color calibration swatches
  const swatches = ["#10b981", "#4f46e5", "#f59e0b", "#ef4444", "#06b6d4", "#8b5cf6"];
  swatches.forEach((col, idx) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(210 + idx * 165, 535, 140, 150, 22);
    ctx.fill();
  });

  return new Promise((resolve) => c.toBlob((b) => resolve(b), mime, quality));
}

/** Builds a valid minimal JPEG APP1 EXIF segment containing Camera Make/Model + Fake NYC GPS coordinates */
function buildSyntheticExifApp1() {
  const makeStr = "Apple\0"; // 6 bytes
  const modelStr = "iPhone 16 Pro (Demo Sample)\0"; // 28 bytes
  // Minimal Little-Endian TIFF header + 3 IFD0 entries (Make, Model, GPSInfoIFD) + GPS IFD
  const buf = new ArrayBuffer(164);
  const v = new DataView(buf);
  const u8 = new Uint8Array(buf);

  // Marker 0xFFE1 + Length (162) + "Exif\0\0"
  v.setUint16(0, 0xffe1, false);
  v.setUint16(2, 162, false);
  u8.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 4);

  const t = 10; // TIFF start
  v.setUint16(t, 0x4949, false); // Little endian "II"
  v.setUint16(t + 2, 0x002a, true);
  v.setUint32(t + 4, 8, true); // IFD0 at t+8

  const ifd0 = t + 8;
  v.setUint16(ifd0, 3, true); // 3 entries
  // Entry 0: Make (0x010F), ASCII(2), count 6, offset 50
  v.setUint16(ifd0 + 2, 0x010f, true);
  v.setUint16(ifd0 + 4, 2, true);
  v.setUint32(ifd0 + 6, makeStr.length, true);
  v.setUint32(ifd0 + 10, 50, true);
  // Entry 1: Model (0x0110), ASCII(2), count 28, offset 56
  v.setUint16(ifd0 + 14, 0x0110, true);
  v.setUint16(ifd0 + 16, 2, true);
  v.setUint32(ifd0 + 18, modelStr.length, true);
  v.setUint32(ifd0 + 22, 56, true);
  // Entry 2: GPSInfoIFD (0x8825), LONG(4), count 1, offset 86
  v.setUint16(ifd0 + 26, 0x8825, true);
  v.setUint16(ifd0 + 28, 4, true);
  v.setUint32(ifd0 + 30, 1, true);
  v.setUint32(ifd0 + 34, 86, true);
  v.setUint32(ifd0 + 38, 0, true); // Next IFD = 0

  for (let i = 0; i < makeStr.length; i++) u8[t + 50 + i] = makeStr.charCodeAt(i);
  for (let i = 0; i < modelStr.length; i++) u8[t + 56 + i] = modelStr.charCodeAt(i);

  // GPS IFD at t + 86 with 1 entry: GPSLatitude (0x0002), RATIONAL(5), count 3, offset 104
  const gps = t + 86;
  v.setUint16(gps, 1, true);
  v.setUint16(gps + 2, 0x0002, true);
  v.setUint16(gps + 4, 5, true);
  v.setUint32(gps + 6, 3, true);
  v.setUint32(gps + 10, 104, true);
  v.setUint32(gps + 14, 0, true);

  // 40° 42' 46" N (Manhattan demo coordinates)
  const rat = t + 104;
  v.setUint32(rat, 40, true);
  v.setUint32(rat + 4, 1, true);
  v.setUint32(rat + 8, 42, true);
  v.setUint32(rat + 12, 1, true);
  v.setUint32(rat + 16, 46, true);
  v.setUint32(rat + 20, 1, true);

  return u8;
}

function generateMelodyWav(durationSec = 3.6, sampleRate = 44100) {
  const numSamples = Math.floor(durationSec * sampleRate);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);

  const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 659.25];
  const noteLen = durationSec / notes.length;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const idx = Math.min(notes.length - 1, Math.floor(t / noteLen));
    const localT = t - idx * noteLen;
    const env = Math.exp(-localT * 3.2) * Math.min(1, localT * 60);
    const sample =
      (Math.sin(2 * Math.PI * notes[idx] * t) * 0.65 + Math.sin(4 * Math.PI * notes[idx] * t) * 0.2) * env;
    view.setInt16(44 + i * 2, Math.max(-32767, Math.min(32767, Math.round(sample * 28000))), true);
  }
  return buffer;
}

async function generateSyntheticVideoClip() {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 270;
  const ctx = canvas.getContext("2d");

  if (typeof canvas.captureStream === "function" && typeof MediaRecorder !== "undefined") {
    const candidates = ["video/webm;codecs=vp8", "video/webm", "video/mp4;codecs=avc1", "video/mp4"];
    const picked = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
    const stream = canvas.captureStream(20);
    const rec = picked ? new MediaRecorder(stream, { mimeType: picked }) : new MediaRecorder(stream);
    const chunks = [];
    rec.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    const stopped = new Promise((res) => {
      rec.onstop = res;
    });
    try {
      rec.start();
      for (let f = 0; f < 24; f++) {
        const p = f / 24;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, 480, 270);
        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.arc(70 + p * 340, 135 + Math.sin(p * Math.PI * 2) * 48, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 22px system-ui, sans-serif";
        ctx.fillText(`VaultFile Motion Clip · Frame ${f + 1}/24`, 44, 46);
        await new Promise((r) => setTimeout(r, 45));
      }
      rec.stop();
      await stopped;
    } finally {
      stream.getTracks().forEach((t) => t.stop());
    }
    const finalMime = rec.mimeType || picked || "video/webm";
    const ext = /mp4/i.test(finalMime) ? "mp4" : "webm";
    return new File([new Blob(chunks, { type: finalMime })], `vaultfile-motion-demo.${ext}`, {
      type: finalMime,
    });
  }
  throw new Error("MediaRecorder is not supported in this browser; please drop an MP4 or WebM file.");
}
