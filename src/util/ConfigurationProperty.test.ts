import { ConfigurationProperty, getDefaultAsInt } from './ConfigurationProperty';

describe('ConfigurationProperty', () => {
  test('zip extensions property', () => {
    expect(ConfigurationProperty.ZIP_EXTENSIONS).toBeDefined();
    expect(ConfigurationProperty.ZIP_EXTENSIONS.propertyName).toBe('org.javatb.search.zip.extensions');
    expect(ConfigurationProperty.ZIP_EXTENSIONS.defaultValue).toContain('zip');
    expect(ConfigurationProperty.ZIP_EXTENSIONS.defaultValue).toContain('jar');
  });

  test('history size property', () => {
    expect(ConfigurationProperty.HISTORY_SIZE.propertyName).toBe('org.javatb.history.size');
    expect(ConfigurationProperty.HISTORY_SIZE.defaultValue).toBe('10');
    expect(getDefaultAsInt(ConfigurationProperty.HISTORY_SIZE)).toBe(10);
  });

  test('result renderer property', () => {
    expect(ConfigurationProperty.RESULT_RENDERER.propertyName).toBe('org.javatb.renderer.class');
    expect(ConfigurationProperty.RESULT_RENDERER.defaultValue).toContain('TableResultRenderer');
  });

  test('values count', () => {
    expect(Object.keys(ConfigurationProperty)).toHaveLength(3);
  });
});
