(() => {
  const { byId, createElement, escapeHtml, getFaviconUrl, sortedFolders, sortedLinks } = App.utils;
  let container;

  const createFolder = (folder, parent) => {
    const btn = createElement("button", "desktop-item", { type: "button", title: folder.name, draggable: "true" });
    btn.innerHTML = `
      <div class="icon-box icon-box--folder" aria-hidden="true"><i class="fa-solid fa-folder" aria-hidden="true"></i></div>
      <span class="desktop-item__label">${escapeHtml(folder.name)}</span>
    `;
    return App.items.register(btn, { kind: "folder", item: folder, parent });
  };

  const createLink = (link, parent) => {
    const a = createElement("a", "desktop-item", {
      href: link.url,
      target: "_blank",
      rel: "noopener noreferrer",
      draggable: true,
      title: `${link.title}\n${link.url}`
    });
    a.innerHTML = `
      <div class="icon-box" aria-hidden="true">
        <img class="icon-box__image" src="${escapeHtml(getFaviconUrl(link.url))}" alt="" loading="lazy" />
        <i class="fa-solid fa-link icon-box__fallback icon-box__fallback--hidden" aria-hidden="true"></i>
        <span class="icon-box__arrow"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></span>
      </div>
      <span class="desktop-item__label">${escapeHtml(link.title)}</span>
    `;
    return App.items.register(a, { kind: "link", item: link, parent });
  };

  const render = () => {
    const { tree } = App.state;
    const nodes = [
      ...sortedFolders(tree).map((f) => createFolder(f, tree)),
      ...sortedLinks(tree).map((l) => createLink(l, tree))
    ];
    container.replaceChildren(...nodes);
  };

  const init = () => {
    container = byId("desktopIcons");
    App.items.delegate(byId("desktop"), () => App.state.tree);
  };

  App.desktop = { init, render };
})();
