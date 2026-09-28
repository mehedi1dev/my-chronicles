// Turns a flat list of {start, end} events into a lane-assigned layout so
// overlapping date ranges (e.g. a degree done alongside a job) render side
// by side instead of stacking awkwardly.

// Accepts "YYYY-MM" or a bare "YYYY". A bare year means January when it's a
// start date and December when it's an end date, so "2018"–"2022" spans
// the full years.
function toFraction(ym, isEnd = false) {
  if (!ym) return null;
  const [y, m] = String(ym).split("-").map(Number);
  const month = m || (isEnd ? 12 : 1);
  return y + (month - 1) / 12;
}

export function layoutJourney(events) {
  const now = new Date();
  const nowFraction = now.getFullYear() + now.getMonth() / 12;

  const items = events
    .map((e) => ({
      ...e,
      startF: toFraction(e.start),
      endF: e.end ? toFraction(e.end, true) : nowFraction + 0.4,
    }))
    .sort((a, b) => a.startF - b.startF);

  const laneEnds = []; // end fraction of the last event in each lane
  items.forEach((item) => {
    let laneIndex = laneEnds.findIndex((end) => end <= item.startF);
    if (laneIndex === -1) {
      laneIndex = laneEnds.length;
    }
    laneEnds[laneIndex] = item.endF;
    item.lane = laneIndex;
  });

  const min = Math.min(...items.map((i) => i.startF));
  const max = Math.max(...items.map((i) => i.endF));
  const laneCount = laneEnds.length;

  return { items, min, max, laneCount };
}
