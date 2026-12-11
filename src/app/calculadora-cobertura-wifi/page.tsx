import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import CoverageCalculatorBlock, {
  type WifiTechOption,
} from "@/components/home/CoverageCalculatorBlock";
import { getContextualAmazonProducts } from "@/lib/amazon";
import { SITE_NAME, SITE_URL } from "@/lib/data";

const PAGE_URL = `${SITE_URL}/calculadora-cobertura-wifi/`;
const PAGE_TITLE = "Calculadora de Cobertura WiFi por m²: Mesh, PLC o Repetidor";
const PAGE_DESC =
  "Calcula gratis qué equipo WiFi necesita tu casa según metros cuadrados y paredes: compara Repetidor WiFi 6, Sistema Mesh y Kit PLC Powerline con tabla dBm.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESC,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    url: PAGE_URL,
    type: "website",
    locale: "es_ES",
    siteName: SITE_NAME,
  },
};

const WIFI_TECH_OPTIONS: WifiTechOption[] = [
  {
    key: "repetidor-wifi6",
    label: "Repetidor WiFi 6 Doble Banda",
    tier: "Ideal para Pisos de 70 a 140 m² y 1–2 Habitaciones · Plug & Play",
    maxMbps: 1500,
    bandSpec:
      "WiFi 6 AX1500/AX3000 · 5 GHz (1200 Mbps) + 2.4 GHz (300 Mbps) + Puerto Gigabit",
    coveragePerNodeM2: 120,
    img: "/images/Repetidores-con-doble-banda-ventajas-y-modelos-sugeridos.jpg",
    alt: "Repetidor WiFi 6 de doble banda con puerto Gigabit Ethernet",
    desc: "La solución más rápida y rentable para eliminar zonas sin señal en el dormitorio, estudio o terraza: se enchufa en el punto intermedio y amplifica ambas bandas en 2 minutos.",
    components: "TP-Link RE505X / RE700X WiFi 6 o TP-Link RE330 AC1200 Doble Banda.",
    href: "/resenas/tp-link-re505x-vs-re550-vs-re700x-comparativa-wifi-6/",
  },
  {
    key: "mesh-wifi6",
    label: "Sistema WiFi Mesh (2–3 Nodos)",
    tier: "Cobertura Total para Casas Grandes (150–350 m²) y 2 o 3 Plantas",
    maxMbps: 3000,
    bandSpec:
      "Malla Inteligente 802.11k/v/r · Un Solo Nombre WiFi · Roaming Sin Cortes",
    coveragePerNodeM2: 145,
    img: "/images/Comparativa-entre-repetidores-de-senal-y-sistemas-mesh.jpg",
    alt: "Sistema WiFi Mesh para casas grandes de varias plantas",
    desc: "Reemplaza o extiende tu router creando una red única en toda la vivienda: tus móviles y laptops saltan automáticamente al nodo más cercano sin cortar videollamadas ni juegos.",
    components: "Pack de 2 o 3 Nodos TP-Link Deco X50 WiFi 6 / Deco M4 Gigabit.",
    href: "/resenas/tp-link-deco-x50-vs-deco-m4-vs-e4-mejor-wifi-mesh/",
  },
  {
    key: "plc-powerline",
    label: "Kit PLC Powerline + WiFi",
    tier: "Máxima Penetración contra Muros de Hormigón, Sótanos y Plantas Lejanas",
    maxMbps: 1200,
    bandSpec: "Transmisión por Red Eléctrica AV1000 + Punto WiFi AC1200 + LAN Gigabit",
    coveragePerNodeM2: 135,
    img: "/images/Repetidores-recomendados-para-oficinas-con-paredes-gruesas.jpg",
    alt: "Kit PLC Powerline WiFi para atravesar paredes gruesas",
    desc: "Cuando las paredes son tan gruesas que bloquean las ondas de radio, el PLC viaja por el cableado eléctrico de tu casa y crea una red WiFi nueva a máxima velocidad al otro extremo.",
    components: "Kit PLC WiFi TP-Link TL-WPA7617 AV1000 Gigabit con Enchufe Integrado.",
    href: "/guias/plc-powerline-vs-repetidor-wifi-vs-mesh-cual-elegir/",
  },
];

const CALC_FAQS = [
  {
    q: "¿Cuántos metros cuadrados cubre realmente un repetidor WiFi 6?",
    a: "Un repetidor WiFi 6 de doble banda colocado en el punto intermedio (-55 a -65 dBm) añade entre 80 y 140 m² reales en una planta con tabiques estándar. Si tu vivienda supera los 150 m² o tiene 2–3 plantas, conviene pasar a un sistema WiFi Mesh de 2 o 3 nodos.",
  },
  {
    q: "¿Cuántos dB resta una pared de ladrillo o de hormigón a la señal WiFi?",
    a: "Un tabique de pladur o madera atenúa entre -3 y -5 dB; una pared de ladrillo estándar resta entre -6 y -10 dB; y un muro de hormigón armado, forjado entre plantas o un espejo grande puede bloquear de -12 a -20 dB, reduciendo la banda de 5 GHz a menos de la mitad.",
  },
  {
    q: "¿Cuándo conviene más un Kit PLC Powerline que un repetidor WiFi?",
    a: "Elige un Kit PLC Powerline cuando haya hormigón armado, un sótano, una buhardilla o más de tres paredes seguidas entre el router y tu habitación, siempre que ambos enchufes compartan el mismo cuadro eléctrico y no utilices regletas con filtro.",
  },
  {
    q: "¿Cómo puedo comprobar la señal en dBm antes de comprar un equipo?",
    a: "En Android usa la app gratuita WiFi Analyzer y en iPhone utiliza AirPort Utility (activando Escáner Wi-Fi en Ajustes). Si en el punto intermedio mides entre -50 dBm y -65 dBm, un repetidor WiFi 6 funcionará al máximo rendimiento.",
  },
];

