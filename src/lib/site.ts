export const SITE_DOMAIN = "MiSello.top";
export const SITE_NAME = "Mi Sello";
export const SITE_URL = "https://misello.top";
export const SITE_TAGLINE =
  "Simulador de Sellos Personalizados, Comparativas y Guías de Estampado";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const LAUNCH_DATE_ISO = "2026-12-28";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
  domain: SITE_DOMAIN,
  url: SITE_URL,
};

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  accent: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "sellos-automaticos-oficina",
    name: "Sellos Automáticos de Oficina y Empresa",
    shortName: "Sellos Automáticos",
    icon: "🖋️",
    badge: "Trodat Printy · Trodat Professional · Colop Printer · Shiny S-800 · Imprentillas",
    accent: "#c8101a",
    description:
      "Análisis detallados, rankings y duelos de sellos autoentintables rectangulares, redondos, cuadrados QR, metálicos de uso intensivo y kits DIY de imprentilla para empresas, autónomos y despachos.",
    seoTitle: "Sellos Automáticos Personalizados para Empresa y Oficina (Trodat, Colop, Shiny)",
    seoDescription:
      "Compara Trodat Printy 4911, 4912, 4913, 4642, Trodat Professional 5204, Colop Printer 20/30/40, Colop Expert, Shiny S-842/S-843 e imprentillas Typo en Amazon.",
  },
  {
    id: "fechadores-y-numeradores",
    name: "Fechadores, Numeradores y Foliadores",
    shortName: "Fechadores y Numeradores",
    icon: "📅",
    badge: "Trodat 4810/4750/5460 · Colop S120/S260 · Reiner B6K · KW-Trio · Shiny S-300",
    accent: "#0a2a9c",
    description:
      "Fechadores automáticos compactos, fechadores con placa personalizada y fórmulas comerciales, más numeradores y foliadores metálicos correlativos para contabilidad, almacén, archivos y notarías.",
    seoTitle: "Sellos Fechadores Automáticos y Numeradores Metálicos Foliadores",
    seoDescription:
      "Analizamos Trodat Printy 4810, 4817, 4750, Professional 5430/5460, Colop S120 y S260, Shiny S-300, Reiner B6K, KW-Trio 20600 y Deli 7506.",
  },
  {
    id: "sellos-textiles-y-portatiles",
    name: "Sellos Textiles, Escolares, Sanidad y Digitales",
    shortName: "Textiles y Digitales",
    icon: "👕",
    badge: "Colop Marky · Trodat Textil · Mine Stamp · Colop e-mark · Guard Your ID",
    accent: "#7a4a00",
    description:
      "Sellos con tinta textil indeleble para marcar ropa infantil y uniformes escolares, sellos de bolsillo para personal sanitario, rodillos ocultadores de privacidad RGPD e impresoras/sellos electrónicos portátiles.",
    seoTitle: "Sellos Textiles para Ropa Escolar, Bolsillo Sanitario y Sellos Digitales e-mark",
    seoDescription:
      "Compara Colop Marky, Trodat Clothing Marker, Mine Stamp, Colop e-mark y e-mark go, Evebot PrintPods, Plus Japan Guard Your ID y Trodat ID Protector.",
  },
  {
    id: "tintas-y-almohadillas",
    name: "Tintas, Almohadillas y Recambios Técnicos",
    shortName: "Tintas y Almohadillas",
    icon: "🧪",
    badge: "Trodat 7011 · Colop 801 · Noris 191/196/117 · StazOn · Recambios 6/4912 y E/30",
    accent: "#100d0c",
    description:
      "Tintas documentales base agua, tintas de secado rápido e industriales para plástico, vidrio, metal, tela y grado alimentario, tampones de sobremesa, recambios oficiales y tintas UV invisibles.",
    seoTitle: "Tintas para Sellos, Tintas Indelebles Noris/StazOn y Recambios de Almohadilla",
    seoDescription:
      "Guías y comparativas de Trodat 7011, Colop 801, Pelikan 84, Tsukineko StazOn, Noris Color 191/196/110S/117, tinta UV y almohadillas de recambio Trodat y Colop.",
  },
  {
    id: "sellos-de-lacre",
    name: "Sellos de Lacre, Cera y Papelería de Bodas",
    shortName: "Sellos de Lacre",
    icon: "🕯️",
    badge: "J. Herbin · CRASPIRE · Spellbinders · Pistolas de Lacre · Perlas Flexibles",
    accent: "#c8101a",
    description:
      "Kits completos de lacre con horno y cuchara, barras tradicionales y cera flexible resistente al correo postal, pistolas de baja temperatura para bodas, cabezales de latón y accesorios de producción en serie.",
    seoTitle: "Sellos de Lacre para Bodas, Kits Completos, Pistolas de Cera y Perlas",
    seoDescription:
      "Compara kits de lacre CRASPIRE, Spellbinders y Manuscript, cera flexible J. Herbin, pistolas de baja temperatura, calentadores eléctricos y técnicas para invitaciones.",
  },
  {
    id: "relieve-seco-y-ex-libris",
    name: "Sellos en Seco (Relieve), Ex Libris y Packaging",
    shortName: "Relieve y Ex Libris",
    icon: "📚",
    badge: "Trodat Ideal Seal · Shiny Embosser · Ex Libris · Bolsas Kraft · Jabones",
    accent: "#7a4a00",
    description:
      "Tenazas y prensas de sello en seco sin tinta para libros, certificados y bodas, etiquetas doradas dentadas, sellos Ex Libris personalizados, sellos grandes tipo cuna para cajas Kraft y sellos para jabones o cerámica.",
    seoTitle: "Sellos en Seco (Embosser), Sellos Ex Libris para Libros y Packaging Kraft",
    seoDescription:
      "Analizamos Trodat Ideal Seal, Shiny Embosser, Colop Embosser, etiquetas foil doradas, sellos Ex Libris, sellos gigantes para cajas/bolsas Kraft y sellos para jabones.",
  },
  {
    id: "estampado-creativo-y-scrapbooking",
    name: "Estampado Creativo y Scrapbooking",
    shortName: "Scrapbooking y Craft",
    icon: "🎨",
    badge: "MISTI · Tim Holtz · Vaessen Stamp Easy · VersaFine Clair · Distress Oxide",
    accent: "#0a2a9c",
    description:
      "Plataformas magnéticas de estampación repetible, tintas artísticas pigmento y óxido, polvos y pistolas de embossing en caliente, bloques acrílicos con cuadrícula y limpieza profesional de clear stamps.",
    seoTitle: "Plataformas de Estampación, Tintas Distress/VersaFine y Embossing Scrapbooking",
    seoDescription:
      "Compara MISTI, Tim Holtz Stamp Platform, Vaessen Creative Stamp Easy, VersaFine Clair, VersaMark, Ranger Distress Oxide, Archival Ink y Memento.",
  },
  {
    id: "maquinas-y-fabricacion-de-sellos",
    name: "Máquinas de Sellos, Grabado Láser y Carvado",
    shortName: "Fabricación y Láser",
    icon: "⚙️",
    badge: "Silhouette Mint · OMTech CO2 · xTool · LaserPecker · Speedball Speedy-Carve",
    accent: "#100d0c",
    description:
      "Máquinas térmicas domésticas y equipos flash para emprender creando sellos, insoladoras UV de fotopolímero, grabadoras láser CO2 y diodo para goma de sellos, gubias de carvado artesanal y sellos térmicos a fuego.",
    seoTitle: "Máquinas para Hacer Sellos, Grabado Láser de Caucho y Carvado Artesanal",
    seoDescription:
      "Analizamos Silhouette Mint, kits UV de fotopolímero, OMTech K40+, xTool S1/F1, LaserPecker, planchas Speedball Speedy-Carve, Essdee SoftCut y gubias Mikisyo.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
