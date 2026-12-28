import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon | ${SITE_DOMAIN}`,
  description: `Información legal sobre la participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon España y Amazon USA/Latinoamérica.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] bg-[#100d0c] p-7 text-[#ece0d8] sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Aviso de Afiliados de Amazon
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/80">
            Cumplimiento del Acuerdo Operativo del Programa de Afiliados de Amazon.
          </p>
        </div>

        <div className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[15.5px] leading-relaxed text-[#100d0c]/85 sm:p-9">
          <p>
            <strong>En calidad de Afiliado de Amazon, {SITE_DOMAIN} obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong>
          </p>
          <p>
            {SITE_DOMAIN}, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            (domiciliado en {LEGAL_OWNER.address}, correo{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
              {LEGAL_OWNER.email}
            </a>
            ), participa en el Programa de Afiliados de Amazon EU (Amazon.es) y Amazon Services LLC
            Associates Program (Amazon.com).
          </p>
          <p>
            Cuando haces clic en un enlace comercial hacia Amazon desde nuestras comparativas o
            desde el simulador interactivo, se incluye nuestro identificador de afiliado con el
            atributo técnico <code>rel=&quot;nofollow sponsored&quot;</code>. El precio final que
            pagas en Amazon es exactamente el mismo que si accedieras directamente, sin ningún
            recargo adicional.
          </p>
          <p>
            Los precios, disponibilidad y condiciones de envío que aparecen en nuestras guías son
            orientativos; prevalece siempre la información vigente en la ficha oficial del producto
            en Amazon al momento de la compra.
          </p>
        </div>
      </div>
    </section>
  );
}
