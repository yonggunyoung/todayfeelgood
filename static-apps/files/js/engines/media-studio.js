/**
 * VaultFile — Client-Side Audio & Video / Animated GIF Studio
 * - Audio Trimmer, Peak Normalizer, Fade-In/Out & 16-bit PCM RIFF WAV Exporter (WebAudio API)
 * - Video Frame Burst / Thumbnail Extractor (HTML5 Video + Canvas + ZIP)
 * - Pure-JS 256-Color Quantized LZW GIF89a Animated Encoder (Zero 30MB FFmpeg download needed!)
 */

import { replaceExt, resolveMime } from "./image-exif.js?v=20270102v6";

/** 1. Audio Trimmer, Normalizer & WAV Converter */
export async function processAudioFile(file, options = {}) {
  const { startSec = 0, endSec = 0, normalize = true, fadeSec = 0.15, gainDb = 0 } = options;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) throw new Error("WebAudio API is not supported in this browser.");
  const ctx = new AudioCtx();

  try {
    const raw = await file.arrayBuffer();
    const audioBuf = await ctx.decodeAudioData(raw);
    const sr = audioBuf.sampleRate;
    const numChannels = Math.min(2, audioBuf.numberOfChannels);
    const totalSec = audioBuf.duration;

    const s0 = Math.max(0, Math.min(totalSec - 0.05, Number(startSec) || 0));
    const parsedEnd = Number(endSec) || 0;
    if (parsedEnd > 0 && parsedEnd <= s0) {
      throw new Error(`End time (${parsedEnd}s) must be greater than start time (${s0}s).`);
    }
    const s1 = parsedEnd > s0 ? Math.min(totalSec, parsedEnd) : totalSec;
    const startSample = Math.floor(s0 * sr);
    const endSample = Math.max(startSample + 1, Math.floor(s1 * sr));
    const length = endSample - startSample;

    const channels = [];
    let peak = 0;
    for (let ch = 0; ch < numChannels; ch++) {
      const src = audioBuf.getChannelData(ch).subarray(startSample, endSample);
      const copy = new Float32Array(length);
      copy.set(src);
      for (let i = 0; i < length; i++) {
        const a = Math.abs(copy[i]);
        if (a > peak) peak = a;
      }
      channels.push(copy);
    }

    // Silence gate: never boost pure digital silence (+80dB static blast protection!)
    const normFactor = normalize && peak >= 0.001 ? 0.96 / peak : 1.0;
    const linearGain = Math.pow(10, (Number(gainDb) || 0) / 20) * normFactor;
    const fadeSamples = Math.min(Math.floor(length / 3), Math.floor(Math.max(0, Number(fadeSec) || 0) * sr));

    for (let ch = 0; ch < numChannels; ch++) {
      const data = channels[ch];
      for (let i = 0; i < length; i++) {
        let env = 1.0;
        if (fadeSamples > 0) {
          if (i < fadeSamples) env = i / fadeSamples;
          else if (i > length - fadeSamples) env = (length - i) / fadeSamples;
        }
        data[i] = Math.max(-1, Math.min(1, data[i] * linearGain * env));
      }
    }

    const wavBuffer = encodePcm16Wav(channels, sr);
    return [
      {
        blob: new Blob([wavBuffer], { type: "audio/wav" }),
        name: replaceExt(file.name, "trimmed.wav"),
        originalSize: file.size,
        note: `${(length / sr).toFixed(2)}s (${sr} Hz, ${numChannels === 2 ? "Stereo" : "Mono"} 16-bit WAV)`,
      },
    ];
  } finally {
    ctx.close().catch(() => {});
  }
}

function encodePcm16Wav(channels, sampleRate) {
  const numChannels = channels.length;
  const numFrames = channels[0].length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const buf = new ArrayBuffer(44 + dataSize);
  const v = new DataView(buf);
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  v.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, numChannels, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * blockAlign, true);
  v.setUint16(32, blockAlign, true);
  v.setUint16(34, 16, true);
  writeStr(36, "data");
  v.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.round(channels[ch][i] * 32767);
      v.setInt16(offset, Math.max(-32768, Math.min(32767, sample)), true);
      offset += 2;
    }
  }
  return buf;
}

/** Helper to load an HTMLVideoElement and seek reliably to timestamps */
async function openVideoElement(file) {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";

  await new Promise((resolve, reject) => {
    video.onloadeddata = () => resolve();
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Browser could not decode this video container/codec."));
    };
    video.src = url;
  });

  // Handle WebM blobs whose duration initially reports Infinity
  if (!Number.isFinite(video.duration) || video.duration <= 0) {
    video.currentTime = 1e6;
    await new Promise((res) => {
      video.ontimeupdate = () => {
        video.ontimeupdate = null;
        res();
      };
      setTimeout(res, 600);
    });
    video.currentTime = 0;
  }

  return { video, cleanup: () => URL.revokeObjectURL(url) };
}

