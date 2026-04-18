import * as fs from 'node:fs';
import * as path from 'node:path';
import { Persistable } from './Persistable';

interface PrefStore {
  [component: string]: Record<string, string>;
}

export class PreferencesManager {
  private static components = new Map<string, Persistable>();
  private static preferencesFile = path.resolve(process.cwd(), '.typesearch-prefs.json');

  static setPreferencesFile(filePath: string): void {
    this.preferencesFile = filePath;
  }

  static register(name: string, persistable: Persistable): void {
    this.components.set(name, persistable);
    const store = this.readStore();
    persistable.setValues(store[name] ?? {});
  }

  static save(name: string): void {
    const comp = this.components.get(name);
    if (!comp) {
      return;
    }
    const store = this.readStore();
    store[name] = comp.getValues();
    this.writeStore(store);
  }

  static saveAll(): void {
    for (const name of this.components.keys()) {
      this.save(name);
    }
  }

  private static readStore(): PrefStore {
    if (!fs.existsSync(this.preferencesFile)) {
      return {};
    }
    try {
      return JSON.parse(fs.readFileSync(this.preferencesFile, 'utf-8')) as PrefStore;
    } catch {
      return {};
    }
  }

  private static writeStore(store: PrefStore): void {
    fs.writeFileSync(this.preferencesFile, JSON.stringify(store, null, 2), 'utf-8');
  }
}
