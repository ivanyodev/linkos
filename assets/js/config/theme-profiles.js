// Perfiles de la interfaz. Sin DOM ni storage: solo datos y resolución de IDs.
// Para añadir un ajuste (accent, folderColor, windows, wallpaper), agrega un campo a SCHEMA.
// Cada opción aporta "tokens" (variables CSS); los campos posteriores sobrescriben a los anteriores.
// Ejemplo:
//   accent: { label: "Color de acento", default: "blue",
//             options: { blue: { label: "Azul", tokens: {} }, red: { label: "Rojo", tokens: { "--icon-accent": "#dc2626" } } } }
(() => {
  const PREFIX = "aero:v1";

  const SCHEMA = {
    mode: {
      label: "Modo de la interfaz",
      default: "light",
      options: {
        light: {
          label: "Modo claro",
          wallpaper: "assets/images/wallpaper_light.jpg",
          tokens: {
          "--wallpaper-color": "#0f5bbf",
          "--window-frame": "linear-gradient(180deg, rgba(218, 238, 255, 0.62) 0%, rgba(145, 192, 235, 0.46) 24px, rgba(175, 212, 245, 0.54) 100%)",
          "--window-border": "1px solid rgba(255, 255, 255, 0.78)",
          "--title-text": "#091b30",
          "--title-shadow": "0 1px 0 rgba(255, 255, 255, 0.75)",
          "--content-border": "1px solid rgba(25, 52, 84, 0.42)",
          "--field-bg": "rgba(255, 255, 255, 0.85)",
          "--hover-bg": "rgba(186, 226, 255, 0.55)",
          "--card-bg": "rgba(255, 255, 255, 0.78)",
          "--card-border": "1px solid rgba(20, 48, 82, 0.14)",
          "--selected-bg": "rgba(186, 226, 255, 0.85)",
          "--pill-bg": "linear-gradient(180deg, #ffffff 0%, #e4f1fc 100%)",
          "--pill-text": "#102a47",
          "--drop-bg": "#cde8ff",
          "--pill-selected-bg": "#cde8ff",
          "--menu-bg": "rgba(244, 249, 255, 0.96)",
          "--control-text": "#10243b",
          "--dialog-frame": "linear-gradient(180deg, rgba(218, 238, 255, 0.85), rgba(152, 198, 240, 0.82))",
          "--dialog-title-text": "#0b2038",
          "--dialog-bg": "#ffffff",
          "--button-bg": "linear-gradient(180deg, #ffffff, #dce9f7)",
          "--start-bg": "linear-gradient(180deg, rgba(34, 72, 118, 0.92) 0%, rgba(14, 32, 56, 0.95) 100%)",
          "--taskbar-bg": "linear-gradient(180deg, rgba(120, 165, 208, 0.45) 0%, rgba(24, 48, 78, 0.76) 45%, rgba(10, 22, 38, 0.88) 100%)",
          "--search-bg": "rgba(255, 255, 255, 0.88)",
          "--search-text": "#0e2238",
          "--folder-color": "#f4b400",
          "--folder-color-taskbar": "#f4b400",
          "--folder-color-tile": "#eab308",
          "--folder-color-mark": "#b7860b",
          "--icon-neutral": "#334155",
          "--icon-accent": "#2563eb",
          "--icon-rename": "#b45309",
          "--icon-delete": "#dc2626",
          "--aero-window-bg": "rgba(242, 248, 255, 0.92)",
          "--text-muted-dark": "#4b6079",
          "--text-dark": "#102033"
          }
        },
        dark: {
          label: "Modo oscuro",
          wallpaper: "assets/images/wallpaper_dark.jpg",
          tokens: {
          "--wallpaper-color": "#020818",
          "--window-frame": "linear-gradient(180deg, rgba(70, 88, 112, 0.78) 0%, rgba(36, 48, 68, 0.74) 24px, rgba(30, 41, 59, 0.82) 100%)",
          "--window-border": "1px solid rgba(148, 163, 184, 0.45)",
          "--title-text": "#f1f5f9",
          "--title-shadow": "0 1px 2px rgba(0, 0, 0, 0.8)",
          "--content-border": "1px solid rgba(148, 163, 184, 0.3)",
          "--field-bg": "#111c2e",
          "--hover-bg": "rgba(96, 165, 250, 0.22)",
          "--card-bg": "rgba(36, 48, 68, 0.9)",
          "--card-border": "1px solid rgba(148, 163, 184, 0.22)",
          "--selected-bg": "rgba(59, 130, 246, 0.38)",
          "--pill-bg": "linear-gradient(180deg, #2b3a52 0%, #1f2b40 100%)",
          "--pill-text": "#e2e8f0",
          "--drop-bg": "#1e4a7a",
          "--pill-selected-bg": "#1e4a7a",
          "--menu-bg": "rgba(26, 36, 54, 0.97)",
          "--control-text": "#e2e8f0",
          "--dialog-frame": "linear-gradient(180deg, rgba(70, 88, 112, 0.96), rgba(36, 48, 68, 0.96))",
          "--dialog-title-text": "#f1f5f9",
          "--dialog-bg": "#172133",
          "--button-bg": "linear-gradient(180deg, #3b4a63, #29364c)",
          "--start-bg": "linear-gradient(180deg, rgba(30, 41, 59, 0.96) 0%, rgba(8, 13, 24, 0.97) 100%)",
          "--taskbar-bg": "linear-gradient(180deg, rgba(71, 85, 105, 0.45) 0%, rgba(15, 23, 42, 0.85) 45%, rgba(2, 6, 17, 0.94) 100%)",
          "--search-bg": "rgba(30, 41, 59, 0.92)",
          "--search-text": "#e2e8f0",
          "--folder-color": "#5f7391",
          "--folder-color-taskbar": "#9fb0c9",
          "--folder-color-tile": "#5f7391",
          "--folder-color-mark": "#9fb0c9",
          "--icon-neutral": "#cbd5e1",
          "--icon-accent": "#60a5fa",
          "--icon-rename": "#f59e0b",
          "--icon-delete": "#f87171",
          "--aero-window-bg": "rgba(17, 25, 40, 0.95)",
          "--text-muted-dark": "#94a3b8",
          "--text-dark": "#e2e8f0"
          }
        }
      }
    },
    accent: {
      group: "Color secundario",
      label: "Elegir color de énfasis",
      control: "swatches",
      default: "default",
      pattern: /^#[0-9a-f]{6}$/, // color personalizado
      options: {
        // "Predeterminado" conserva los colores propios de cada modo.
        default: {
          label: "Predeterminado",
          tokens: {
            "--accent-color": "#2f8fdc",
            "--accent-soft": "rgba(47, 143, 220, 0.35)",
            "--accent-border": "rgba(145, 218, 255, 0.78)"
          }
        },
        blue: { label: "Azul", color: "#1e7fd6", tokens: {} },
        red: { label: "Rojo", color: "#d13438", tokens: {} },
        purple: { label: "Morado", color: "#7b4bc4", tokens: {} },
        green: { label: "Verde", color: "#2e9e4f", tokens: {} },
        orange: { label: "Naranja", color: "#e8761a", tokens: {} }
      }
    },
    aero: {
      group: "Transparencia",
      label: "Modo Aero",
      control: "switch",
      default: "true",
      options: { true: { label: "Activado", tokens: {} }, false: { label: "Desactivado", tokens: {} } }
    },
    wallpaperFit: {
      group: "Fondo",
      label: "Ajuste del wallpaper",
      control: "select",
      default: "extend",
      options: {
        extend: {
          label: "Extender",
          tokens: { "--wallpaper-size": "cover", "--wallpaper-repeat": "no-repeat", "--wallpaper-position": "center" }
        },
        fit: {
          label: "Ajustar",
          tokens: { "--wallpaper-size": "contain", "--wallpaper-repeat": "no-repeat", "--wallpaper-position": "center" }
        },
        stretch: {
          label: "Expandir",
          tokens: { "--wallpaper-size": "100% 100%", "--wallpaper-repeat": "no-repeat", "--wallpaper-position": "center" }
        },
        tile: {
          label: "Mosaico",
          tokens: { "--wallpaper-size": "480px auto", "--wallpaper-repeat": "repeat", "--wallpaper-position": "top left" }
        },
        center: {
          label: "Centro",
          tokens: { "--wallpaper-size": "50vw auto", "--wallpaper-repeat": "no-repeat", "--wallpaper-position": "center" }
        }
      }
    }
  };

  const isValid = (key, value) => Object.hasOwn(SCHEMA, key) && typeof value === "string" &&
    (Object.hasOwn(SCHEMA[key].options, value) || Boolean(SCHEMA[key].pattern?.test(value)));

  // Completa con los valores por defecto lo que falte o no sea válido.
  const normalize = (settings = {}) => Object.fromEntries(
    Object.entries(SCHEMA).map(([key, field]) =>
      [key, isValid(key, settings[key]) ? settings[key] : field.default])
  );

  // Ejemplo: "aero:v1|mode=dark|accent=#ff0066|aero=true|wallpaperFit=extend"
  const buildId = (settings) => [
    PREFIX,
    ...Object.entries(normalize(settings)).map(([key, value]) => `${key}=${value}`)
  ].join("|");

  const parseId = (id) => {
    const [prefix, ...pairs] = String(id ?? "").split("|");
    return normalize(prefix === PREFIX ? Object.fromEntries(pairs.map((pair) => pair.split("="))) : {});
  };

  const resolve = (id) => {
    const settings = parseId(id);
    const { mode, accent, aero } = settings;
    let tokens = Object.assign(
      {},
      ...Object.entries(settings).map(([key, value]) => SCHEMA[key].options[value]?.tokens ?? {})
    );
    // Predefinido (con "color") o personalizado (el propio valor es el color).
    const color = SCHEMA.accent.options[accent] ? SCHEMA.accent.options[accent].color : accent;
    if (color) Object.assign(tokens, App.accentTokens.build(color, mode));
    if (aero === "false") tokens = App.accentTokens.solidify(tokens, mode);
    const { wallpaper } = SCHEMA.mode.options[mode];
    return { id: buildId(settings), settings, tokens, wallpaper };
  };

  App.themeProfiles = { SCHEMA, buildId, resolve };
})();
