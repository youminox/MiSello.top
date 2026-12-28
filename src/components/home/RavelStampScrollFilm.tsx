"use client";

import { useEffect, useRef } from "react";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

/**
 * Renders a 16:9 (1600x900) tactile frame of MiSello.top's custom stamp world:
 * Act 0 (0-3.5s): Cream cotton-paper hills, carved rubber grooves & rolling crimson wax-seal orb trailing one red ink ribbon
 * Act 1 (3.5-6.2s): Deep cobalt (#0a2a9c) documentary ink wave & precision self-inking stamp frame ("Precisión.")
 * Act 2 (6.2-9.2s): Warm ochre (#7a4a00) engraved brass dunes & molten wax droplets ("Lacre.")
 * Act 3 (9.2-12.2s): Macro pullback revealing paper grain and carved die bevel ("Espera.")
 * Act 4 (12.2-15.0s): Complete warm stationery desk reveal: stamped contract, wax-sealed envelope, kraft bag & embosser ("Una marca.")
 */
function renderStampSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const pCobalt = seg(t, 2.2, 4.9) * (1 - seg(t, 5.8, 7.6));
  const pOchre = seg(t, 5.4, 7.2) * (1 - seg(t, 8.6, 10.6));
  const pPullback = seg(t, 8.2, 11.4);
  const pReveal = seg(t, 11.1, 14.3);

  // 1. Cream cotton paper hills & carved rubber topography (0..5s)
  const hillsAlpha = 1 - seg(t, 4.6, 7.0) * 0.85;
  if (hillsAlpha > 0.02 && pReveal < 0.95) {
    ctx.save();
    ctx.globalAlpha = hillsAlpha * (1 - pReveal * 0.85);
    const shiftX = -t * 140;

    ctx.fillStyle = "#dfd2c9";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 510 + Math.sin((x - shiftX * 0.35) * 0.0045) * 65 + Math.cos(x * 0.009) * 28;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f2e7df";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 620 + Math.sin((x - shiftX * 0.65) * 0.0055 + 1.1) * 78;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Subtle concentric round-stamp relief rings on the cream paper terrain
    ctx.strokeStyle = "rgba(16, 13, 12, 0.09)";
    ctx.lineWidth = 2.5;
    for (let r = 1; r <= 6; r++) {
      ctx.beginPath();
      ctx.arc(1180 + shiftX * 0.25, 760, 110 + r * 38, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    // Millimeter ruler calibration ticks along left paper edge
    for (let i = 0; i < 10; i++) {
      const fy = 580 + i * 26;
      ctx.fillStyle = "rgba(16, 13, 12, 0.14)";
      ctx.fillRect(140 + shiftX * 0.22, fy, i % 2 === 0 ? 48 : 26, 4);
    }
    ctx.restore();
  }

  // 2. Cobalt Beat: Deep Cobalt (#0a2a9c) Ink Wave & Automatic Stamp Mechanism (2.2..7.6s)
  if (pCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = pCobalt;
    const waveShift = (t - 2.2) * 190;

    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const y =
        470 +
        Math.sin((x + waveShift) * 0.007) * 75 +
        Math.cos((x - waveShift * 0.6) * 0.013) * 32;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#163ec7";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 22) {
      const y = 610 + Math.sin((x - waveShift * 0.8) * 0.009) * 58;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Precision self-inking stamp silhouette pressing into cobalt ink pad
    const pressY = 390 + Math.sin(t * 2.1) * 18;
    ctx.save();
    ctx.translate(450, pressY);
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.roundRect(-125, -90, 250, 128, 22);
    ctx.fill();
    ctx.fillStyle = "#ece0d8";
    ctx.beginPath();
    ctx.roundRect(-96, -56, 192, 54, 10);
    ctx.fill();
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-74, -38, 148, 8);
    ctx.fillRect(-52, -20, 104, 6);
    ctx.strokeStyle = "#ece0d8";
    ctx.lineWidth = 4;
    ctx.strokeRect(-115, 42, 230, 56);
    ctx.restore();
    ctx.restore();
  }

  // 3. Ochre Beat: Brass Wax Matrix & Warm Molten Dunes (5.4..10.6s)
  if (pOchre > 0.01) {
    ctx.save();
    ctx.globalAlpha = pOchre;
    const duneShift = (t - 5.4) * 150;

    ctx.fillStyle = "#d9a23b";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 490 + Math.sin((x + duneShift * 0.7) * 0.0048) * 86;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 635 + Math.cos((x - duneShift * 0.5) * 0.0062) * 62;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Engraved brass seal head medallion in warm ochre light
    ctx.save();
    ctx.translate(1080 - (t - 6.8) * 45, 520);
    ctx.fillStyle = "#b88122";
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f7df9d";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  // 4. Rolling Crimson Wax-Seal Orb & Continuous Red Ink Trail (0..11.2s)
  const orbAlpha = 1 - seg(t, 10.6, 12.2);
  if (orbAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = orbAlpha;
    const progress = clamp(t / 10.8, 0, 1);
    const bx = 260 + progress * 1060;
    const by =
      520 -
      Math.sin(progress * Math.PI * 2.4) * 140 +
      Math.cos(progress * Math.PI * 4.2) * 38;
    const radius = 64 - progress * 16;

    // Continuous red ink/wax ribbon trailing behind
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const f = (i / 40) * progress;
      const tx = 140 + f * 1180;
      const ty =
        555 -
        Math.sin(f * Math.PI * 2.4) * 140 +
        Math.cos(f * Math.PI * 4.2) * 38 +
        28;
      if (i === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.stroke();

    // Rolling crimson round stamp seal
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(t * 2.1);
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7d070d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.52, ang, ang + 0.72);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // 5. Pullback & Macro Paper Grain ("Espera." 8.2..11.4s)
  if (pPullback > 0.01 && pReveal < 0.9) {
    ctx.save();
    ctx.globalAlpha = pPullback * (1 - pReveal * 0.75);
    ctx.fillStyle = "rgba(16, 13, 12, 0.36)";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(236, 224, 216, 0.14)";
    ctx.lineWidth = 2;
    for (let y = 80; y < H; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Full Editorial Desk Reveal (11.1..15s) — "Una marca."
  if (pReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = pReveal;
    const scale = 1.18 - pReveal * 0.18;
    ctx.translate(W / 2, H / 2);
    ctx.scale(scale, scale);
    ctx.translate(-W / 2, -H / 2);

    // Warm cotton stationery desk backdrop
    ctx.fillStyle = "#e7d7cf";
    ctx.fillRect(0, 0, W, H);

    // Center cream cotton card with crisp cobalt, ochre & red stamp impressions
    ctx.fillStyle = "#faf5f2";
    ctx.shadowColor = "rgba(16, 13, 12, 0.16)";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 18;
    ctx.beginPath();
    ctx.roundRect(450, 210, 700, 480, 26);
    ctx.fill();
    ctx.shadowColor = "transparent";

    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(450, 210, 700, 480, 26);
    ctx.stroke();

    // Document lines inside stationery sheet
    ctx.fillStyle = "rgba(16, 13, 12, 0.14)";
    ctx.fillRect(510, 270, 260, 14);
    ctx.fillRect(510, 304, 340, 10);
    ctx.fillRect(510, 328, 300, 10);

    // Cobalt rectangular company stamp impression
    ctx.save();
    ctx.translate(650, 470);
    ctx.rotate(-0.07);
    ctx.strokeStyle = "#0a2a9c";
    ctx.lineWidth = 5;
    ctx.strokeRect(-130, -54, 260, 108);
    ctx.lineWidth = 2;
    ctx.strokeRect(-122, -46, 244, 92);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-94, -22, 188, 12);
    ctx.fillRect(-74, 4, 148, 8);
    ctx.fillRect(-52, 22, 104, 8);
    ctx.restore();

    // Ochre brass embosser relief seal on upper right
    ctx.save();
    ctx.translate(975, 340);
    ctx.fillStyle = "#d9a23b";
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7a4a00";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Iconic crimson wax seal sitting on the bottom right corner (the red orb revealed!)
    ctx.save();
    ctx.translate(960, 540);
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7d070d";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#ece0d8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Left desk accessory: automatic black Trodat-style stamp body
    ctx.fillStyle = "#151211";
    ctx.beginPath();
    ctx.roundRect(140, 320, 220, 290, 24);
    ctx.fill();
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.roundRect(172, 354, 156, 48, 10);
    ctx.fill();
    ctx.fillStyle = "#ece0d8";
    ctx.beginPath();
    ctx.roundRect(172, 434, 156, 70, 10);
    ctx.fill();

    // Right desk accessory: wooden handle wax stamp & brass spoon
    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.roundRect(1260, 300, 68, 220, 34);
    ctx.fill();
    ctx.fillStyle = "#c9953b";
    ctx.beginPath();
    ctx.arc(1294, 548, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export default function RavelStampScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const railDiscRef = useRef<HTMLDivElement | null>(null);
  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const virtualCanvas = document.createElement("canvas");
    virtualCanvas.width = 1600;
    virtualCanvas.height = 900;
    const vCtx = virtualCanvas.getContext("2d");
    if (!vCtx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stageHeight = window.innerHeight;
    let isMobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
    let s = 0;
    let lastDrawnS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    function layout() {
      if (!canvas) return;
      stageHeight = Math.max(1, window.innerHeight);
      isMobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      lastDrawnS = -999;
    }

    function updateOverlay(
      el: HTMLDivElement | null,
      sVal: number,
      timings: [number, number, number, number]
    ) {
      if (!el) return;
      const [inFrom, inTo, outFrom, outTo] = timings;
      const visible = sVal >= inFrom && sVal <= outTo;
      el.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;

      const lines = el.querySelectorAll<HTMLElement>(".ln > span");
      lines.forEach((span, n) => {
        const gap = (inTo - inFrom) * 0.18 * n;
        const a = easeOutCubic(seg(sVal, inFrom + gap, inTo + gap));
        const b = seg(sVal, outFrom, outTo);
        const yPct = (1 - a - b * b) * 112;
        span.style.transform = `translateY(${yPct.toFixed(2)}%)`;
      });

      const fadeBtns = el.querySelectorAll<HTMLElement>("[data-fade-btn]");
      fadeBtns.forEach((btn) => {
        const a = easeOutCubic(seg(sVal, inFrom, inTo));
        const b = seg(sVal, outFrom, outTo);
        btn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
      });
    }

    function drawFrame(sVal: number) {
      if (!canvas || !ctx || !vCtx) return;
      let t: number;
      if (reducedMotion) {
        if (sVal < 0.9) t = 0;
        else if (sVal < 2.5) t = 5.04;
        else if (sVal < 4) t = 7.625;
        else if (sVal < 5) t = 11.0;
        else t = 15.0;
      } else {
        t = evalFilmTime(clamp(sVal, 0, 6));
      }

      renderStampSceneToVirtual(vCtx, t);

      const cw = canvas.width;
      const ch = canvas.height;
      const frameIdx = clamp(Math.round(t * 24), 0, 360);
      const sky = getSkyColor(frameIdx);

      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, cw, ch);

      if (isMobile) {
        const z = evalZoom(t);
        const pan = evalPan(t);
        const drawW = cw / z;
        const drawH = (drawW * 9) / 16;
        const drawX = clamp(cw / 2 - pan * drawW, cw - drawW, 0);
        const drawY = ch - drawH;
        ctx.drawImage(virtualCanvas, 0, 0, 1600, 900, drawX, drawY, drawW, drawH);

        const gradH = drawH * 0.13;
        const grad = ctx.createLinearGradient(0, drawY, 0, drawY + gradH);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, `${sky}00`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, drawY, cw, gradH);
      } else {
        const scale = Math.max(cw / 1600, ch / 900);
        const dw = 1600 * scale;
        const dh = 900 * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;
        ctx.drawImage(virtualCanvas, 0, 0, 1600, 900, dx, dy, dw, dh);
      }
    }

    function tick(now: number) {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const goal = window.scrollY / stageHeight;
      if (reducedMotion) {
        s = goal;
      } else {
        const diff = goal - s;
        if (Math.abs(diff) < 0.0003) s = goal;
        else s += diff * (1 - Math.exp(-dt / 0.1));
      }

      if (Math.abs(s - lastDrawnS) > 0.0001) {
        lastDrawnS = s;

        if (s <= 7.1) {
          drawFrame(s);
        }

        updateOverlay(s0Ref.current, s, [-1, -0.5, 0.3, 0.55]);
        updateOverlay(s1Ref.current, s, [1.4, 1.65, 2.05, 2.25]);
        updateOverlay(s2Ref.current, s, [2.85, 3.1, 3.55, 3.75]);
        updateOverlay(s3Ref.current, s, [4.2, 4.32, 4.55, 4.68]);
        updateOverlay(s4Ref.current, s, [5.15, 5.5, 9, 10]);

        if (railRef.current && railDiscRef.current) {
          const p = clamp(s / 6, 0, 1);
          const railH = railRef.current.clientHeight - 22;
          railDiscRef.current.style.transform = `translateY(${(p * railH).toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg)`;
          railRef.current.style.opacity = s > 6.3 ? "0" : "1";
        }

        window.dispatchEvent(new CustomEvent("misello-film-scroll", { detail: { s } }));
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    drawFrame(0);
    rafId = requestAnimationFrame(tick);

    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      <div ref={railRef} className="ravel-rail" aria-hidden="true">
        <div className="ravel-rail-line" />
        <div ref={railDiscRef} className="ravel-rail-disc">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path
              d="M5 10 Q12 4 19 10 M4.5 14 Q12 8.5 19.5 14 M6.5 17.5 Q12 13 17.5 17.5 M8 6.5 Q12 11 16 6.5 M10 4 Q12 12 10 20"
              fill="none"
              stroke="#7d070d"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Un sello de lacre carmín recorre relieves de papel algodón, tinta azul cobalto y latón grabado hasta revelar una mesa de papelería y sellos personalizados"
          />

          {/* s0 */}
          <div ref={s0Ref} id="s0" className="ravel-say">
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza</span>
                </span>
                <span className="ln">
                  <span>con una huella.</span>
                </span>
              </h1>
              <p className="sub" style={{ marginTop: "0.9em" }}>
                <span className="ln">
                  <span>Sellos personalizados, tintas y lacre que dejan marca.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1 */}
          <div ref={s1Ref} id="s1" className="ravel-say">
            <div
              className="ravel-say-s1 absolute"
              style={{ left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Precisión.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Miles de impresiones nítidas al instante.</span>
                </span>
              </p>
              <span className="ln">
                <span>
                  <a href="#oficina" className="more">
                    Ver sellos de oficina
                  </a>
                </span>
              </span>
            </div>
          </div>

          {/* s2 */}
          <div ref={s2Ref} id="s2" className="ravel-say">
            <div
              className="ravel-say-s2 absolute"
              style={{ left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Lacre.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Relieve artesanal en papel, bodas y packaging.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3 */}
          <div ref={s3Ref} id="s3" className="ravel-say">
            <div
              className="ravel-say-s3 absolute font-black tracking-[-0.055em] text-white"
              style={{
                left: "62%",
                top: "60%",
                fontSize: "clamp(34px, 4.6vw, 84px)",
                lineHeight: 0.9,
              }}
            >
              <span className="ln">
                <span>Espera.</span>
              </span>
            </div>
          </div>

          {/* s4 */}
          <div ref={s4Ref} id="s4" className="ravel-say">
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex items-center justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Una</span>
              </span>
              <span className="ln">
                <span>marca.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute"
              style={{
                left: "var(--pad)",
                bottom: "36px",
                maxWidth: "14em",
              }}
            >
              <span className="ln">
                <span>Tu empresa, tus libros o tu boda en un solo gesto.</span>
              </span>
            </p>

            <div
              data-fade-btn=""
              className="ravel-say-s4-btn absolute"
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
            >
              <a href="#simulador" className="btn">
                Diseñar mi sello
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
