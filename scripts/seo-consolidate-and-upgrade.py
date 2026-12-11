#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Consolida y optimiza el dataset de repetidores.org según la auditoría GSC:
1. Elimina la categoría off-topic /historia/ (14 posts escolares).
2. Consolida los ~685 clones de matriz programática + 12 canibalizaciones hacia sus Pilares
   generando src/lib/consolidated-redirects.ts (para HTTP 308 Permanent Redirects).
3. Enriquece los 12 Pilares y Quick Wins prioritarios con tablas técnicas, dBm, Watts, € y FAQs.
4. Añade 12 nuevas guías transaccionales de modelos exactos, paneles IP y operadoras.
5. Genera seoTitle <= 58 caracteres para el 100% de artículos.
6. Inyecta enlaces internos contextuales reales dentro del cuerpo HTML (>= 3 por artículo).
7. Recalcula data/categories.json y regenera public/search-index.json.
"""

import json
import os
import re
from collections import Counter
from pathlib import Path

from seo_new_guides import NEW_GUIDES, PILLAR_UPGRADES, RELEASE_TS

ROOT = Path(__file__).resolve().parent.parent
POSTS_PATH = ROOT / "data" / "posts.json"
CATEGORIES_PATH = ROOT / "data" / "categories.json"
SEARCH_INDEX_PATH = ROOT / "public" / "search-index.json"
REDIRECTS_TS_PATH = ROOT / "src" / "lib" / "consolidated-redirects.ts"
IMAGES_DIR = ROOT / "public" / "images"

MATRIX_RULES = [
    ("guias", "repetidores-con-puerto-ethernet-para-", "/guias/comparativa-de-repetidores-con-puerto-ethernet-para-conectar-por-cable/"),
    ("guias", "repetidores-con-antenas-externas-para-", "/guias/mejores-repetidores-wi-fi-para-casas-grandes-con-varias-plantas/"),
    ("guias", "repetidores-de-largo-alcance-para-", "/guias/mejores-repetidores-wi-fi-para-casas-grandes-con-varias-plantas/"),
    ("guias", "repetidores-de-doble-banda-para-", "/guias/repetidores-con-doble-banda-ventajas-y-modelos-sugeridos/"),
    ("guias", "repetidores-compactos-para-", "/guias/repetidores-wi-fi-mas-faciles-de-instalar-para-principiantes/"),
    ("problemas-y-soluciones", "repetidor-que-no-repite-la-senal-correctamente-en-", "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/"),
    ("seguridad", "como-revisar-el-historial-de-conexiones-del-repetidor-en-", "/seguridad/como-detectar-si-alguien-usa-tu-repetidor-sin-permiso/"),
    ("seguridad", "que-hacer-si-alguien-esta-usando-tu-red-repetida-en-", "/seguridad/como-detectar-si-alguien-usa-tu-repetidor-sin-permiso/"),
    ("seguridad", "como-verificar-quienes-estan-conectados-a-la-red-en-", "/seguridad/como-detectar-si-alguien-usa-tu-repetidor-sin-permiso/"),
    ("seguridad", "trucos-para-evitar-intrusos-en-tu-red-wifi-en-", "/seguridad/como-bloquear-dispositivos-desconocidos-desde-el-repetidor/"),
    ("seguridad", "como-usar-ip-estatica-para-mayor-control-en-", "/seguridad/como-proteger-tu-red-wifi-con-repetidores/"),
    ("seguridad", "como-cambiar-la-contrasena-del-repetidor-regularmente-en-", "/seguridad/configurar-contrasenas-seguras-en-tu-repetidor/"),
    ("seguridad", "como-mejorar-la-seguridad-del-repetidor-en-", "/seguridad/como-proteger-tu-red-wifi-con-repetidores/"),
    ("seguridad", "como-activar-el-cifrado-wpa3-en-el-repetidor-en-", "/seguridad/como-proteger-tu-red-wifi-con-repetidores/"),
    ("seguridad", "como-establecer-filtros-mac-en-el-repetidor-en-", "/seguridad/como-bloquear-dispositivos-desconocidos-desde-el-repetidor/"),
    ("configuracion", "como-extender-red-wifi-sin-cambiar-el-ssid-en-", "/configuracion/como-cambiar-el-nombre-de-la-red-extendida/"),
    ("configuracion", "como-acceder-al-panel-del-repetidor-en-", "/problemas-y-soluciones/no-puedo-acceder-al-panel-del-repetidor-como-arreglarlo/"),
    ("configuracion", "pasos-para-evitar-conflictos-con-la-red-original-en-", "/configuracion/como-configurar-un-repetidor-con-tu-router-principal/"),
    ("configuracion", "como-configurar-el-repetidor-desde-cero-en-", "/configuracion/como-configurar-un-repetidor-con-tu-router-principal/"),
    ("configuracion", "diferencias-entre-configuracion-con-wps-y-sin-wps-en-", "/configuracion/como-usar-wps-para-vincular-repetidor-y-router/"),
    ("configuracion", "trucos-para-emparejar-el-repetidor-con-routers-modernos-en-", "/configuracion/conectar-repetidor-a-una-red-de-5-ghz-paso-a-paso/"),
    ("configuracion", "trucos-para-emparejar-el-repetidor-correctamente-en-", "/configuracion/conectar-repetidor-a-una-red-de-5-ghz-paso-a-paso/"),
]

CANNIBAL_EXACT_REDIRECTS = {
    "que-tan-lejos-se-puede-poner-un-repetidor-wifi": "/curiosidades/que-tanto-alcance-tiene-un-repetidor-wifi/",
    "que-alcance-tiene-un-repetidor-de-wi-fi": "/curiosidades/que-tanto-alcance-tiene-un-repetidor-wifi/",
    "cuantos-metros-alcanza-un-repetidor-de-senal-wifi": "/curiosidades/que-tanto-alcance-tiene-un-repetidor-wifi/",
    "donde-es-mejor-poner-un-repetidor": "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
    "donde-se-debe-conectar-un-repetidor-wifi": "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
    "donde-se-instala-el-repetidor-de-wi-fi": "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
    "donde-colocar-tu-repetidor-wifi-para-mejor-senal": "/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/",
    "como-deben-ir-las-antenas-de-un-repetidor-wifi": "/curiosidades/como-colocar-las-antenas-de-un-repetidor-wifi/",
    "tengo-buena-senal-pero-no-hay-internet-con-el-repetidor": "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
    "mi-repetidor-no-conecta-a-internet-que-hacer": "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
    "repetidor-funciona-pero-no-navega-como-solucionarlo": "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
    "repetidor-no-repite-la-senal-de-red-principal": "/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/",
}

# Curated high-CTR seoTitles (<= 58 chars) for kept posts
EXACT_SEO_TITLES = {
    "como-usar-wps-para-vincular-repetidor-y-router": "Cómo Usar WPS para Vincular Repetidor WiFi y Router",
    "no-puedo-acceder-al-panel-del-repetidor-como-arreglarlo": "No Puedo Entrar al Panel del Repetidor WiFi: Soluciones",
    "mi-repetidor-no-aparece-en-la-lista-de-redes": "Mi Repetidor WiFi No Aparece en Redes: Cómo Arreglarlo",
    "como-detectar-si-alguien-usa-tu-repetidor-sin-permiso": "Cómo Saber Si Alguien Usa Tu Repetidor WiFi Sin Permiso",
    "conectar-repetidor-a-una-red-de-5-ghz-paso-a-paso": "Cómo Conectar un Repetidor WiFi a la Banda de 5 GHz",
    "comparativa-de-repetidores-con-puerto-ethernet-para-conectar-por-cable": "Mejores Repetidores WiFi con Puerto Ethernet Gigabit",
    "repetidores-con-doble-banda-ventajas-y-modelos-sugeridos": "Repetidores WiFi Doble Banda (2.4 y 5 GHz): Guía y Top",
    "diferencias-clave-entre-router-repetidor-y-amplificador-wi-fi": "Diferencias entre Router, Repetidor y Amplificador WiFi",
    "repetidores-recomendados-para-oficinas-con-paredes-gruesas": "Mejores Repetidores WiFi para Paredes Gruesas y Oficinas",
    "que-repetidor-wi-fi-comprar-si-tu-internet-es-lento-en-el-segundo-piso": "Qué Repetidor WiFi Comprar para el Segundo Piso (Guía)",
    "como-configurar-un-repetidor-con-tu-router-principal": "Cómo Configurar un Repetidor WiFi con tu Router (Guía)",
    "que-tipo-de-repetidor-es-mejor-para-streaming-sin-cortes": "Mejor Repetidor WiFi para Streaming 4K y Smart TV",
    "mejores-marcas-de-repetidores-wi-fi-segun-usuarios-domesticos": "Mejores Marcas de Repetidores WiFi: TP-Link, FRITZ, Asus",
    "repetidores-wi-fi-mas-faciles-de-instalar-para-principiantes": "Repetidores WiFi Más Fáciles de Instalar (Plug & Play)",
    "como-configurar-repetidor-wifi-desde-el-navegador": "Cómo Configurar un Repetidor WiFi desde el Navegador",
    "pasos-para-configurar-repetidor-sin-aplicacion-oficial": "Configurar Repetidor WiFi sin App Oficial (Paso a Paso)",
    "como-cambiar-el-nombre-de-la-red-extendida": "Cómo Cambiar el Nombre (SSID) de tu Repetidor WiFi",
    "que-hacer-si-el-repetidor-no-reconoce-tu-red-wifi": "El Repetidor No Detecta Mi Red WiFi: Causas y Solución",
    "compatibilidad-entre-marcas-de-router-y-repetidor-explicada": "Compatibilidad entre Marcas de Router y Repetidor WiFi",
    "configuracion-manual-de-repetidor-en-redes-compartidas": "Configurar Repetidor WiFi en Redes Compartidas (Manual)",
    "el-repetidor-wifi-se-reinicia-solo-causas-y-soluciones": "Mi Repetidor WiFi Se Reinicia Solo: Causas y Solución",
    "repetidor-wifi-se-desconecta-solo-posibles-soluciones": "El Repetidor WiFi Se Desconecta Solo: 6 Soluciones",
    "como-bloquear-dispositivos-desconocidos-desde-el-repetidor": "Cómo Bloquear Intrusos en tu Repetidor WiFi (Filtro MAC)",
    "configurar-contrasenas-seguras-en-tu-repetidor": "Cómo Cambiar y Proteger la Contraseña del Repetidor WiFi",
    "como-ocultar-el-nombre-de-la-red-repetida-para-mayor-privacidad": "Cómo Ocultar el Nombre (SSID) de tu Repetidor WiFi",
    "configuraciones-recomendadas-para-proteger-tu-red-extendida": "Ajustes de Seguridad Recomendados en un Repetidor WiFi",
    "que-ajustes-activar-en-tu-repetidor-para-mayor-seguridad": "Qué Ajustes de Seguridad Activar en tu Repetidor WiFi",
    "trucos-para-aumentar-la-seguridad-de-tu-red-wifi-ampliada": "Trucos para Blindar la Seguridad de tu Red WiFi Extendida",
    "evita-que-extranos-se-conecten-a-tu-red-extendida": "Cómo Evitar que Extraños se Conecten a tu Repetidor WiFi",
    "como-aumentar-el-alcance-de-tu-repetidor-wifi-sin-cambiar-de-modelo": "Cómo Aumentar el Alcance de tu Repetidor WiFi Actual",
    "errores-comunes-al-instalar-repetidores-wifi-y-como-evitarlos": "7 Errores Comunes al Instalar un Repetidor WiFi",
    "trucos-para-evitar-interferencias-en-tu-red-domestica": "Cómo Evitar Interferencias WiFi en Casa (Canales y 5GHz)",
    "mejora-tu-conexion-con-el-repetidor-de-wifi-netgear-n300-la-solucion-ideal-para-tu-hogar": "NETGEAR N300 (EX2700): Análisis, Límites y Alternativas",
    "repetidor-de-wifi-himalu-el-extensor-mas-nuevo-del-2024-para-mejorar-tu-conexion-en-el-hogar": "Repetidor WiFi HIMALU: Opiniones, Alcance y Alternativas",
    "fallmist-extensor-wifi-el-mejor-repetidor-de-wifi-para-tu-hogar-y-exterior": "FALLMIST Extensor WiFi: Análisis, Alcance y Alternativas",
    "amplifica-tu-conexion-repetidor-de-wifi-macard-el-mejor-extensor-de-senal-para-el-hogar": "Repetidor WiFi MACARD: Opiniones Reales y Alternativas",
    "que-pasa-si-pongo-un-repetidor-de-wifi": "¿Qué Pasa Si Pongo un Repetidor WiFi? Ventajas y Límites",
    "por-que-no-usar-repetidor-wifi": "Cuándo NO Usar un Repetidor WiFi (y Mejores Alternativas)",
    "que-es-mejor-un-router-o-un-amplificador-de-wifi": "¿Router o Amplificador WiFi? Diferencias y Cuál Conviene",
    "que-es-un-repetidor-de-wifi-y-como-funciona": "¿Qué es un Repetidor WiFi y Cómo Funciona Exactamente?",
    "que-pasa-si-uso-un-router-como-repetidor": "Cómo Usar un Router Viejo como Repetidor WiFi (Paso a Paso)",
    "cuantos-repetidores-wi-fi-se-pueden-poner-en-una-casa": "¿Cuántos Repetidores WiFi Se Pueden Conectar en una Casa?",
    "cuantas-personas-se-pueden-conectar-a-un-repetidor-wifi": "¿Cuántos Dispositivos Soporta un Repetidor WiFi a la Vez?",
    "cuando-se-recomienda-usar-un-repetidor": "¿Cuándo Conviene Usar un Repetidor WiFi en Casa?",
    "cuales-son-los-tipos-de-repetidores": "Tipos de Repetidores WiFi: Doble Banda, Mesh, PLC y AP",
    "cuales-son-las-desventajas-de-un-repetidor": "Desventajas de un Repetidor WiFi: Lo Que Debes Saber",
    "cual-es-el-repetidor-de-wifi-mas-potente": "¿Cuál es el Repetidor WiFi Más Potente? (Alcance y WiFi 6)",
    "cual-es-el-mejor-repetidor-de-senal-de-internet": "¿Cuál es el Mejor Repetidor WiFi para Casa? Guía Técnica",
    "como-se-utiliza-un-repetidor-de-senal-wifi": "Cómo Funciona y Se Usa un Repetidor WiFi Paso a Paso",
    "como-saber-si-necesito-un-repetidor-de-wifi": "Cómo Saber Si Necesitas un Repetidor WiFi o un Mesh",
    "como-hacer-para-que-la-senal-del-wi-fi-sea-mas-fuerte": "Cómo Hacer que la Señal WiFi Llegue Más Fuerte en Casa",
    "como-debe-estar-configurado-mi-router": "Cómo Configurar Bien tu Router WiFi para Máxima Señal",
    "como-configurar-un-router-para-que-tenga-mas-alcance": "Cómo Dar Más Alcance WiFi a tu Router (Canales y dBm)",
    "como-configurar-mi-router-para-que-el-internet-sea-mas-rapido": "Cómo Configurar el Router para Tener Internet Más Rápido",
    "como-aumentar-la-senal-de-un-repetidor": "Cómo Aumentar la Señal y Alcance de tu Repetidor WiFi",
}

# Contextual internal links map by category -> (url, anchor_text)
CATEGORY_INTERNAL_LINKS = {
    "guias": [
        ("/guias/comparativa-entre-repetidores-de-senal-y-sistemas-mesh/", "comparativa técnica entre repetidores WiFi y sistemas Mesh"),
        ("/resenas/tp-link-re505x-vs-re550-vs-re700x-comparativa-wifi-6/", "análisis TP-Link RE505X vs RE550 vs RE700X WiFi 6"),
        ("/guias/plc-powerline-vs-repetidor-wifi-vs-mesh-cual-elegir/", "cuándo elegir PLC Powerline frente a repetidor o Mesh"),
        ("/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/", "dónde colocar el repetidor en el punto intermedio (-60 dBm)"),
        ("/calculadora-cobertura-wifi/", "calculadora interactiva de cobertura WiFi por m²"),
    ],
    "resenas": [
        ("/resenas/tp-link-re505x-vs-re550-vs-re700x-comparativa-wifi-6/", "comparativa TP-Link RE505X vs RE550 vs RE700X"),
        ("/resenas/tp-link-re200-vs-re305-vs-re330-diferencias-opiniones/", "diferencias entre TP-Link RE200, RE305 y RE330"),
        ("/guias/comparativa-entre-repetidores-de-senal-y-sistemas-mesh/", "guía Repetidor WiFi vs Sistema Mesh"),
        ("/configuracion/configurar-repetidor-en-modo-punto-de-acceso/", "cómo configurar el Modo Punto de Acceso (AP) por Ethernet"),
        ("/calculadora-cobertura-wifi/", "simulador de cobertura WiFi por metros cuadrados"),
    ],
    "problemas-y-soluciones": [
        ("/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/", "soluciones al error conectado pero sin acceso a internet"),
        ("/problemas-y-soluciones/la-velocidad-baja-mucho-cuando-uso-el-repetidor/", "cómo evitar que el repetidor reduzca tu velocidad WiFi"),
        ("/configuracion/entrar-tplinkrepeater-net-192-168-0-254-configurar/", "guía para entrar a tplinkrepeater.net y 192.168.0.254"),
        ("/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/", "ubicación óptima del repetidor WiFi (-60 dBm)"),
        ("/diagnostico-red-wifi/", "herramienta de diagnóstico de fallos WiFi online"),
    ],
    "configuracion": [
        ("/configuracion/configurar-repetidor-en-modo-punto-de-acceso/", "configuración en Modo Punto de Acceso (AP) por cable"),
        ("/configuracion/entrar-tplinkrepeater-net-192-168-0-254-configurar/", "acceso al panel 192.168.0.254 y tplinkrepeater.net"),
        ("/problemas-y-soluciones/repetidor-conectado-pero-sin-acceso-a-internet/", "reparar repetidor conectado pero sin internet"),
        ("/curiosidades/como-colocar-las-antenas-de-un-repetidor-wifi/", "orientación correcta de antenas a 90° y 45°"),
        ("/diagnostico-red-wifi/", "asistente interactivo de diagnóstico WiFi"),
    ],
    "seguridad": [
        ("/seguridad/como-proteger-tu-red-wifi-con-repetidores/", "guía maestra para proteger tu red WiFi con WPA3 y WPS desactivado"),
        ("/seguridad/como-detectar-si-alguien-usa-tu-repetidor-sin-permiso/", "cómo detectar intrusos conectados a tu repetidor"),
        ("/seguridad/como-bloquear-dispositivos-desconocidos-desde-el-repetidor/", "bloquear dispositivos desconocidos por filtrado MAC"),
        ("/configuracion/entrar-tplinkrepeater-net-192-168-0-254-configurar/", "entrar al panel de administración del repetidor"),
    ],
    "curiosidades": [
        ("/curiosidades/que-tanto-alcance-tiene-un-repetidor-wifi/", "alcance real en metros de un repetidor WiFi"),
        ("/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/", "mejores lugares para colocar el repetidor en casa"),
        ("/curiosidades/como-colocar-las-antenas-de-un-repetidor-wifi/", "cómo orientar las antenas del repetidor WiFi"),
        ("/guias/comparativa-entre-repetidores-de-senal-y-sistemas-mesh/", "repetidor WiFi vs sistema Mesh y PLC"),
        ("/calculadora-cobertura-wifi/", "calculadora de cobertura WiFi por m²"),
    ],
    "usos": [
        ("/guias/mejores-repetidores-wi-fi-para-casas-grandes-con-varias-plantas/", "mejores repetidores WiFi y Mesh para espacios grandes"),
        ("/guias/plc-powerline-vs-repetidor-wifi-vs-mesh-cual-elegir/", "comparativa PLC Powerline vs Repetidor vs Mesh"),
        ("/resenas/tp-link-deco-x50-vs-deco-m4-vs-e4-mejor-wifi-mesh/", "análisis de sistemas WiFi Mesh TP-Link Deco X50 vs M4"),
        ("/configuracion/configurar-repetidor-en-modo-punto-de-acceso/", "instalación profesional en Modo Punto de Acceso (AP)"),
        ("/calculadora-cobertura-wifi/", "calculadora de nodos y cobertura por m²"),
    ],
    "trucos": [
        ("/trucos/mejores-lugares-para-poner-un-repetidor-wifi-en-casa/", "dónde colocar tu repetidor WiFi con la regla de los -60 dBm"),
        ("/curiosidades/como-colocar-las-antenas-de-un-repetidor-wifi/", "ángulos óptimos de antenas (90° y 45°)"),
        ("/problemas-y-soluciones/la-velocidad-baja-mucho-cuando-uso-el-repetidor/", "cómo evitar la caída de velocidad en el repetidor"),
        ("/configuracion/configurar-repetidor-en-modo-punto-de-acceso/", "obtener 100% de velocidad con Modo Punto de Acceso"),
    ],
}


def make_short_seo_title(post: dict) -> str:
    slug = post["slug"]
    if slug in PILLAR_UPGRADES and PILLAR_UPGRADES[slug].get("seoTitle"):
        return PILLAR_UPGRADES[slug]["seoTitle"]
    if slug in EXACT_SEO_TITLES:
        return EXACT_SEO_TITLES[slug]

    title = post.get("seoTitle") or post["title"]
    # Clean common robotic prefixes/suffixes for /usos/ and other posts
    if post["category"] == "usos" and slug.startswith("repetidores-de-wi-fi-para-"):
        topic = slug.replace("repetidores-de-wi-fi-para-", "").replace("-", " ").title()
        # Preserve Spanish accents nicely from original title if possible
        m = re.search(r"para\s+([^:–-]+)", title, re.I)
        if m:
            topic = m.group(1).strip()
        candidate = f"Repetidores WiFi para {topic}: Guía y Modelos"
        if len(candidate) <= 58:
            return candidate
        candidate2 = f"Repetidores WiFi para {topic}"
        if len(candidate2) <= 58:
            return candidate2
        return candidate2[:55].rsplit(" ", 1)[0]

    # Strip boilerplate prefixes
    cleaned = re.sub(
        r"^(Guía\s+(Definitiva|Completa|Esencial)\s*:?\s*|Descubre\s+|Mejora\s+tu\s+Conexión\s*:?\s*|Optimizando\s+la\s+Conexión\s*:?\s*)",
        "",
        title,
        flags=re.I,
    ).strip()
    cleaned = re.sub(
        r"\s*[-–:|]\s*(Guía\s+(Completa|Definitiva).*|Mejora\s+Tu\s+Conexión.*|Conexión\s+Sin\s+Límites.*)$",
        "",
        cleaned,
        flags=re.I,
    ).strip()
    if len(cleaned) <= 58:
        return cleaned
    return cleaned[:57].rsplit(" ", 1)[0].rstrip(":-,;")


def inject_contextual_links(post: dict) -> str:
    html = post["content"]
    # Remove any previous auto-injected block so script is idempotent
    html = re.sub(
        r'\s*<div data-seo-links="true"[\s\S]*?</div>\s*',
        "\n",
        html,
    )
    own_url = f"/{post['category']}/{post['slug']}/"
    existing_hrefs = set(re.findall(r'href="(/[^"]+)"', html))

    pool = CATEGORY_INTERNAL_LINKS.get(post["category"], CATEGORY_INTERNAL_LINKS["guias"])
    selected = []
    for url, anchor in pool:
        if url != own_url and url not in existing_hrefs:
            selected.append((url, anchor))
        if len(selected) == 3:
            break

    # Ensure at least 3 links in body even if some already existed
    if len(existing_hrefs) + len(selected) < 3:
        for url, anchor in CATEGORY_INTERNAL_LINKS["guias"] + CATEGORY_INTERNAL_LINKS["problemas-y-soluciones"]:
            if url != own_url and url not in existing_hrefs and all(u != url for u, _ in selected):
                selected.append((url, anchor))
            if len(existing_hrefs) + len(selected) >= 3:
                break

    if not selected:
        return html

    links_html = " · ".join(
        f'<a href="{url}">{anchor}</a>' for url, anchor in selected
    )
    callout = (
        '\n<div data-seo-links="true" class="my-6 rounded-xl border border-slate-200 bg-slate-50/90 p-4 text-sm">'
        f"<p><strong>Guías técnicas relacionadas para profundizar:</strong> {links_html}.</p>"
        "</div>\n"
    )

    # Insert before the last H2 if possible, otherwise append at end
    h2_matches = list(re.finditer(r"<h2\b", html, re.I))
    if len(h2_matches) >= 2:
        pos = h2_matches[-1].start()
        return html[:pos] + callout + html[pos:]
    return html + callout


def main():
    with open(POSTS_PATH, "r", encoding="utf-8") as f:
        posts = json.load(f)

    with open(CATEGORIES_PATH, "r", encoding="utf-8") as f:
        categories = json.load(f)

    consolidated_redirects = {
        "que-es-el-internet-de-las-cosas-breve-historia": "/usos/repetidores-de-wi-fi-para-dispositivos-iot-internet-de-las-cosas/"
    }

    kept_posts = []
    pruned_historia = 0
    pruned_matrix = 0
    pruned_cannibal = 0

    for p in posts:
        cat = p["category"]
        slug = p["slug"]

        # 1. Remove off-topic historia posts
        if cat == "historia":
            pruned_historia += 1
            continue

        # 2. Remove exact cannibalized duplicates
        if slug in CANNIBAL_EXACT_REDIRECTS:
            consolidated_redirects[slug] = CANNIBAL_EXACT_REDIRECTS[slug]
            pruned_cannibal += 1
            continue

        # 3. Remove combinatorial matrix duplicates
        matched_matrix = False
        for m_cat, m_pref, m_dest in MATRIX_RULES:
            if cat == m_cat and slug.startswith(m_pref):
                consolidated_redirects[slug] = m_dest
                pruned_matrix += 1
                matched_matrix = True
                break
        if matched_matrix:
            continue

        kept_posts.append(p)

    # 4. Upgrade Pillar & Quick-Win posts
    upgraded_count = 0
    for p in kept_posts:
        slug = p["slug"]
        if slug in PILLAR_UPGRADES:
            up = PILLAR_UPGRADES[slug]
            p["seoTitle"] = up["seoTitle"]
            p["excerpt"] = up["excerpt"]
            p["isTopSeo"] = up["isTopSeo"]
            p["modified"] = RELEASE_TS
            # Idempotent prepend/append marker check
            if 'data-pillar-upgraded="true"' not in p["content"]:
                prepend = f'<div data-pillar-upgraded="true">{up["prepend_html"]}</div>\n'
                append = f'\n{up["append_html"]}' if up.get("append_html") else ""
                p["content"] = prepend + p["content"] + append
            upgraded_count += 1

    # 5. Add 12 brand-new transactional/model/ISP guides
    existing_slugs = {p["slug"] for p in kept_posts}
    added_new = 0
    for ng in NEW_GUIDES:
        if ng["slug"] in existing_slugs:
            # Update existing if re-run
            for idx, existing in enumerate(kept_posts):
                if existing["slug"] == ng["slug"]:
                    kept_posts[idx] = {
                        **ng,
                        "categories": [{"slug": ng["category"], "name": ng["categoryName"]}],
                        "date": RELEASE_TS,
                        "modified": RELEASE_TS,
                        "featuredImageId": None,
                        "inlineRelated": [],
                        "type": "post",
                        "status": "publish",
                    }
                    break
        else:
            kept_posts.insert(
                0,
                {
                    **ng,
                    "categories": [{"slug": ng["category"], "name": ng["categoryName"]}],
                    "date": RELEASE_TS,
                    "modified": RELEASE_TS,
                    "featuredImageId": None,
                    "inlineRelated": [],
                    "type": "post",
                    "status": "publish",
                },
            )
            existing_slugs.add(ng["slug"])
            added_new += 1

    # 6. Normalize seoTitle, clean dead inlineRelated, inject contextual internal links
    valid_slug_set = {p["slug"] for p in kept_posts}
    valid_routes = {f"/{p['category']}/{p['slug']}/" for p in kept_posts} | {
        "/",
        "/calculadora-cobertura-wifi/",
        "/diagnostico-red-wifi/",
        "/hola-hablamos/",
        "/guias/",
        "/resenas/",
        "/problemas-y-soluciones/",
        "/configuracion/",
        "/seguridad/",
        "/curiosidades/",
        "/usos/",
        "/trucos/",
    }

    available_images = set(os.listdir(IMAGES_DIR))
    missing_images = []
    broken_links = []

    for p in kept_posts:
        # Ensure seoTitle <= 58 chars
        p["seoTitle"] = make_short_seo_title(p)
        # Filter inlineRelated to valid kept slugs only
        if p.get("inlineRelated"):
            cleaned_rel = []
            for item in p["inlineRelated"]:
                parts = item.get("url", "").strip("/").split("/")
                if parts and parts[-1] in valid_slug_set:
                    cleaned_rel.append(item)
            p["inlineRelated"] = cleaned_rel
        # Inject contextual in-body HTML links
        p["content"] = inject_contextual_links(p)
        # Verify featured image exists on disk
        img_fn = p.get("featuredImageUrl", "").split("/")[-1]
        if img_fn not in available_images:
            missing_images.append((p["slug"], img_fn))
        # Verify internal hrefs inside HTML body
        for href in re.findall(r'href="(/[^"#]+)"', p["content"]):
            norm = href if href.endswith("/") else href + "/"
            if norm not in valid_routes:
                broken_links.append((p["slug"], href))

    # 7. Update categories.json (remove historia, recompute counts)
    cat_counts = Counter(p["category"] for p in kept_posts)
    new_categories = []
    for c in categories:
        if c["slug"] == "historia":
            continue
        c["count"] = cat_counts.get(c["slug"], 0)
        new_categories.append(c)

    # Sort categories logically (put resenas & guias high, or keep by count desc)
    new_categories.sort(key=lambda x: (-x["count"], x["slug"]))

    # 8. Write updated data/posts.json
    with open(POSTS_PATH, "w", encoding="utf-8") as f:
        json.dump(kept_posts, f, ensure_ascii=False, indent=2)

    # 9. Write updated data/categories.json
    with open(CATEGORIES_PATH, "w", encoding="utf-8") as f:
        json.dump(new_categories, f, ensure_ascii=False, indent=2)

    # 10. Regenerate public/search-index.json
    search_index = [
        {
            "t": p["title"],
            "s": p["slug"],
            "c": p["category"],
            "n": p["categoryName"],
            "r": p["readTime"],
        }
        for p in kept_posts
    ]
    with open(SEARCH_INDEX_PATH, "w", encoding="utf-8") as f:
        json.dump(search_index, f, ensure_ascii=False)

    # 11. Write src/lib/consolidated-redirects.ts
    # Verify every redirect destination is a valid live route!
    bad_redirect_targets = [
        (k, v) for k, v in consolidated_redirects.items() if v not in valid_routes
    ]
    assert not bad_redirect_targets, f"Invalid redirect destinations: {bad_redirect_targets[:5]}"

    ts_lines = [
        "// Auto-generated by scripts/seo-consolidate-and-upgrade.py",
        "// Maps pruned programmatic & cannibalized slugs -> canonical Pillar Guide URLs (HTTP 308).",
        "export const CONSOLIDATED_SLUG_REDIRECTS: Record<string, string> = {",
    ]
    for slug in sorted(consolidated_redirects.keys()):
        ts_lines.append(f'  "{slug}": "{consolidated_redirects[slug]}",')
    ts_lines.append("};\n")
    with open(REDIRECTS_TS_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(ts_lines))

    # 12. Summary & Assertions
    total_body_links = sum(
        len(re.findall(r'href="/[^"]+"', p["content"])) for p in kept_posts
    )
    over_60 = [p["slug"] for p in kept_posts if len(p["seoTitle"]) > 60]

    print("=== SEO CONSOLIDATION & UPGRADE COMPLETE ===")
    print(f"Pruned historia (404): {pruned_historia}")
    print(f"Pruned matrix clones (308): {pruned_matrix}")
    print(f"Pruned cannibalized clones (308): {pruned_cannibal}")
    print(f"Upgraded pillar/quick-win posts: {upgraded_count}")
    print(f"Added brand-new model/ISP guides: {added_new}")
    print(f"Final active posts: {len(kept_posts)}")
    print(f"Consolidated redirect entries: {len(consolidated_redirects)}")
    print(f"Categories ({len(new_categories)}): {[(c['slug'], c['count']) for c in new_categories]}")
    print(f"Avg in-body internal links/post: {total_body_links / len(kept_posts):.2f}")
    print(f"seoTitle > 60 chars: {len(over_60)} {over_60[:5]}")
    print(f"Missing images: {len(missing_images)} {missing_images[:5]}")
    print(f"Broken in-body links: {len(broken_links)} {broken_links[:5]}")

    assert len(over_60) == 0, f"Found seoTitles > 60 chars: {over_60}"
    assert len(missing_images) == 0, f"Missing images: {missing_images}"
    assert len(broken_links) == 0, f"Broken internal links: {broken_links}"
    assert total_body_links / len(kept_posts) >= 3.0, "Avg internal links < 3.0"


if __name__ == "__main__":
    main()
