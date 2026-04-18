import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { Configuration } from './Configuration';
import { ConfigurationProperty } from './ConfigurationProperty';

export class FileUtils {
  static readonly ZIP_EXT = new Set(
    Configuration.getArrayProperty(ConfigurationProperty.ZIP_EXTENSIONS).map((ext) => ext.toLowerCase()),
  );

  private constructor() {
    // Utility class.
  }

  static async readTextFile(filePath: string): Promise<string> {
    return fs.readFile(filePath, 'utf-8');
  }

  static getFileExtension(filePath: string): string | null {
    const idx = filePath.lastIndexOf('.');
    if (idx >= 0) {
      const ext = filePath.slice(idx + 1);
      if (!ext.includes('/') && !ext.includes('\\')) {
        return ext;
      }
    }
    return null;
  }

  static getFileShortName(filePath: string): string {
    const idx1 = filePath.lastIndexOf('/');
    const idx2 = filePath.lastIndexOf('\\');
    if (idx1 < 0 && idx2 < 0) {
      return filePath;
    }
    return filePath.slice(Math.max(idx1, idx2) + 1);
  }

  static normalizeForDisplay(filePath: string): string {
    return filePath.split(/[\\/]/).join(path.sep);
  }
}