async function seekVideo(video, timeSec) {
  const target = Math.max(0, Math.min((Number.isFinite(video.duration) ? video.duration : 5) - 0.02, timeSec));
  if (Math.abs(video.currentTime - target) < 0.005 && video.readyState >= 2) return;
  await new Promise((resolve) => {
    const done = () => {
      video.removeEventListener("seeked", done);
      resolve();
    };
    video.addEventListener("seeked", done);
    video.currentTime = target;
    setTimeout(done, 800);
  });
}

/** 2. Extract High-Res Video Frames / Thumbnails into PNG/WebP/JPG (.ZIP) */
export async function extractVideoFrames(file, options = {}) {
  const { frameCount = 8, format = "png" } = options;
  const { mime, ext } = resolveMime(format);
  const count = Math.max(1, Math.min(36, Number(frameCount) || 8));
  const { video, cleanup } = await openVideoElement(file);

  try {
    const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1.2;
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 360;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    const frames = [];
    const base = file.name.replace(/\.[^.]+$/, "");
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? dur * 0.25 : (dur * i) / (count - 0.8);
      await seekVideo(video, t);
      ctx.drawImage(video, 0, 0, w, h);
      const blob = await new Promise((r) => canvas.toBlob(r, mime, 0.92));
      frames.push({
        name: `${base}-frame-${String(i + 1).padStart(2, "0")}-${t.toFixed(2)}s.${ext}`,
        blob,
      });
    }

    if (frames.length === 1 || !window.fflate) {
      return frames.map((f) => ({ ...f, originalSize: file.size, note: `${w}×${h}px frame` }));
    }

    const zipMap = {};
    for (const f of frames) {
      zipMap[f.name] = new Uint8Array(await f.blob.arrayBuffer());
    }
    const zipped = window.fflate.zipSync(zipMap, { level: 6 });
    return [
      {
        blob: new Blob([zipped], { type: "application/zip" }),
        name: `${base}-${frames.length}-frames.zip`,
        originalSize: file.size,
        note: `Extracted ${frames.length} crisp ${w}×${h}px frames (.ZIP)`,
      },
    ];
  } finally {
    cleanup();
  }
}

/** 3. Video to Animated GIF89a Converter (Pure Client-Side 256-Color LZW GIF89a Encoder!) */
export async function videoToAnimatedGif(file, options = {}) {
  const { width = 420, fps = 10, maxDurationSec = 4 } = options;
  const { video, cleanup } = await openVideoElement(file);

  try {
    const dur = Math.min(
      Math.max(0.5, Number(maxDurationSec) || 4),
      Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1.5
    );
    const rate = Math.max(4, Math.min(15, Number(fps) || 10));
    const totalFrames = Math.max(3, Math.min(60, Math.round(dur * rate)));

    const srcW = video.videoWidth || 480;
    const srcH = video.videoHeight || 270;
    const outW = Math.min(srcW, Math.max(160, Number(width) || 420));
    const outH = Math.max(90, Math.round((srcH * outW) / srcW));

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    const rgbaFrames = [];
    for (let i = 0; i < totalFrames; i++) {
      await seekVideo(video, (i / totalFrames) * dur);
      ctx.drawImage(video, 0, 0, outW, outH);
      rgbaFrames.push(new Uint8Array(ctx.getImageData(0, 0, outW, outH).data));
    }

    const delayCs = Math.max(4, Math.round(100 / rate));
    const gifBytes = encodeAnimatedGif89a(outW, outH, rgbaFrames, delayCs);
    return [
      {
        blob: new Blob([gifBytes], { type: "image/gif" }),
        name: replaceExt(file.name, "gif"),
        originalSize: file.size,
        note: `${outW}×${outH}px · ${totalFrames} frames @ ${rate} FPS Animated GIF`,
      },
    ];
  } finally {
    cleanup();
  }
}

/**
 * Self-contained 6x6x6 + Grayscale 256-Color Global Palette GIF89a LZW Binary Encoder
 * Produces 100% standards-compliant looping animated GIFs in pure JavaScript!
 */
