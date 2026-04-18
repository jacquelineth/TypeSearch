import { SearchEngine } from '../search/SearchEngine';
import { SearchEngineEventType } from '../search/SearchEngineEvent';
import { SearchElement } from '../search/SearchElement';

function printUsage(message: string): never {
  if (message) {
    console.log(message);
  }
  console.log('Usage: Search <rootPath> <filePattern> [<searchString>]');
  console.log('');
  console.log('where:');
  console.log('');
  console.log('  - <rootPath> is the path to a folder or an archive');
  console.log('  - <filePattern> is a pattern to search for in each file name');
  console.log('    the wildcards \"*\" and \"?\" can be used');
  console.log('  - <searchString> is an optional string to search for in visited files');
  process.exit(0);
}

export async function runSearchCli(args: string[]): Promise<number> {
  const params = ['', '', ''];
  if (!args || args.length < 1) {
    printUsage('There should be at least 1 argument');
  }
  if (args.length > 3) {
    printUsage('There should be at most 3 arguments');
  }
  for (let i = 0; i < args.length; i += 1) {
    params[i] = args[i];
  }

  const matches: SearchElement[] = [];
  const engine = new SearchEngine(...params);
  engine.addSearchEngineListener({
    newMessage(event) {
      if (event.type() === SearchEngineEventType.MATCH) {
        matches.push(event.searchElement());
        console.log(event.searchElement().toString());
      }
    },
  });

  await engine.search();

  if (matches.length === 0) {
    console.log('No matches found');
  } else {
    console.log(`Found ${matches.length} match${matches.length > 1 ? 'es' : ''}`);
  }
  return 0;
}

if (require.main === module) {
  runSearchCli(process.argv.slice(2)).catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
}
