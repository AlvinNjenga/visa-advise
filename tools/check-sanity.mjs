import { createServer } from 'vite';

// Load the actual Vite client with the site's environment configuration.
const server = await createServer({
  cacheDir: 'node_modules/.vite-sanity-check',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});

try {
  const { sanityClient } = await server.ssrLoadModule('/src/sanity/client.ts');
  const { connectivityQuery } = await server.ssrLoadModule('/src/sanity/queries.ts');
  const { projectId, dataset, apiVersion, useCdn, perspective } = sanityClient.config();
  const result = await sanityClient.fetch(connectivityQuery);

  if (result !== 0 && result !== 1) {
    throw new Error(`Unexpected Sanity connectivity response: ${result}`);
  }

  console.log(`Sanity connected: ${projectId}/${dataset} (${apiVersion}, ${perspective}, CDN: ${useCdn})`);
} catch (error) {
  console.error('Sanity connectivity check failed:', error.message);
  process.exitCode = 1;
} finally {
  await server.close();
}
