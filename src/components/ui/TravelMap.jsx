import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Calendar, ExternalLink, Mountain, Waves, Droplet, CloudRain, Building2, Landmark, FerrisWheel, ImageOff, Star, Ship, Trees } from "lucide-react";
import { destinations, formatVisit, visitLabel } from "../../data/travels";
import { useT } from "../../i18n";
import Modal from "./Modal";

// Icon lookup for whatever category tags show up in the data.
// A destination with a new `category` tag still renders, with a generic pin.
const CATEGORY_ICON = {
  mountain: Mountain,
  hills: Mountain,
  heritage: Landmark,
  park: FerrisWheel,
  sea: Waves,
  lake: Droplet,
  waterfall: CloudRain,
  city: Building2,
  river: Ship,
  countryside: Trees,
};

const FAVORITE_COLOR = "#e0a100";

// Free base maps, no API key: Esri's Google-style street map, and Esri satellite
// imagery with place names on top (like Google's hybrid view).
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services";
const esriTile = (service) => `${ESRI}/${service}/MapServer/tile/{z}/{y}/{x}`;
const BASEMAPS = {
  map: {
    url: esriTile("World_Street_Map"),
    attribution: "Tiles &copy; Esri — Esri, HERE, Garmin, USGS, &copy; OpenStreetMap contributors",
    maxZoom: 19,
  },
  satellite: {
    url: esriTile("World_Imagery"),
    attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics",
    maxZoom: 19,
  },
};
const SATELLITE_LABELS = { url: esriTile("Reference/World_Boundaries_and_Places"), maxZoom: 19 };
// Small preview tiles for the switch button (Dhaka → Chattogram, zoom 7).
const PREVIEW = {
  map: `${ESRI}/World_Street_Map/MapServer/tile/7/55/96`,
  satellite: `${ESRI}/World_Imagery/MapServer/tile/7/55/96`,
};

// Bangladesh bounding box — the map's default view on load.
const BANGLADESH_BOUNDS = [
  [20.3, 88.0],
  [26.7, 92.7],
];

// Pin icon — favorites get a gold pin with a star instead of a dot.
function pinIcon(color, star = false) {
  const center = star
    ? `<path d="M14 7.5l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="white"/>`
    : `<circle cx="14" cy="14" r="5.5" fill="white"/>`;
  return L.divIcon({
    className: "",
    html: `<svg width="28" height="36" viewBox="0 0 28 36" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.3 0 0 6.3 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.3 21.7 0 14 0z" fill="${color}"/>
      ${center}
    </svg>`,
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -32],
  });
}
const destinationIcon = pinIcon("#f2a65a");
const favoriteIcon = pinIcon(FAVORITE_COLOR, true);

// "2026-04-17" -> "Apr 2026" (Bangla month and digits on /bn pages)
const monthYear = (iso, lang) => formatVisit(iso.slice(0, 7), lang);

function FlyTo({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 9, { duration: 1.1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position ? position.join(",") : null]);
  return null;
}

