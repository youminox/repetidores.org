import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_NAME, SITE_URL } from "@/lib/data";

const PAGE_CANONICAL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario y Director Editorial",
  description:
    "Información oficial de titularidad, dirección editorial y trayectoria empresarial de Carlos Eden Lingan Borja (Charlie Lingan), propietario de Repetidores.org.",
  alternates: { canonical: PAGE_CANONICAL },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: PAGE_CANONICAL,
    title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de Repetidores.org",
    description:
      "Conoce al propietario legal y director editorial de Repetidores.org, portal especializado en repetidores Wi-Fi, redes Mesh y adaptadores PLC.",
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${PAGE_CANONICAL}#profilepage`,
    url: PAGE_CANONICAL,
    name: "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de Repetidores.org",
    inLanguage: "es",
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    mainEntity: {
      "@type": "Person",
      "@id": `${SITE_URL}/#owner`,
      name: "Carlos Eden Lingan Borja",
      alternateName: "Charlie Lingan",
      email: "info@charlielingan.com",
      url: "https://charlielingan.com",
      sameAs: ["https://charlielingan.com"],
      jobTitle: "Fundador, Propietario Legal y Director Editorial",
      description:
        "Emprendedor digital y creador de marcas como You Minox, Venzzio y Proflimsa; titular legal y director editorial de Repetidores.org.",
    },
  };

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <main className="min-h-screen bg-slate-50 pb-20">
        {/* Variant 3 Header Band: Clean Light Technical Editorial Banner */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
            <Breadcrumbs
              items={[
                { label: "Inicio", href: "/" },
                { label: "Carlos Eden Lingan Borja" },
              ]}
            />

            <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <span className="eyebrow">Transparencia y Titularidad Oficial</span>
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                  CARLOS EDEN LINGAN BORJA
                </h1>
                <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                  <strong>{SITE_NAME}</strong> (<code>repetidores.org</code>) es un portal técnico
                  independiente cuya propiedad legal, financiación y dirección editorial corresponden
                  a{" "}
                  <strong className="text-slate-900">
                    CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
                  </strong>
                  . Publicamos comparativas de repetidores Wi-Fi, sistemas Mesh y adaptadores PLC
                  bajo autoría verificable y criterios editoriales transparentes.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 lg:justify-end">
                <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-bold text-sky-900">
                  Google AdSense Compliant
                </span>
                <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-900">
                  Amazon Afiliados Transparente
                </span>
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-slate-800">
                  Estándar Google E-E-A-T
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Variant 3 Bento Grid Body */}
        <div className="mx-auto max-w-6xl space-y-8 px-4 pt-10 sm:px-6 lg:px-8">
          {/* Top 2-Column Bento: Accountability + Entrepreneurial Credentials */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Ownership & Policy Governance */}
            <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs sm:p-9 lg:col-span-6">
              <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-sky-900">
                Gobierno Editorial
              </span>
              <h2 className="mt-4 text-2xl font-extrabold text-slate-950">
                Titularidad legal y responsabilidad editorial de Repetidores.org
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Como fundador, propietario legal y director editorial de{" "}
                <strong className="text-slate-900">repetidores.org</strong>,{" "}
                <strong className="text-slate-900">
                  CARLOS EDEN LINGAN BORJA (Charlie Lingan)
                </strong>{" "}
                asume la responsabilidad directa sobre la veracidad técnica, las fichas de
                especificaciones y las actualizaciones periódicas de nuestras guías de redes
                domésticas.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Toda la estructura del sitio cumple rigurosamente con las políticas para editores
                de <strong className="text-slate-900">Google AdSense</strong>, el{" "}
                <strong className="text-slate-900">
                  Acuerdo Operativo de Amazon Afiliados
                </strong>{" "}
                y las directrices <strong className="text-slate-900">E-E-A-T</strong> de Google.
                La monetización mediante enlaces de afiliado y espacios publicitarios se declara de
                forma explícita y jamás condiciona nuestras conclusiones sobre qué repetidor doble
                banda, kit Mesh o adaptador Powerline conviene instalar.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold">
                <Link
                  href="/aviso-legal/"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-slate-800 hover:border-sky-400 hover:text-sky-700 transition-colors"
                >
                  Aviso Legal
                </Link>
                <Link
                  href="/politica-privacidad/"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-slate-800 hover:border-sky-400 hover:text-sky-700 transition-colors"
                >
                  Política de Privacidad
                </Link>
                <Link
                  href="/politica-de-cookies/"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-slate-800 hover:border-sky-400 hover:text-sky-700 transition-colors"
                >
                  Política de Cookies
                </Link>
              </div>
            </section>

            {/* Professional Credential Card: You Minox, Venzzio & Proflimsa (ZERO external links) */}
            <section className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white via-sky-50/40 to-emerald-50/30 p-7 shadow-xs sm:p-9 lg:col-span-6">
              <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                Credenciales Empresariales
              </span>
              <h2 className="mt-4 text-2xl font-extrabold text-slate-950">
                Marcas fundadas por el titular de Repetidores.org: You Minox, Venzzio y Proflimsa
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Charlie Lingan es un emprendedor digital y constructor de marcas consolidadas con
                amplia experiencia en comercio electrónico, gestión operativa y medios especializados
                orientados a resolver problemas reales de compra. Su trayectoria empresarial abarca
                proyectos consolidados en sectores exigentes:
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-sm font-extrabold text-slate-950">You Minox</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Marca propia de comercio electrónico especializada en cuidado personal, construida
                    sobre validación de producto y relación directa con el cliente.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-sm font-extrabold text-slate-950">Venzzio</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Firma de accesorios y venta online enfocada en selección de catálogo, diseño
                    funcional y crecimiento digital sostenible.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-sm font-extrabold text-slate-950">Proflimsa</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Empresa de servicios profesionales de limpieza industrial donde la disciplina
                    operativa y la calidad certificada guían cada proceso.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Middle Full-Width Technical Purpose Section */}
          <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs sm:p-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <span className="eyebrow">Propósito Técnico del Portal</span>
                <h2 className="mt-4 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                  Por qué nació Repetidores.org para resolver la cobertura Wi-Fi, Mesh y PLC en casa
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Comprar un extensor de señal sin entender la diferencia entre un repetidor Wi-Fi
                  clásico, un sistema Wi-Fi Mesh con roaming unificado o un kit de adaptadores PLC
                  por red eléctrica suele terminar en dinero mal invertido, caídas de velocidad a la
                  mitad y zonas muertas en dormitorios o despachos. <strong>repetidores.org</strong>{" "}
                  nació para traducir especificaciones confusas — como bandas de 2,4 y 5 GHz,
                  estándares Wi-Fi 6/6E, puertos Ethernet Gigabit o backhaul dedicado — en guías
                  prácticas que cualquier usuario pueda aplicar en minutos.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Además de comparativas honestas por tipo de vivienda y número de plantas,
                  desarrollamos herramientas gratuitas como nuestra calculadora de cobertura en
                  metros cuadrados y el asistente de diagnóstico de fallos de red. Nuestro propósito
                  es que ahorres tiempo y presupuesto eligiendo desde el primer día la topología
                  exacta que tu router y los muros de tu hogar necesitan.
                </p>
              </div>

              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
                  Herramientas de Repetidores.org
                </p>
                <ul className="space-y-2.5 text-sm font-semibold text-slate-800">
                  <li>
                    <Link
                      href="/calculadora-cobertura-wifi/"
                      className="flex items-center justify-between rounded-xl bg-white px-4 py-3 border border-slate-200 hover:border-sky-400 transition-colors"
                    >
                      <span>Calculadora de Cobertura m²</span>
                      <span className="text-sky-600">→</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/diagnostico-red-wifi/"
                      className="flex items-center justify-between rounded-xl bg-white px-4 py-3 border border-slate-200 hover:border-sky-400 transition-colors"
                    >
                      <span>Diagnóstico de Fallos Wi-Fi</span>
                      <span className="text-sky-600">→</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/guias/comparativa-entre-repetidores-de-senal-y-sistemas-mesh/"
                      className="flex items-center justify-between rounded-xl bg-white px-4 py-3 border border-slate-200 hover:border-sky-400 transition-colors"
                    >
                      <span>Repetidor vs Sistema Mesh</span>
                      <span className="text-sky-600">→</span>
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Bottom Split: Official Founder Link + Direct Contact Card */}
          <div className="grid gap-8 lg:grid-cols-12">
            <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs sm:p-9 lg:col-span-6">
              <span className="eyebrow">Perfil Oficial del Fundador</span>
              <h2 className="mt-4 text-2xl font-extrabold text-slate-950">
                Referencia oficial del fundador de Repetidores.org en la web
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Si deseas ampliar la información biográfica del propietario de este portal, revisar
                sus proyectos digitales en curso y consultar su recorrido profesional como
                emprendedor y auditor, puedes{" "}
                <a
                  href="https://charlielingan.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-sky-700 underline decoration-sky-500/70 underline-offset-4 hover:text-sky-900 transition-colors"
                >
                  conocer más sobre Charlie Lingan
                </a>{" "}
                directamente en su espacio personal oficial.
              </p>
            </section>

            <section className="rounded-3xl border border-slate-800 bg-slate-950 p-7 text-white shadow-md sm:p-9 lg:col-span-6">
              <span className="inline-block rounded-full bg-sky-400/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-sky-300">
                Contacto Oficial Directo
              </span>
              <h2 className="mt-4 text-2xl font-extrabold text-white">
                Buzón directo para consultas técnicas sobre redes Wi-Fi y colaboraciones
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                ¿Has detectado algún dato técnico desactualizado en una ficha de repetidor o PLC,
                quieres proponer una nueva comparativa de redes Mesh o tienes una consulta editorial
                o comercial para <strong>repetidores.org</strong>? Escribe directamente al
                propietario en{" "}
                <a
                  href="mailto:info@charlielingan.com"
                  className="font-bold text-sky-300 underline decoration-sky-400/70 underline-offset-4 hover:text-white transition-colors"
                >
                  info@charlielingan.com
                </a>
                .
              </p>
              <div className="mt-5">
                <a
                  href="mailto:info@charlielingan.com"
                  className="btn btn-buy text-sm"
                >
                  Escribir a info@charlielingan.com
                </a>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
