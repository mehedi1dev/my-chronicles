import { useEffect, useRef, useState } from "react";
import { ImageDown, Upload, Download, Trash2, ShieldCheck, Loader2 } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useT } from "../../i18n";

// Everything runs on a <canvas> in the visitor's browser — files never leave the device.
const FORMATS = [
  { id: "image/webp", ext: "webp", label: "WebP" },
  { id: "image/jpeg", ext: "jpg", label: "JPEG" },
  { id: "image/png", ext: "png", label: "PNG" },
];
const DEFAULTS = { format: "image/webp", quality: 0.75, maxSide: 1920 };

const kb = (bytes, t) => (bytes >= 1048576 ? t(`${(bytes / 1048576).toFixed(2)} MB`, `${t.num((bytes / 1048576).toFixed(2))} MB`) : t(`${Math.round(bytes / 1024)} KB`, `${t.num(Math.round(bytes / 1024))} KB`));

async function compress(file, { format, quality, maxSide }) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (format === "image/jpeg") {
    ctx.fillStyle = "#fff"; // JPEG has no transparency
    ctx.fillRect(0, 0, w, h);
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();
  const blob = await new Promise((res) => canvas.toBlob(res, format, quality));
  return { blob, w, h };
}

export default function ImageCompressor() {
  const t = useT();
  const [opts, setOpts] = useLocalStorage("image-compressor", DEFAULTS);
  const o = { ...DEFAULTS, ...opts };
  const [files, setFiles] = useState([]); // { id, file, url, outUrl, out, w, h, busy, error }
  const [drag, setDrag] = useState(false);
  const input = useRef(null);
  const urls = useRef([]);

  // Free object URLs when leaving the page.
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const track = (u) => { urls.current.push(u); return u; };

  const run = async (list, settings) => {
    for (const item of list) {
      setFiles((fs) => fs.map((f) => (f.id === item.id ? { ...f, busy: true, error: null } : f)));
      try {
        const { blob, w, h } = await compress(item.file, settings);
        const outUrl = track(URL.createObjectURL(blob));
        setFiles((fs) => fs.map((f) => (f.id === item.id ? { ...f, busy: false, out: blob, outUrl, w, h } : f)));
      } catch {
        setFiles((fs) => fs.map((f) => (f.id === item.id ? { ...f, busy: false, error: true } : f)));
      }
    }
  };

  const add = (fileList) => {
    const items = [...fileList]
      .filter((f) => /^image\/(jpeg|png|webp|gif|bmp|avif)$/.test(f.type))
      .slice(0, 30)
      .map((file, i) => ({ id: `${Date.now()}-${i}-${file.name}`, file, url: track(URL.createObjectURL(file)), busy: true }));
    if (!items.length) return;
    setFiles((fs) => [...items, ...fs]);
    run(items, o);
  };

  const change = (patch) => {
    const next = { ...o, ...patch };
    setOpts(next);
    run(files, next);
  };

  const name = (f) => {
    const ext = FORMATS.find((x) => x.id === o.format)?.ext || "img";
    return `${f.file.name.replace(/\.[^.]+$/, "")}-compressed.${ext}`;
  };
  const totalIn = files.reduce((s, f) => s + f.file.size, 0);
  const totalOut = files.reduce((s, f) => s + (f.out?.size || 0), 0);
  const saved = totalIn && totalOut ? Math.round((1 - totalOut / totalIn) * 100) : 0;

  const downloadAll = () => {
    files.filter((f) => f.outUrl).forEach((f, i) => {
      setTimeout(() => {
        const a = document.createElement("a");
        a.href = f.outUrl;
        a.download = name(f);
        a.click();
      }, i * 250);
    });
  };

  return (
    <ToolPage
      name={t("Image Compressor", "ছবি কমপ্রেসর")}
      title={t("Image compressor", "ছবি কমপ্রেসর")}
      subtitle={t(
        "Make photos smaller for the web, email or WhatsApp — resize and compress JPG, PNG and WebP right in your browser. Nothing is uploaded.",
        "ওয়েব, ইমেইল বা WhatsApp-এর জন্য ছবি ছোট করুন — JPG, PNG আর WebP ব্রাউজারেই রিসাইজ ও কমপ্রেস করুন। কিছুই আপলোড হয় না।"
      )}
      seoTitle={t("Image Compressor — Compress & Resize JPG, PNG, WebP Online (No Upload)", "ছবি কমপ্রেসর — JPG, PNG, WebP ছোট ও রিসাইজ করুন (আপলোড ছাড়াই)")}
      seoDescription={t(
        "Free private image compressor: reduce photo size and resize JPG, PNG and WebP in your browser, convert to WebP or JPEG, batch download. Files never leave your device.",
        "ফ্রি ও প্রাইভেট ছবি কমপ্রেসর: ব্রাউজারেই JPG, PNG ও WebP ছবির সাইজ কমান ও রিসাইজ করুন, WebP বা JPEG-এ রূপান্তর করুন। ফাইল আপনার ডিভাইসের বাইরে যায় না।"
      )}
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
          onClick={() => input.current?.click()}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
          role="button"
          tabIndex={0}
          className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${drag ? "border-[var(--color-amber)] bg-current/5" : "border-current/20 hover:bg-current/5"}`}
        >
          <Upload size={30} style={{ color: "var(--tx-teal)" }} />
          <p className="mt-3 font-display text-lg font-semibold">{t("Drop images here or click to choose", "ছবি এখানে ছেড়ে দিন বা ক্লিক করে বেছে নিন")}</p>
          <p className="mt-1 text-sm opacity-70">{t("JPG, PNG, WebP, GIF · up to 30 at once", "JPG, PNG, WebP, GIF · একসাথে ৩০টি পর্যন্ত")}</p>
          <p className="mt-3 flex items-center gap-1.5 text-xs opacity-75"><ShieldCheck size={13} /> {t("Processed on your device — never uploaded", "আপনার ডিভাইসেই প্রসেস হয় — কখনো আপলোড হয় না")}</p>
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </div>

        <GlassCard className="space-y-4 border-current/10 p-5">
          <div>
            <p className="text-sm font-medium">{t("Output format", "আউটপুট ফরম্যাট")}</p>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-full border border-current/15 p-1">
              {FORMATS.map((f) => (
                <button key={f.id} onClick={() => change({ format: f.id })} aria-pressed={o.format === f.id} className={`rounded-full py-1.5 text-xs font-medium ${o.format === f.id ? "bg-[var(--color-amber)] text-[var(--color-ink)]" : "opacity-75 hover:bg-current/10"}`}>
                  {f.label}
                </button>
              ))}
            </div>
            {o.format === "image/png" && <p className="mt-1.5 text-xs opacity-70">{t("PNG is lossless — resizing helps, quality doesn't.", "PNG lossless — রিসাইজে সাইজ কমে, কোয়ালিটিতে নয়।")}</p>}
          </div>
          <label className="block text-sm">
            <span className="flex justify-between"><span className="font-medium">{t("Quality", "কোয়ালিটি")}</span><span className="font-mono">{t.num(Math.round(o.quality * 100))}%</span></span>
            <input type="range" min="0.3" max="0.95" step="0.05" value={o.quality} onChange={(e) => setOpts({ ...o, quality: Number(e.target.value) })} onPointerUp={() => run(files, o)} onKeyUp={() => run(files, o)} disabled={o.format === "image/png"} className="mt-2 w-full accent-[var(--color-amber)] disabled:opacity-40" />
          </label>
          <label className="block text-sm">
            <span className="font-medium">{t("Longest side (px)", "সবচেয়ে লম্বা দিক (px)")}</span>
            <select value={o.maxSide} onChange={(e) => change({ maxSide: Number(e.target.value) })} className="mt-2 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 outline-none">
              {[640, 1080, 1280, 1600, 1920, 2560, 4096].map((s) => <option key={s} value={s} className="bg-[var(--color-paper)] text-[var(--color-ink)]">{t.num(s)}{s === 1920 ? t(" (Full HD)", " (Full HD)") : s === 1080 ? t(" (Instagram)", " (Instagram)") : ""}</option>)}
            </select>
          </label>
          {files.length > 0 && (
            <div className="border-t border-dashed border-current/15 pt-4 text-sm">
              <p>{t(`${files.length} image${files.length === 1 ? "" : "s"}: ${kb(totalIn, t)} → ${kb(totalOut, t)}`, `${t.num(files.length)}টি ছবি: ${kb(totalIn, t)} → ${kb(totalOut, t)}`)}</p>
              <p className="font-semibold" style={{ color: saved > 0 ? "var(--tx-teal)" : "var(--tx-coral)" }}>{saved > 0 ? t(`${saved}% smaller`, `${t.num(saved)}% ছোট`) : t("No saving — try a lower quality or size", "সাইজ কমেনি — কোয়ালিটি বা মাপ কমিয়ে দেখুন")}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={downloadAll} className="flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold text-[var(--color-ink)]" style={{ background: "var(--color-amber)" }}><Download size={13} /> {t("Download all", "সব ডাউনলোড")}</button>
                <button onClick={() => setFiles([])} aria-label={t("Clear all", "সব মুছুন")} className="rounded-full border border-current/15 px-3 hover:bg-current/10"><Trash2 size={14} /></button>
              </div>
            </div>
          )}
        </GlassCard>
      </div>

      {files.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((f) => {
            const pct = f.out ? Math.round((1 - f.out.size / f.file.size) * 100) : 0;
            return (
              <GlassCard key={f.id} className="overflow-hidden border-current/10">
                <div className="flex aspect-video items-center justify-center bg-current/5">
                  <img src={f.outUrl || f.url} alt={f.file.name} className="max-h-full max-w-full object-contain" />
                </div>
                <div className="p-4 text-sm">
                  <p className="truncate font-medium" title={f.file.name}>{f.file.name}</p>
                  {f.busy ? (
                    <p className="mt-1 flex items-center gap-1.5 opacity-70"><Loader2 size={13} className="animate-spin" /> {t("Compressing…", "কমপ্রেস হচ্ছে…")}</p>
                  ) : f.error ? (
                    <p className="mt-1" style={{ color: "var(--tx-coral)" }}>{t("Couldn't read this image.", "এই ছবিটি পড়া যায়নি।")}</p>
                  ) : (
                    <>
                      <p className="mt-1 opacity-80">
                        {kb(f.file.size, t)} → <b>{kb(f.out.size, t)}</b>{" "}
                        <span style={{ color: pct > 0 ? "var(--tx-teal)" : "var(--tx-coral)" }}>({pct > 0 ? "−" : "+"}{t.num(Math.abs(pct))}%)</span>
                      </p>
                      <p className="text-xs opacity-70">{t.num(f.w)} × {t.num(f.h)} px</p>
                      <a href={f.outUrl} download={name(f)} className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-current/15 px-3 py-1.5 text-xs hover:bg-current/10">
                        <ImageDown size={13} /> {t("Download", "ডাউনলোড")}
                      </a>
                    </>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </ToolPage>
  );
}
