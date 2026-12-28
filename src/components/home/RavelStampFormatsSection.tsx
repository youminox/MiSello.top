"use client";

import { useEffect, useRef } from "react";
import { scrollToSimulator } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelStampFormatsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="formatos" ref={sectionRef}>
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="formatos-inner">
        <h2 className="ravel-h" style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}>
          Dos mundos.
          <br />
          Una impresión perfecta.
        </h2>

        {/* Row 1: Oficina y Negocio (#oficina) */}
        <article id="oficina" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de sello automático de oficina con carcasa ergonómica, ventana de índice y huella azul cobalto sobre documento"
            >
              {/* Paper sheet */}
              <rect x="64" y="388" width="472" height="148" rx="18" fill="#faf5f2" stroke="#100d0c" strokeWidth="4" />
              {/* Blue stamp impression on paper */}
              <rect x="136" y="424" width="328" height="78" rx="8" fill="none" stroke="#0a2a9c" strokeWidth="4" />
              <rect x="146" y="434" width="308" height="58" rx="4" fill="none" stroke="#0a2a9c" strokeWidth="1.8" strokeDasharray="6 4" />
              <rect x="190" y="450" width="220" height="10" rx="3" fill="#0a2a9c" />
              <rect x="218" y="470" width="164" height="7" rx="3" fill="#0a2a9c" opacity="0.8" />

              {/* Self-inking stamp body (Trodat / Colop archetype) */}
              <rect x="148" y="76" width="304" height="164" rx="34" fill="#151211" stroke="#100d0c" strokeWidth="4" />
              {/* Index window */}
              <rect x="194" y="106" width="212" height="62" rx="12" fill="#ece0d8" />
              <rect x="220" y="124" width="160" height="10" rx="3" fill="#100d0c" />
              <rect x="242" y="144" width="116" height="7" rx="3" fill="#0a2a9c" />
              {/* Red lock button */}
              <rect x="258" y="186" width="84" height="26" rx="13" fill="#c8101a" />

              {/* Lower positioning frame & ink pad slot */}
              <rect x="172" y="240" width="256" height="134" rx="18" fill="#26201e" stroke="#100d0c" strokeWidth="4" />
              <rect x="192" y="256" width="216" height="28" rx="8" fill="#0a2a9c" />
              <rect x="198" y="302" width="204" height="54" rx="8" fill="#ece0d8" opacity="0.22" />
              {/* Alignment ticks */}
              <line x1="300" y1="358" x2="300" y2="378" stroke="#c8101a" strokeWidth="4" />
            </svg>
          </div>

          <div className="row-copy">
            <h3>Oficina y Negocio.</h3>
            <p>
              Sellos automáticos Trodat, Colop y Shiny, fechadores con placa personalizada,
              numeradores metálicos y recambios exactos para facturas, clínicas, logística y
              packaging profesional.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <button type="button" onClick={scrollToSimulator} className="btn">
                Simular mi medida
              </button>
              <a href="/categoria/sellos-automaticos-oficina/" className="more">
                Ver sellos automáticos
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: Lacre, Relieve y Creatividad (#artesanal) */}
        <article id="artesanal" className="row">
          <div
            ref={visual2Ref}
            className="row-visual row-artesanal-visual"
            style={{ order: 2 }}
          >
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de sello de lacre con mango de madera, matriz de latón grabado y sello de cera roja sobre sobre de boda"
            >
              {/* Cream wedding envelope */}
              <rect x="74" y="246" width="452" height="278" rx="22" fill="#faf5f2" stroke="#100d0c" strokeWidth="4" />
              <path d="M80 256 L300 404 L520 256" fill="none" stroke="#d3bfb0" strokeWidth="5" strokeLinejoin="round" />

              {/* Crimson wax seal pool with inner ring */}
              <circle cx="300" cy="396" r="76" fill="#c8101a" />
              <circle cx="300" cy="396" r="56" fill="none" stroke="#7d070d" strokeWidth="5" />
              <circle cx="300" cy="396" r="40" fill="none" stroke="#ece0d8" strokeWidth="2.5" strokeDasharray="5 4" />
              <circle cx="300" cy="396" r="14" fill="#7d070d" />

              {/* Brass wax stamp handle hovering above */}
              <path
                d="M276 88 C276 62 324 62 324 88 L314 218 L286 218 Z"
                fill="#7a4a00"
                stroke="#100d0c"
                strokeWidth="4"
              />
              {/* Brass die head */}
              <rect x="266" y="216" width="68" height="36" rx="10" fill="#d9a23b" stroke="#100d0c" strokeWidth="4" />
              <ellipse cx="300" cy="252" rx="46" ry="14" fill="#b88122" stroke="#100d0c" strokeWidth="4" />

              {/* Gold foil scalloped sticker on top right */}
              <circle cx="468" cy="164" r="48" fill="#d9a23b" stroke="#7a4a00" strokeWidth="4" />
              <circle cx="468" cy="164" r="34" fill="none" stroke="#faf5f2" strokeWidth="2.5" />
            </svg>
          </div>

          <div
            className="row-copy row-artesanal-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>Lacre y Relieve.</h3>
            <p>
              Kits de cera flexible J. Herbin y CRASPIRE, pistolas de lacre para bodas, tenazas de
              relieve en seco Trodat Ideal Seal, Ex Libris y tintas StazOn o Distress para
              scrapbooking y manualidades.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <a href="/categoria/sellos-de-lacre/" className="more">
                Explorar sellos de lacre
              </a>
              <a href="/categoria/relieve-seco-y-ex-libris/" className="more">
                Relieve en seco y Ex Libris
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
