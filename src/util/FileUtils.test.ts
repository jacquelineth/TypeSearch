import { FileUtils } from './FileUtils';

describe('FileUtils', () => {
  test('getFileExtension java', () => {
    expect(FileUtils.getFileExtension('Test.java')).toBe('java');
  });

  test('getFileExtension txt', () => {
    expect(FileUtils.getFileExtension('readme.txt')).toBe('txt');
  });

  test('getFileExtension jar', () => {
    expect(FileUtils.getFileExtension('archive.jar')).toBe('jar');
  });

  test('getFileExtension no extension', () => {
    expect(FileUtils.getFileExtension('Makefile')).toBeNull();
    expect(FileUtils.getFileExtension('README')).toBeNull();
  });

  test('getFileExtension hidden gz', () => {
    expect(FileUtils.getFileExtension('.bashrc.gz')).toBe('gz');
  });

  test('getFileShortName unix', () => {
    expect(FileUtils.getFileShortName('/path/to/file.txt')).toBe('file.txt');
  });

  test('getFileShortName windows', () => {
    expect(FileUtils.getFileShortName('C:\\Users\\Documents\\file.txt')).toBe('file.txt');
  });

  test('getFileShortName no path', () => {
    expect(FileUtils.getFileShortName('archive.jar')).toBe('archive.jar');
  });
});
