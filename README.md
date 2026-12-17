# LinkOS

Extensión de Chrome (Manifest V3) y página web que recrea un **escritorio estilo Windows 7 Aero** orientado a la gestión de marcadores (bookmarks).

**LinkOS** — Escritorio visual para organizar tus enlaces y carpetas de marcadores.

Versión actual: **1.11.0**

## Descripción

LinkOS convierte tus marcadores en un entorno de escritorio visual:

- Iconos de carpetas y enlaces en el escritorio
- Ventanas con barra de título, botones de control, historial de navegación y breadcrumbs
- Barra de tareas con ventanas abiertas, buscador y reloj
- Menú Inicio (orb) para importar / exportar JSON de marcadores
- Menús contextuales, arrastrar y soltar, cortar / pegar
- Temas claro / oscuro, colores de acento y ajustes de wallpaper
- Panel de configuración
- Selección múltiple por arrastre (marquee) y acciones en lote
- Acoplamiento de ventanas al arrastrar a los bordes (Snap)
- Fecha de creación (`createdAt`) en carpetas y accesos directos
- Ordenamiento persistente por nombre o fecha (menú contextual)

Puede usarse como **extensión de Chrome** o abriendo `index.html` directamente en el navegador.

## Requisitos

- Navegador moderno con soporte de ES modules nativos no requerido (todo es IIFE + `window.App`)
- Chrome / Chromium / Edge (recomendado) para funcionalidad completa de extensión
- Conexión a internet solo para Font Awesome (CDN) y favicons de los enlaces

## Instalación

### Como extensión (Chrome / Edge)

1. Abre `chrome://extensions` (o `edge://extensions`)
2. Activa **Modo de desarrollador**
3. Pulsa **Cargar descomprimida** y selecciona la carpeta del proyecto
4. Haz clic en el icono de la extensión para abrir el escritorio

### Como página web

Abre `index.html` en el navegador (algunas funciones de incógnito solo funcionan como extensión).

## Estructura del proyecto

```
linkos/   (o la carpeta raíz del proyecto)
├── index.html                 # Punto de entrada de la UI (optimizado SEO)
├── manifest.json              # Manifest V3 de la extensión
├── assets/
│   ├── icons/
│   │   ├── favicon.ico
│   │   └── start-orb.png
│   ├── images/
│   │   ├── preview.jpeg
│   │   ├── wallpaper_light.jpg
│   │   └── wallpaper_dark.jpg
│   ├── css/
│   │   ├── base/              # reset, variables, base
│   │   ├── layout/            # desktop, taskbar
│   │   └── components/        # ventanas, menús, tarjetas, etc.
│   ├── js/
│   │   ├── app.js             # Arranque y eventos globales
│   │   ├── background.js      # Service worker de la extensión
│   │   ├── core/
│   │   ├── config/
│   │   ├── services/
│   │   ├── components/
│   │   ├── features/
│   │   └── utils/
├── data/
│   └── exports/               # Exportaciones JSON locales
├── README.md
└── AGENTS.md
```

## Uso principal

| Acción | Cómo |
|--------|------|
| Abrir carpeta | Doble clic / Enter sobre icono o pastilla de subcarpeta |
| Abrir enlace | Doble clic / Enter (abre en pestaña nueva) |
| Menú contextual | Clic derecho sobre escritorio, carpeta o enlace |
| Importar marcadores | Menú Inicio → Importar (JSON estilo Chrome bookmarks) |
| Exportar marcadores | Menú Inicio → Exportar |
| Buscar | Campo de búsqueda en la barra de tareas |
| Configurar tema | Menú Inicio / atajos → Ajustes |
| Cortar / Pegar | Menú contextual o teclas (Esc cancela el corte) |

El JSON de importación/exportación sigue el formato de marcadores de Chrome (`title` + `children` / `url`).

## Temas

Los perfiles se definen en `assets/js/config/theme-profiles.js` mediante un esquema (`SCHEMA`):

- **Modo**: claro / oscuro
- **Color de énfasis**: predeterminado, azul, rojo, morado, verde, naranja
- **Modo Aero**: activado / desactivado
- **Ajuste del wallpaper**: extender, ajustar, expandir, mosaico, centro

La configuración de la interfaz se guarda en el JSON de import/export bajo la propiedad `theme`.

## Arquitectura

Todo el código vive bajo el namespace global único `window.App`.

- **Estado**: `App.state.tree` (árbol de carpetas y enlaces)
- **UI**: componentes que se registran con `.init()` y se refrescan vía `App.ui.refresh()`
- **Datos**: servicios puros (bookmarks, clipboard, tree-actions) sin tocar el DOM
- **Eventos**: delegación en `item-interactions.js` + listeners globales en `app.js`

## SEO y metadatos

La página (`index.html`) incluye:

- Título y meta description optimizados
- Open Graph y Twitter Cards
- Datos estructurados Schema.org (`WebApplication`)
- Iconos (favicon + apple-touch-icon)
- `theme-color` y `color-scheme`

El `manifest.json` contiene `name`, `short_name`, `description` e iconos para la Chrome Web Store y el navegador.

## Licencia / Créditos

- Iconos: [Font Awesome 6 Free](https://fontawesome.com/) (CDN)
- Estilo visual inspirado en Windows 7 Aero

---

Hecho con ❤️ para recuperar la experiencia de escritorio clásica en el navegador.
**LinkOS** — Tu escritorio de marcadores.
