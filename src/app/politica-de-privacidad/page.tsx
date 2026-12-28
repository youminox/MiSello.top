import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Política de Privacidad | ${SITE_DOMAIN}`,
  description: `Política de privacidad, tratamiento de datos, cookies, chat interactivo y publicidad de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PrivacidadPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-[2rem] bg-[#100d0c] p-7 text-[#ece0d8] sm:p-10">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Política de Privacidad
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/80">
            Titular: {LEGAL_OWNER.name} · {LEGAL_OWNER.address}
          </p>
        </div>

        <div className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[15.5px] leading-relaxed text-[#100d0c]/85 sm:p-9">
          <h2 className="text-xl font-black text-[#100d0c]">1. Responsable del Tratamiento</h2>
          <p>
            El sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en {LEGAL_OWNER.address}, con correo electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">2. Datos Recopilados y Finalidad</h2>
          <p>
            {SITE_DOMAIN} no requiere registro de usuario para utilizar el simulador interactivo ni
            para consultar nuestras guías. Guardamos únicamente en almacenamiento local de tu
            navegador (<code>localStorage</code>) tu preferencia de tienda Amazon (España o
            USA/Latam) y un identificador anónimo de sesión si decides utilizar nuestro chat de
            asistencia técnica, con el único fin de responder tus consultas y mejorar la precisión
            editorial.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">
            3. Publicidad (Google AdSense) y Enlaces de Afiliados
          </h2>
          <p>
            Este sitio utiliza Google AdSense para mostrar anuncios relevantes y enlaces de
            afiliados hacia Amazon. Terceros proveedores, incluido Google, utilizan cookies para
            publicar anuncios en función de visitas anteriores del usuario. Puedes inhabilitar la
            publicidad personalizada desde la configuración de anuncios de Google.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">4. Derechos del Usuario</h2>
          <p>
            Puedes ejercer en cualquier momento tus derechos de acceso, rectificación, supresión u
            oposición enviando un correo electrónico a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
              {LEGAL_OWNER.email}
            </a>{" "}
            indicando en el asunto &quot;Privacidad {SITE_DOMAIN}&quot;.
          </p>
        </div>
      </div>
    </section>
  );
}
