# AGENTS.md — Guía para agentes de IA

Este documento orienta a agentes (Cursor, Claude, Codex, Grok, etc.) que trabajen sobre el proyecto **LinkOS**.

## Resumen del proyecto

**LinkOS** es una aplicación web + extensión Chrome MV3 que simula un escritorio Windows 7 Aero para gestionar marcadores. No usa frameworks ni bundlers: JavaScript vanilla organizado en IIFEs bajo el namespace global `window.App`.

- **Nombre del producto**: LinkOS
- **Entrada UI**: `index.html` (incluye metadatos SEO, Open Graph, Twitter Cards y Schema.org)
- **Service worker**: `assets/js/background.js` (solo abre `index.html` al hacer clic en el icono)
- **Versión**: ver `manifest.json` → `"version": "1.11.0"`
- **Idioma por defecto**: español (`es-PE` en `App.config.locale`)

## Principios de arquitectura (no romper)

1. **Un solo global**: `window.App`. Nunca crear otros globales.
2. **Orden de carga crítico** (definido en `index.html`):
   - Sin `defer`: `namespace.js` → `accent-tokens.js` → `theme-profiles.js` → `theme-manager.js` (el tema debe aplicarse antes del primer paint).
   - Con `defer`: el resto de scripts.
3. **Separación estricta**:
   - `services/` → datos puros, sin DOM.
   - `components/` → UI y eventos de su zona.
   - `features/` → interacciones transversales (selección, DnD, menú contextual).
   - `config/` → datos estáticos y esquemas.
4. **Estado central**: `App.state.tree` es la única fuente de verdad del árbol de marcadores.
5. **Refresco**: después de mutar el árbol, llamar siempre a `App.ui.refresh()` (renderiza desktop + ventanas + taskbar).

## Mapa de módulos

| Módulo | Responsabilidad |
|--------|-----------------|
| `App.bookmarks` | `parse` / `serialize` JSON ↔ árbol, `flattenLinks`, `findPath` |
| `App.clipboard` | Cortar / pegar (solo id + kind; ubicación se resuelve al usar) |
| `App.tree` (tree-actions) | CRUD de carpetas y enlaces |
| `App.theme` / theme-manager | Aplicar perfil, tokens CSS, wallpaper |
| `App.desktop` | Iconos del escritorio + filtro de búsqueda |
| `App.windows` | Gestor de ventanas (abrir, focus, minimize, historial, breadcrumbs) |
| `App.taskbar` | Botones de ventanas abiertas + reloj |
| `App.startMenu` | Import / export JSON |
| `App.contextMenu` | Menú contextual |
| `App.dialogs` | Diálogos de nombre / acceso directo |
| `App.settings` | Panel de configuración de temas |
| `App.items` | Registro WeakMap de elementos ↔ datos + delegación de eventos |
| `App.utils` | `byId`, `createElement`, `escapeHtml`, `createId`, `getFaviconUrl`, etc. |

## Convenciones de código

- **Estilo**: IIFE + asignación a `App.*`. No módulos ES, no TypeScript, no build step.
- **DOM**: preferir `App.utils.createElement` y `escapeHtml` para contenido dinámico.
- **IDs**: `App.utils.createId("lnk")` / `createId("fld")`.
- **Clases CSS**: BEM-like (`window__title`, `taskbar__task--active`, `link-card--cut`).
- **Accesibilidad**: `aria-*`, `aria-current`, botones con `type="button"`.
- **Comentarios**: en español, concisos, orientados a la intención.

## Cómo añadir un nuevo ajuste de tema

1. Editar el `SCHEMA` en `assets/js/config/theme-profiles.js`.
2. Cada opción puede aportar `tokens` (variables CSS) y campos especiales (`wallpaper`, etc.).
3. Los campos posteriores sobrescriben a los anteriores al resolver el perfil.
4. No tocar el DOM desde el schema; el `theme-manager` aplica los tokens.

## Cómo añadir una acción de menú contextual o diálogo

1. Extender `assets/js/features/item-interactions.js` o el componente correspondiente.
2. Usar `App.items.find(target)` para obtener `{ kind, item, parent }`.
3. Mutar el árbol solo a través de `App.tree` / `App.clipboard`.
4. Terminar con `App.ui.refresh()`.

## Formato de datos (bookmarks)

Árbol interno:

```js
{
  id: "fld-...",
  name: "Barra de marcadores",
  links: [{ id: "lnk-...", title, url }],
  folders: [ /* mismo shape recursivo */ ]
}
```

JSON de import/export (compatible con Chrome):

```json
{
  "title": "Bookmarks",
  "children": [
    {
      "title": "Barra de marcadores",
      "children": [
        { "title": "Ejemplo", "url": "https://..." },
        { "title": "Subcarpeta", "children": [] }
      ]
    }
  ]
}
```

`App.bookmarks.parse` normaliza el JSON de Chrome y se queda con la carpeta raíz o la que coincida con `App.config.defaultRootName`.

## Cosas que NO hacer

- No introducir bundlers, frameworks ni TypeScript sin petición explícita.
- No crear segundos namespaces globales.
- No mutar el DOM directamente desde `services/`.
- La configuración de tema vive en el JSON (propiedad `theme`); no se usa `localStorage`.
- No asumir APIs de extensión fuera de `background.js` (la app debe degradar bien como página normal).
- No romper el orden de carga de scripts del tema (pintado sin flash).

## Puntos de extensión habituales

| Necesidad | Dónde tocar |
|-----------|-------------|
| Nuevo color de acento | `theme-profiles.js` + opcionalmente `accent-tokens.js` |
| Nueva acción en menú contextual | `context-menu.js` + `item-interactions.js` |
| Nuevo diálogo | `dialogs.js` + CSS en `dialog.css` |
| Cambiar locale / nombre de exportación | `assets/js/core/namespace.js` → `App.config` |
| Comportamiento de ventanas | `window-manager.js` |
| Favicon / iconos de fallback | `helpers.js` + CSS de `icon-box` / `link-card` |

## Comandos útiles (desarrollo local)

No hay scripts npm. Para probar:

```bash
# Servir estático (opcional)
npx serve .

# O abrir index.html directamente
```

Para empaquetar la extensión: cargar la carpeta raíz como “unpacked” en Chrome.

## Checklist antes de proponer un PR / cambio

- [ ] ¿Sigue siendo vanilla JS bajo `App`?
- [ ] ¿Los servicios no tocan el DOM?
- [ ] ¿Tras mutar el árbol se llama `App.ui.refresh()`?
- [ ] ¿El HTML dinámico pasa por `escapeHtml`?
- [ ] ¿Funciona tanto como extensión como página suelta?
- [ ] ¿El tema se aplica sin flash (scripts de tema sin defer)?


## Funcionalidades añadidas (v1.10)

- **Marquee / multi-select**: `App.items` gestiona selección múltiple; el rectángulo es `#selectionBox`.
- **Snap de ventanas**: lógica en `window-manager.js`; preview `#snapPreview`.
- **createdAt**: asignado en `tree-actions` al crear; normalizado en `bookmarks.parse` / `ensureMeta`.
- **Sort**: `folder.sort = { by, direction }`; opciones en menú contextual de área vacía; se serializa en el JSON de import/export.
- **Clipboard múltiple**: `App.clipboard.cut/copy` aceptan arrays; `paste` y `moveMany` operan en lote.
