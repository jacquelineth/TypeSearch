export interface Persistable {
  getValues(): Record<string, string>;
  setValues(values: Record<string, string>): void;
}
