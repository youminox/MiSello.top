import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto | ${SITE_DOMAIN}`,
  description: `Datos identificativos del titular legal de ${SITE_DOMAIN} y canales oficiales de contacto.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] bg-[#100d0c] p-7 text-[#ece0d8] sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Aviso Legal y Contacto
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/80">
            Información identificativa oficial de {SITE_DOMAIN}
          </p>
        </div>

        <div className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[15.5px] leading-relaxed text-[#100d0c]/85 sm:p-9">
          <ul className="space-y-2">
            <li>
              <strong>Dominio web:</strong> {SITE_DOMAIN} ({SITE_URL})
            </li>
            <li>
              <strong>Titular y Propietario Legal:</strong>{" "}
              <Link
                href="/carlos-eden-lingan-borja/"
                className="font-bold text-[#c8101a] underline"
              >
                {LEGAL_OWNER.name}
              </Link>
            </li>
            <li>
              <strong>Domicilio:</strong> {LEGAL_OWNER.address}
            </li>
            <li>
              <strong>Correo electrónico de contacto:</strong>{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#0a2a9c] underline">
                {LEGAL_OWNER.email}
              </a>
            </li>
          </ul>
          <p className="pt-2">
            Para consultas editoriales, correcciones técnicas sobre modelos de sellos, colaboraciones
            o notificaciones legales, escríbenos directamente a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
