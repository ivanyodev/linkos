// Solo para la extensión: abre el escritorio al pulsar su icono.
chrome.action.onClicked.addListener(() => chrome.tabs.create({ url: "index.html" }));
