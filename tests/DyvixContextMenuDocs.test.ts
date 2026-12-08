import { describe, expect, it } from 'vitest';
import * as ts from 'typescript';

const repoRoot = ts.sys.getCurrentDirectory();

function joinPath(...segments: string[]) {
  return segments.join('/').replace(/\/+/g, '/');
}

function baseName(filePath: string) {
  return filePath.replace(/\\/g, '/').split('/').pop() ?? filePath;
}

function readTextFile(filePath: string) {
  const contents = ts.sys.readFile(filePath);

  if (contents === undefined) {
    throw new Error(`Unable to read ${filePath}`);
  }

  return contents;
}

function extractMatches(source: string, pattern: RegExp) {
  const matches: string[] = [];

  for (const match of source.matchAll(pattern)) {
    matches.push(match[1]!);
  }

  return matches;
}

const docsRoot = joinPath(repoRoot, 'docs');
const contextMenuDocPath = joinPath(
  docsRoot,
  'components/context-menu/context-menu.md'
);

function markdown() {
  return readTextFile(contextMenuDocPath);
}

function extractTsxBlocks(source: string) {
  return extractMatches(source, /^```tsx\s*\n([\s\S]*?)^```/gm);
}

function compileTsxSamples(sources: string[]) {
  const virtualFiles = sources.map((source, index) => ({
    source,
    fileName: ts.sys.resolvePath(
      joinPath(
        repoRoot,
        'tests',
        '__virtual__',
        `context-menu-docs-${index}.tsx`
      )
    )
  }));
  const virtualFileNames = new Map(
    virtualFiles.map(({ fileName, source }) => [fileName, source] as const)
  );
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    exactOptionalPropertyTypes: true,
    noUncheckedIndexedAccess: true,
    resolveJsonModule: true,
    allowImportingTsExtensions: true,
    noEmit: true,
    skipLibCheck: true,
    baseUrl: repoRoot,
    paths: {
      'dyvix-ui': ['./src/index']
    }
  };
  const host = ts.createCompilerHost(options);
  const readFile = host.readFile.bind(host);
  const fileExists = host.fileExists.bind(host);

  host.readFile = (candidate) =>
    virtualFileNames.get(ts.sys.resolvePath(candidate)) ?? readFile(candidate);
  host.fileExists = (candidate) =>
    virtualFileNames.has(ts.sys.resolvePath(candidate)) ||
    fileExists(candidate);

  const program = ts.createProgram(
    [
      ...virtualFiles.map(({ fileName }) => fileName),
      joinPath(repoRoot, 'src/declarations.d.ts')
    ],
    options,
    host
  );

  return ts
    .getPreEmitDiagnostics(program)
    .filter(
      (diagnostic) =>
        diagnostic.file &&
        virtualFileNames.has(ts.sys.resolvePath(diagnostic.file.fileName))
    )
    .map((diagnostic) => {
      const sampleIndex =
        Number(
          baseName(diagnostic.file!.fileName)
            .replace('.tsx', '')
            .replace('context-menu-docs-', '')
        ) + 1;

      return `sample ${sampleIndex}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')}`;
    });
}

describe('context menu documentation', () => {
  it('registers the documentation page in the VitePress sidebar', () => {
    const config = readTextFile(joinPath(docsRoot, '.vitepress/config.ts'));

    expect(config).toContain('components/context-menu/context-menu');
    expect(ts.sys.fileExists(contextMenuDocPath)).toBe(true);
  });

  it('resolves root-relative documentation links', () => {
    const links = extractMatches(markdown(), /\[[^\]]+\]\((\/[^)\s]+)\)/g);

    expect(links.length).toBeGreaterThan(0);

    for (const link of links) {
      const pathname = link.split(/[?#]/)[0]!;
      const relativePath = pathname.replace(/^\//, '');
      const candidates = [
        joinPath(docsRoot, relativePath),
        joinPath(docsRoot, `${relativePath}.md`),
        joinPath(docsRoot, relativePath, 'index.md')
      ];

      expect(
        candidates.some((candidate) => ts.sys.fileExists(candidate)),
        `${link} should resolve to a documentation page`
      ).toBe(true);
    }
  });

  it('type-checks TSX examples against the current exported API', () => {
    const samples = extractTsxBlocks(markdown());

    expect(samples.length).toBeGreaterThanOrEqual(7);
    expect(compileTsxSamples(samples)).toEqual([]);
  }, 15_000);
});
