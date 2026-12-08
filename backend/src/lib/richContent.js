import sanitizeHtml from 'sanitize-html';

const tags = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'a', 'img', 'video', 'source'];
const mediaPath = /^\/api\/v1\/media\/[a-f\d]{24}$/i;

export function sanitizeRichContent(value) {
  if (typeof value !== 'string') return value;
  return sanitizeHtml(value, {
    allowedTags: tags,
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt'],
      video: ['controls', 'preload', 'poster'],
      source: ['src', 'type'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: { img: [], video: [], source: [] },
    allowProtocolRelative: false,
    transformTags: {
      a: (_tagName, attributes) => {
        const href = attributes.href || '';
        const safeLink = /^(https?:\/\/|mailto:)/i.test(href) ? href : undefined;
        return { tagName: 'a', attribs: { ...(safeLink ? { href: safeLink, target: '_blank', rel: 'noopener noreferrer' } : {}) } };
      },
      img: (_tagName, attributes) => mediaPath.test(attributes.src || '')
        ? { tagName: 'img', attribs: { src: attributes.src, alt: (attributes.alt || '').slice(0, 240) } }
        : { tagName: 'span', attribs: {} },
      video: (_tagName, attributes) => ({ tagName: 'video', attribs: { controls: '', preload: 'metadata', ...(attributes.poster && mediaPath.test(attributes.poster) ? { poster: attributes.poster } : {}) } }),
      source: (_tagName, attributes) => mediaPath.test(attributes.src || '')
        ? { tagName: 'source', attribs: { src: attributes.src, ...(attributes.type === 'video/mp4' || attributes.type === 'video/webm' ? { type: attributes.type } : {}) } }
        : { tagName: 'span', attribs: {} },
    },
  });
}
