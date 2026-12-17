"use client";

import CharacterCount from "@tiptap/extension-character-count";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import Youtube from "@tiptap/extension-youtube";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";
import {
  FiBold,
  FiImage,
  FiItalic,
  FiLink,
  FiList,
  FiMinus,
  FiRotateCcw,
  FiRotateCw,
  FiUnderline,
  FiYoutube,
} from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { Modal } from "@/components/ui/Modal";
import { buildCloudinaryUrl } from "@/lib/cloudinary";
import type { MediaImage } from "@/types/api";

interface RichTextEditorProps {
  initialContent?: Record<string, unknown>;
  readOnly?: boolean;
  onChange: (data: { body: Record<string, unknown>; bodyHtml: string }) => void;
  error?: string;
}

const STRIPPED_PASTE_ATTRS = [
  "style",
  "class",
  "id",
  "color",
  "face",
  "size",
  "bgcolor",
  "align",
  "lang",
  "dir",
];

function unwrapElement(el: Element): void {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) {
    parent.insertBefore(el.firstChild, el);
  }
  parent.removeChild(el);
}

/**
 * Normalizes pasted Word/website HTML: removes inline styles, fonts, colors,
 * classes, and MS Office list artifacts while keeping semantic lists/marks.
 */
function cleanPastedHtml(html: string): string {
  if (typeof DOMParser === "undefined") return html;
  const doc = new DOMParser().parseFromString(html, "text/html");
  const { body } = doc;

  body.querySelectorAll("style, meta, script, link, title").forEach((el) => {
    el.remove();
  });

  // Remove MS Word hidden bullet/number marker spans before stripping style attrs
  body.querySelectorAll("span").forEach((span) => {
    const style = span.getAttribute("style") ?? "";
    if (/mso-list\s*:\s*ignore/i.test(style)) {
      span.remove();
    }
  });

  // Convert desktop MS Word MsoListParagraph blocks into semantic <ul> lists
  const wordParagraphs = Array.from(
    body.querySelectorAll("p[class*='MsoListParagraph']"),
  );
  for (let i = 0; i < wordParagraphs.length; i += 1) {
    const first = wordParagraphs[i];
    if (!first || !first.parentNode) continue;
    const ul = doc.createElement("ul");
    first.parentNode.insertBefore(ul, first);

    let curr: Element | null = first;
    while (
      curr &&
      curr.tagName === "P" &&
      /MsoListParagraph/i.test(curr.getAttribute("class") ?? "")
    ) {
      const nextEl: Element | null = curr.nextElementSibling;
      const li = doc.createElement("li");
      const p = doc.createElement("p");
      while (curr.firstChild) {
        p.appendChild(curr.firstChild);
      }
      li.appendChild(p);
      ul.appendChild(li);
      curr.remove();
      curr = nextEl;
    }
  }

  // Unwrap <font> and <span> tags so pasted colors/font families cannot survive
  body.querySelectorAll("font, span").forEach(unwrapElement);

  body.querySelectorAll("*").forEach((el) => {
    for (const attr of STRIPPED_PASTE_ATTRS) {
      el.removeAttribute(attr);
    }
    for (const { name } of Array.from(el.attributes)) {
      if (name.startsWith("data-") || name.startsWith("aria-")) {
        el.removeAttribute(name);
      }
    }
  });

  return body.innerHTML;
}

function moveFocusOutsideEditor(
  editorRoot: HTMLElement,
  backwards: boolean,
): void {
  const selector =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const all = Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(
    (el) =>
      !editorRoot.contains(el) &&
      (el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0),
  );

  if (backwards) {
    for (let i = all.length - 1; i >= 0; i -= 1) {
      const candidate = all[i]!;
      if (
        candidate.compareDocumentPosition(editorRoot) &
        Node.DOCUMENT_POSITION_FOLLOWING
      ) {
        candidate.focus();
        return;
      }
    }
  } else {
    for (const candidate of all) {
      if (
        editorRoot.compareDocumentPosition(candidate) &
        Node.DOCUMENT_POSITION_FOLLOWING
      ) {
        candidate.focus();
        return;
      }
    }
  }
  editorRoot.blur();
}

