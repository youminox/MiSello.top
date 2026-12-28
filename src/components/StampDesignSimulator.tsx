"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import { openStampChat } from "@/lib/chat-constants";

type StampMode = "rectangular" | "round" | "square" | "dater" | "textile" | "wax";
type FontStyle = "sans" | "serif" | "mono" | "script";
type BorderStyle = "single" | "double" | "dashed" | "none";

interface DimensionPreset {
  id: string;
  mode: StampMode;
  label: string;
  widthMm: number;
  heightMm: number;
  maxLines: number;
  trodatModel: string;
  colopModel: string;
  shinyModel: string;
  padCode: string;
  diyPriceEur: number;
  customLaserPriceEur: number;
  queryES: string;
  queryUS: string;
  relatedSlug: string;
}

const PRESETS: DimensionPreset[] = [
  {
    id: "26x9",
    mode: "rectangular",
    label: "26 × 9 mm (Compacto / Firma)",
    widthMm: 26,
    heightMm: 9,
    maxLines: 2,
    trodatModel: "Trodat Printy 4910",
    colopModel: "Colop Printer 10",
    shinyModel: "Shiny S-841",
    padCode: "Trodat 6/4910 · Colop E/10",
    diyPriceEur: 13,
    customLaserPriceEur: 15,
    queryES: "Trodat Printy 4910 sello personalizado",
    queryUS: "Trodat Printy 4910 custom self inking stamp",
    relatedSlug: "mejores-sellos-automaticos-personalizados",
  },
  {
    id: "38x14",
    mode: "rectangular",
    label: "38 × 14 mm (Estándar Personal / Médico)",
    widthMm: 38,
    heightMm: 14,
    maxLines: 3,
    trodatModel: "Trodat Printy 4911",
    colopModel: "Colop Printer 20",
    shinyModel: "Shiny S-842",
    padCode: "Trodat 6/4911 · Colop E/20",
    diyPriceEur: 16,
    customLaserPriceEur: 18,
    queryES: "Trodat Printy 4911 sello automatico personalizado",
    queryUS: "Trodat Printy 4911 custom stamp",
    relatedSlug: "trodat-printy-4912-analisis",
  },
  {
    id: "47x18",
    mode: "rectangular",
    label: "47 × 18 mm (Empresa / CIF / RUC)",
    widthMm: 47,
    heightMm: 18,
    maxLines: 4,
    trodatModel: "Trodat Printy 4912",
    colopModel: "Colop Printer 30",
    shinyModel: "Shiny S-843",
    padCode: "Trodat 6/4912 · Colop E/30",
    diyPriceEur: 19,
    customLaserPriceEur: 22,
    queryES: "Trodat Printy 4912 sello empresa personalizado",
    queryUS: "Trodat Printy 4912 self inking business stamp",
    relatedSlug: "trodat-printy-4912-analisis",
  },
  {
    id: "58x22",
    mode: "rectangular",
    label: "58 × 22 mm (Datos Completos + Logo)",
    widthMm: 58,
    heightMm: 22,
    maxLines: 5,
    trodatModel: "Trodat Printy 4913",
    colopModel: "Colop Printer 40",
    shinyModel: "Shiny S-844",
    padCode: "Trodat 6/4913 · Colop E/40",
    diyPriceEur: 24,
    customLaserPriceEur: 27,
    queryES: "Trodat Printy 4913 sello personalizado",
    queryUS: "Trodat Printy 4913 custom rubber stamp",
    relatedSlug: "mejores-sellos-automaticos-personalizados",
  },
  {
    id: "r30",
    mode: "round",
    label: "Ø 30 mm (Redondo Logo / Fidelización)",
    widthMm: 30,
    heightMm: 30,
    maxLines: 3,
    trodatModel: "Trodat Printy 46030",
    colopModel: "Colop Printer R30",
    shinyModel: "Shiny R-532 (32 mm)",
    padCode: "Colop E/R30 · Trodat 6/46030",
    diyPriceEur: 20,
    customLaserPriceEur: 24,
    queryES: "Colop Printer R30 sello redondo personalizado",
    queryUS: "Colop Printer R30 round self inking stamp",
    relatedSlug: "mejores-sellos-automaticos-personalizados",
  },
  {
    id: "r42",
    mode: "round",
    label: "Ø 40–42 mm (Institucional / Ex Libris)",
    widthMm: 42,
    heightMm: 42,
    maxLines: 4,
    trodatModel: "Trodat Printy 4642",
    colopModel: "Colop Printer R40",
    shinyModel: "Shiny R-542",
    padCode: "Trodat 6/4642 · Colop E/R40",
    diyPriceEur: 25,
    customLaserPriceEur: 29,
    queryES: "Trodat Printy 4642 sello redondo 42mm",
    queryUS: "Trodat Printy 4642 round custom stamp",
    relatedSlug: "mejores-sellos-en-seco-relieve-embosser",
  },
  {
    id: "sq40",
    mode: "square",
    label: "40 × 40 mm (Cuadrado QR / Packaging)",
    widthMm: 40,
    heightMm: 40,
    maxLines: 4,
    trodatModel: "Trodat Printy 4924",
    colopModel: "Colop Printer Q43",
    shinyModel: "Shiny S-542",
    padCode: "Trodat 6/4924 · Colop E/Q43",
    diyPriceEur: 26,
    customLaserPriceEur: 30,
    queryES: "Trodat Printy 4924 sello cuadrado personalizado",
    queryUS: "Trodat Printy 4924 square self inking stamp",
    relatedSlug: "mejores-sellos-automaticos-personalizados",
  },
  {
    id: "dater4750",
    mode: "dater",
    label: "41 × 24 mm (Fechador con Placa)",
    widthMm: 41,
    heightMm: 24,
    maxLines: 3,
    trodatModel: "Trodat Printy 4750 / Pro 5430",
    colopModel: "Colop S260 Printer Dater",
    shinyModel: "Shiny S-826D",
    padCode: "Trodat 6/4750/2 (Bicolor) · Colop E/260",
    diyPriceEur: 28,
    customLaserPriceEur: 34,
    queryES: "Trodat Printy 4750 fechador personalizado",
    queryUS: "Trodat Printy 4750 custom date stamp",
    relatedSlug: "mejores-sellos-fechadores-automaticos",
  },
  {
    id: "textile38",
    mode: "textile",
    label: "38 × 14 mm (Textil Ropa Escolar)",
    widthMm: 38,
    heightMm: 14,
    maxLines: 3,
    trodatModel: "Trodat Clothing Marker 4911",
    colopModel: "Colop Marky DIY Kit",
    shinyModel: "Shiny S-882 Textil",
    padCode: "Tinta Textil Indeleble 90°C + Cinta Oscura",
    diyPriceEur: 18,
    customLaserPriceEur: 21,
    queryES: "Colop Marky sello ropa textil niños",
    queryUS: "Colop Marky textile clothing stamp kit",
    relatedSlug: "colop-marky-sello-textil-analisis",
  },
  {
    id: "wax25",
    mode: "wax",
    label: "Ø 25–30 mm (Lacre Bodas / Relieve Seco)",
    widthMm: 30,
    heightMm: 30,
    maxLines: 2,
    trodatModel: "Trodat Ideal Seal 41 mm (Relieve)",
    colopModel: "Kit Cabezal Latón CRASPIRE / J. Herbin",
    shinyModel: "Shiny Embosser EM",
    padCode: "Perlas de cera flexible (3–4 perlas/sello)",
    diyPriceEur: 17,
    customLaserPriceEur: 26,
    queryES: "kit sello lacre personalizado cera bodas",
    queryUS: "custom brass wax seal stamp kit wedding",
    relatedSlug: "mejores-kits-sellos-de-lacre-bodas",
  },
];

