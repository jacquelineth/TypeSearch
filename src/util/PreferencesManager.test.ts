import * as fs from 'node:fs';
import * as path from 'node:path';
import { Persistable } from './Persistable';
import { PreferencesManager } from './PreferencesManager';

class TestPersistable implements Persistable {
  public setValuesCalled = false;

  getValues(): Record<string, string> {
    return { key: 'value' };
  }

  setValues(_values: Record<string, string>): void {
    this.setValuesCalled = true;
  }
}

describe('PreferencesManager', () => {
  const prefFile = path.resolve(process.cwd(), '.typesearch-prefs.test.json');

  beforeEach(() => {
    if (fs.existsSync(prefFile)) {
      fs.unlinkSync(prefFile);
    }
    PreferencesManager.setPreferencesFile(prefFile);
  });

  afterEach(() => {
    if (fs.existsSync(prefFile)) {
      fs.unlinkSync(prefFile);
    }
  });

  test('register persistable', () => {
    const persistable = new TestPersistable();
    PreferencesManager.register('testComponent', persistable);
    expect(persistable.setValuesCalled).toBe(true);
  });

  test('saveAll', () => {
    const persistable = new TestPersistable();
    PreferencesManager.register('testSaveAll', persistable);
    PreferencesManager.saveAll();
    expect(fs.existsSync(prefFile)).toBe(true);
  });

  test('save named', () => {
    const persistable = new TestPersistable();
    PreferencesManager.register('testSaveNamed', persistable);
    PreferencesManager.save('testSaveNamed');
    expect(fs.existsSync(prefFile)).toBe(true);
  });
});
