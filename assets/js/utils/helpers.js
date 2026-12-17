(() => {
  const byId = (id) => document.getElementById(id);

  const createElement = (tag, className = "", attrs = {}) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    for (const [key, value] of Object.entries(attrs)) {
      if (key === "textContent") el.textContent = value;
      else if (key === "innerHTML") el.innerHTML = value;
      // Propiedades booleanas de formularios (checked, disabled, …):
      // setAttribute("checked", false) deja el atributo presente y el navegador lo marca.
      else if (typeof value === "boolean" && key in el) el[key] = value;
      else el.setAttribute(key, value);
    }
    return el;
  };

  const escapeHtml = (value) => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const createId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;

  const getFaviconUrl = (url) => {
    try {
      const { origin } = new URL(url);
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(origin)}&sz=64`;
    } catch {
      return "";
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    const time = Date.parse(iso);
    if (Number.isNaN(time)) return String(iso);
    try {
      return new Date(time).toLocaleString(App.config.locale, {
        dateStyle: "medium",
        timeStyle: "short"
      });
    } catch {
      return String(iso);
    }
  };

  const nowIso = () => new Date().toISOString();

  const defaultSort = () => ({ ...App.config.defaultSort });

  const compareItems = (a, b, sort, nameOf) => {
    const dir = sort?.direction === "desc" ? -1 : 1;
    if (sort?.by === "createdAt") {
      const ta = Date.parse(a.createdAt || 0) || 0;
      const tb = Date.parse(b.createdAt || 0) || 0;
      if (ta !== tb) return (ta - tb) * dir;
    }
    return String(nameOf(a)).localeCompare(String(nameOf(b)), App.config.locale, {
      sensitivity: "base",
      numeric: true
    }) * dir;
  };

  const sortedFolders = (folder) => {
    const sort = folder.sort || defaultSort();
    return [...folder.folders].sort((a, b) => compareItems(a, b, sort, (f) => f.name));
  };

  const sortedLinks = (folder) => {
    const sort = folder.sort || defaultSort();
    return [...folder.links].sort((a, b) => compareItems(a, b, sort, (l) => l.title));
  };

  const rectsIntersect = (a, b) =>
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

  App.utils = {
    byId,
    createElement,
    escapeHtml,
    createId,
    getFaviconUrl,
    formatDate,
    nowIso,
    defaultSort,
    sortedFolders,
    sortedLinks,
    rectsIntersect
  };
})();