const INK_COLORS = [
  { id: "black", label: "Negro Documental", hex: "#100d0c", surfaceBg: "#faf5f2" },
  { id: "cobalt", label: "Azul Corporativo", hex: "#0a2a9c", surfaceBg: "#faf5f2" },
  { id: "red", label: "Rojo Sello / Lacre", hex: "#c8101a", surfaceBg: "#faf5f2" },
  { id: "green", label: "Verde Contable", hex: "#14532d", surfaceBg: "#faf5f2" },
  { id: "violet", label: "Violeta Notarial", hex: "#4c1d95", surfaceBg: "#faf5f2" },
  { id: "gold", label: "Lacre Oro / Relieve", hex: "#8a5a08", surfaceBg: "#f2e7df" },
];

const FONT_FAMILIES: Record<FontStyle, { label: string; css: string }> = {
  sans: { label: "Sans Técnica (Alta nitidez)", css: "var(--font-hanken), Arial, sans-serif" },
  serif: { label: "Serif Clásica (Notarial / Ex Libris)", css: "Georgia, 'Times New Roman', serif" },
  mono: { label: "Monoespaciada (Contable / Fechador)", css: "var(--font-mono), monospace" },
  script: { label: "Editorial Cursiva (Bodas / Lacre)", css: "Georgia, serif" },
};

