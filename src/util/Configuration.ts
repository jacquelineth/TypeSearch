import * as fs from 'node:fs';
import * as path from 'node:path';
import { ConfigurationProperty, type ConfigurationPropertyDef } from './ConfigurationProperty';
import { StringUtils } from './StringUtils';

export class Configuration {
  static readonly DEFAULT_FILE = 'config.properties';
  private static props: Map<string, string> | null = null;

  static getProperties(): Map<string, string> {
    if (!this.props) {
      this.loadProperties();
    }
    return this.props as Map<string, string>;
  }

  static reset(): void {
    this.loadProperties();
  }

  static getArrayProperty(property: ConfigurationPropertyDef): string[] {
    const value = this.getString(property);
    if (!value) {
      return [];
    }
    return value.trim().split(/\s+/).filter(Boolean);
  }

  static getString(property: ConfigurationPropertyDef): string {
    return this.getProperties().get(property.propertyName) ?? property.defaultValue;
  }

  static getInt(property: ConfigurationPropertyDef): number {
    return StringUtils.toInt(this.getString(property), StringUtils.toInt(property.defaultValue, 0));
  }

  private static loadProperties(): void {
    const props = new Map<string, string>();
    const content = this.getStream();
    if (content) {
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) {
          continue;
        }
        const idx = trimmed.indexOf('=');
        if (idx < 0) {
          continue;
        }
        const key = trimmed.slice(0, idx).trim();
        const value = trimmed.slice(idx + 1).trim();
        props.set(key, value);
      }
    }

    // Ensure defaults are always available.
    for (const def of Object.values(ConfigurationProperty)) {
      if (!props.has(def.propertyName)) {
        props.set(def.propertyName, def.defaultValue);
      }
    }

    this.props = props;
  }

  private static getStream(): string | null {
    const candidates = [
      path.resolve(process.cwd(), Configuration.DEFAULT_FILE),
      path.resolve(process.cwd(), 'config', Configuration.DEFAULT_FILE),
      path.resolve(__dirname, '..', 'config', Configuration.DEFAULT_FILE),
      path.resolve(__dirname, '..', '..', 'config', Configuration.DEFAULT_FILE),
    ];

    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return fs.readFileSync(candidate, 'utf-8');
      }
    }
    return null;
  }
}
