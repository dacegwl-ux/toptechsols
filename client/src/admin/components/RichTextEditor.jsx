import { useEffect, useRef } from 'react';
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Pilcrow, Unlink } from 'lucide-react';

// Restricted rich-text editor: headings, paragraphs, bold/italic, lists and links only.
// Whatever the browser produces is sanitised again by the API before it is stored.
export function RichTextEditor({ value, onChange, id, label, minHeight = '9rem' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && el.innerHTML !== (value || '')) el.innerHTML = value || '';
  }, [value]);

  const run = (command, arg) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    onChange(ref.current.innerHTML);
  };

  const addLink = () => {
    const url = window.prompt('Link address (for example /contact or https://example.com)');
    if (!url) return;
    const safe = /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(url.trim());
    if (!safe) {
      window.alert('Use a path such as /about, an anchor such as /#faq, or a full https:// address.');
      return;
    }
    run('createLink', url.trim());
  };

  const tools = [
    { label: 'Paragraph', icon: Pilcrow, action: () => run('formatBlock', 'p') },
    { label: 'Heading', icon: Heading2, action: () => run('formatBlock', 'h2') },
    { label: 'Subheading', icon: Heading3, action: () => run('formatBlock', 'h3') },
    { label: 'Bold', icon: Bold, action: () => run('bold') },
    { label: 'Italic', icon: Italic, action: () => run('italic') },
    { label: 'Bulleted list', icon: List, action: () => run('insertUnorderedList') },
    { label: 'Numbered list', icon: ListOrdered, action: () => run('insertOrderedList') },
    { label: 'Add link', icon: Link2, action: addLink },
    { label: 'Remove link', icon: Unlink, action: () => run('unlink') },
  ];

  return (
    <div className="rounded-lg border border-[#b9cbe0] bg-white focus-within:border-blue focus-within:ring-2 focus-within:ring-blue/30">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1 border-b border-line p-1.5">
        {tools.map((t) => (
          <button
            key={t.label}
            type="button"
            title={t.label}
            aria-label={t.label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={t.action}
            className="grid h-9 w-9 place-items-center rounded hover:bg-ice"
          >
            <t.icon size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div
        ref={ref}
        id={id}
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        contentEditable="true"
        suppressContentEditableWarning
        className="rich-text px-3 py-2 text-sm outline-none"
        style={{ minHeight }}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        onBlur={(e) => onChange(e.currentTarget.innerHTML)}
        onPaste={(e) => {
          // Paste as plain text: keeps Word/web formatting out of the content.
          e.preventDefault();
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        }}
      />
    </div>
  );
}
