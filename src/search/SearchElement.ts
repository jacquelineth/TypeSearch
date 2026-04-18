import * as fs from 'node:fs';
import * as path from 'node:path';

export class SearchElement {
  static readonly FILE = 1;
  static readonly FOLDER = 2;
  static readonly ARCHIVE = 4;
  static readonly ENTRY = 8;

  private readonly type: number;
  private readonly elementPath: SearchElement[];
  private readonly name: string;
  private readonly size: number;
  private readonly compressedSize: number;
  private readonly lastModified: Date | null;
  private readonly attributes: string;

  constructor(name: string, type: number, elementPath: SearchElement[] | null, data?: {
    size?: number;
    compressedSize?: number;
    lastModified?: Date | null;
    attributes?: string;
  }) {
    this.name = name;
    this.type = type;
    this.elementPath = elementPath ?? [];
    this.size = data?.size ?? -1;
    this.compressedSize = data?.compressedSize ?? -1;
    this.lastModified = data?.lastModified ?? null;
    this.attributes = data?.attributes ?? '';
  }

  static fromFsPath(filePath: string, type: number, elementPath: SearchElement[] | null): SearchElement {
    const stat = fs.statSync(filePath);
    const can = (flag: number): boolean => {
      try {
        fs.accessSync(filePath, flag);
        return true;
      } catch {
        return false;
      }
    };
    const attrs = [
      can(fs.constants.R_OK) ? 'R' : '.',
      can(fs.constants.W_OK) ? 'W' : '.',
      can(fs.constants.X_OK) ? 'X' : '.',
      path.basename(filePath).startsWith('.') ? 'H' : '.',
    ].join('');

    return new SearchElement(filePath, type, elementPath, {
      size: stat.size,
      compressedSize: -1,
      lastModified: stat.mtime,
      attributes: attrs,
    });
  }

  static fromArchiveEntry(
    name: string,
    type: number,
    elementPath: SearchElement[] | null,
    size?: number,
    compressedSize?: number,
    lastModifiedMs?: number,
  ): SearchElement {
    return new SearchElement(name, type, elementPath, {
      size: size ?? -1,
      compressedSize: compressedSize ?? -1,
      lastModified: lastModifiedMs && lastModifiedMs > 0 ? new Date(lastModifiedMs) : null,
      attributes: 'R...',
    });
  }

  isFile(): boolean {
    return (this.type & SearchElement.FILE) !== 0;
  }

  isFolder(): boolean {
    return (this.type & SearchElement.FOLDER) !== 0;
  }

  isArchive(): boolean {
    return (this.type & SearchElement.ARCHIVE) !== 0;
  }

  isArchiveEntry(): boolean {
    return (this.type & SearchElement.ENTRY) !== 0;
  }

  getPath(): SearchElement[] {
    return this.elementPath;
  }

  getName(): string {
    return this.name;
  }

  getSize(): number {
    return this.size;
  }

  getCompressedSize(): number {
    return this.compressedSize;
  }

  getLastModified(): Date | null {
    return this.lastModified;
  }

  getAttributes(): string {
    return this.attributes;
  }

  toString(): string {
    const prefix = this.elementPath.map((elt) => elt.getName()).join(path.sep);
    return prefix ? `${prefix}${path.sep}${this.name}` : this.name;
  }
}
