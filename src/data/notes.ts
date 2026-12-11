import { getCollection, type CollectionEntry } from 'astro:content';

type NoteData = CollectionEntry<'blog'>['data'];

export function getNoteDate(data: NoteData) {
  const datetime = (data.archiveDate ?? data.pubDate).toISOString().slice(0, 10);
  return { datetime, label: datetime.replaceAll('-', '.') };
}

export async function getPublicNotes(lang?: NoteData['lang']) {
  const notes = await getCollection('blog', ({ data }) => !data.draft && (!lang || data.lang === lang));
  return notes.sort((a, b) =>
    getNoteDate(b.data).datetime.localeCompare(getNoteDate(a.data).datetime) || a.id.localeCompare(b.id));
}