export default function CalculadoraCoberturaWifiPage() {
  const amazonContext = getContextualAmazonProducts(
    "calculadora-cobertura-wifi",
    "guias",
    "Mejores Repetidores WiFi 6 Sistemas Mesh y PLC Powerline"
  );

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Calculadora de Cobertura WiFi por m² y Paredes",
    url: PAGE_URL,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    inLanguage: "es",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    description: PAGE_DESC,
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: CALC_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <main className="min-h-screen bg-white pb-20">
        <section className="bg-gradient-to-br from-slate-950 via-[#0b192c] to-slate-900 py-14 text-white border-b border-slate-800">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Breadcrumbs
              items={[
                { label: "Inicio", href: "/" },
                { label: "Calculadora de Cobertura WiFi" },
              ]}
            />
            <span className="mt-3 inline-block rounded-full bg-sky-400/20 border border-sky-400/30 px-3.5 py-1 text-xs font-extrabold text-sky-300">
              📐 Herramienta Gratuita de Ingeniería WiFi
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Calculadora de Cobertura WiFi por m² y Paredes
            </h1>
            <p className="mt-3 max-w-3xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Simula en segundos cuántos equipos o nodos necesitas según los metros cuadrados de tu vivienda y compara la velocidad real estimada entre un <strong>Repetidor WiFi 6</strong>, un <strong>Sistema Mesh</strong> y un <strong>Kit PLC Powerline</strong>.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 space-y-14">
          <CoverageCalculatorBlock options={WIFI_TECH_OPTIONS} />

          {/* Tabla técnica de atenuación dBm por material */}
          <section className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 sm:p-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Tabla de atenuación de señal WiFi (dB) según el tipo de pared
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Usa estos valores de ingeniería de radiofrecuencia para estimar cuánta señal pierden las bandas de 2.4 GHz y 5 GHz desde tu router hasta la habitación más lejana:
            </p>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse bg-white rounded-2xl overflow-hidden shadow-xs">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="p-3.5 font-bold">Material / Obstáculo</th>
                    <th className="p-3.5 font-bold">Pérdida en 2.4 GHz</th>
                    <th className="p-3.5 font-bold">Pérdida en 5 GHz</th>
                    <th className="p-3.5 font-bold">Recomendación técnica</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr>
                    <td className="p-3.5 font-semibold text-slate-900">Puerta de madera / Pladur</td>
                    <td className="p-3.5">-2 a -4 dB</td>
                    <td className="p-3.5">-4 a -6 dB</td>
                    <td className="p-3.5">Repetidor Doble Banda AC1200 o WiFi 6</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-slate-900">Pared de ladrillo hueco (10–15 cm)</td>
                    <td className="p-3.5">-5 a -8 dB</td>
                    <td className="p-3.5">-8 a -12 dB</td>
                    <td className="p-3.5">Repetidor WiFi 6 AX1500/AX3000 en punto intermedio</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-slate-900">Espejo, cristal tintado o electrodoméstico</td>
                    <td className="p-3.5">-8 a -12 dB</td>
                    <td className="p-3.5">-12 a -16 dB</td>
                    <td className="p-3.5">Evitar colocar el extensor detrás de muebles o espejos</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-slate-900">Hormigón armado / Forjado entre plantas</td>
                    <td className="p-3.5">-12 a -18 dB</td>
                    <td className="p-3.5">-18 a -25 dB</td>
                    <td className="p-3.5">Sistema Mesh cableado (Modo AP) o Kit PLC Powerline</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Enlaces a guías pilar */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Repetidor WiFi vs Sistema Mesh",
                href: "/guias/comparativa-entre-repetidores-de-senal-y-sistemas-mesh/",
                tag: "Comparativa #1",
              },
              {
                title: "PLC Powerline vs Repetidor vs Mesh",
                href: "/guias/plc-powerline-vs-repetidor-wifi-vs-mesh-cual-elegir/",
                tag: "Paredes Gruesas",
              },
              {
                title: "Dónde Colocar un Repetidor (-60 dBm)",
                href: "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
                tag: "Ubicación",
              },
              {
                title: "Diagnóstico Online de Fallos WiFi",
                href: "/diagnostico-red-wifi/",
                tag: "Herramienta",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-primary hover:shadow-md"
              >
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
                  {item.tag}
                </span>
                <p className="mt-1.5 text-base font-extrabold text-slate-900">
                  {item.title} →
                </p>
              </Link>
            ))}
          </section>

          <AmazonAffiliateBox
            variant="showcase"
            sectionTitle={amazonContext.sectionTitle}
            sectionSubtitle={amazonContext.sectionSubtitle}
            products={amazonContext.products}
          />

          {/* Preguntas frecuentes */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-6">
              Preguntas frecuentes sobre cobertura WiFi por m²
            </h2>
            <div className="space-y-4">
              {CALC_FAQS.map((faq) => (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <h3 className="text-base font-extrabold text-slate-900">
                    {faq.q}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
