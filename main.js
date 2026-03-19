const path = require('path');
const { app, BrowserWindow, BrowserView, ipcMain, screen } = require('electron');

let mainWindow;
let webView;
let controlsWindow;
let titleWindow;

const WEB_URL = 'https://justtrack.vercel.app';
const CONTROLS = { size: 44, margin: 10, rightInset: 24 };
const TITLE = { width: 220, height: 36 };
const HEADER_HEIGHT = CONTROLS.margin + CONTROLS.size + CONTROLS.margin;

function getDefaultWindowSize() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  return {
    width: Math.round(width * 0.7),
    height: Math.round(height * 0.8),
  };
}

function positionControlsWindow() {
  if (!mainWindow || !controlsWindow) return;

  const margin = CONTROLS.margin;
  const controlsSize = { width: CONTROLS.size, height: CONTROLS.size };
  const bounds = mainWindow.getBounds();

  controlsWindow.setBounds({
    x: bounds.x + bounds.width - controlsSize.width - margin - CONTROLS.rightInset,
    y: bounds.y + margin,
    width: controlsSize.width,
    height: controlsSize.height,
  });
}

function positionTitleWindow() {
  if (!mainWindow || !titleWindow) return;
  const margin = CONTROLS.margin;
  const bounds = mainWindow.getBounds();

  titleWindow.setBounds({
    x: bounds.x + margin,
    y: bounds.y + margin + 4,
    width: TITLE.width,
    height: TITLE.height,
  });
}

function layoutWebView() {
  if (!mainWindow || !webView) return;
  const [width, height] = mainWindow.getContentSize();
  const headerHeight = Math.min(HEADER_HEIGHT, height);
  webView.setBounds({
    x: 0,
    y: headerHeight,
    width,
    height: Math.max(0, height - headerHeight),
  });
}

function createWindow() {
  const { width, height } = getDefaultWindowSize();

  mainWindow = new BrowserWindow({
    width,
    height,
    frame: false,
    resizable: false,
    show: true,
    title: 'JustTrack',
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  webView = new BrowserView({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.setBrowserView(webView);
  layoutWebView();
  webView.webContents.loadURL(WEB_URL);

  controlsWindow = new BrowserWindow({
    parent: mainWindow,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    maximizable: false,
    minimizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    autoHideMenuBar: true,
    focusable: false,
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, 'controls', 'preload.js'),
    },
  });

  controlsWindow.loadFile(path.join(__dirname, 'controls', 'index.html'));

  titleWindow = new BrowserWindow({
    parent: mainWindow,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    maximizable: false,
    minimizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    autoHideMenuBar: true,
    focusable: false,
    webPreferences: {
      contextIsolation: true,
    },
  });
  titleWindow.setIgnoreMouseEvents(true, { forward: true });
  titleWindow.loadFile(path.join(__dirname, 'controls', 'title.html'));

  mainWindow.center();
  positionControlsWindow();
  positionTitleWindow();
  controlsWindow.once('ready-to-show', () => {
    controlsWindow.show();
    positionControlsWindow();
  });
  titleWindow.once('ready-to-show', () => {
    titleWindow.show();
    positionTitleWindow();
  });

  mainWindow.on('resize', () => {
    layoutWebView();
    positionControlsWindow();
    positionTitleWindow();
  });

  mainWindow.on('move', () => {
    positionControlsWindow();
    positionTitleWindow();
  });
}

ipcMain.on('kiosk:close', () => {
  if (mainWindow) mainWindow.close();
  else app.quit();
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});
