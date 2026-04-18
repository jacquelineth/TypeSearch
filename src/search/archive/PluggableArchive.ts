export interface PluggableArchive {
  canHandle(extension: string): boolean;
}
