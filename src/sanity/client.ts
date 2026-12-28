import { createClient } from '@sanity/client';

export const sanityClient = createClient({
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID?.trim() || 'y26b5kuh',
  dataset: import.meta.env.VITE_SANITY_DATASET?.trim() || 'production',
  apiVersion: '2026-12-28',
  useCdn: true,
  perspective: 'published',
  withCredentials: false,
});
