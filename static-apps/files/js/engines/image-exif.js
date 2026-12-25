/**
 * VaultFile — Client-Side Image, Exact-KB Compressor, Resizer, SVG Rasterizer & EXIF Privacy Engine
 * 100% browser-executed via Canvas 2D + Binary ArrayBuffer EXIF/APP1 inspection. Zero network I/O.
 */

/** Parses JPEG APP1 EXIF tags (Camera Make, Model, Software, DateTime, GPS coordinates) in pure JS */
export async function inspectImageExif(file) {
  const buf = await file.arrayBuffer();
  const view = new DataView(buf);
  const findings = [];

  if (view.byteLength < 4 || view.getUint16(0, false) !== 0xffd8) {
    return { isJpeg: false, hasExif: false, tags: findings, rawSegments: 0 };
  }

  let offset = 2;
  let appSegments = 0;
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset, false);
    if (marker === 0xffda || marker === 0xffd9) break; // SOS or EOI
    const segLen = view.getUint16(offset + 2, false);
    if (segLen < 2 || offset + 2 + segLen > view.byteLength) break;

    if (marker >= 0xffe1 && marker <= 0xffef) {
      appSegments++;
      // APP1 Exif header: "Exif\0\0"
      if (
        marker === 0xffe1 &&
        segLen > 14 &&
        view.getUint32(offset + 4, false) === 0x45786966 &&
        view.getUint16(offset + 8, false) === 0x0000
      ) {
        try {
          parseTiffDirectory(view, offset + 10, findings);
        } catch {
          findings.push({ key: "EXIF Block", value: `Present (${segLen} bytes)` });
        }
      } else if (marker === 0xffe1) {
        findings.push({ key: "XMP / Adobe Metadata", value: `${segLen} bytes` });
      } else if (marker === 0xffed) {
        findings.push({ key: "IPTC / Photoshop Block", value: `${segLen} bytes` });
      }
    }
    offset += 2 + segLen;
  }

  return {
    isJpeg: true,
    hasExif: appSegments > 0 || findings.length > 0,
    tags: findings,
    rawSegments: appSegments,
  };
}

function parseTiffDirectory(view, tiffStart, findings) {
  const endian = view.getUint16(tiffStart, false);
  const little = endian === 0x4949;
  if (!little && endian !== 0x4d4d) return;
  const firstIfd = view.getUint32(tiffStart + 4, little);
  const tagNames = {
    0x010f: "Camera Make",
    0x0110: "Camera Model",
    0x0112: "Orientation",
    0x0131: "Software",
    0x0132: "Timestamp",
    0x013b: "Author / Artist",
    0x9003: "Date Taken",
    0x8769: "ExifSubIFD",
    0x8825: "GPSInfoIFD",
  };

  const readIfd = (relOffset, isGps = false) => {
    const dirStart = tiffStart + relOffset;
    if (dirStart + 2 > view.byteLength) return;
    const entries = view.getUint16(dirStart, little);
    for (let i = 0; i < Math.min(entries, 64); i++) {
      const entry = dirStart + 2 + i * 12;
      if (entry + 12 > view.byteLength) break;
      const tag = view.getUint16(entry, little);
      const type = view.getUint16(entry + 2, little);
      const count = view.getUint32(entry + 4, little);
      const valOffset = entry + 8;

      if (isGps && (tag === 0x0002 || tag === 0x0004)) {
        const ptr = tiffStart + view.getUint32(valOffset, little);
        if (ptr + 24 <= view.byteLength) {
          const deg = view.getUint32(ptr, little) / Math.max(1, view.getUint32(ptr + 4, little));
          const min = view.getUint32(ptr + 8, little) / Math.max(1, view.getUint32(ptr + 12, little));
          const sec = view.getUint32(ptr + 16, little) / Math.max(1, view.getUint32(ptr + 20, little));
          findings.push({
            key: tag === 0x0002 ? "GPS Latitude" : "GPS Longitude",
            value: `${deg.toFixed(0)}° ${min.toFixed(0)}' ${sec.toFixed(2)}"`,
          });
        }
        continue;
      }

      if (!isGps && tag === 0x8769) {
        readIfd(view.getUint32(valOffset, little), false);
      } else if (!isGps && tag === 0x8825) {
        findings.push({ key: "GPS Geolocation Block", value: "Embedded (High Privacy Risk)" });
        readIfd(view.getUint32(valOffset, little), true);
      } else if (!isGps && tagNames[tag]) {
        if (type === 2 && count > 0 && count < 120) {
          const strPos = count <= 4 ? valOffset : tiffStart + view.getUint32(valOffset, little);
          if (strPos + count <= view.byteLength) {
            let s = "";
            for (let c = 0; c < count - 1; c++) {
              const ch = view.getUint8(strPos + c);
              if (ch >= 32 && ch <= 126) s += String.fromCharCode(ch);
            }
            if (s.trim()) findings.push({ key: tagNames[tag], value: s.trim() });
          }
        } else if (type === 3 && count === 1) {
          findings.push({ key: tagNames[tag], value: String(view.getUint16(valOffset, little)) });
        }
      }
    }
  };

  readIfd(firstIfd, false);
}

