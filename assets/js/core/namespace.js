// Único global del proyecto. Debe cargarse primero.
window.App = window.App || {};

App.config = Object.freeze({
  locale: "es-PE",
  defaultRootName: "Barra de marcadores",
  defaultSort: Object.freeze({ by: "name", direction: "asc" })
});

App.state = {
  tree: {
    name: App.config.defaultRootName,
    links: [],
    folders: [],
    sort: { by: "name", direction: "asc" },
    createdAt: new Date().toISOString()
  },
  draggedLink: null
};
