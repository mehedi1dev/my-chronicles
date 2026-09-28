// Converts a Google Drive share link into a URL an <img> tag can load.
// Accepts the usual share formats:
//   https://drive.google.com/file/d/<ID>/view?usp=sharing
//   https://drive.google.com/open?id=<ID>
//   https://drive.google.com/uc?id=<ID>&export=view
// Any non-Drive URL is returned unchanged. The file itself must be shared as
// "Anyone with the link — Viewer", otherwise Google won't serve it.
export function driveImage(url, width = 1600) {
  if (typeof url !== "string" || !url.includes("drive.google.com")) return url;
  const match = url.match(/\/d\/([\w-]+)/) || url.match(/[?&]id=([\w-]+)/);
  return match ? `https://drive.google.com/thumbnail?id=${match[1]}&sz=w${width}` : url;
}