/** Losslessly strips all JPEG APP1..APP15 & COM metadata markers without re-encoding pixels when keeping JPG */
export async function stripJpegSegmentsLossless(file) {
  const buf = await file.arrayBuffer();
  const view = new DataView(buf);
  if (view.byteLength < 4 || view.getUint16(0, false) !== 0xffd8) return null;

  const chunks = [new Uint8Array([0xff, 0xd8])];
  let offset = 2;
  while (offset + 2 <= view.byteLength) {
    const marker = view.getUint16(offset, false);
    if (marker === 0xffda) {
      // Start of Scan — copy raw compressed entropy stream to end of file intact!
      chunks.push(new Uint8Array(buf, offset));
      break;
    }
    if (offset + 4 > view.byteLength) break;
    const segLen = view.getUint16(offset + 2, false);
    if (segLen < 2 || offset + 2 + segLen > view.byteLength) break;

    // Keep JFIF APP0 (0xFFE0), quantization/Huffman/SOF tables; strip EXIF/XMP/IPTC/ICC/Comments (0xFFE1..0xFFEF, 0xFFFE)
    const isPrivacyMetadata = (marker >= 0xffe1 && marker <= 0xffef) || marker === 0xfffe;
    if (!isPrivacyMetadata) {
      chunks.push(new Uint8Array(buf, offset, 2 + segLen));
    }
    offset += 2 + segLen;
  }
  return new Blob(chunks, { type: "image/jpeg" });
}

/** Loads any browser-decodable image (including SVG, WebP, PNG, JPG, GIF, BMP, AVIF, and supported HEIC) into HTMLImageElement */
export async function decodeImageFile(file) {
  // SVG special handling to preserve crisp vector scaling
  if (file.type === "image/svg+xml" || /\.svg$/i.test(file.name)) {
    const text = await file.text();
    const svgBlob = new Blob([text], { type: "image/svg+xml;charset=utf-8" });
    return loadBlobAsImage(svgBlob);
  }
  return loadBlobAsImage(file);
}

function loadBlobAsImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(
        new Error(
          "This browser could not natively decode the image format. For Apple HEIC on older Windows browsers, install HEIF Image Extensions or drop PNG/JPG/WebP/SVG."
        )
      );
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error(`Browser does not support encoding ${mime}`))),
      mime,
      quality
    );
  });
}

export function resolveMime(format) {
  const f = (format || "webp").toLowerCase();
  if (f === "jpg" || f === "jpeg") return { mime: "image/jpeg", ext: "jpg" };
  if (f === "png") return { mime: "image/png", ext: "png" };
  if (f === "avif") return { mime: "image/avif", ext: "avif" };
  return { mime: "image/webp", ext: "webp" };
}

export function replaceExt(filename, newExt) {
  const base = (filename || "output").replace(/\.[^.]+$/, "");
  return `${base}.${newExt}`;
}

/** Converts, resizes, crops to aspect preset, or watermarks an image */
export async function transformImage(file, options = {}) {
  const {
    format = "png",
    quality = 0.86,
    maxWidth = 0,
    maxHeight = 0,
    scaleMultiplier = 1,
    preset = "original",
    bgColor = "#ffffff",
    transparentBg = true,
    watermarkText = "",
    watermarkMode = "corner",
    watermarkOpacity = 0.32,
  } = options;

  const img = await decodeImageFile(file);
  let srcX = 0;
  let srcY = 0;
  let srcW = img.naturalWidth || img.width || 1024;
  let srcH = img.naturalHeight || img.height || 1024;

  let outW = Math.round(srcW * scaleMultiplier);
  let outH = Math.round(srcH * scaleMultiplier);

  // Preset aspect crops (Passport 2x2 inch @300dpi=600x600, EU Visa 35x45mm=413x531, YouTube 1280x720, Shopify 2048x2048)
  const PRESETS = {
    "us-passport": { w: 600, h: 600 },
    "eu-visa": { w: 413, h: 531 },
    "kr-id": { w: 413, h: 531 },
    youtube: { w: 1280, h: 720 },
    shopify: { w: 2048, h: 2048 },
    "ig-portrait": { w: 1080, h: 1350 },
  };

  if (PRESETS[preset]) {
    outW = PRESETS[preset].w;
    outH = PRESETS[preset].h;
    const targetRatio = outW / outH;
    const currentRatio = srcW / srcH;
    if (currentRatio > targetRatio) {
      const cropW = srcH * targetRatio;
      srcX = (srcW - cropW) / 2;
      srcW = cropW;
    } else {
      const cropH = srcW / targetRatio;
      srcY = (srcH - cropH) / 2;
      srcH = cropH;
    }
  } else if (maxWidth > 0 || maxHeight > 0) {
    const rw = maxWidth > 0 ? maxWidth / outW : Infinity;
    const rh = maxHeight > 0 ? maxHeight / outH : Infinity;
    const ratio = Math.min(rw, rh, 1);
    outW = Math.max(1, Math.round(outW * ratio));
    outH = Math.max(1, Math.round(outH * ratio));
  }

  const { mime, ext } = resolveMime(format);
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");

  if (mime === "image/jpeg" || !transparentBg) {
    ctx.fillStyle = bgColor || "#ffffff";
    ctx.fillRect(0, 0, outW, outH);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, outW, outH);

  if (watermarkText && watermarkText.trim()) {
    drawWatermark(ctx, outW, outH, watermarkText.trim(), watermarkMode, watermarkOpacity);
  }

  let blob = await canvasToBlob(canvas, mime, quality);
  // Fallback to WebP if browser doesn't encode AVIF
  let finalExt = ext;
  if (mime === "image/avif" && blob.type !== "image/avif") {
    blob = await canvasToBlob(canvas, "image/webp", quality);
    finalExt = "webp";
  }

  return {
    blob,
    name: replaceExt(file.name, finalExt),
    width: outW,
    height: outH,
    originalSize: file.size,
  };
}

