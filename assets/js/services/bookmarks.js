// Datos puros: JSON de marcadores <-> árbol interno. No toca el DOM.
(() => {
  const { createId, nowIso, defaultSort } = App.utils;

  const ensureCreatedAt = (value) => {
    if (typeof value === "string" && !Number.isNaN(Date.parse(value))) return value;
    if (typeof value === "number" && Number.isFinite(value)) return new Date(value).toISOString();
    return nowIso();
  };

  const normalizeSort = (raw) => {
    const by = raw?.by === "createdAt" ? "createdAt" : "name";
    const direction = raw?.direction === "desc" ? "desc" : "asc";
    return { by, direction };
  };

  const normalizeNode = (node, fallbackName = "Carpeta") => {
    const links = [];
    const folders = [];
    const items = Array.isArray(node?.children) ? node.children : [];

    for (const item of items) {
      if (!item || typeof item !== "object") continue;
      if (Array.isArray(item.children)) {
        folders.push(normalizeNode(item, item.title || "Carpeta"));
      } else if (item.url) {
        links.push({
          id: createId("lnk"),
          title: item.title || item.url,
          url: item.url,
          description: typeof item.description === "string" ? item.description.trim() : "",
          createdAt: ensureCreatedAt(item.createdAt ?? item.dateAdded)
        });
      }
    }

    return {
      id: createId("fld"),
      name: node?.title || fallbackName,
      links,
      folders,
      sort: normalizeSort(node?.sort || defaultSort()),
      createdAt: ensureCreatedAt(node?.createdAt ?? node?.dateAdded)
    };
  };

  const parse = (raw) => {
    const { defaultRootName } = App.config;
    if (!raw || typeof raw !== "object") {
      return {
        name: defaultRootName,
        links: [],
        folders: [],
        sort: defaultSort(),
        createdAt: nowIso()
      };
    }

    const root = normalizeNode(raw, "Bookmarks");
    const toolbar = root.folders.find((f) => f.name.toLowerCase() === defaultRootName.toLowerCase());
    return toolbar || root;
  };

  const ensureMeta = (folder) => {
    if (!folder.createdAt) folder.createdAt = ensureCreatedAt(null);
    if (!folder.sort) folder.sort = defaultSort();
    else folder.sort = normalizeSort(folder.sort);
    folder.links.forEach((link) => {
      if (!link.createdAt) link.createdAt = ensureCreatedAt(null);
      if (typeof link.description !== "string") link.description = "";
      else link.description = link.description.trim();
    });
    folder.folders.forEach(ensureMeta);
    return folder;
  };

  const serializeFolder = ({ name, folders, links, sort, createdAt }) => ({
    title: name,
    createdAt: ensureCreatedAt(createdAt),
    sort: normalizeSort(sort || defaultSort()),
    children: [
      ...folders.map(serializeFolder),
      ...links.map(({ title, url, description, createdAt: ca }) => ({
        title,
        url,
        description: typeof description === "string" ? description.trim() : "",
        createdAt: ensureCreatedAt(ca)
      }))
    ]
  });

  const serialize = (tree) => ({
    title: "Bookmarks",
    theme: App.theme.getSettings(),
    children: [serializeFolder(tree)]
  });

  const flattenLinks = (folder, path = []) => {
    const currentPath = [...path, folder.name];
    return [
      ...folder.links.map((l) => ({ ...l, path: currentPath.join(" / "), parentFolder: folder })),
      ...folder.folders.flatMap((sub) => flattenLinks(sub, currentPath))
    ];
  };

  const findPath = (folder, target) => {
    if (folder === target) return [folder];
    for (const sub of folder.folders) {
      const path = findPath(sub, target);
      if (path) return [folder, ...path];
    }
    return null;
  };


  App.bookmarks = {
    parse,
    serialize,
    flattenLinks,
    findPath,
    ensureMeta,
    normalizeSort
  };
})();
