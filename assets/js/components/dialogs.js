(() => {
  const { byId, escapeHtml, formatDate } = App.utils;
  let ui;
  let shortcutFolder = null;
  let shortcutEditTarget = null; // link en modo edición
  let nameAction = null; // { mode, target, parentFolder }
  let propsTarget = null;

  const closeShortcut = () => {
    ui.shortcut.classList.remove("dialog--open");
    shortcutFolder = null;
    shortcutEditTarget = null;
  };

  const openShortcut = (folder) => {
    shortcutFolder = folder;
    shortcutEditTarget = null;
    ui.shortcutTitle.textContent = `Nuevo acceso directo en "${folder === App.state.tree ? "Escritorio" : folder.name}"`;
    ui.shortcutSubmit.textContent = "Guardar";
    ui.shortcutName.value = "";
    ui.shortcutUrl.value = "";
    ui.shortcutDesc.value = "";
    ui.shortcut.classList.add("dialog--open");
    ui.shortcutName.focus();
  };

  const openEditLink = (link) => {
    shortcutFolder = null;
    shortcutEditTarget = link;
    ui.shortcutTitle.textContent = "Editar acceso directo";
    ui.shortcutSubmit.textContent = "Guardar cambios";
    ui.shortcutName.value = link.title || "";
    ui.shortcutUrl.value = link.url || "";
    ui.shortcutDesc.value = link.description || "";
    ui.shortcut.classList.add("dialog--open");
    ui.shortcutName.focus();
    ui.shortcutName.select();
  };

  const closeName = () => {
    ui.name.classList.remove("dialog--open");
    nameAction = null;
  };

  const openName = (mode, target, parentFolder) => {
    nameAction = { mode, target, parentFolder };
    const [title, label, value] = {
      "add-folder": () => [`Nueva carpeta en "${parentFolder === App.state.tree ? "Escritorio" : parentFolder.name}"`, "Nombre de la carpeta", ""],
      "rename-folder": () => ["Renombrar carpeta", "Nuevo nombre de la carpeta", target.name],
      "rename-link": () => ["Renombrar acceso directo", "Nuevo nombre del acceso directo", target.title]
    }[mode]();
    ui.nameTitle.textContent = title;
    ui.nameLabel.textContent = label;
    ui.nameInput.value = value;
    ui.name.classList.add("dialog--open");
    ui.nameInput.focus();
    ui.nameInput.select();
  };

  const closeProps = () => {
    ui.props.classList.remove("dialog--open");
    propsTarget = null;
    ui.propsBody.replaceChildren();
  };

  const row = (label, value, { multiline = false } = {}) => {
    const el = document.createElement("div");
    el.className = "props-row";
    const valClass = multiline ? "props-row__value props-row__value--multiline" : "props-row__value";
    el.innerHTML = `<span class="props-row__label">${escapeHtml(label)}</span><span class="${valClass}">${escapeHtml(value ?? "—")}</span>`;
    return el;
  };

  const openProps = (kind, item, parent) => {
    propsTarget = { kind, item, parent };
    const isFolder = kind === "folder";
    ui.propsTitle.textContent = "Propiedades";
    ui.propsBody.replaceChildren();

    if (isFolder) {
      const path = App.bookmarks.findPath(App.state.tree, item) || [];
      const location = path.length
        ? path.map((f) => (f === App.state.tree ? "Escritorio" : f.name)).join(" / ")
        : "—";
      const childFolders = item.folders?.length || 0;
      const childLinks = item.links?.length || 0;
      ui.propsBody.append(
        row("Nombre", item.name),
        row("Tipo", "Carpeta"),
        row("Ubicación", location),
        row("Contiene", `${childFolders} carpeta(s), ${childLinks} acceso(s) directo(s)`),
        row("Creado", formatDate(item.createdAt))
      );
    } else {
      const path = parent ? (App.bookmarks.findPath(App.state.tree, parent) || []) : [];
      const location = path.length
        ? path.map((f) => (f === App.state.tree ? "Escritorio" : f.name)).join(" / ")
        : "—";
      ui.propsBody.append(
        row("Nombre", item.title),
        row("Tipo", "Acceso directo"),
        row("Destino (URL)", item.url, { multiline: true }),
        row("Descripción", item.description || "—", { multiline: true }),
        row("Ubicación", location),
        row("Creado", formatDate(item.createdAt))
      );
    }

    ui.props.classList.add("dialog--open");
  };

  const init = () => {
    ui = {
      shortcut: byId("addShortcutDialog"),
      shortcutTitle: byId("addShortcutTitle"),
      shortcutName: byId("shortcutNameInput"),
      shortcutUrl: byId("shortcutUrlInput"),
      shortcutDesc: byId("shortcutDescInput"),
      shortcutSubmit: byId("shortcutSubmitBtn"),
      name: byId("nameDialog"),
      nameTitle: byId("nameDialogTitle"),
      nameLabel: byId("nameFieldLabel"),
      nameInput: byId("nameDialogInput"),
      props: byId("propsDialog"),
      propsTitle: byId("propsDialogTitle"),
      propsBody: byId("propsDialogBody")
    };

    byId("addShortcutForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = ui.shortcutName.value.trim();
      const url = ui.shortcutUrl.value.trim();
      const description = ui.shortcutDesc.value.trim();
      if (!title || !url) return;

      if (shortcutEditTarget) {
        App.actions.updateLink(shortcutEditTarget, { title, url, description });
        closeShortcut();
        return;
      }

      const folder = shortcutFolder;
      if (!folder) return;
      closeShortcut();
      App.actions.addLink(folder, title, url, description);
    });

    byId("nameDialogForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const value = ui.nameInput.value.trim();
      if (!value || !nameAction) return;
      const { mode, target, parentFolder } = nameAction;
      closeName();
      if (mode === "add-folder") App.actions.addFolder(parentFolder, value);
      else if (mode === "rename-folder") App.actions.renameFolder(target, value);
      else App.actions.renameLink(target, value);
    });

    byId("cancelShortcutBtn").addEventListener("click", closeShortcut);
    byId("cancelNameBtn").addEventListener("click", closeName);
    byId("closePropsBtn")?.addEventListener("click", closeProps);
    ui.props?.addEventListener("click", (e) => {
      if (e.target === ui.props || e.target.closest("[data-close-props]")) closeProps();
    });
  };

  App.dialogs = {
    init,
    openShortcut,
    openEditLink,
    openName,
    openProps,
    closeShortcut,
    closeName,
    closeProps
  };
})();
