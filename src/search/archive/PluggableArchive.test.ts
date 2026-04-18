import { GZArchiveInputStream } from './GZArchiveInputStream';
import type { PluggableArchive } from './PluggableArchive';

describe('PluggableArchive', () => {
  test('interface can be referenced', () => {
    const obj: PluggableArchive = {
      canHandle: (ext: string) => ext === 'zip',
    };
    expect(obj.canHandle('zip')).toBe(true);
  });

  test('GZArchiveInputStream available', () => {
    expect(GZArchiveInputStream).toBeDefined();
  });
});
