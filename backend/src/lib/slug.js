export function slugify(value) {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 150) || 'scholarship';
}

export async function uniqueSlug(requested, title, excludeId = undefined) {
  const base = slugify(requested || title);
  let candidate = base;
  let suffix = 2;
  while (await Scholarship.exists({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    candidate = `${base}-${suffix++}`;
  }
  return candidate;
}
import { Scholarship } from '../models/index.js';