function drawWatermark(ctx, w, h, text, mode, opacity) {
  ctx.save();
  const fontSize = Math.max(16, Math.round(Math.min(w, h) * 0.045));
  ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
  ctx.globalAlpha = Math.max(0.08, Math.min(0.95, Number(opacity) || 0.32));

  if (mode === "tile") {
    ctx.translate(w / 2, h / 2);
    ctx.rotate((-28 * Math.PI) / 180);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = Math.max(1.5, fontSize * 0.08);
    const stepX = Math.max(180, ctx.measureText(text).width + fontSize * 3);
    const stepY = fontSize * 4.2;
    const span = Math.hypot(w, h);
    for (let y = -span; y <= span; y += stepY) {
      for (let x = -span; x <= span; x += stepX) {
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
      }
    }
  } else {
    const pad = Math.round(fontSize * 0.9);
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = "rgba(15, 23, 42, 0.62)";
    ctx.beginPath();
    ctx.roundRect(w - tw - pad * 1.8, h - fontSize - pad * 1.5, tw + pad * 1.2, fontSize + pad * 0.9, 8);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(text, w - tw - pad * 1.2, h - pad * 0.95);
  }
  ctx.restore();
}

/**
 * Binary-search Target-KB Image Compressor:
 * Finds the highest visual quality & resolution that fits strictly under `targetKB * 1024` bytes!
 */
export async function compressImageToTargetKB(file, targetKB = 100, preferredFormat = "jpg") {
  const targetBytes = Math.max(5 * 1024, Number(targetKB) * 1024);
  const img = await decodeImageFile(file);
  const { mime, ext } = resolveMime(preferredFormat === "png" ? "webp" : preferredFormat);

  const origW = img.naturalWidth || img.width || 1200;
  const origH = img.naturalHeight || img.height || 900;

  let bestBlob = null;
  let bestDims = { w: origW, h: origH };

  // Try progressive dimension scales if ultra-tiny target (e.g. 20KB) cannot be reached at 100% dimensions
  const scales = [1, 0.82, 0.65, 0.5, 0.36, 0.25];
  for (const scale of scales) {
    const w = Math.max(64, Math.round(origW * scale));
    const h = Math.max(64, Math.round(origH * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);

    // Check lowest acceptable quality at this scale first
    const minProbe = await canvasToBlob(canvas, mime, 0.14);
    if (minProbe.size > targetBytes && scale !== scales[scales.length - 1]) {
      bestBlob = minProbe;
      bestDims = { w, h };
      continue;
    }

    // Binary search quality between 0.14 and 0.94 (7 steps => ~0.6% precision)
    let lo = 0.14;
    let hi = 0.94;
    let fit = minProbe;
    for (let step = 0; step < 7; step++) {
      const mid = (lo + hi) / 2;
      const candidate = await canvasToBlob(canvas, mime, mid);
      if (candidate.size <= targetBytes) {
        fit = candidate;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    bestBlob = fit;
    bestDims = { w, h };
    if (bestBlob.size <= targetBytes) break;
  }

  return {
    blob: bestBlob,
    name: replaceExt(file.name, ext),
    width: bestDims.w,
    height: bestDims.h,
    originalSize: file.size,
    note: `${bestDims.w}×${bestDims.h}px · Target ≤ ${targetKB} KB`,
  };
}
