import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import WifiCoverageAdvisor from "@/components/WifiCoverageAdvisor";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import { getContextualAmazonProducts } from "@/lib/amazon";
import { SITE_NAME, SITE_URL } from "@/lib/data";

const PAGE_URL = `${SITE_URL}/diagnostico-red-wifi/`;
const PAGE_TITLE = "Diagnóstico WiFi Online: Solucionar Fallos de tu Repetidor";
const PAGE_DESC =
  "Resuelve en 2 clics los fallos de tu repetidor WiFi: conectado pero sin acceso a internet, velocidad lenta al 50%, luz roja/naranja o error en 192.168.0.254.";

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

const DIAG_FAQS = [
  {
    q: "¿Por qué mi repetidor tiene toda la señal pero dice 'Conectado, sin internet'?",
    a: "Suele deberse a un conflicto DHCP entre router y repetidor, a una contraseña cambiada recientemente en el router principal o a que el router saltó a un canal DFS de 5 GHz (52–140). Reiniciar ambos equipos en orden y fijar el canal 5 GHz en 36–48 resuelve la gran mayoría de casos.",
  },
  {
    q: "¿Cómo entro al panel de mi repetidor si tplinkrepeater.net o 192.168.0.254 no cargan?",
    a: "Conéctate al WiFi del repetidor, activa el Modo Avión en tu móvil dejando solo el WiFi encendido (para desactivar los datos 4G/5G) y escribe http://192.168.0.254 en la barra de direcciones, o abre la app oficial del fabricante (TP-Link Tether, Xiaomi Home o FRITZ!App).",
  },
  {
    q: "¿Qué significa la luz roja o naranja en un repetidor WiFi?",
    a: "Una luz naranja o roja fija indica que el repetidor está demasiado lejos del router principal (recibe menos de -75 dBm). Si parpadea continuamente, ha perdido la sincronización y requiere un reset físico de 10 segundos y revinculación.",
  },
];

export default function DiagnosticoRedWifiPage() {
  const amazonContext = getContextualAmazonProducts(
    "diagnostico-red-wifi",
    "problemas-y-soluciones",
    "Soluciones Definitivas de Conectividad WiFi 6 y Mesh"
  );

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Centro de Diagnóstico de Fallos en Repetidores WiFi",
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
    mainEntity: DIAG_FAQS.map((item) => ({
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
                { label: "Diagnóstico de Red WiFi" },
              ]}
            />
            <span className="mt-3 inline-block rounded-full bg-sky-400/20 border border-sky-400/30 px-3.5 py-1 text-xs font-extrabold text-sky-300">
              🛠️ Asistente Técnico Gratuito
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Diagnóstico WiFi Online: Repara tu Repetidor en Minutos
            </h1>
            <p className="mt-3 max-w-3xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Selecciona el fallo exacto de tu repetidor WiFi (<strong>sin acceso a internet</strong>, caída de velocidad, luz naranja/roja o error de acceso al panel IP) y obtén los pasos técnicos verificados para solucionarlo hoy mismo.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 space-y-14">
          <WifiCoverageAdvisor />

          {/* Tabla rápida de síntomas y soluciones */}
          <section className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 sm:p-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Tabla rápida de errores frecuentes en repetidores WiFi
            </h2>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse bg-white rounded-2xl overflow-hidden shadow-xs">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="p-3.5 font-bold">Error / Luz LED</th>
                    <th className="p-3.5 font-bold">Causa más frecuente</th>
                    <th className="p-3.5 font-bold">Guía paso a paso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr>
                    <td className="p-3.5 font-semibold text-slate-900">Conectado pero sin acceso a internet</td>
                    <td className="p-3.5">Conflicto DHCP / canal DFS 5 GHz</td>
                    <td className="p-3.5">
                      <Link href="/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/" className="font-bold text-primary hover:underline">
                        Ver las 5 soluciones →
                      </Link>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-slate-900">Velocidad cae al 50%</td>
                    <td className="p-3.5">Efecto Half-Duplex o mala ubicación</td>
                    <td className="p-3.5">
                      <Link href="/problemas-y-soluciones/la-velocidad-baja-mucho-cuando-uso-el-repetidor/" className="font-bold text-primary hover:underline">
                        Recuperar velocidad →
                      </Link>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-slate-900">No carga tplinkrepeater.net / 192.168.0.254</td>
                    <td className="p-3.5">Datos móviles 4G/5G activos o IP dinámica nueva</td>
                    <td className="p-3.5">
                      <Link href="/configuracion/entrar-tplinkrepeater-net-192-168-0-254-configurar/" className="font-bold text-primary hover:underline">
                        Cómo entrar al panel →
                      </Link>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-slate-900">Luz naranja en repetidor Xiaomi</td>
                    <td className="p-3.5">Región Mi Home, WPA3 estricto o distancia excesiva</td>
                    <td className="p-3.5">
                      <Link href="/configuracion/configurar-repetidor-xiaomi-mi-home-luz-naranja-azul/" className="font-bold text-primary hover:underline">
                        Quitar luz naranja Xiaomi →
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <AmazonAffiliateBox
            variant="showcase"
            sectionTitle={amazonContext.sectionTitle}
            sectionSubtitle={amazonContext.sectionSubtitle}
            products={amazonContext.products}
          />

          <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-6">
              Preguntas frecuentes de diagnóstico WiFi
            </h2>
            <div className="space-y-4">
              {DIAG_FAQS.map((faq) => (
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
