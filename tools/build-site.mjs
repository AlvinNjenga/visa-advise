import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { build, resolveConfig } from 'vite';
import { createStaticDocuments } from './static-site.mjs';
import { seoFiles, siteUrl } from './seo.mjs';

const { values } = parseArgs({
  options: { base: { type: 'string' }, mode: { type: 'string' }, indexable: { type: 'boolean', default: false } },
});

const viteOptions = {
  base: values.base,
  mode: values.mode,
};
const config = await resolveConfig(viteOptions, 'build', 'production', 'production');
const outputDir = resolve(config.root, config.build.outDir);
const serverDir = resolve(config.root, 'node_modules/.vite-ssg');

await build(viteOptions);
await build({
  ...viteOptions,
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: serverDir,
    emptyOutDir: true,
    copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: 'entry-server.mjs' } },
  },
});

const { getStaticPages, renderPage } = await import(pathToFileURL(resolve(serverDir, 'entry-server.mjs')).href);
const template = await readFile(resolve(outputDir, 'index.html'), 'utf8');
const pages = await getStaticPages();
const site = siteUrl(process.env.SITE_URL);
const documents = createStaticDocuments({
  template,
  pages,
  site,
  indexable: values.indexable,
  base: config.base,
  year: new Date().getFullYear(),
  renderPage,
});

for (const { file, html } of documents) {
  const destination = resolve(outputDir, file);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, html, 'utf8');
}

for (const [file, content] of Object.entries(seoFiles(pages, site, values.indexable))) {
  await writeFile(resolve(outputDir, file), content, 'utf8');
}

console.log(`Pre-rendered ${documents.length} static page${documents.length === 1 ? '' : 's'} in ${config.build.outDir}/`);