function encodeAnimatedGif89a(width, height, frames, delayCs = 10) {
  const out = [];
  const pushByte = (b) => out.push(b & 0xff);
  const pushWord = (w) => {
    out.push(w & 0xff, (w >> 8) & 0xff);
  };
  const pushStr = (s) => {
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
  };

  // Build 256-color palette: 6x6x6 RGB cube (216 colors) + 40 perceptual grayscale steps
  const palette = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        palette[idx * 3] = Math.round((r * 255) / 5);
        palette[idx * 3 + 1] = Math.round((g * 255) / 5);
        palette[idx * 3 + 2] = Math.round((b * 255) / 5);
        idx++;
      }
    }
  }
  for (let k = 0; k < 40; k++) {
    const v = Math.round((k * 255) / 39);
    palette[idx * 3] = v;
    palette[idx * 3 + 1] = v;
    palette[idx * 3 + 2] = v;
    idx++;
  }

  // Header + Logical Screen Descriptor (Global Color Table 256 colors => flag 0xF7)
  pushStr("GIF89a");
  pushWord(width);
  pushWord(height);
  pushByte(0xf7);
  pushByte(0);
  pushByte(0);
  for (let i = 0; i < palette.length; i++) pushByte(palette[i]);

  // NETSCAPE2.0 Infinite Loop Application Extension
  pushByte(0x21);
  pushByte(0xff);
  pushByte(11);
  pushStr("NETSCAPE2.0");
  pushByte(3);
  pushByte(1);
  pushWord(0); // Loop forever
  pushByte(0);

  const pixelCount = width * height;
  const indexed = new Uint8Array(pixelCount);
  const sharedTrie = new Int32Array(4096 * 256);

  for (const rgba of frames) {
    // Map RGBA pixels with light ordered 2x2 Bayer dithering; use grayscale slots 216..255 for neutral shades
    for (let p = 0; p < pixelCount; p++) {
      const x = p % width;
      const y = (p / width) | 0;
      const dither = ((x & 1) + ((y & 1) << 1) - 1.5) * 7;
      const r = Math.max(0, Math.min(255, rgba[p * 4] + dither));
      const g = Math.max(0, Math.min(255, rgba[p * 4 + 1] + dither));
      const b = Math.max(0, Math.min(255, rgba[p * 4 + 2] + dither));
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      if (maxC - minC < 10) {
        indexed[p] = 216 + Math.round(((r + g + b) / 3 / 255) * 39);
      } else {
        const ri = Math.round((r * 5) / 255);
        const gi = Math.round((g * 5) / 255);
        const bi = Math.round((b * 5) / 255);
        indexed[p] = ri * 36 + gi * 6 + bi;
      }
    }

    // Graphic Control Extension
    pushByte(0x21);
    pushByte(0xf9);
    pushByte(4);
    pushByte(0x04); // Do not dispose
    pushWord(delayCs);
    pushByte(0);
    pushByte(0);

    // Image Descriptor
    pushByte(0x2c);
    pushWord(0);
    pushWord(0);
    pushWord(width);
    pushWord(height);
    pushByte(0x00);

    // LZW Minimum Code Size = 8
    const minCodeSize = 8;
    pushByte(minCodeSize);
    const lzwBytes = lzwEncodeGif(indexed, minCodeSize, sharedTrie);
    for (let pos = 0; pos < lzwBytes.length; pos += 255) {
      const chunkLen = Math.min(255, lzwBytes.length - pos);
      pushByte(chunkLen);
      for (let c = 0; c < chunkLen; c++) pushByte(lzwBytes[pos + c]);
    }
    pushByte(0); // Block terminator
  }

  pushByte(0x3b); // GIF Trailer
  return new Uint8Array(out);
}

function lzwEncodeGif(indices, minCodeSize, sharedTrie) {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;

  // Reuse single 4MB Trie table across frames (zero GC churn!)
  const trie = sharedTrie || new Int32Array(4096 * 256);
  trie.fill(-1);
  const bytes = [];
  let bitBuf = 0;
  let bitCount = 0;

  const emit = (code) => {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      bytes.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCount -= 8;
    }
  };

  emit(clearCode);
  let prefix = indices[0];

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const slot = prefix * 256 + k;
    const hit = trie[slot];
    if (hit !== -1) {
      prefix = hit;
    } else {
      emit(prefix);
      if (nextCode < 4096) {
        trie[slot] = nextCode;
        if (nextCode === 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
        nextCode++;
      } else {
        emit(clearCode);
        trie.fill(-1);
        codeSize = minCodeSize + 1;
        nextCode = endCode + 1;
      }
      prefix = k;
    }
  }

  emit(prefix);
  emit(endCode);
  if (bitCount > 0) bytes.push(bitBuf & 0xff);
  return bytes;
}