export default function TravelMap() {
  const t = useT();
  const [active, setActive] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [layer, setLayer] = useState("map");
  const other = layer === "map" ? "satellite" : "map";

  // Timeline order: wishlist ("up next") on top, then visited trips newest first.
  const timeline = useMemo(() => {
    const list = favoritesOnly ? destinations.filter((d) => d.favorite) : destinations;
    return [...list].sort((a, b) => (b.visitedOn || "9999").localeCompare(a.visitedOn || "9999"));
  }, [favoritesOnly]);
  const favoriteCount = destinations.filter((d) => d.favorite).length;

  const openPin = (d) => {
    setActive(d);
    setFlyTarget([d.lat, d.lng]);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
      {/* Timeline — a single branch, newest trip first */}
      <div className="flex flex-col">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-wide opacity-55">
            {t(`${timeline.length} ${timeline.length === 1 ? "stop" : "stops"} · newest first`, `${t.num(timeline.length)}টি জায়গা · নতুন থেকে পুরোনো`)}
          </p>
          {favoriteCount > 0 && (
            <button
              onClick={() => setFavoritesOnly((f) => !f)}
              aria-pressed={favoritesOnly}
              className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                favoritesOnly
                  ? "border-transparent bg-[var(--color-amber)] text-[var(--color-ink)]"
                  : "border-current/15 hover:bg-current/10"
              }`}
            >
              <Star size={11} fill={favoritesOnly ? "currentColor" : "none"} /> {t("Favorites", "প্রিয়")}
            </button>
          )}
        </div>

        <ol className="relative max-h-[300px] overflow-y-auto pr-1 lg:max-h-[450px]">
          {timeline.map((d, i) => {
            const Icon = CATEGORY_ICON[d.category] || MapPin;
            const isActive = active?.id === d.id;
            const isLast = i === timeline.length - 1;
            const color = d.favorite ? FAVORITE_COLOR : d.visited ? "var(--color-amber)" : "var(--color-teal)";
            return (
              <motion.li
                key={d.id}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                className="relative pl-11"
              >
                {/* branch line down to the next stop */}
                {!isLast && (
                  <span
                    className="absolute left-[15px] top-9 bottom-0 w-[2px] rounded-full"
                    style={{ background: "color-mix(in srgb, currentColor 18%, transparent)" }}
                  />
                )}
                {/* commit node */}
                <span
                  className={`absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform ${isActive ? "scale-110" : ""}`}
                  style={{
                    borderColor: color,
                    borderStyle: d.visited ? "solid" : "dashed",
                    background: isActive ? color : "transparent",
                    color: isActive ? "var(--color-ink)" : color,
                  }}
                >
                  <Icon size={14} />
                </span>

                <button
                  onClick={() => openPin(d)}
                  className={`mb-3 block w-full rounded-xl px-3 py-2 text-left transition-colors ${
                    isActive ? "bg-current/10" : "hover:bg-current/5"
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-sm font-semibold">
                    <span className="truncate">{t.tr(d, "name")}</span>
                    {d.favorite && <Star size={13} className="shrink-0" fill={FAVORITE_COLOR} color={FAVORITE_COLOR} aria-label={t("Favorite", "প্রিয়")} />}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] opacity-60">
                    <Calendar size={10} /> {d.visited && d.visitedOn ? monthYear(d.visitedOn, t.lang) : t("Up next", "পরের গন্তব্য")}
                  </span>
                  {d.area && <span className="mt-0.5 block truncate text-[11px] opacity-50">{t.tr(d, "area")}</span>}
                </button>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {/* Map area */}
      <div className="relative overflow-hidden rounded-3xl border border-current/10">
        <MapContainer
          bounds={BANGLADESH_BOUNDS}
          scrollWheelZoom
          className="z-0 h-[420px] w-full sm:h-[480px]"
        >
          {/* key forces Leaflet to swap the layer (TileLayer ignores url changes to subdomains/attribution) */}
          <TileLayer key={layer} {...BASEMAPS[layer]} />
          {layer === "satellite" && <TileLayer key="labels" {...SATELLITE_LABELS} />}
          {flyTarget && <FlyTo position={flyTarget} />}
          {timeline.map((d) => (
            <Marker
              key={d.id}
              position={[d.lat, d.lng]}
              icon={d.favorite ? favoriteIcon : destinationIcon}
              title={t.tr(d, "name")}
              alt={t.tr(d, "name")}
              zIndexOffset={d.favorite ? 500 : 0}
              eventHandlers={{ click: () => openPin(d) }}
            >
              <Popup>
                <div className="text-sm font-medium">{t.tr(d, "name")}, {t.tr(d, "country")}</div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Google-style layer switch: a thumbnail of the other view, bottom left */}
        <button
          type="button"
          onClick={() => setLayer(other)}
          aria-label={other === "satellite" ? t("Show satellite view", "স্যাটেলাইট ভিউ দেখুন") : t("Show map view", "ম্যাপ ভিউ দেখুন")}
          className="group absolute bottom-6 left-3 z-10 h-[68px] w-[68px] overflow-hidden rounded-xl border-2 border-white bg-white shadow-lg transition-transform hover:scale-105"
        >
          <img src={PREVIEW[other]} alt="" width={68} height={68} loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-1 pb-1 pt-3 text-center text-[10px] font-semibold text-white">
            {other === "satellite" ? t("Satellite", "স্যাটেলাইট") : t("Map", "ম্যাপ")}
          </span>
        </button>
      </div>

      <Modal open={!!active} onClose={() => setActive(null)}>
        {active && (
          <div>
            <div className="mb-2 flex items-center gap-3 text-xs opacity-60">
              <span className="flex items-center gap-1"><Calendar size={12} /> {visitLabel(active, t.lang)}</span>
              {active.favorite && (
                <span className="flex items-center gap-1" style={{ color: FAVORITE_COLOR }}>
                  <Star size={12} fill={FAVORITE_COLOR} /> {t("Favorite", "প্রিয়")}
                </span>
              )}
            </div>
            <h3 className="font-display text-xl font-semibold">{t.tr(active, "name")}, {t.tr(active, "country")}</h3>
            {active.area && (
              <p className="mt-1 flex items-center gap-1.5 text-sm opacity-60">
                <MapPin size={12} /> {t.tr(active, "area")}
              </p>
            )}
            <p className="mt-3 text-sm leading-relaxed opacity-80">{t.tr(active, "description")}</p>

            <a
              href={`https://www.google.com/maps?q=${active.lat},${active.lng}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium"
              style={{ color: "var(--tx-teal)" }}
            >
              {t("Open in Google Maps", "Google Maps-এ খুলুন")} <ExternalLink size={12} />
            </a>

            <p className="mt-4 mb-2 font-mono text-xs uppercase tracking-wide opacity-50">{t("Photos", "ছবি")}</p>
            {active.images.length === 0 ? (
              <div className="flex h-24 items-center justify-center gap-2 rounded-xl border border-dashed border-current/15 text-xs opacity-50">
                <ImageOff size={14} /> {t("Photos coming soon", "ছবি শিগগিরই আসছে")}
              </div>
            ) : (
            <div
              className={`grid gap-2 ${
                active.images.length <= 2
                  ? "grid-cols-2"
                  : active.images.length === 3
                    ? "grid-cols-3"
                    : "grid-cols-2"
              }`}
            >
              {active.images.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt={`${t.tr(active, "name")} ${t.num(i + 1)}`}
                  loading="lazy"
                  className={`w-full rounded-xl object-cover ${active.images.length <= 2 ? "h-36" : "h-24"}`}
                />
              ))}
            </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
