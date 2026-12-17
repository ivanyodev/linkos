// Aplica el perfil activo. La configuración vive en el JSON (propiedad theme); no usa localStorage.
(() => {
  let profile;
  let appliedTokens = [];

  const apply = (id) => {
    profile = App.themeProfiles.resolve(id);
    const root = document.documentElement;
    appliedTokens.forEach((name) => root.style.removeProperty(name));
    appliedTokens = Object.keys(profile.tokens);
    appliedTokens.forEach((name) => root.style.setProperty(name, profile.tokens[name]));
    // URL absoluta: así no depende de la hoja de estilos que use la variable.
    const image = new URL(profile.wallpaper, document.baseURI).href;
    root.style.setProperty("--wallpaper-image", `url("${image}")`);
    root.dataset.mode = profile.settings.mode;
    root.dataset.aero = profile.settings.aero;
    root.style.colorScheme = profile.settings.mode;
  };

  const set = (key, value) => {
    apply(App.themeProfiles.buildId({ ...profile.settings, [key]: value }));
  };

  const applySettings = (settings) => {
    apply(App.themeProfiles.buildId(settings || {}));
  };

  App.theme = { set, getSettings: () => ({ ...profile.settings }), applySettings };

  // Se aplica al cargar en <head>, antes del primer pintado (valores por defecto del SCHEMA).
  apply(null);
})();
