import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const themesCss = readFileSync(
  new URL(
    '../src/components/command-menu/dependencies/style/themes.css',
    import.meta.url
  ),
  'utf8'
);
const commandMenuTypes = readFileSync(
  new URL(
    '../src/components/command-menu/dependencies/command-menu.types.tsx',
    import.meta.url
  ),
  'utf8'
);

test('command-menu includes a Neon theme with the global Neon palette', () => {
  const neonBlock =
    themesCss.match(/\.dyvix-command-menu-neon\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';

  assert.notEqual(neonBlock, '');
  assert.match(themesCss, /\.dyvix-command-menu-neon:hover\s*\{/);
  assert.ok(neonBlock.includes('rgba(77, 238, 234, 1) 0%'));
  assert.ok(neonBlock.includes('rgba(112, 186, 239, 1) 43%'));
  assert.ok(neonBlock.includes('rgba(240, 0, 255, 1) 100%'));
  assert.ok(neonBlock.includes('rgba(252, 46, 255, 1)'));
});

test('command-menu Neon styles its terminal chrome', () => {
  assert.match(
    themesCss,
    /\.dyvix-command-menu-neon \.dyvix-command-menu-header\s*\{/
  );
  assert.match(
    themesCss,
    /\.dyvix-command-menu-neon \.dyvix-command-menu-container\s*\{/
  );
  assert.match(
    themesCss,
    /\.dyvix-command-menu-neon\s+\.dyvix-command-menu-container::-webkit-scrollbar-thumb\s*\{/
  );
});

test('generated command-menu theme types include Neon', () => {
  assert.match(
    commandMenuTypes,
    /export type DyvixCommandMenuThemes\s*=[\s\S]*'Neon'/
  );
});
