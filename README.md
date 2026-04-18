# TypeSearch

TypeScript + Electron migration of JavaSearch (Find4j) with CLI and desktop UI.

## Commands

- Install dependencies: `npm install`
- Build: `npm run build`
- Run tests: `npm test`
- Run UI: `npm run start:ui`
- Run CLI: `npm run start:cli -- <rootPath> <filePattern> [searchString]`

## Current scope

- Core recursive search engine with event model (`START`, `EXPLORING`, `MATCH`, `END`)
- Zip-compatible archive traversal for: zip, jar, war, ear, ods, odp, odg, odt
- CLI behavior matching JavaSearch output style
- Electron UI shell matching JavaSearch structure: root/file/term controls, Go/Stop, status bar, table/list rendering
- Java-parity utility and model unit tests, plus search engine integration tests

## Notes

- `rar` and `pak` archive support are deferred in this first TypeScript implementation.
