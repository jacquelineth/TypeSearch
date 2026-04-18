import * as fs from 'node:fs/promises';
import * as fssync from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import JSZip from 'jszip';
import { FileUtils } from '../util/FileUtils';
import { SearchElement } from './SearchElement';
import { SearchEngineEvent, SearchEngineEventType } from './SearchEngineEvent';
import { SearchEngineListener } from './SearchEngineListener';

function escapeRegexLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class SearchEngine {
  private readonly rootPath: string;
  private readonly filePattern: RegExp;
  private readonly contentPattern: RegExp | null;
  private readonly currentPath: SearchElement[] = [];
  private readonly listeners: SearchEngineListener[] = [];
  private stopped = false;

  constructor(...args: string[]) {
    this.rootPath = args[0] ?? '';
    const filePattern = (args[1] ?? '').trim() === '' ? '*' : args[1] ?? '*';
    this.filePattern = this.stringToPattern(filePattern);

    const contentArg = args.length > 2 ? args[2] : '';
    if (contentArg && contentArg.trim() !== '') {
      this.contentPattern = new RegExp(escapeRegexLiteral(contentArg), 'iu');
    } else {
      this.contentPattern = null;
    }
  }

  static asSet<U>(array: U[]): Set<U> {
    return new Set(array);
  }

  addSearchEngineListener(listener: SearchEngineListener): void {
    this.listeners.push(listener);
  }

  removeSearchEngineListener(listener: SearchEngineListener): void {
    const index = this.listeners.indexOf(listener);
    if (index >= 0) {
      this.listeners.splice(index, 1);
    }
  }

  isStopped(): boolean {
    return this.stopped;
  }

  setStopped(stopped: boolean): void {
    this.stopped = stopped;
  }

  getCurrentPath(): SearchElement[] {
    return [...this.currentPath];
  }

  async search(): Promise<void> {
    const paths = this.rootPath.split(path.delimiter);
    const rootElt = new SearchElement(this.rootPath, 0, null);
    this.fireEvent(SearchEngineEventType.START, rootElt);
    try {
      for (const current of paths) {
        await this.searchFsPath(current);
      }
    } finally {
      this.fireEvent(SearchEngineEventType.END, rootElt);
    }
  }

  private stringToPattern(patternString: string): RegExp {
    let transformed = '';
    for (const c of patternString) {
      switch (c) {
        case '*':
        case '?':
          transformed += `.${c}`;
          break;
        case '.':
          transformed += '\\.';
          break;
        default:
          transformed += c.toLowerCase();
          break;
      }
    }
    return new RegExp(`^${transformed}$`);
  }

  private async searchFsPath(filePath: string): Promise<void> {
    if (this.isStopped()) {
      return;
    }
    if (!fssync.existsSync(filePath)) {
      return;
    }

    const stat = await fs.stat(filePath);
    const name = path.basename(filePath);
    let match = this.filePattern.test(name.toLowerCase());
    let element: SearchElement;

    if (!stat.isDirectory()) {
      const ext = FileUtils.getFileExtension(name)?.toLowerCase() ?? null;
      if (ext && FileUtils.ZIP_EXT.has(ext)) {
        if (this.contentPattern) {
          match = false;
        }
        element = SearchElement.fromFsPath(filePath, SearchElement.ARCHIVE | SearchElement.FILE, null);
        this.fireEvent(SearchEngineEventType.EXPLORING, element);
        this.addElementToPath(element);
        try {
          const zipBuffer = await fs.readFile(filePath);
          await this.searchArchiveBuffer(zipBuffer);
        } finally {
          this.removeLastPathElement();
        }
      } else {
        element = SearchElement.fromFsPath(filePath, SearchElement.FILE, null);
        if (match && this.contentPattern && this.checkEnoughMemory(stat.size)) {
          try {
            const content = await fs.readFile(filePath, 'utf-8');
            match = this.contentPattern.test(content);
          } catch {
            match = false;
          }
        }
      }
    } else {
      if (this.contentPattern) {
        match = false;
      }
      element = SearchElement.fromFsPath(filePath, SearchElement.FOLDER, null);
      this.fireEvent(SearchEngineEventType.EXPLORING, element);
      const children = await fs.readdir(filePath);
      for (const child of children) {
        if (this.isStopped()) {
          return;
        }
        await this.searchFsPath(path.join(filePath, child));
      }
    }

    if (match) {
      this.fireEvent(SearchEngineEventType.MATCH, element);
    }
  }

  private async searchArchiveBuffer(buffer: Buffer): Promise<void> {
    if (this.isStopped()) {
      return;
    }

    let zip: JSZip;
    try {
      zip = await JSZip.loadAsync(buffer);
    } catch {
      return;
    }

    for (const entryName of Object.keys(zip.files)) {
      if (this.isStopped()) {
        return;
      }

      const zipEntry = zip.files[entryName];
      const currentPath = this.getCurrentPath();
      const shortName = FileUtils.getFileShortName(entryName);
      const nameMatcher = this.filePattern.test(shortName.toLowerCase());
      let match = false;
      let element: SearchElement;

      if (!zipEntry.dir) {
        match = nameMatcher;
        const ext = FileUtils.getFileExtension(entryName)?.toLowerCase() ?? null;
        const data = (zipEntry as unknown as { _data?: { uncompressedSize?: number; compressedSize?: number } })._data;
        const size = data?.uncompressedSize ?? -1;
        const compressedSize = data?.compressedSize ?? -1;

        if (ext && FileUtils.ZIP_EXT.has(ext)) {
          element = SearchElement.fromArchiveEntry(
            entryName,
            SearchElement.ARCHIVE | SearchElement.ENTRY,
            currentPath,
            size,
            compressedSize,
          );
          if (this.contentPattern) {
            match = false;
          }
          this.addElementToPath(element);
          try {
            const nestedBytes = await zipEntry.async('nodebuffer');
            this.fireEvent(SearchEngineEventType.EXPLORING, element);
            await this.searchArchiveBuffer(nestedBytes);
          } finally {
            this.removeLastPathElement();
          }
        } else {
          element = SearchElement.fromArchiveEntry(entryName, SearchElement.ENTRY, currentPath, size, compressedSize);
          if (match && this.contentPattern && this.checkEnoughMemory(size)) {
            const text = await zipEntry.async('text');
            match = this.contentPattern.test(text);
          }
        }
      } else {
        if (this.contentPattern) {
          match = false;
        }
        element = SearchElement.fromArchiveEntry(entryName, SearchElement.ENTRY | SearchElement.FOLDER, currentPath);
      }

      if (match) {
        this.fireEvent(SearchEngineEventType.MATCH, element);
      }
    }
  }

  private addElementToPath(element: SearchElement): void {
    this.currentPath.push(element);
  }

  private removeLastPathElement(): void {
    this.currentPath.pop();
  }

  private fireEvent(type: SearchEngineEventType, element: SearchElement): void {
    const event = new SearchEngineEvent(type, element);
    for (const listener of this.listeners) {
      listener.newMessage(event);
    }
  }

  private checkEnoughMemory(size: number): boolean {
    const used = process.memoryUsage().heapUsed;
    const available = os.totalmem() - used;
    return available >= 3 * size;
  }
}
