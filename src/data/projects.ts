import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** Every page gets its projects from here, so an unpublished one cannot leak. `npm run dev` also shows drafts. */
export const getProjects = async () =>
  (await getCollection('projects', ({ data }) => data.published || import.meta.env.DEV)).sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );

export const statuses = [
  ['implementationStatus', 'Implemented'],
  ['testingStatus', 'Tested'],
  ['verificationStatus', 'Verified in real use'],
  ['productionReadiness', 'Production-ready'],
] as const;

export const kinds = {
  synthetic: 'Synthetic data',
  local: 'Local test',
  'end-to-end': 'End-to-end test',
  'real-world': 'Real-world check',
  production: 'Production',
} as const;

export const verifications = { rerun: 'rerun for this site', recorded: 'from project records' } as const;

/** 2026-12-23 becomes 23 Dec 2026, and 2026-12 becomes Dec 2026. */
export const showDate = (d: string) =>
  new Date(d.length === 7 ? `${d}-01` : d).toLocaleDateString('en-GB', {
    timeZone: 'UTC', year: 'numeric', month: 'short', ...(d.length === 10 && { day: 'numeric' }),
  });
