// Arranque: coordina el repintado y los eventos globales.
(() => {
  App.ui = {
    refresh() {
      App.desktop.render();
      App.windows.refresh();
      App.taskbar.sync();
    }
  };

  App.bookmarks.ensureMeta(App.state.tree);

  const onImageError = ({ target }) => {
    if (target.matches?.(".icon-box__image")) {
      target.style.display = "none";
      target.nextElementSibling.classList.replace("icon-box__fallback--hidden", "icon-box__fallback--visible");
    } else if (target.matches?.(".link-card__icon")) {
      target.style.display = "none";
      target.nextElementSibling.classList.replace("link-card__fallback--hidden", "link-card__fallback--visible");
    }
  };

  const onOutsideClick = (e) => {
    if (!e.target.closest("#startMenu") && !e.target.closest("#startOrbBtn")) App.startMenu.close();
    if (!e.target.closest("#contextMenu")) App.contextMenu.close();
  };

  const onKeyDown = (e) => {
    if (e.key === "Delete" || e.key === "Backspace") {
      const sel = App.items.getSelection?.() || [];
      if (sel.length && !document.querySelector(".dialog--open, .context-menu--open, input:focus, textarea:focus")) {
        e.preventDefault();
        App.actions.deleteMany(sel);
        App.items.clearSelection();
      }
      return;
    }

    if (e.key !== "Escape") return;
    if (!document.querySelector(".context-menu--open, .dialog--open, .start-menu--open")) {
      App.clipboard.clear();
      App.items.clearSelection?.();
    }
    App.startMenu.close();
    App.contextMenu.close();
    App.dialogs.closeShortcut();
    App.dialogs.closeName();
    App.dialogs.closeProps?.();
    App.settings.close();
  };

  document.addEventListener("error", onImageError, true);
  window.addEventListener("click", onOutsideClick);
  window.addEventListener("keydown", onKeyDown);

  ["contextMenu", "dialogs", "desktop", "windows", "taskbar", "startMenu", "settings"]
    .forEach((name) => App[name].init());

  App.desktop.render();
})();
