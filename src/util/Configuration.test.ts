import { Configuration } from './Configuration';
import { ConfigurationProperty } from './ConfigurationProperty';

describe('Configuration', () => {
  test('getProperties', () => {
    expect(Configuration.getProperties()).toBeTruthy();
  });

  test('getProperties not empty', () => {
    expect(Configuration.getProperties().size).toBeGreaterThan(0);
  });

  test('get zip extensions', () => {
    const extensions = Configuration.getString(ConfigurationProperty.ZIP_EXTENSIONS);
    expect(extensions).toBeTruthy();
  });

  test('get history size', () => {
    const size = Configuration.getInt(ConfigurationProperty.HISTORY_SIZE);
    expect(size).toBeGreaterThan(0);
  });

  test('get result renderer', () => {
    const renderer = Configuration.getString(ConfigurationProperty.RESULT_RENDERER);
    expect(renderer).toContain('ResultRenderer');
  });

  test('reset', () => {
    Configuration.reset();
    expect(Configuration.getProperties()).toBeTruthy();
  });

  test('array property', () => {
    const ext = Configuration.getArrayProperty(ConfigurationProperty.ZIP_EXTENSIONS);
    expect(ext.length).toBeGreaterThan(0);
  });
});
