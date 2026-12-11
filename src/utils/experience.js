import { toBnDigits } from "../i18n";

// Auto-calculates "X years, Y months" of experience from a fixed start date.
// Pass lang = "bn" for "X বছর, Y মাস".
export function experienceSince(startDate, lang = "en") {
  const start = new Date(startDate);
  const now = new Date();

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  if (now.getDate() < start.getDate()) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (lang === "bn") {
    const y = years > 0 ? `${toBnDigits(years)} বছর` : "";
    const m = months > 0 ? `${toBnDigits(months)} মাস` : "";
    return [y, m].filter(Boolean).join(", ") || "সবে শুরু";
  }

  const yearLabel = years > 0 ? `${years} year${years !== 1 ? "s" : ""}` : "";
  const monthLabel = months > 0 ? `${months} month${months !== 1 ? "s" : ""}` : "";

  return [yearLabel, monthLabel].filter(Boolean).join(", ") || "Just started";
}
