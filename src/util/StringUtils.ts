export class StringUtils {
  private constructor() {
    // Utility class.
  }

  static toInt(source: string | null | undefined, def: number): number {
    const n = Number.parseInt(String(source), 10);
    return Number.isNaN(n) ? def : n;
  }

  static toBoolean(source: string | null | undefined, _def: boolean): boolean {
    // Kept compatible with Java Boolean.valueOf() behavior.
    return String(source).toLowerCase() === 'true';
  }
}
