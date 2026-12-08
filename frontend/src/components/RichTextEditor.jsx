import { useEffect, useRef, useState } from 'react';
import { adminService } from '../services/api.js';
import { sanitizeRichHtml } from './RichContent.jsx';

const commands = [
  ['bold', 'Bold', 'B'], ['underline', 'Underline', 'U'], ['italic', 'Italic', 'I'],
  ['insertUnorderedList', 'Bulleted list', '• List'], ['insertOrderedList', 'Numbered list', '1. List'],
];

export function RichTextEditor({ label, value = '', onChange, hint = 'Use the toolbar to format text or add an image or video.' }) {
  const editor = useRef(null);
  const fileInput = useRef(null);
  const savedRange = useRef(null);
  const internalValue = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!editor.current) return;
    const safeValue = sanitizeRichHtml(value);
    if (internalValue.current === safeValue) { internalValue.current = null; return; }
    if (editor.current.innerHTML !== safeValue) editor.current.innerHTML = safeValue;
  }, [value]);

  function rememberSelection() {
    const selection = window.getSelection();
    if (selection?.rangeCount && editor.current?.contains(selection.anchorNode)) savedRange.current = selection.getRangeAt(0).cloneRange();
  }

  function publishInput() {
    if (!editor.current) return;
    const safeValue = sanitizeRichHtml(editor.current.innerHTML);
    if (editor.current.innerHTML !== safeValue) editor.current.innerHTML = safeValue;
    internalValue.current = safeValue;
    onChange(safeValue);
  }

  function runCommand(command) {
    editor.current?.focus();
    document.execCommand(command, false);
    publishInput();
    rememberSelection();
  }

  function insertHtml(html) {
    const safeValue = sanitizeRichHtml(html);
    const template = document.createElement('template');
    template.innerHTML = safeValue;
    editor.current?.focus();
    const selection = window.getSelection();
    if (savedRange.current && editor.current?.contains(savedRange.current.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(savedRange.current);
    }
    if (selection?.rangeCount && editor.current) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(template.content);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    } else if (editor.current) editor.current.append(template.content);
    publishInput();
    rememberSelection();
  }

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) { setMessage('Choose a file smaller than 25 MB.'); return; }
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'].includes(file.type)) { setMessage('Choose a JPEG, PNG, WebP, or GIF image, or an MP4 or WebM video.'); return; }
    if (file.type.startsWith('image/') && file.size > 10 * 1024 * 1024) { setMessage('Images must be 10 MB or smaller.'); return; }
    setBusy(true); setMessage('Uploading media…');
    try {
      const response = await adminService.uploadMedia(file);
      const media = response?.media || response;
      const markup = media.kind === 'video'
        ? `<video controls preload="metadata"><source src="${media.url}" type="${media.contentType}"></video><p></p>`
        : `<p><img src="${media.url}" alt="Scholarship image"></p>`;
      insertHtml(markup);
      setMessage('Media added to the content.');
    } catch (error) { setMessage(error.message || 'We couldn’t upload this file. Please try again.'); }
    finally { setBusy(false); }
  }

  return <div className="rich-editor"><span className="rich-editor-label">{label}</span><div className="rich-editor-toolbar" role="toolbar" aria-label={`${label} formatting`}>
    {commands.map(([command, title, text]) => <button key={command} type="button" title={title} aria-label={title} onMouseDown={(event) => { event.preventDefault(); rememberSelection(); }} onClick={() => runCommand(command)}>{text}</button>)}
    <button type="button" title="Add an image or video" aria-label="Add an image or video" disabled={busy} onMouseDown={(event) => { event.preventDefault(); rememberSelection(); }} onClick={() => fileInput.current?.click()}>＋ Media</button>
    <input ref={fileInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" onChange={upload} />
  </div><div ref={editor} className="rich-editor-input" contentEditable={!busy} role="textbox" aria-multiline="true" aria-label={label} suppressContentEditableWarning onFocus={rememberSelection} onKeyUp={rememberSelection} onMouseUp={rememberSelection} onInput={publishInput} />{hint && <span className="field-help">{hint}</span>}{message && <span className="rich-editor-message" role="status">{message}</span>}</div>;
}
