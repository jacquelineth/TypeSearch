import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import JSZip from 'jszip';
import { SearchEngine } from './SearchEngine';
import { SearchEngineEventType } from './SearchEngineEvent';

async function createFixtureRoot(): Promise<string> {
  const root = path.resolve(process.cwd(), '.typesearch-fixture');
  await fs.rm(root, { recursive: true, force: true });
  await fs.mkdir(root, { recursive: true });
  return root;
}

describe('SearchEngine', () => {
  test('finds matching files in filesystem', async () => {
    const root = await createFixtureRoot();
    await fs.writeFile(path.join(root, 'A.txt'), 'hello world', 'utf-8');
    await fs.writeFile(path.join(root, 'B.log'), 'something', 'utf-8');

    const engine = new SearchEngine(root, '*.txt', 'hello');
    const matches: string[] = [];
    engine.addSearchEngineListener({
      newMessage(event) {
        if (event.type() === SearchEngineEventType.MATCH) {
          matches.push(event.searchElement().toString());
        }
      },
    });

    await engine.search();
    expect(matches.length).toBe(1);
    expect(matches[0]).toContain('A.txt');

    await fs.rm(root, { recursive: true, force: true });
  });

  test('finds matching entries in zip', async () => {
    const root = await createFixtureRoot();
    const zip = new JSZip();
    zip.file('x/Test.class', 'bytecode');
    const buffer = await zip.generateAsync({ type: 'nodebuffer' });
    await fs.writeFile(path.join(root, 'sample.zip'), buffer);

    const engine = new SearchEngine(root, '*.class');
    const matches: string[] = [];
    engine.addSearchEngineListener({
      newMessage(event) {
        if (event.type() === SearchEngineEventType.MATCH) {
          matches.push(event.searchElement().toString());
        }
      },
    });

    await engine.search();
    expect(matches.some((m) => m.includes('Test.class'))).toBe(true);

    await fs.rm(root, { recursive: true, force: true });
  });
});
