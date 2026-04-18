import { SearchElement } from './SearchElement';

describe('SearchElement', () => {
  test('file constructor semantics', () => {
    const element = new SearchElement('test.txt', SearchElement.FILE, []);
    expect(element.getName()).toBe('test.txt');
    expect(element.isFile()).toBe(true);
    expect(element.isFolder()).toBe(false);
    expect(element.isArchive()).toBe(false);
    expect(element.isArchiveEntry()).toBe(false);
  });

  test('folder constructor semantics', () => {
    const element = new SearchElement('folder', SearchElement.FOLDER, []);
    expect(element.isFolder()).toBe(true);
    expect(element.isFile()).toBe(false);
  });

  test('archive constructor semantics', () => {
    const element = new SearchElement('a.jar', SearchElement.ARCHIVE, []);
    expect(element.isArchive()).toBe(true);
  });

  test('archive entry constructor semantics', () => {
    const element = new SearchElement('entry.class', SearchElement.ENTRY, []);
    expect(element.isArchiveEntry()).toBe(true);
  });

  test('path handling', () => {
    const parent = new SearchElement('parent', SearchElement.FOLDER, []);
    const child = new SearchElement('child', SearchElement.FILE, [parent]);
    expect(child.getPath()).toHaveLength(1);
    expect(child.getPath()[0].getName()).toBe('parent');
  });

  test('toString contains name', () => {
    const root = new SearchElement('root', SearchElement.FOLDER, []);
    const sub = new SearchElement('sub', SearchElement.FOLDER, []);
    const element = new SearchElement('file.txt', SearchElement.FILE, [root, sub]);
    expect(element.toString()).toContain('file.txt');
  });

  test('size defaults to -1', () => {
    const element = new SearchElement('test.txt', SearchElement.FILE, []);
    expect(element.getSize()).toBe(-1);
  });

  test('compressed size defaults to -1', () => {
    const element = new SearchElement('test.txt', SearchElement.FILE, []);
    expect(element.getCompressedSize()).toBe(-1);
  });
});
