/* Não sou um Slime Malvado para Windows: uma janela própria para o jogo publicado.
   O jogo se atualiza sozinho (o app abre sempre a versão do site; sem internet, a cópia guardada pelo sw.js).
   O próprio app se atualiza pelos lançamentos do GitHub e instala ao fechar. */
const { app, BrowserWindow, Menu, shell } = require("electron");
const { autoUpdater } = require("electron-updater");
const JOGO = "https://guigatoledo.github.io/nao-sou-um-slime-malvado/";
let win;
// o nome do app mudou na tela, mas o progresso continua na mesma pasta de antes
app.setPath("userData", require("path").join(app.getPath("appData"), "Slime Malvado"));

function abrir() {
  Menu.setApplicationMenu(null); // sem menu: Ctrl+W, Ctrl+R e afins não fecham nem recarregam o jogo
  win = new BrowserWindow({ width: 1280, height: 720, fullscreen: true, backgroundColor: "#06050c", title: "Não Sou um Slime Malvado", show: false });
  win.show();
  const wc = win.webContents;
  wc.on("will-prevent-unload", e => e.preventDefault()); // o X fecha direto (o jogo salva ao fechar)
  wc.on("before-input-event", (e, i) => {
    if (i.type === "keyDown" && i.key === "F11") { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  // a janela fica só no jogo; links de fora abrem no navegador
  wc.setWindowOpenHandler(({ url }) => { if (url.startsWith("https://")) shell.openExternal(url); return { action: "deny" }; });
  wc.on("will-navigate", (e, url) => { if (!url.startsWith(JOGO)) e.preventDefault(); });
  // primeira abertura sem internet: mostra o aviso com o botão de tentar de novo
  wc.on("did-fail-load", (e, code, desc, url, principal) => { if (principal && code !== -3) win.loadFile("offline.html"); });
  win.loadURL(JOGO);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    abrir();
    autoUpdater.checkForUpdatesAndNotify().catch(() => {});
  });
  app.on("window-all-closed", () => app.quit());
}
