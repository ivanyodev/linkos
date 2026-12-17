// Única capa que modifica el árbol. Cada cambio repinta la interfaz.
(() => {
  const { createId, nowIso, defaultSort } = App.utils;

  const removeById = (list, id) => {
    const index = list.findIndex((item) => item.id === id);
    return index === -1 ? null : list.splice(index, 1)[0];
  };

  const persist = () => {
    App.ui.refresh();
  };

  App.actions = {
    addLink(folder, title, url, description = "") {
      folder.links.push({
        id: createId("lnk"),
        title,
        url,
        description: String(description ?? "").trim(),
        createdAt: nowIso()
      });
      persist();
    },
    addFolder(parent, name) {
      parent.folders.push({
        id: createId("fld"),
        name,
        links: [],
        folders: [],
        sort: defaultSort(),
        createdAt: nowIso()
      });
      persist();
    },
    renameFolder(folder, name) {
      folder.name = name;
      persist();
    },
    renameLink(link, title) {
      link.title = title;
      persist();
    },
    // Actualiza campos editables de un enlace sin tocar id ni createdAt.
    updateLink(link, { title, url, description }) {
      if (typeof title === "string" && title.trim()) link.title = title.trim();
      if (typeof url === "string" && url.trim()) link.url = url.trim();
      if (description !== undefined) {
        link.description = String(description ?? "").trim();
      }
      persist();
    },
    moveLink(linkId, source, target) {
      if (!target || source.id === target.id) return;
      const moved = removeById(source.links, linkId);
      if (!moved) return;
      target.links.push(moved);
      persist();
    },
    moveFolder(folderId, source, target) {
      if (!target || source.id === target.id) return;
      const moved = removeById(source.folders, folderId);
      if (!moved) return;
      if (App.bookmarks.findPath(moved, target)) {
        source.folders.push(moved);
        return;
      }
      target.folders.push(moved);
      persist();
    },
    moveMany(entries, target) {
      if (!target || !entries?.length) return;
      for (const { kind, id, parent } of entries) {
        if (!parent || parent === target) continue;
        if (kind === "link") {
          const moved = removeById(parent.links, id);
          if (moved) target.links.push(moved);
        } else if (kind === "folder") {
          const moved = removeById(parent.folders, id);
          if (!moved) continue;
          if (App.bookmarks.findPath(moved, target)) {
            parent.folders.push(moved);
            continue;
          }
          target.folders.push(moved);
        }
      }
      persist();
    },
    deleteLink(linkId, parent) {
      if (removeById(parent.links, linkId)) persist();
    },
    deleteFolder(folderId, parent) {
      if (removeById(parent.folders, folderId)) persist();
    },
    deleteMany(entries) {
      if (!entries?.length) return;
      for (const { kind, id, parent } of entries) {
        if (!parent) continue;
        if (kind === "link") removeById(parent.links, id);
        else removeById(parent.folders, id);
      }
      persist();
    },
    setSort(folder, by, direction) {
      folder.sort = App.bookmarks.normalizeSort({ by, direction });
      persist();
    }
  };
})();
