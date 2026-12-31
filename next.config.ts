import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  experimental: {
    inlineCss: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "repetidores.org",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "m.media-amazon.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images-na.ssl-images-amazon.com",
        pathname: "/**",
      },
    ],
    localPatterns: [
      {
        pathname: "/images/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
  },
  async redirects() {
    return [
      // Legacy WordPress Sitemaps -> Next.js Sitemap
      {
        source: "/wp-sitemap.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/wp-sitemap/:path*",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/wp-sitemap-posts-post-1.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/wp-sitemap-posts-page-1.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/wp-sitemap-taxonomies-category-1.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/wp-sitemap-users-1.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/sitemap_index.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/post-sitemap.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/page-sitemap.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/category-sitemap.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      // SEO Consolidation: Off-topic IoT history article -> IoT WiFi guide
      {
        source: "/historia/que-es-el-internet-de-las-cosas-breve-historia/",
        destination:
          "/usos/repetidores-de-wi-fi-para-dispositivos-iot-internet-de-las-cosas/",
        permanent: true,
      },
      {
        source: "/historia/que-es-el-internet-de-las-cosas-breve-historia",
        destination:
          "/usos/repetidores-de-wi-fi-para-dispositivos-iot-internet-de-las-cosas/",
        permanent: true,
      },
      // SEO Consolidation: Cannibalized WiFi range, placement, antenna & troubleshooting guides -> Pillar Winners
      {
        source: "/curiosidades/que-tan-lejos-se-puede-poner-un-repetidor-wifi/",
        destination: "/curiosidades/que-tanto-alcance-tiene-un-repetidor-wifi/",
        permanent: true,
      },
      {
        source: "/curiosidades/que-tan-lejos-se-puede-poner-un-repetidor-wifi",
        destination: "/curiosidades/que-tanto-alcance-tiene-un-repetidor-wifi/",
        permanent: true,
      },
      {
        source: "/curiosidades/que-alcance-tiene-un-repetidor-de-wi-fi/",
        destination: "/curiosidades/que-tanto-alcance-tiene-un-repetidor-wifi/",
        permanent: true,
      },
      {
        source: "/curiosidades/que-alcance-tiene-un-repetidor-de-wi-fi",
        destination: "/curiosidades/que-tanto-alcance-tiene-un-repetidor-wifi/",
        permanent: true,
      },
      {
        source: "/curiosidades/cuantos-metros-alcanza-un-repetidor-de-senal-wifi/",
        destination: "/curiosidades/que-tanto-alcance-tiene-un-repetidor-wifi/",
        permanent: true,
      },
      {
        source: "/curiosidades/cuantos-metros-alcanza-un-repetidor-de-senal-wifi",
        destination: "/curiosidades/que-tanto-alcance-tiene-un-repetidor-wifi/",
        permanent: true,
      },
      {
        source: "/curiosidades/donde-es-mejor-poner-un-repetidor/",
        destination: "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
        permanent: true,
      },
      {
        source: "/curiosidades/donde-es-mejor-poner-un-repetidor",
        destination: "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
        permanent: true,
      },
      {
        source: "/curiosidades/donde-se-debe-conectar-un-repetidor-wifi/",
        destination: "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
        permanent: true,
      },
      {
        source: "/curiosidades/donde-se-debe-conectar-un-repetidor-wifi",
        destination: "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
        permanent: true,
      },
      {
        source: "/curiosidades/donde-se-instala-el-repetidor-de-wi-fi/",
        destination: "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
        permanent: true,
      },
      {
        source: "/curiosidades/donde-se-instala-el-repetidor-de-wi-fi",
        destination: "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
        permanent: true,
      },
      {
        source: "/trucos/donde-colocar-tu-repetidor-wifi-para-mejor-senal/",
        destination: "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
        permanent: true,
      },
      {
        source: "/trucos/donde-colocar-tu-repetidor-wifi-para-mejor-senal",
        destination: "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
        permanent: true,
      },
      {
        source: "/curiosidades/como-deben-ir-las-antenas-de-un-repetidor-wifi/",
        destination: "/curiosidades/como-colocar-las-antenas-de-un-repetidor-wifi/",
        permanent: true,
      },
      {
        source: "/curiosidades/como-deben-ir-las-antenas-de-un-repetidor-wifi",
        destination: "/curiosidades/como-colocar-las-antenas-de-un-repetidor-wifi/",
        permanent: true,
      },
      {
        source: "/problemas-y-soluciones/tengo-buena-senal-pero-no-hay-internet-con-el-repetidor/",
        destination: "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
        permanent: true,
      },
      {
        source: "/problemas-y-soluciones/tengo-buena-senal-pero-no-hay-internet-con-el-repetidor",
        destination: "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
        permanent: true,
      },
      {
        source: "/problemas-y-soluciones/mi-repetidor-no-conecta-a-internet-que-hacer/",
        destination: "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
        permanent: true,
      },
      {
        source: "/problemas-y-soluciones/mi-repetidor-no-conecta-a-internet-que-hacer",
        destination: "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
        permanent: true,
      },
      {
        source: "/problemas-y-soluciones/repetidor-funciona-pero-no-navega-como-solucionarlo/",
        destination: "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
        permanent: true,
      },
      {
        source: "/problemas-y-soluciones/repetidor-funciona-pero-no-navega-como-solucionarlo",
        destination: "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
        permanent: true,
      },
      {
        source: "/problemas-y-soluciones/repetidor-no-repite-la-senal-de-red-principal/",
        destination: "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
        permanent: true,
      },
      {
        source: "/problemas-y-soluciones/repetidor-no-repite-la-senal-de-red-principal",
        destination: "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
        permanent: true,
      },
      // WordPress category pagination & category URL compatibility
      {
        source: "/category/:slug/page/:page/",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/category/:slug/page/:page",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/category/:slug/",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/category/:slug",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/:slug/page/:page/",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/:slug/page/:page",
        destination: "/:slug/",
        permanent: true,
      },
      // Legacy WordPress author, tag, feed & attachment URLs
      {
        source: "/author/:path*",
        destination: "/hola-hablamos/",
        permanent: true,
      },
      {
        source: "/tag/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/feed/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/feed",
        destination: "/",
        permanent: true,
      },
      {
        source: "/:category/:slug/attachment/:att*/",
        destination: "/:category/:slug/",
        permanent: true,
      },
      {
        source: "/:category/:slug/attachment/:att*",
        destination: "/:category/:slug/",
        permanent: true,
      },
      // Common legal & contact aliases
      {
        source: "/privacy-policy/",
        destination: "/politica-privacidad/",
        permanent: true,
      },
      {
        source: "/privacy-policy",
        destination: "/politica-privacidad/",
        permanent: true,
      },
      {
        source: "/politica-de-privacidad/",
        destination: "/politica-privacidad/",
        permanent: true,
      },
      {
        source: "/politica-de-privacidad",
        destination: "/politica-privacidad/",
        permanent: true,
      },
      {
        source: "/contacto/",
        destination: "/hola-hablamos/",
        permanent: true,
      },
      {
        source: "/contacto",
        destination: "/hola-hablamos/",
        permanent: true,
      },
      // Legacy WordPress Home page slug & blog alias
      {
        source: "/81-2/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/81-2",
        destination: "/",
        permanent: true,
      },
      {
        source: "/blog/",
        destination: "/guias/",
        permanent: true,
      },
      {
        source: "/blog",
        destination: "/guias/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
