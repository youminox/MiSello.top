import Link from "next/link";

export default function NotFound() {
  return (
    <section className="pb-24 pt-36">
      <div className="wrap max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-[#c8101a] px-4 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
          Error 404
        </span>
        <h1 className="ravel-h mt-5 text-5xl sm:text-7xl">Página no encontrada.</h1>
        <p className="mt-5 text-base leading-relaxed text-[#100d0c]/75">
          Esta dirección no existe o fue movida. Puedes diseñar tu sello en el simulador interactivo
          o explorar nuestras comparativas de sellos automáticos, fechadores, tintas y lacre.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/" className="btn">
            Volver a Inicio
          </Link>
          <Link href="/simulador/" className="more">
            Abrir Simulador de Sellos
          </Link>
        </div>
      </div>
    </section>
  );
}
