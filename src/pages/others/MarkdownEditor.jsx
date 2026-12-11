import { useEffect, useMemo, useRef, useState } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { Bold, Italic, Heading2, Link2, Code, List, Quote, Copy, Check, Download, FileCode2, Eye, PenLine } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useT } from "../../i18n";

marked.setOptions({ gfm: true, breaks: true });

const SAMPLE = `# Hello, Markdown 👋

Write on the left, see it on the right. Your draft is **saved automatically** in this browser.

## What you can do
- **Bold**, *italic* and \`inline code\`
- [Links](https://meetmehedi.com) and lists
- Tables, quotes and code blocks

> Problems first, tools second, results always — coffee included.

\`\`\`js
const greet = (name) => \`Hello, \${name}!\`;
\`\`\`

| Tool | Purpose |
| --- | --- |
| Editor | Write |
| Preview | Check |
`;

const SAMPLE_BN = `# হ্যালো, Markdown 👋

বাঁ দিকে লিখুন, ডান দিকে দেখুন। আপনার ড্রাফট এই ব্রাউজারে **নিজে থেকেই সেভ** হয়ে যায়।

## যা যা করতে পারবেন
- **বোল্ড**, *ইটালিক* আর \`inline code\`
- [লিংক](https://meetmehedi.com) আর লিস্ট
- টেবিল, উদ্ধৃতি আর কোড ব্লক

> আগে সমস্যা, পরে টুল, ফলাফল সবসময় — সাথে এক কাপ কফি।

\`\`\`js
const greet = (name) => \`Hello, \${name}!\`;
\`\`\`

| টুল | কাজ |
| --- | --- |
| Editor | লেখা |
| Preview | যাচাই |
`;

// Toolbar actions: wrap the selection, or prefix each selected line.
const ACTIONS = [
  { icon: Bold, label: "Bold", labelBn: "বোল্ড", wrap: ["**", "**"], placeholder: "bold text", placeholderBn: "বোল্ড লেখা" },
  { icon: Italic, label: "Italic", labelBn: "ইটালিক", wrap: ["*", "*"], placeholder: "italic text", placeholderBn: "ইটালিক লেখা" },
  { icon: Heading2, label: "Heading", labelBn: "শিরোনাম", prefix: "## " },
  { icon: Link2, label: "Link", labelBn: "লিংক", wrap: ["[", "](https://)"], placeholder: "link text", placeholderBn: "লিংকের লেখা" },
  { icon: Code, label: "Code", labelBn: "কোড", wrap: ["`", "`"], placeholder: "code" },
  { icon: List, label: "List", labelBn: "লিস্ট", prefix: "- " },
  { icon: Quote, label: "Quote", labelBn: "উদ্ধৃতি", prefix: "> " },
];

function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}

