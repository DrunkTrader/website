import type { APIRoute } from 'astro';
import { getPosts } from '../../posts';
import { site } from '../../site';

const escape = (text: string) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const feed = `${site.url}/posts/atom.xml`;
  const entries = posts.map(({ id, data, rendered }) => {
    const url = `${site.url}/posts/${id}/`;
    const date = data.date.toISOString();
    return `
  <entry>
    <title>${escape(data.title)}</title>
    <id>${url}</id>
    <link rel="alternate" type="text/html" href="${url}"/>
    <published>${date}</published>
    <updated>${date}</updated>
    <summary>${escape(data.description ?? '')}</summary>
    <content type="html" xml:base="${url}">${escape(rendered?.html ?? '')}</content>
  </entry>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
  <title>${site.name} - Posts</title>
  <id>${feed}</id>
  <link rel="self" type="application/atom+xml" href="${feed}"/>
  <link rel="alternate" type="text/html" href="${site.url}/posts/"/>
  <updated>${(posts[0]?.data.date ?? new Date(0)).toISOString()}</updated>
  <author><name>${site.name}</name></author>${entries.join('')}
</feed>
`, { headers: { 'content-type': 'application/atom+xml' } });
};
