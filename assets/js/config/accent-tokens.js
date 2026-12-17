// Cálculo de colores derivados. Funciones puras: sin DOM ni storage.
(() => {
  const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  // amount: 0 = color original, 1 = color destino.
  const mix = (hex, target, amount) =>
    toRgb(hex).map((c, i) => Math.round(c + (toRgb(target)[i] - c) * amount));
  const rgba = (rgb, alpha = 1) => `rgba(${rgb.join(", ")}, ${alpha})`;

  const build = (color, mode) => {
    const dark = mode === "dark";
    const white = "#ffffff";
    const black = "#000000";
    // Marco claro bajo texto oscuro; marco oscuro bajo texto claro.
    const frame = dark ? mix(color, black, 0.55) : mix(color, white, 0.55);
    const frameTop = dark ? mix(color, black, 0.35) : mix(color, white, 0.72);
    // Barra de tareas y menú Inicio siempre llevan texto blanco.
    const bar = mix(color, black, 0.55);
    const barDeep = mix(color, black, 0.75);
    const border = rgba(mix(color, white, 0.45), 0.9);
    const folder = rgba(dark ? mix(color, black, 0.1) : mix(color, white, 0.15));
    const gradient = (top, bottom, a, b) =>
      `linear-gradient(180deg, ${rgba(top, a)} 0%, ${rgba(bottom, b)} 100%)`;

    return {
      "--accent-color": color,
      "--accent-soft": rgba(toRgb(color), 0.35),
      "--accent-border": border,
      "--window-frame": gradient(frameTop, frame, 0.72, 0.62),
      "--window-border": `1px solid ${border}`,
      "--dialog-frame": gradient(frameTop, frame, 0.9, 0.84),
      "--taskbar-bg": gradient(mix(color, black, 0.3), barDeep, 0.68, 0.86),
      "--start-bg": gradient(bar, barDeep, 0.84, 0.9),
      "--folder-color": folder,
      "--folder-color-tile": folder,
      "--folder-color-mark": rgba(dark ? mix(color, white, 0.45) : mix(color, black, 0.3)),
      "--folder-color-taskbar": rgba(mix(color, white, 0.4))
    };
  };

  // Sin Aero: cada color translúcido se funde con un color base y queda opaco.
  const SURFACES = [
    "--window-frame", "--dialog-frame", "--taskbar-bg", "--start-bg",
    "--menu-bg", "--aero-window-bg", "--card-bg", "--field-bg", "--search-bg"
  ];

  const solidify = (tokens, mode) => {
    const base = mode === "dark" ? [10, 18, 32] : [40, 100, 175];
    const flatten = (value) => value.replace(
      /rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/g,
      (match, r, g, b, a) => `rgb(${[r, g, b]
        .map((c, i) => Math.round(c * a + base[i] * (1 - a))).join(", ")})`
    );
    return Object.fromEntries(Object.entries(tokens).map(
      ([name, value]) => [name, SURFACES.includes(name) ? flatten(value) : value]));
  };

  App.accentTokens = { build, solidify };
})();