export default function MarkdownEditor() {
  const t = useT();
  const [text, setText] = useLocalStorage("markdown-draft", t.lang === "bn" ? SAMPLE_BN : SAMPLE);
  const [view, setView] = useState("write"); // mobile tab
  // Show the untouched sample in the page's language (after a language switch,
  // or when the saved draft is still the other language's sample).
  // A draft the visitor has edited is never replaced.
  useEffect(() => {
    const sample = t.lang === "bn" ? SAMPLE_BN : SAMPLE;
    if (text !== sample && (text === SAMPLE || text === SAMPLE_BN)) setText(sample);
  }, [t.lang, text, setText]);
  const [copied, setCopied] = useState(false);
  const area = useRef(null);

  // DOMPurify needs a browser DOM; during the build-time pre-render the preview stays empty.
  const html = useMemo(() => (typeof window === "undefined" ? "" : DOMPurify.sanitize(marked.parse(text))), [text]);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  const apply = (a) => {
    const el = area.current;
    const { selectionStart: s, selectionEnd: e } = el;
    let next, cursor;
    if (a.wrap) {
      const sel = text.slice(s, e) || t.tr(a, "placeholder");
      next = text.slice(0, s) + a.wrap[0] + sel + a.wrap[1] + text.slice(e);
      cursor = [s + a.wrap[0].length, s + a.wrap[0].length + sel.length];
    } else {
      const lineStart = text.lastIndexOf("\n", s - 1) + 1;
      const block = text.slice(lineStart, e).replace(/^/gm, a.prefix);
      next = text.slice(0, lineStart) + block + text.slice(e);
      cursor = [lineStart + block.length, lineStart + block.length];
    }
    setText(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(...cursor);
    });
  };

  const copyHtml = async () => {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch { /* clipboard blocked */ }
  };

  const fullHtml = `<!doctype html>\n<html><head><meta charset="utf-8"><title>Document</title></head><body>\n${html}\n</body></html>`;

  return (
    <ToolPage
      name="Markdown"
      title={t("Markdown live editor", "Markdown লাইভ এডিটর")}
      subtitle={t("Write Markdown with a live preview. Copy the HTML or download as .md or .html — your draft is saved in this browser.", "লাইভ প্রিভিউসহ Markdown লিখুন। HTML কপি করুন অথবা .md বা .html হিসেবে ডাউনলোড করুন — আপনার ড্রাফট এই ব্রাউজারেই সেভ থাকে।")}
      seoTitle={t("Markdown Live Editor & Preview", "Markdown এডিটর — লাইভ প্রিভিউসহ অনলাইন এডিটর")}
      seoDescription={t("Free online Markdown editor with live preview, formatting toolbar, GitHub-style tables and code blocks, and export to Markdown or HTML.", "ফ্রি অনলাইন Markdown এডিটর: লাইভ প্রিভিউ, ফরম্যাটিং টুলবার, GitHub-স্টাইল টেবিল ও কোড ব্লক, আর Markdown বা HTML হিসেবে এক্সপোর্টের সুবিধা।")}
      width="max-w-6xl"
    >
      <GlassCard className="overflow-hidden border-current/10">
        <div className="flex flex-wrap items-center gap-1 border-b border-current/10 p-2">
          {ACTIONS.map((a) => (
            <button key={a.label} onClick={() => apply(a)} title={t.tr(a, "label")} aria-label={t.tr(a, "label")} className="rounded-lg p-2 opacity-70 hover:bg-current/10 hover:opacity-100">
              <a.icon size={15} />
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-current/15" />
          <button onClick={copyHtml} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs opacity-80 hover:bg-current/10">
            {copied ? <Check size={13} style={{ color: "var(--tx-teal)" }} /> : <Copy size={13} />} HTML
          </button>
          <button onClick={() => download("document.md", text, "text/markdown")} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs opacity-80 hover:bg-current/10">
            <Download size={13} /> .md
          </button>
          <button onClick={() => download("document.html", fullHtml, "text/html")} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs opacity-80 hover:bg-current/10">
            <FileCode2 size={13} /> .html
          </button>
          <span className="ml-auto pr-2 font-mono text-[11px] opacity-50">{t(`${words} words · ${text.length} chars`, `${t.num(words)} শব্দ · ${t.num(text.length)} অক্ষর`)}</span>
        </div>

        {/* Mobile: switch between write and preview */}
        <div className="grid grid-cols-2 border-b border-current/10 md:hidden">
          {[["write", PenLine, t("Write", "লিখুন")], ["preview", Eye, t("Preview", "প্রিভিউ")]].map(([id, Icon, label]) => (
            <button key={id} onClick={() => setView(id)} className={`flex items-center justify-center gap-1.5 py-2 text-xs font-medium ${view === id ? "bg-current/10" : "opacity-60"}`}>
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2">
          <textarea
            ref={area}
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck="false"
            aria-label="Markdown"
            className={`h-[520px] w-full resize-none bg-transparent p-5 font-mono text-sm leading-relaxed outline-none md:block md:border-r md:border-current/10 ${view === "write" ? "block" : "hidden"}`}
          />
          <div
            className={`md-preview h-[520px] overflow-auto p-5 md:block ${view === "preview" ? "block" : "hidden"}`}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </GlassCard>
    </ToolPage>
  );
}
