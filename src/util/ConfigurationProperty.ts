import { StringUtils } from './StringUtils';

export type ConfigurationPropertyKey = 'ZIP_EXTENSIONS' | 'HISTORY_SIZE' | 'RESULT_RENDERER';

export interface ConfigurationPropertyDef {
  propertyName: string;
  defaultValue: string;
}

export const ConfigurationProperty: Record<ConfigurationPropertyKey, ConfigurationPropertyDef> = {
  ZIP_EXTENSIONS: {
    propertyName: 'org.javatb.search.zip.extensions',
    defaultValue: 'zip jar war ear rar pak ods odp odg odt',
  },
  HISTORY_SIZE: {
    propertyName: 'org.javatb.history.size',
    defaultValue: '10',
  },
  RESULT_RENDERER: {
    propertyName: 'org.javatb.renderer.class',
    defaultValue: 'org.javatb.search.ui.results.TableResultRenderer',
  },
};

export function getDefaultAsInt(def: ConfigurationPropertyDef): number {
  return StringUtils.toInt(def.defaultValue, 0);
}
