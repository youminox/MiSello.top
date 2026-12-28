import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `CARLOS EDEN LINGAN BORJA (Charlie Lingan) — Propietario de ${SITE_DOMAIN}`,
  description:
    "Conoce a CARLOS EDEN LINGAN BORJA (Charlie Lingan), propietario legal, fundador y responsable editorial de MiSello.top, nuestra misión, trayectoria empresarial y contacto directo.",
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
};

export default function CarlosEdenLinganBorjaPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: "Charlie Lingan",
      jobTitle: "Fundador, Propietario Legal y Responsable Editorial",
      email: LEGAL_OWNER.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lima",
        addressCountry: "PE",
      },
      sameAs: ["https://charlielingan.com"],
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="pb-20 pt-28 sm:pt-32">
        <div className="wrap max-w-4xl space-y-8">
          <div className="rounded-[2.25rem] bg-[#100d0c] p-7 text-[#ece0d8] shadow-lg sm:p-11">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Transparencia Editorial · Propietario Legal
            </span>
            <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
              {LEGAL_OWNER.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/85">
              Fundador, propietario legal y responsable editorial de <strong>{SITE_DOMAIN}</strong>,
              domiciliado en {LEGAL_OWNER.address}. Esta página acredita con plena transparencia la
              titularidad del sitio conforme a las directrices de calidad E-E-A-T de Google, los
              estándares de revisión de Google AdSense y el Acuerdo Operativo de Amazon Afiliados.
            </p>
          </div>

          <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 shadow-sm sm:p-9">
            <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
              Por qué Charlie Lingan creó {SITE_DOMAIN}
            </h2>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Soy <strong>{LEGAL_OWNER.name}</strong> (conocido en internet como{" "}
              <strong>Charlie Lingan</strong>) y creé <strong>{SITE_DOMAIN}</strong> con un objetivo
              claro y práctico: ayudar a emprendedores, empresas, profesionales colegiados y
              aficionados a las manualidades a elegir el sello correcto, la tinta adecuada para cada
              superficie y el equipo de personalización más rentable sin cometer errores costosos.
            </p>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Quien compra su primer sello automático de empresa, un fechador, un sello textil para
              el colegio o un kit de lacre para bodas suele toparse con dudas muy concretas: qué
              medida en milímetros evita que las letras se empasten, qué código de almohadilla de
              recambio corresponde a cada carcasa Trodat, Colop o Shiny, o qué tinta seca de verdad
              sobre plástico y tela. Por eso construimos nuestro simulador interactivo y guías
              comparativas honestas pensadas para resolver esas dudas de forma directa.
            </p>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Puedes conocer más sobre mi trabajo digital, publicaciones y trayectoria profesional en
              mi sitio web oficial{" "}
              <a
                href="https://charlielingan.com"
                className="font-black text-[#c8101a] underline decoration-[#c8101a]/60 decoration-2 underline-offset-4 hover:text-[#100d0c]"
              >
                charlielingan.com
              </a>
              .
            </p>
          </div>

          <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 shadow-sm sm:p-9">
            <h2 className="text-2xl font-black tracking-tight text-[#100d0c]">
              Trayectoria y Respaldo Empresarial
            </h2>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Mi labor editorial y el desarrollo de plataformas especializadas de compra informada
              cuentan con respaldo operativo real en comercio electrónico y gestión empresarial a
              través de iniciativas propias:
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-[#100d0c]/12 bg-[#f5ede8] p-5">
                <p className="text-lg font-black text-[#100d0c]">You Minox</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">
                  Proyecto enfocado en comercio electrónico especializado, desarrollo de marca y
                  atención cercana al cliente final.
                </p>
              </div>
              <div className="rounded-3xl border border-[#100d0c]/12 bg-[#f5ede8] p-5">
                <p className="text-lg font-black text-[#100d0c]">Venzzio</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">
                  Iniciativa comercial orientada a experiencia digital, selección curada de catálogo
                  y crecimiento orgánico sostenible.
                </p>
              </div>
              <div className="rounded-3xl border border-[#100d0c]/12 bg-[#f5ede8] p-5">
                <p className="text-lg font-black text-[#100d0c]">Proflimsa</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">
                  Operación empresarial vinculada a gestión de suministros técnicos, logística y
                  estándares profesionales de servicio.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-[#f5ede8] p-7 sm:p-9">
            <h2 className="text-2xl font-black tracking-tight text-[#100d0c]">
              Contacto Directo con el Propietario
            </h2>
            <p className="text-[16px] leading-relaxed text-[#100d0c]/85">
              Si tienes dudas sobre alguna comparativa de sellos, consultas editoriales, sugerencias
              de modelos para analizar o asuntos legales y de privacidad, puedes escribirme
              directamente a{" "}
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="font-black text-[#0a2a9c] underline decoration-2 underline-offset-4 hover:text-[#c8101a]"
              >
                {LEGAL_OWNER.email}
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-sm font-black">
              <Link href="/simulador/" className="text-[#c8101a] underline underline-offset-4">
                Abrir Simulador de Sellos →
              </Link>
              <Link href="/sobre-nosotros/" className="text-[#100d0c] underline underline-offset-4">
                Ver Metodología Editorial →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
