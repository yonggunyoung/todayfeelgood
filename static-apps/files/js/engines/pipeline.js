/**
 * VaultFile — Multi-Step Workflow Pipeline Engine ("Chain Mode")
 * Killer differentiator over ezpzfile.com:
 * Chains [Format Convert -> Max-Width Resize -> Target-KB Limit -> Watermark -> EXIF Scrub -> Pattern Rename -> Bundle ZIP]
 * in a single 100% client-side execution pass!
 */

import { compressImageToTargetKB, resolveMime, stripJpegSegmentsLossless, transformImage } from "./image-exif.js";

export async function runWorkflowPipeline(files, options = {}) {
  const {
    outputFormat = "webp",
    maxWidth = 1600,
    targetKB = 0,
    watermarkText = "",
    renamePattern = "asset-{n}",
    bundleZip = true,
  } = options;

  const { ext } = resolveMime(outputFormat);
  const processed = [];
  let totalInputBytes = 0;

  for (let idx = 0; idx < files.length; idx++) {
    const file = files[idx];
    totalInputBytes += file.size;

    // Step 1 & 2 & 3: Format + Resize + Optional Watermark (Canvas re-encode inherently strips all EXIF/GPS!)
    const step1 = await transformImage(file, {
      format: outputFormat,
      quality: 0.88,
      maxWidth: Number(maxWidth) > 0 ? Number(maxWidth) : 0,
      watermarkText,
      watermarkMode: "corner",
    });

    let finalBlob = step1.blob;
    // Step 4: Optional strict Target-KB fit
    if (Number(targetKB) > 0 && finalBlob.size > Number(targetKB) * 1024) {
      const tempFile = new File([finalBlob], step1.name, { type: finalBlob.type });
      const fitted = await compressImageToTargetKB(tempFile, Number(targetKB), outputFormat);
      finalBlob = fitted.blob;
    }

    // Step 5: Guarantee 0 APP1/EXIF markers if output is JPEG
    if (ext === "jpg") {
      const cleanJpg = await stripJpegSegmentsLossless(new File([finalBlob], step1.name, { type: "image/jpeg" }));
      if (cleanJpg) finalBlob = cleanJpg;
    }

    // Step 6: Pattern rename ({name}, {n}, {date})
    const origStem = file.name.replace(/\.[^.]+$/, "");
    const numStr = String(idx + 1).padStart(2, "0");
    const dateStr = new Date().toISOString().slice(0, 10);
    const stem = (renamePattern || "{name}-clean")
      .replace(/\{name\}/gi, origStem)
      .replace(/\{n\}/gi, numStr)
      .replace(/\{date\}/gi, dateStr)
      .replace(/[^a-zA-Z0-9._-]+/g, "-");

    processed.push({
      blob: finalBlob,
      name: `${stem}.${ext}`,
      originalSize: file.size,
      note: `Chained: ${ext.toUpperCase()}${maxWidth ? ` · ≤${maxWidth}px` : ""}${targetKB ? ` · ≤${targetKB}KB` : ""} · EXIF Stripped`,
    });
  }

  if (bundleZip && processed.length > 1 && window.fflate) {
    const zipMap = {};
    for (const item of processed) {
      zipMap[item.name] = new Uint8Array(await item.blob.arrayBuffer());
    }
    const zipped = window.fflate.zipSync(zipMap, { level: 6 });
    return [
      {
        blob: new Blob([zipped], { type: "application/zip" }),
        name: `vaultfile-pipeline-${processed.length}-files.zip`,
        originalSize: totalInputBytes,
        note: `Pipeline completed: ${processed.length} files transformed, scrubbed & bundled (.ZIP)`,
      },
      ...processed,
    ];
  }

  return processed;
}
