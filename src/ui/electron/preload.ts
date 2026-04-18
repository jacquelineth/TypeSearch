import { contextBridge, ipcRenderer } from 'electron';

interface StartSearchPayload {
  rootPath: string;
  filePattern: string;
  searchTerm: string;
}

contextBridge.exposeInMainWorld('typeSearchApi', {
  chooseFolder: (): Promise<string | null> => ipcRenderer.invoke('folder:choose'),
  startSearch: (payload: StartSearchPayload): Promise<void> => ipcRenderer.invoke('search:start', payload),
  stopSearch: (): Promise<void> => ipcRenderer.invoke('search:stop'),
  openPath: (targetPath: string): Promise<void> => ipcRenderer.invoke('path:open', targetPath),
  saveUiState: (state: { rootPath: string; filePattern: string; searchTerm: string; renderer: string }): Promise<void> =>
    ipcRenderer.invoke('ui:saveState', state),
  loadUiState: (): Promise<{ rootPath?: string; filePattern?: string; searchTerm?: string; renderer?: string }> =>
    ipcRenderer.invoke('ui:loadState'),
  onSearchEvent: (cb: (event: unknown) => void): (() => void) => {
    const listener = (_event: unknown, payload: unknown) => cb(payload);
    ipcRenderer.on('search:event', listener);
    return () => ipcRenderer.removeListener('search:event', listener);
  },
});
