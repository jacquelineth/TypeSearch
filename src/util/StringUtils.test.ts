import { StringUtils } from './StringUtils';

describe('StringUtils', () => {
  test('toInt valid', () => {
    expect(StringUtils.toInt('42', 0)).toBe(42);
    expect(StringUtils.toInt('0', -1)).toBe(0);
    expect(StringUtils.toInt('-100', 0)).toBe(-100);
  });

  test('toInt invalid', () => {
    expect(StringUtils.toInt('abc', 10)).toBe(10);
    expect(StringUtils.toInt('not a number', -1)).toBe(-1);
    expect(StringUtils.toInt('12.34', 0)).toBe(12);
  });

  test('toInt null', () => {
    expect(StringUtils.toInt(null, 99)).toBe(99);
  });

  test('toBoolean true', () => {
    expect(StringUtils.toBoolean('true', false)).toBe(true);
    expect(StringUtils.toBoolean('True', false)).toBe(true);
    expect(StringUtils.toBoolean('TRUE', false)).toBe(true);
  });

  test('toBoolean false', () => {
    expect(StringUtils.toBoolean('false', true)).toBe(false);
    expect(StringUtils.toBoolean('maybe', true)).toBe(false);
    expect(StringUtils.toBoolean(null, true)).toBe(false);
  });
});
