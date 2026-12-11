import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Link2, Wifi, Contact, MessageCircle, Download, ImageDown } from "lucide-react";
import ToolPage from "../../components/ui/ToolPage";
import GlassCard from "../../components/ui/GlassCard";
import { useT } from "../../i18n";

const escapeWifi = (s) => s.replace(/([\\;,:"])/g, "\\$1");

const TYPES = {
  link: {
    label: "Link / Text", labelBn: "লিংক / লেখা", icon: Link2,
    fields: [{ id: "text", label: "Link or text", labelBn: "লিংক বা লেখা", placeholder: "https://meetmehedi.com" }],
    build: (v) => v.text,
  },
  wifi: {
    label: "WiFi", labelBn: "WiFi", icon: Wifi,
    fields: [
      { id: "ssid", label: "Network name (SSID)", labelBn: "নেটওয়ার্কের নাম (SSID)", placeholder: "My Home WiFi", placeholderBn: "আমার বাসার WiFi" },
      { id: "password", label: "Password", labelBn: "পাসওয়ার্ড", placeholder: "••••••••" },
      { id: "security", label: "Security", labelBn: "সিকিউরিটি", options: ["WPA", "WEP", "nopass"] },
    ],
    build: (v) => v.ssid && `WIFI:T:${v.security || "WPA"};S:${escapeWifi(v.ssid)};P:${escapeWifi(v.password || "")};;`,
  },
  contact: {
    label: "Contact card", labelBn: "কন্টাক্ট কার্ড", icon: Contact,
    fields: [
      { id: "name", label: "Full name", labelBn: "পূর্ণ নাম", placeholder: "Your name", placeholderBn: "আপনার নাম" },
      { id: "phone", label: "Phone", labelBn: "ফোন", placeholder: "+8801…" },
      { id: "email", label: "Email", labelBn: "ইমেইল", placeholder: "you@example.com" },
      { id: "org", label: "Company", labelBn: "প্রতিষ্ঠান", placeholder: "Optional", placeholderBn: "ঐচ্ছিক" },
      { id: "url", label: "Website", labelBn: "ওয়েবসাইট", placeholder: "Optional", placeholderBn: "ঐচ্ছিক" },
    ],
    build: (v) =>
      v.name &&
      ["BEGIN:VCARD", "VERSION:3.0", `FN:${v.name}`, v.phone && `TEL:${v.phone}`, v.email && `EMAIL:${v.email}`, v.org && `ORG:${v.org}`, v.url && `URL:${v.url}`, "END:VCARD"]
        .filter(Boolean)
        .join("\n"),
  },
  whatsapp: {
    label: "WhatsApp", labelBn: "WhatsApp", icon: MessageCircle,
    fields: [
      { id: "number", label: "WhatsApp number (with country code)", labelBn: "WhatsApp নম্বর (কান্ট্রি কোডসহ)", placeholder: "8801XXXXXXXXX" },
      { id: "message", label: "Pre-filled message", labelBn: "আগে থেকে লেখা মেসেজ", placeholder: "Hi! I found you through your QR code.", placeholderBn: "হ্যালো! আপনার QR code থেকে আপনাকে খুঁজে পেলাম।" },
    ],
    build: (v) => {
      const n = (v.number || "").replace(/\D/g, "");
      return n && `https://wa.me/${n}${v.message ? `?text=${encodeURIComponent(v.message)}` : ""}`;
    },
  },
};

const COLORS = ["#0b0f19", "#1d4ed8", "#047857", "#b91c1c", "#7c3aed", "#c2410c"];

function save(name, href) {
  const a = Object.assign(document.createElement("a"), { href, download: name });
  a.click();
}

export default function QrGenerator() {
  const t = useT();
  const [type, setType] = useState("link");
  const [values, setValues] = useState({ link: { text: "https://meetmehedi.com" }, wifi: { security: "WPA" }, contact: {}, whatsapp: {} });
  const [color, setColor] = useState(COLORS[0]);
  const [png, setPng] = useState("");
  const [svg, setSvg] = useState("");

  const kind = TYPES[type];
  const v = values[type];
  const payload = kind.build(v) || "";

  useEffect(() => {
    if (!payload) { setPng(""); setSvg(""); return; }
    const opts = { errorCorrectionLevel: "M", margin: 2, color: { dark: color, light: "#ffffff" } };
    QRCode.toDataURL(payload, { ...opts, width: 1024 }).then(setPng).catch(() => setPng(""));
    QRCode.toString(payload, { ...opts, type: "svg" }).then(setSvg).catch(() => setSvg(""));
  }, [payload, color]);

  const setField = (id) => (e) => setValues((all) => ({ ...all, [type]: { ...all[type], [id]: e.target.value } }));

  return (
    <ToolPage
      name="QR code"
      title={t("QR code generator", "QR code জেনারেটর")}
      subtitle={t("Make a QR code for a link, your WiFi, a contact card or a WhatsApp chat — then download it as PNG or SVG. Works offline, no tracking.", "লিংক, WiFi, কন্টাক্ট কার্ড বা WhatsApp চ্যাটের জন্য QR code বানান — তারপর PNG বা SVG হিসেবে ডাউনলোড করুন। অফলাইনেও চলে, কোনো ট্র্যাকিং নেই।")}
      seoTitle={t("QR Code Generator — Link, WiFi, Contact, WhatsApp", "QR code জেনারেটর — লিংক, WiFi, কন্টাক্ট ও WhatsApp")}
      seoDescription={t("Free QR code generator for links, WiFi passwords, contact cards (vCard) and WhatsApp chats. Download as PNG or SVG — generated in your browser.", "ফ্রি QR code জেনারেটর: লিংক, WiFi পাসওয়ার্ড, কন্টাক্ট কার্ড (vCard) ও WhatsApp চ্যাটের QR code বানিয়ে PNG বা SVG ডাউনলোড করুন — সবই আপনার ব্রাউজারে।")}
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <GlassCard className="border-current/10 p-5">
          <div className="grid grid-cols-2 gap-1 rounded-2xl border border-current/15 p-1 sm:grid-cols-4">
            {Object.entries(TYPES).map(([id, item]) => (
              <button
                key={id}
                onClick={() => setType(id)}
                aria-pressed={type === id}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium ${type === id ? "bg-[var(--color-amber)] text-[var(--color-ink)]" : "opacity-70 hover:bg-current/10"}`}
              >
                <item.icon size={13} /> {t.tr(item, "label")}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-4">
            {kind.fields.map((field) => (
              <label key={field.id} className="block text-sm">
                <span className="font-medium">{t.tr(field, "label")}</span>
                {field.options ? (
                  <select value={v[field.id] || field.options[0]} onChange={setField(field.id)} className="mt-1.5 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2.5 outline-none focus:border-[var(--color-amber)]">
                    {field.options.map((o) => <option key={o} value={o} className="bg-[var(--color-paper)] text-[var(--color-ink)]">{o === "nopass" ? t("None (open network)", "নেই (খোলা নেটওয়ার্ক)") : o}</option>)}
                  </select>
                ) : (
                  <input
                    value={v[field.id] || ""}
                    onChange={setField(field.id)}
                    placeholder={t.tr(field, "placeholder")}
                    className="mt-1.5 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2.5 outline-none focus:border-[var(--color-amber)]"
                  />
                )}
              </label>
            ))}
          </div>

          <p className="mt-5 text-sm font-medium">{t("Colour", "রং")}</p>
          <div className="mt-2 flex gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                aria-label={t(`Colour ${c}`, `রং ${c}`)}
                aria-pressed={color === c}
                className={`h-8 w-8 rounded-full border-2 transition-transform ${color === c ? "scale-110 border-[var(--color-amber)]" : "border-transparent"}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </GlassCard>

        <GlassCard className="flex h-fit flex-col items-center border-current/10 p-5 lg:sticky lg:top-24">
          <div className="flex aspect-square w-full max-w-[280px] items-center justify-center rounded-2xl bg-white p-3">
            {png ? <img src={png} alt={t("Generated QR code", "তৈরি করা QR code")} className="h-full w-full" /> : <p className="px-6 text-center text-sm text-neutral-500">{t("Fill in the details to create your QR code", "QR code বানাতে তথ্যগুলো পূরণ করুন")}</p>}
          </div>
          <div className="mt-4 grid w-full grid-cols-2 gap-2">
            <button
              disabled={!png}
              onClick={() => save("qr-code.png", png)}
              className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--color-amber)] py-2.5 text-sm font-semibold text-[var(--color-ink)] disabled:opacity-40"
            >
              <ImageDown size={14} /> PNG
            </button>
            <button
              disabled={!svg}
              onClick={() => save("qr-code.svg", `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)}
              className="flex items-center justify-center gap-1.5 rounded-full border border-current/20 py-2.5 text-sm font-semibold disabled:opacity-40"
            >
              <Download size={14} /> SVG
            </button>
          </div>
          <p className="mt-3 text-center text-[11px] opacity-55">{t("Tip: test-scan it with your phone before printing.", "টিপ: প্রিন্ট করার আগে ফোন দিয়ে একবার স্ক্যান করে দেখে নিন।")}</p>
        </GlassCard>
      </div>
    </ToolPage>
  );
}
