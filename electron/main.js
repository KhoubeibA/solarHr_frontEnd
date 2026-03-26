const { app, BrowserWindow } = require("electron");
const path = require("path");
require("electron-reload")(__dirname);
let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1200,  
    minHeight: 800,   
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

 mainWindow.loadURL("http://localhost:4200");
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});