// Cortar / copiar / pegar. Soporta uno o varios elementos.
(() => {
  // mode: "cut" | "copy"
  // items: [{ kind: "folder" | "link", id }]
  let payload = null;

  const listName = (kind) => (kind === "folder" ? "folders" : "links");

  const locate = (folder, { kind, id }) => {
    const item = folder[listName(kind)].find((entry) => entry.id === id);
    if (item) return { item, parent: folder, kind, id };
    for (const sub of folder.folders) {
      const found = locate(sub, { kind, id });
      if (found) return found;
    }
    return null;
  };

  const resolveAll = () => {
    if (!payload?.items?.length) return [];
    return payload.items
      .map((ref) => locate(App.state.tree, ref))
      .filter(Boolean);
  };

  const canPasteInto = (target) => {
    if (!payload?.items?.length) return false;
    const resolved = resolveAll();
    if (!resolved.length) return false;
    return resolved.every(({ kind, item }) => {
      if (kind !== "folder") return true;
      return !App.bookmarks.findPath(item, target);
    });
  };

  const isCut = (id) =>
    payload?.mode === "cut" && payload.items.some((entry) => entry.id === id);

  const cut = (entries) => {
    const list = Array.isArray(entries) ? entries : [entries];
    payload = {
      mode: "cut",
      items: list.map(({ kind, id }) => ({ kind, id }))
    };
    App.ui.refresh();
  };

  const copy = (entries) => {
    const list = Array.isArray(entries) ? entries : [entries];
    payload = {
      mode: "copy",
      items: list.map(({ kind, id }) => ({ kind, id }))
    };
    App.ui.refresh();
  };

  const cutOne = (kind, id) => cut([{ kind, id }]);

  const clear = () => {
    if (!payload) return;
    payload = null;
    App.ui.refresh();
  };

  const deepCloneFolder = (folder) => {
    const { createId, nowIso, defaultSort } = App.utils;
    return {
      id: createId("fld"),
      name: folder.name,
      createdAt: nowIso(),
      sort: { ...(folder.sort || defaultSort()) },
      links: folder.links.map((link) => ({
        id: createId("lnk"),
        title: link.title,
        url: link.url,
        description: typeof link.description === "string" ? link.description.trim() : "",
        createdAt: nowIso()
      })),
      folders: folder.folders.map(deepCloneFolder)
    };
  };

  const paste = (target) => {
    if (!canPasteInto(target)) return;
    const resolved = resolveAll();
    if (!resolved.length) return;

    if (payload.mode === "cut") {
      App.actions.moveMany(
        resolved.map(({ kind, id, parent }) => ({ kind, id, parent })),
        target
      );
      payload = null;
      return;
    }

    const { createId, nowIso } = App.utils;
    for (const { kind, item } of resolved) {
      if (kind === "link") {
        target.links.push({
          id: createId("lnk"),
          title: item.title,
          url: item.url,
          description: typeof item.description === "string" ? item.description.trim() : "",
          createdAt: nowIso()
        });
      } else {
        target.folders.push(deepCloneFolder(item));
      }
    }
    App.ui.refresh();
  };

  App.clipboard = {
    cut,
    cutOne,
    copy,
    paste,
    clear,
    canPasteInto,
    isCut,
    hasPayload: () => Boolean(payload?.items?.length),
    mode: () => payload?.mode || null
  };
})();
