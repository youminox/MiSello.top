# MiSello.top

Guía independiente en español especializada en sellos personalizados y estampado para emprendedores, empresas, profesionales colegiados y aficionados a las manualidades. Incluye una portada interactiva adaptada de **Ravel Scroll Film** al mundo del sello (escenario fijado `700svh` a 60fps con curva cúbica monótona de Hermite, riel rotatorio de lacre rojo y trazo continuo auto-dibujable), un **Simulador Interactivo de Sellos y Calculadora de Costos** (`/simulador/` y `#simulador`) y **300 artículos SEO verificados** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa estricta `server-only`).
- **Simulador Interactivo (`/simulador/` y Home `#simulador`):** previsualiza diseños de sellos en milímetros reales (rectangulares, redondos, cuadrados QR, fechadores, textiles y lacre/relieve), valida nitidez tipográfica en puntos (`pt`), asigna la carcasa equivalente de Trodat/Colop/Shiny y calcula el costo real de personalización y recambios por cada 1.000 impresiones.
- **300 Artículos Únicos (0% Canibalización · 8 Especialidades):**
  - **160 artículos transaccionales** (`16 top-ranking`, `74 single-product`, `38 product-type`, `14 brand`, `18 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **140 artículos informativos** basados en tendencias reales de búsqueda (diseño de QR y logotipos, recarga y limpieza, sellado de vasos PET/bolsas Kraft, ropa escolar, técnicas de lacre para bodas, Ex Libris, embossing caliente, fotopolímero, grabado láser y carvado) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías editoriales realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **60 artículos activos el Día 1 (20%)** + **240 artículos en bóveda (80%)** liberándose automáticamente a **2 artículos diarios (60/mes = 20% mensual)** durante 120 días consecutivos en orden Round-Robin entre los 8 clusters (`1 transaccional + 1 informativo` de clusters distintos cada día).
- **Chat IA en Español (`gpt-4o-mini`):** conectado a Supabase (`misello-chat`) y gestionable desde `charlielingan.com/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página oficial del propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario ISR de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 300 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (300 artículos, 20 WebP `< 100 KB`, Amazon, AdSense, Footer, `/carlos-eden-lingan-borja/`, GSC y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope duro de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