export default function StampDesignSimulator({
  publishedSlugs = [],
}: {
  publishedSlugs?: string[];
}) {
  const [presetId, setPresetId] = useState<string>("47x18");
  const [line1, setLine1] = useState("ESTUDIO CREATIVO NORTE S.L.");
  const [line2, setLine2] = useState("CIF: B-84920145 · MADRID");
  const [line3, setLine3] = useState("www.misello.top · Tel. 910 000 000");
  const [fontStyle, setFontStyle] = useState<FontStyle>("sans");
  const [borderStyle, setBorderStyle] = useState<BorderStyle>("double");
  const [inkId, setInkId] = useState<string>("cobalt");
  const [monthlyImpressions, setMonthlyImpressions] = useState<number>(350);
  const [unitsNeeded, setUnitsNeeded] = useState<number>(1);

  const preset = useMemo(
    () => PRESETS.find((p) => p.id === presetId) || PRESETS[2],
    [presetId]
  );
  const ink = useMemo(
    () => INK_COLORS.find((c) => c.id === inkId) || INK_COLORS[1],
    [inkId]
  );

  const activeLines = useMemo(() => {
    const raw = [line1.trim(), line2.trim(), line3.trim()].filter(Boolean);
    return raw.slice(0, preset.maxLines);
  }, [line1, line2, line3, preset.maxLines]);

  const diagnostics = useMemo(() => {
    const longest = Math.max(1, ...activeLines.map((l) => l.length));
    const estPt = Math.max(
      5.2,
      Math.min(13.5, (preset.widthMm * 2.15) / longest)
    );
    const crowded = estPt < 7.0 || activeLines.length > preset.maxLines;

    const annualImpressions = monthlyImpressions * 12;
    const padLifespan = preset.mode === "wax" ? 65 : 4000;
    const annualRefillCost =
      preset.mode === "wax"
        ? Math.ceil(annualImpressions / 65) * 9
        : Math.max(0, Math.floor(annualImpressions / padLifespan)) * 6.5;

    const totalLaser = preset.customLaserPriceEur * unitsNeeded + annualRefillCost;
    const totalDiy = preset.diyPriceEur * unitsNeeded + annualRefillCost;
    const costPer1000 =
      annualImpressions > 0 ? (totalLaser / annualImpressions) * 1000 : 0;

    return {
      estPt: estPt.toFixed(1),
      crowded,
      annualImpressions,
      annualRefillCost: annualRefillCost.toFixed(2),
      totalLaser: totalLaser.toFixed(0),
      totalDiy: totalDiy.toFixed(0),
      costPer1000: costPer1000.toFixed(2),
    };
  }, [activeLines, preset, monthlyImpressions, unitsNeeded]);

  const isGuideActive = publishedSlugs.includes(preset.relatedSlug);

  return (
    <section
      id="simulador"
      className="relative z-10 scroll-mt-24 bg-[#100d0c] py-16 text-[#ece0d8] sm:py-24"
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Simulador Interactivo · Medidas Reales y Costos
          </span>
          <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] leading-[0.92] text-white sm:text-6xl">
            Diseña tu sello y calcula el costo real.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/80">
            Visualiza cómo quedará tu texto en milímetros reales, evita que las letras pequeñas se
            empasten, obtén la equivalencia exacta en <strong>Trodat, Colop y Shiny</strong> y
            calcula el costo anual por cada 1.000 impresiones.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="space-y-6 rounded-[2rem] border border-white/12 bg-[#1a1513] p-6 sm:p-8 lg:col-span-6">
            <div>
              <label
                htmlFor="preset-select"
                className="block font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75"
              >
                1. Formato y dimensiones de placa (mm)
              </label>
              <select
                id="preset-select"
                value={presetId}
                onChange={(e) => setPresetId(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/15 bg-[#100d0c] px-4 py-3 text-sm font-bold text-white focus:border-[#c8101a] focus:outline-none"
              >
                {PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75">
                2. Texto de tu sello (máx. {preset.maxLines} líneas recomendadas)
              </p>
              <input
                type="text"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                maxLength={42}
                placeholder="Línea principal (Empresa, Nombre o Monograma)"
                className="w-full rounded-xl border border-white/15 bg-[#100d0c] px-4 py-2.5 text-sm font-bold text-white focus:border-[#c8101a] focus:outline-none"
              />
              {preset.maxLines >= 2 && (
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  maxLength={46}
                  placeholder="Línea 2 (CIF / RUC / Nº Colegiado / Fecha)"
                  className="w-full rounded-xl border border-white/15 bg-[#100d0c] px-4 py-2.5 text-sm text-white focus:border-[#c8101a] focus:outline-none"
                />
              )}
              {preset.maxLines >= 3 && (
                <input
                  type="text"
                  value={line3}
                  onChange={(e) => setLine3(e.target.value)}
                  maxLength={48}
                  placeholder="Línea 3 (Web, Teléfono o Ciudad)"
                  className="w-full rounded-xl border border-white/15 bg-[#100d0c] px-4 py-2.5 text-sm text-white focus:border-[#c8101a] focus:outline-none"
                />
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="font-select"
                  className="block font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75"
                >
                  3. Tipografía
                </label>
                <select
                  id="font-select"
                  value={fontStyle}
                  onChange={(e) => setFontStyle(e.target.value as FontStyle)}
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#100d0c] px-3.5 py-2.5 text-xs font-bold text-white"
                >
                  {(Object.keys(FONT_FAMILIES) as FontStyle[]).map((k) => (
                    <option key={k} value={k}>
                      {FONT_FAMILIES[k].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="border-select"
                  className="block font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75"
                >
                  4. Marco / Filete
                </label>
                <select
                  id="border-select"
                  value={borderStyle}
                  onChange={(e) => setBorderStyle(e.target.value as BorderStyle)}
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#100d0c] px-3.5 py-2.5 text-xs font-bold text-white"
                >
                  <option value="double">Doble filete oficial</option>
                  <option value="single">Marco simple limpio</option>
                  <option value="dashed">Borde punteado artesanal</option>
                  <option value="none">Sin marco (solo texto)</option>
                </select>
              </div>
            </div>

            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75">
                5. Color de tinta o lacre
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {INK_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setInkId(c.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                      inkId === c.id
                        ? "border-white bg-white text-[#100d0c]"
                        : "border-white/15 bg-[#100d0c] text-[#ece0d8] hover:border-white/40"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/20"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#ece0d8]/75">Estampaciones / mes</span>
                  <span className="font-mono text-white">{monthlyImpressions}</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={2500}
                  step={50}
                  value={monthlyImpressions}
                  onChange={(e) => setMonthlyImpressions(Number(e.target.value))}
                  className="mt-2 w-full accent-[#c8101a]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#ece0d8]/75">Sellos a personalizar</span>
                  <span className="font-mono text-white">{unitsNeeded} ud.</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={unitsNeeded}
                  onChange={(e) => setUnitsNeeded(Number(e.target.value))}
                  className="mt-2 w-full accent-[#c8101a]"
                />
              </div>
            </div>
          </div>

          {/* Right Live Preview & Cost Calculation */}
          <div className="flex flex-col justify-between space-y-6 rounded-[2rem] border border-white/12 bg-[#ece0d8] p-6 text-[#100d0c] sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]/65">
                  Vista previa a escala · {preset.widthMm} × {preset.heightMm} mm
                </span>
                <span
                  className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
                    diagnostics.crowded
                      ? "bg-[#c8101a]/15 text-[#c8101a]"
                      : "bg-emerald-900/12 text-emerald-900"
                  }`}
                >
                  {diagnostics.crowded
                    ? `⚠ Letra justa (~${diagnostics.estPt} pt)`
                    : `✓ Nitidez óptima (~${diagnostics.estPt} pt)`}
                </span>
              </div>

              {/* Stamp Visual Preview Canvas */}
              <div
                className="mt-4 flex min-h-[220px] items-center justify-center rounded-3xl border border-[#100d0c]/12 p-6 shadow-inner"
                style={{ backgroundColor: ink.surfaceBg }}
              >
                {preset.mode === "round" || preset.mode === "wax" ? (
                  <svg viewBox="0 0 260 260" className="h-52 w-52">
                    {preset.mode === "wax" && (
                      <circle cx="130" cy="130" r="118" fill={ink.hex} opacity="0.92" />
                    )}
                    {borderStyle !== "none" && (
                      <circle
                        cx="130"
                        cy="130"
                        r={preset.mode === "wax" ? 98 : 112}
                        fill="none"
                        stroke={preset.mode === "wax" ? "#ece0d8" : ink.hex}
                        strokeWidth={borderStyle === "double" ? 4.5 : 3}
                        strokeDasharray={borderStyle === "dashed" ? "8 5" : undefined}
                      />
                    )}
                    {borderStyle === "double" && (
                      <circle
                        cx="130"
                        cy="130"
                        r={preset.mode === "wax" ? 86 : 100}
                        fill="none"
                        stroke={preset.mode === "wax" ? "#ece0d8" : ink.hex}
                        strokeWidth="1.8"
                      />
                    )}
                    <text
                      x="130"
                      y="118"
                      textAnchor="middle"
                      fill={preset.mode === "wax" ? "#ece0d8" : ink.hex}
                      style={{
                        fontFamily: FONT_FAMILIES[fontStyle].css,
                        fontStyle: fontStyle === "script" ? "italic" : "normal",
                        fontWeight: 900,
                        fontSize: "15px",
                      }}
                    >
                      {(activeLines[0] || "MI SELLO").slice(0, 22)}
                    </text>
                    {activeLines[1] && (
                      <text
                        x="130"
                        y="142"
                        textAnchor="middle"
                        fill={preset.mode === "wax" ? "#ece0d8" : ink.hex}
                        style={{
                          fontFamily: FONT_FAMILIES[fontStyle].css,
                          fontWeight: 700,
                          fontSize: "11px",
                        }}
                      >
                        {activeLines[1].slice(0, 24)}
                      </text>
                    )}
                    {activeLines[2] && preset.mode !== "wax" && (
                      <text
                        x="130"
                        y="164"
                        textAnchor="middle"
                        fill={ink.hex}
                        style={{
                          fontFamily: FONT_FAMILIES[fontStyle].css,
                          fontWeight: 600,
                          fontSize: "10px",
                        }}
                      >
                        {activeLines[2].slice(0, 24)}
                      </text>
                    )}
                  </svg>
                ) : (
                  <div
                    className="w-full max-w-[410px] rounded-lg px-5 py-4 text-center transition-all"
                    style={{
                      color: ink.hex,
                      borderColor: ink.hex,
                      borderWidth:
                        borderStyle === "none" ? 0 : borderStyle === "double" ? 4 : 2.5,
                      borderStyle:
                        borderStyle === "double"
                          ? "double"
                          : borderStyle === "dashed"
                            ? "dashed"
                            : "solid",
                      fontFamily: FONT_FAMILIES[fontStyle].css,
                      fontStyle: fontStyle === "script" ? "italic" : "normal",
                      transform: "rotate(-1.2deg)",
                    }}
                  >
                    <p className="text-lg font-black tracking-tight leading-tight">
                      {activeLines[0] || "TU EMPRESA S.L."}
                    </p>
                    {preset.mode === "dater" && (
                      <p className="my-1.5 inline-block rounded bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-sm font-black tracking-widest text-[#c8101a]">
                        28 DIC 2026
                      </p>
                    )}
                    {activeLines.slice(1).map((ln, idx) => (
                      <p key={idx} className="mt-1 text-xs font-bold tracking-tight opacity-90">
                        {ln}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {diagnostics.crowded && (
                <p className="mt-3 rounded-xl bg-[#c8101a]/10 px-4 py-2.5 text-xs font-bold text-[#c8101a]">
                  Consejo técnico: con textos por debajo de 7 pt en caucho la tinta puede
                  empastarse. Sube a una placa mayor (ej. 47×18 mm o 58×22 mm) o abrevia una línea.
                </p>
              )}

              {/* Equivalent Models & Cost Cards */}
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-white p-3.5 border border-[#100d0c]/10">
                  <p className="font-mono text-[10px] uppercase text-[#100d0c]/60">
                    Trodat / Colop / Shiny
                  </p>
                  <p className="mt-1 text-xs font-black text-[#100d0c]">{preset.trodatModel}</p>
                  <p className="text-[11px] text-[#100d0c]/70">
                    {preset.colopModel} · {preset.shinyModel}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3.5 border border-[#100d0c]/10">
                  <p className="font-mono text-[10px] uppercase text-[#100d0c]/60">
                    Costo Año 1 (Láser vs DIY)
                  </p>
                  <p className="mt-1 text-lg font-black text-[#c8101a]">
                    {diagnostics.totalLaser} €/$
                  </p>
                  <p className="text-[11px] text-[#100d0c]/70">
                    Kit DIY imprentilla: ~{diagnostics.totalDiy} €/$
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3.5 border border-[#100d0c]/10">
                  <p className="font-mono text-[10px] uppercase text-[#100d0c]/60">
                    Coste / 1.000 huellas
                  </p>
                  <p className="mt-1 text-lg font-black text-[#0a2a9c]">
                    {diagnostics.costPer1000} €/$
                  </p>
                  <p className="text-[11px] text-[#100d0c]/70 truncate" title={preset.padCode}>
                    {preset.padCode}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/12 pt-5">
              <AmazonButton
                queryES={preset.queryES}
                queryUS={preset.queryUS}
                label={`Comprar ${preset.trodatModel.split(" ")[0]} en Amazon`}
              />
              <div className="flex flex-wrap items-center gap-3 text-xs font-black">
                {isGuideActive && (
                  <Link
                    href={`/${preset.relatedSlug}/`}
                    className="text-[#0a2a9c] underline underline-offset-4 hover:text-[#c8101a]"
                  >
                    Leer análisis completo →
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() =>
                    openStampChat(
                      `Necesito un sello de ${preset.widthMm}x${preset.heightMm} mm (${preset.trodatModel}) para ~${monthlyImpressions} usos al mes. ¿Qué modelo y tinta me recomiendas?`
                    )
                  }
                  className="text-[#100d0c] underline underline-offset-4 hover:text-[#c8101a]"
                >
                  Consultar al Asesor IA
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
