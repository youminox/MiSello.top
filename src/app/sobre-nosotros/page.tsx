import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial | ${SITE_DOMAIN}`,
  description: `Cómo investigamos, medimos y evaluamos sellos automáticos, fechadores, numeradores, tintas y kits de lacre en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <div className="rounded-[2rem] bg-[#100d0c] p-7 text-[#ece0d8] sm:p-10">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Metodología Editorial E-E-A-T
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Cómo Investigamos y Evaluamos en {SITE_DOMAIN}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#ece0d8]/80">
            Rigor técnico sobre milímetros de placa, códigos de recambio oficiales, química de
            tintas y durabilidad mecánica real.
          </p>
        </div>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9">
          <h2 className="text-2xl font-black text-[#100d0c]">Nuestra Misión Editorial</h2>
          <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
            {SITE_DOMAIN} es una publicación independiente propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-black text-[#c8101a] underline"
            >
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), creada para ofrecer guías prácticas, simuladores de diseño y
            comparativas transparentes sobre sellos personalizados, estampado corporativo y
            manualidades en español.
          </p>

          <h2 className="pt-2 text-2xl font-black text-[#100d0c]">
            Los 5 Criterios de Evaluación de Productos
          </h2>
          <ul className="space-y-2.5 text-[15.5px] leading-relaxed text-[#100d0c]/85">
            <li>
              <strong>1. Precisión dimensional y ergonomía:</strong> contrastamos siempre las medidas
              reales del área de impresión (mm) y el número máximo de líneas legibles sin empaste.
            </li>
            <li>
              <strong>2. Disponibilidad real de recambios:</strong> verificamos que cada carcasa
              recomendada tenga cartuchos de almohadilla de fácil reposición en Amazon España y
              Amazon USA/Latinoamérica.
            </li>
            <li>
              <strong>3. Química de tinta y superficie:</strong> distinguimos con precisión entre
              tintas base agua (papel), solventes (plástico/metal/vidrio), textiles (algodón) y
              grado alimentario.
            </li>
            <li>
              <strong>4. Costo total de propiedad:</strong> calculamos el rendimiento real por cada
              mil impresiones y comparamos kits DIY componibles frente a placas grabadas por láser.
            </li>
            <li>
              <strong>5. Independencia comercial:</strong> ninguna marca paga por aparecer en
              nuestros rankings. Nuestros ingresos provienen exclusivamente de comisiones de
              afiliado de Amazon y publicidad contextual.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
