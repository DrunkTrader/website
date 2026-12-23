import { getCollection } from 'astro:content';

/** Newest first. Drafts show up in `npm run dev` only. */
export const getPosts = async () =>
  (await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
