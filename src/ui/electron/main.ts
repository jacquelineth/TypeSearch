import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron';
import * as path from 'node:path';
import { SearchEngine } from '../../search/SearchEngine';
import { SearchEngineEventType } from '../../search/SearchEngineEvent';
import { PreferencesManager } from '../../util/PreferencesManager';
import { Persistable } from '../../util/Persistable';

class UiStateStore implements Persistable {
  private values: Record<string, string> = {};

  getValues(): Record<string, string> {
    return this.values;
  }

  setValues(values: Record<string, string>): void {
    this.values = { ...values };
  }

  setField(name: string, value: string): void {
    this.values[name] = value;
  }
}

let win: BrowserWindow | null = null;
let activeSearch: SearchEngine | null = null;
const uiState = new UiStateStore();

function createWindow(): void {
  win = new BrowserWindow({
    width: 1200,
    height: 760,
    webPreferences: {
      preload: path.resolve(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.resolve(__dirname, 'index.html'));

  win.on('close', () => {
    PreferencesManager.saveAll();
  });
}

app.whenReady().then(() => {
  PreferencesManager.register('ui', uiState);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('folder:choose', async () => {
  if (!win) {
    return null;
  }
  const result = await dialog.showOpenDialog(win, {
    properties: ['openDirectory'],
  });
  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }
  return result.filePaths[0];
});

ipcMain.handle('search:start', async (_event, payload: { rootPath: string; filePattern: string; searchTerm: string }) => {
  if (!win) {
    return;
  }

  activeSearch = new SearchEngine(payload.rootPath, payload.filePattern, payload.searchTerm);
  activeSearch.addSearchEngineListener({
    newMessage(event) {
      win?.webContents.send('search:event', {
        type: event.type(),
        element: {
          name: event.searchElement().getName(),
          text: event.searchElement().toString(),
          size: event.searchElement().getSize(),
          compressedSize: event.searchElement().getCompressedSize(),
          attributes: event.searchElement().getAttributes(),
          lastModified: event.searchElement().getLastModified()?.toISOString() ?? null,
          isFile: event.searchElement().isFile(),
          isArchiveEntry: event.searchElement().isArchiveEntry(),
          isArchive: event.searchElement().isArchive(),
          isFolder: event.searchElement().isFolder(),
        },
      });
    },
  });

  await activeSearch.search();
  activeSearch = null;
});

ipcMain.handle('search:stop', async () => {
  activeSearch?.setStopped(true);
});

ipcMain.handle('path:open', async (_event, targetPath: string) => {
  await shell.openPath(targetPath);
});

ipcMain.handle('ui:saveState', async (_event, state: { rootPath: string; filePattern: string; searchTerm: string; renderer: string }) => {
  uiState.setField('rootPath', state.rootPath);
  uiState.setField('filePattern', state.filePattern);
  uiState.setField('searchTerm', state.searchTerm);
  uiState.setField('renderer', state.renderer);
  PreferencesManager.save('ui');
});

ipcMain.handle('ui:loadState', async () => {
  return {
    rootPath: uiState.getValues().rootPath,
    filePattern: uiState.getValues().filePattern,
    searchTerm: uiState.getValues().searchTerm,
    renderer: uiState.getValues().renderer,
  };
});

ipcMain.handle('search:eventTypes', () => {
  return SearchEngineEventType;
});
