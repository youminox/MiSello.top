import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Términos y Condiciones de Uso | ${SITE_DOMAIN}`,
  description: `Condiciones generales de acceso, uso del simulador y contenido editorial de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] bg-[#100d0c] p-7 text-[#ece0d8] sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Términos y Condiciones
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/80">
            Condiciones aplicables al uso de {SITE_DOMAIN}
          </p>
        </div>

        <div className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[15.5px] leading-relaxed text-[#100d0c]/85 sm:p-9">
          <h2 className="text-xl font-black text-[#100d0c]">1. Aceptación y Titularidad</h2>
          <p>
            El acceso y navegación por <strong>{SITE_DOMAIN}</strong> implica la aceptación de
            estos Términos y Condiciones. La web pertenece a{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en {LEGAL_OWNER.address} ({LEGAL_OWNER.email}).
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">
            2. Carácter Informativo del Simulador y las Guías
          </h2>
          <p>
            Las medidas, presupuestos estimados, cálculos de costo por estampación y fichas
            comparativas mostradas en {SITE_DOMAIN} tienen carácter orientativo y divulgativo. Antes
            de encargar un grabado definitivo o adquirir consumibles, verifica siempre las
            especificaciones vigentes en la ficha oficial del fabricante o vendedor en Amazon.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">3. Propiedad Intelectual</h2>
          <p>
            Todos los textos, diseños, simuladores, fotografías generadas y código fuente propios de{" "}
            {SITE_DOMAIN} están protegidos por la normativa de propiedad intelectual. Las marcas
            comerciales citadas (Trodat, Colop, Shiny, Reiner, Noris, Tsukineko, Ranger, J. Herbin,
            Silhouette, entre otras) pertenecen a sus respectivos titulares y se mencionan únicamente
            con fines informativos y comparativos.
          </p>
        </div>
      </div>
    </section>
  );
}
