const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let isQuitting = false;

function createWindow() {
  const win = new BrowserWindow({
    width: 350,
    height: 320,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    frame: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Prefer local built file; fall back to HTTP server
  const localIndex = path.join(__dirname, 'dist', 'counter', 'index.html');
  const localUrl = `file://${localIndex}`;
  const fallbackUrl = 'http://localhost:3001/counter';

  if (fs.existsSync(localIndex)) {
    win.loadURL(localUrl).catch(() => win.loadURL(fallbackUrl));
  } else {
    win.loadURL(fallbackUrl).catch(() => {});
  }

  // Try platform-specific always-on-top level
  try { win.setAlwaysOnTop(true, 'floating'); } catch (e) {}

  // Hide on close (allow quit via App menu)
  win.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      win.hide();
    }
  });

  return win;
}

async function isApiAvailable() {
  const http = require('http');
  const options = {
    hostname: 'localhost',
    port: process.env.PORT || 3001,
    path: '/api/health',
    method: 'GET',
    timeout: 1000,
  };

  return new Promise((resolve) => {
    const req = http.request(options, (res) => {
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
    req.end();
  });
}

app.whenReady().then(async () => {
  const apiUp = await isApiAvailable();
  // If API is reachable on localhost, prefer the HTTP URL to avoid file:// origin issues
  if (apiUp) {
    // load http URL directly
    mainWindow = new BrowserWindow({
      width: 350,
      height: 320,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
      frame: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
      },
    });
    try { mainWindow.setAlwaysOnTop(true, 'floating'); } catch (e) {}
    await mainWindow.loadURL('http://localhost:3001/counter');
  } else {
    mainWindow = createWindow();
  }

  // Simple application menu with Quit
  const template = [
    {
      label: 'App',
      submenu: [
        { label: 'Show', click: () => { if (mainWindow) mainWindow.show(); } },
        { label: 'Quit', click: () => { isQuitting = true; app.quit(); } }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) mainWindow = createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
