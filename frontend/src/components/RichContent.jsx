import DOMPurify from 'dompurify';

const mediaPath = /^\/api\/v1\/media\/[a-f\d]{24}$/i;
const options = {
  ALLOWED_TAGS: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'a', 'img', 'video', 'source'],
  ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'controls', 'preload', 'type', 'poster'],
  ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|\/api\/v1\/media\/[a-f\d]{24}$)/i,
  FORBID_TAGS: ['style', 'svg', 'math', 'iframe', 'object', 'embed', 'form'],
};

export function sanitizeRichHtml(value = '') {
  if (typeof value !== 'string' || !value) return '';
  const clean = DOMPurify.sanitize(value, options);
  const template = document.createElement('template');
  template.innerHTML = clean;
  template.content.querySelectorAll('img,video,source').forEach((element) => {
    const source = element.getAttribute('src');
    if (!mediaPath.test(source || '')) element.remove();
    if (element.tagName === 'VIDEO') {
      element.removeAttribute('src');
      if (!mediaPath.test(element.getAttribute('poster') || '')) element.removeAttribute('poster');
      element.setAttribute('controls', '');
      element.setAttribute('preload', 'metadata');
    }
  });
  template.content.querySelectorAll('a').forEach((anchor) => {
    const href = anchor.getAttribute('href') || '';
    if (!/^(https?:\/\/|mailto:)/i.test(href)) anchor.removeAttribute('href');
    else { anchor.setAttribute('target', '_blank'); anchor.setAttribute('rel', 'noopener noreferrer'); }
  });
  return template.innerHTML;
}

export function RichContent({ html, className = 'rich-content' }) {
  const safeHtml = sanitizeRichHtml(html || '');
  if (!safeHtml) return null;
  return <div className={className} dangerouslySetInnerHTML={{ __html: safeHtml }} />;
}