export function RichTextEditor({
  initialContent,
  readOnly = false,
  onChange,
  error,
}: RichTextEditorProps) {
  const escapeFocusRef = useRef(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const [youtubeModalOpen, setYoutubeModalOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");

  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [inlineImage, setInlineImage] = useState<MediaImage | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    editable: !readOnly,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: false,
        underline: false,
      }),
      Underline,
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "rounded-lg max-w-full h-auto my-4",
        },
      }),
      Youtube.configure({
        controls: true,
        nocookie: true,
        HTMLAttributes: {
          class: "w-full aspect-video rounded-lg my-4",
        },
      }),
      Placeholder.configure({
        placeholder: "വാർത്തയുടെ വിശദാംശങ്ങൾ ഇവിടെ എഴുതുക…",
      }),
      CharacterCount,
    ],
    content: initialContent ?? {
      type: "doc",
      content: [{ type: "paragraph" }],
    },
    onUpdate: ({ editor: ed }) => {
      onChange({
        body: ed.getJSON() as Record<string, unknown>,
        bodyHtml: ed.getHTML(),
      });
    },
    editorProps: {
      attributes: {
        class:
          "article-content article-content--light article-editor font-malayalam",
      },
      transformPastedHTML: cleanPastedHtml,
      handleKeyDown: (view, event) => {
        if (event.key === "Escape") {
          escapeFocusRef.current = true;
          return true;
        }
        if (event.key === "Tab" && escapeFocusRef.current) {
          escapeFocusRef.current = false;
          event.preventDefault();
          moveFocusOutsideEditor(view.dom, event.shiftKey);
          return true;
        }
        escapeFocusRef.current = false;
        return false;
      },
      handleDOMEvents: {
        mousedown: () => {
          escapeFocusRef.current = false;
          return false;
        },
        blur: () => {
          escapeFocusRef.current = false;
          return false;
        },
      },
    },
  });

  const editorState = useEditorState({
    editor,
    selector: ({ editor: ed }) => {
      if (!ed) {
        return {
          heading2: false,
          heading3: false,
          heading4: false,
          bold: false,
          italic: false,
          underline: false,
          strike: false,
          bulletList: false,
          orderedList: false,
          blockquote: false,
          link: false,
          canUndo: false,
          canRedo: false,
          characters: 0,
          words: 0,
        };
      }
      return {
        heading2: ed.isActive("heading", { level: 2 }),
        heading3: ed.isActive("heading", { level: 3 }),
        heading4: ed.isActive("heading", { level: 4 }),
        bold: ed.isActive("bold"),
        italic: ed.isActive("italic"),
        underline: ed.isActive("underline"),
        strike: ed.isActive("strike"),
        bulletList: ed.isActive("bulletList"),
        orderedList: ed.isActive("orderedList"),
        blockquote: ed.isActive("blockquote"),
        link: ed.isActive("link"),
        canUndo: ed.can().undo(),
        canRedo: ed.can().redo(),
        characters: ed.storage.characterCount.characters(),
        words: ed.storage.characterCount.words(),
      };
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!readOnly);
  }, [editor, readOnly]);

  const handleOpenLinkModal = () => {
    if (!editor) return;
    const prevHref = editor.getAttributes("link").href as string | undefined;
    setLinkUrl(prevHref ?? "https://");
    setLinkModalOpen(true);
  };

  const handleApplyLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: trimmed })
        .run();
    }
    setLinkModalOpen(false);
  };

  const handleApplyYoutube = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const trimmed = youtubeUrl.trim();
    if (trimmed) {
      editor.commands.setYoutubeVideo({ src: trimmed });
    }
    setYoutubeUrl("");
    setYoutubeModalOpen(false);
  };

  const handleInsertImage = () => {
    if (!editor || !inlineImage?.url) return;
    editor
      .chain()
      .focus()
      .setImage({
        src: buildCloudinaryUrl(inlineImage.url, { width: 1200 }),
        alt: inlineImage.alt || "Article image",
      })
      .run();
    setInlineImage(null);
    setImageModalOpen(false);
  };

  const btnClass = (active: boolean) =>
    `flex h-8 min-w-[32px] cursor-pointer items-center justify-center rounded px-2 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
      active
        ? "bg-[#14306E] text-white"
        : "text-[#374151] hover:bg-[#F3F4F6] hover:text-[#111827]"
    }`;

  const characters = editorState?.characters ?? 0;
  const words = editorState?.words ?? 0;

  return (
    <div className="space-y-1.5">
      <div
        className={`overflow-hidden rounded-lg border bg-white transition-colors focus-within:border-[#14306E] focus-within:ring-2 focus-within:ring-[#14306E]/20 ${
          error ? "border-[#C81E2B]" : "border-[#D1D5DB]"
        }`}
      >
        {!readOnly && (
          <div className="flex flex-wrap items-center gap-1 border-b border-[#E5E7EB] bg-[#F9FAFB] p-2">
            {([2, 3, 4] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() =>
                  editor?.chain().focus().toggleHeading({ level }).run()
                }
                disabled={!editor}
                title={`Heading ${level}`}
                className={btnClass(
                  Boolean(
                    level === 2
                      ? editorState?.heading2
                      : level === 3
                        ? editorState?.heading3
                        : editorState?.heading4,
                  ),
                )}
              >
                H{level}
              </button>
            ))}

            <span className="mx-1 h-5 w-px bg-[#D1D5DB]" />

            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleBold().run()}
              disabled={!editor}
              title="Bold"
              aria-label="Bold"
              className={btnClass(Boolean(editorState?.bold))}
            >
              <FiBold className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              disabled={!editor}
              title="Italic"
              aria-label="Italic"
              className={btnClass(Boolean(editorState?.italic))}
            >
              <FiItalic className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleUnderline().run()}
              disabled={!editor}
              title="Underline"
              aria-label="Underline"
              className={btnClass(Boolean(editorState?.underline))}
            >
              <FiUnderline className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleStrike().run()}
              disabled={!editor}
              title="Strikethrough"
              aria-label="Strikethrough"
              className={btnClass(Boolean(editorState?.strike))}
            >
              <span className="line-through">S</span>
            </button>

            <span className="mx-1 h-5 w-px bg-[#D1D5DB]" />

            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
              disabled={!editor}
              title="Bullet list"
              aria-label="Bullet list"
              className={btnClass(Boolean(editorState?.bulletList))}
            >
              <FiList className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleOrderedList().run()}
              disabled={!editor}
              title="Numbered list"
              aria-label="Numbered list"
              className={btnClass(Boolean(editorState?.orderedList))}
            >
              1.
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleBlockquote().run()}
              disabled={!editor}
              title="Blockquote"
              aria-label="Blockquote"
              className={btnClass(Boolean(editorState?.blockquote))}
            >
              &ldquo;
            </button>
            <button
              type="button"
              onClick={() =>
                editor?.chain().focus().setHorizontalRule().run()
              }
              disabled={!editor}
              title="Horizontal rule"
              aria-label="Horizontal rule"
              className={btnClass(false)}
            >
              <FiMinus className="h-4 w-4" />
            </button>

            <span className="mx-1 h-5 w-px bg-[#D1D5DB]" />

            <button
              type="button"
              onClick={handleOpenLinkModal}
              disabled={!editor}
              title="Insert link"
              aria-label="Insert link"
              className={btnClass(Boolean(editorState?.link))}
            >
              <FiLink className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setInlineImage(null);
                setImageModalOpen(true);
              }}
              disabled={!editor}
              title="Insert image"
              aria-label="Insert image"
              className={btnClass(false)}
            >
              <FiImage className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setYoutubeModalOpen(true)}
              disabled={!editor}
              title="Embed YouTube video"
              aria-label="Embed YouTube video"
              className={btnClass(false)}
            >
              <FiYoutube className="h-4 w-4" />
            </button>

            <span className="mx-1 h-5 w-px bg-[#D1D5DB]" />

            <button
              type="button"
              onClick={() => editor?.chain().focus().undo().run()}
              disabled={!editorState?.canUndo}
              title="Undo"
              aria-label="Undo"
              className={btnClass(false)}
            >
              <FiRotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().redo().run()}
              disabled={!editorState?.canRedo}
              title="Redo"
              aria-label="Redo"
              className={btnClass(false)}
            >
              <FiRotateCw className="h-4 w-4" />
            </button>
          </div>
        )}

        <EditorContent editor={editor} />

        <div className="flex items-center justify-end gap-4 border-t border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-[12px] text-[#6B7280]">
          <span>{words} words</span>
          <span>{characters} characters</span>
        </div>
      </div>

      {error && <p className="text-[12.5px] text-[#C81E2B]">{error}</p>}

      {/* Link URL dialog */}
      <Modal
        isOpen={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        title="Insert link"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleApplyLink} className="space-y-4">
          <div>
            <label
              htmlFor="tiptap-link-url"
              className="mb-1.5 block text-[13px] font-medium text-[#374151]"
            >
              URL (leave blank to remove link)
            </label>
            <input
              id="tiptap-link-url"
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              className="h-10 w-full rounded-md border border-[#D1D5DB] px-3 text-[14px] outline-none focus:border-[#14306E]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setLinkModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Apply</Button>
          </div>
        </form>
      </Modal>

      {/* YouTube dialog */}
      <Modal
        isOpen={youtubeModalOpen}
        onClose={() => setYoutubeModalOpen(false)}
        title="Embed YouTube video"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleApplyYoutube} className="space-y-4">
          <div>
            <label
              htmlFor="tiptap-youtube-url"
              className="mb-1.5 block text-[13px] font-medium text-[#374151]"
            >
              YouTube URL
            </label>
            <input
              id="tiptap-youtube-url"
              type="url"
              required
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="h-10 w-full rounded-md border border-[#D1D5DB] px-3 text-[14px] outline-none focus:border-[#14306E]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setYoutubeModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Embed</Button>
          </div>
        </form>
      </Modal>

      {/* Inline Image upload dialog */}
      <Modal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        title="Insert image"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-4">
          <ImageUploader
            value={inlineImage}
            onChange={setInlineImage}
            type="articles"
            label="Article Image"
            required={false}
          />
          <div className="flex justify-end gap-2 border-t border-[#E5E7EB] pt-3">
            <Button
              variant="secondary"
              onClick={() => setImageModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={!inlineImage?.url}
              onClick={handleInsertImage}
            >
              Insert into article
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
