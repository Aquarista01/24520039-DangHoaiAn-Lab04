import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { createServer } from 'vite';

// Build the initial HTML from the same components used by the browser.
const dist = resolve('dist');
const shell = await readFile(join(dist, 'index.html'), 'utf8');
const cssTag = shell.match(/<link\b[^>]*rel="stylesheet"[^>]*>/);
if (!cssTag) throw new Error('Missing production stylesheet');
const cssPath = cssTag[0].match(/href="([^"]+)"/)[1];
const css = await readFile(join(dist, cssPath), 'utf8');
const template = shell.replace(cssTag[0], () => '<style>' + css + '</style>');
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});
try {
  const { default: App } = await server.ssrLoadModule('/homework/App.jsx');
  for (const path of ['/', '/notes']) {
    const html = renderToString(
      createElement(StaticRouter, { location: path }, createElement(App)),
    );
    const directory = join(dist, path);
    await mkdir(directory, { recursive: true });
    const title = path === '/' ? 'Photographic evidence' : 'Source notes';
    const page = template
      .replace(
        '<title>Field Index</title>',
        '<title>' + title + ' | Field Index</title>',
      )
      .replace(
        '<div id="root"></div>',
        () => '<div id="root" data-route="' + path + '">' + html + '</div>',
      );
    await writeFile(join(directory, 'index.html'), page);
  }
} finally {
  await server.close();
}
