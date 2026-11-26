/** Small, dependency-free CSV reader (handles quotes, commas and line breaks inside quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') { cell += '"'; i++; } else inQuotes = false;
      } else cell += c;
    } else if (c === '"') inQuotes = true;
    else if (c === "," || c === ";" || c === "\t") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

export function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((r) => r.map((v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(","))
    .join("\n");
}

export function downloadText(filename: string, text: string, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Header names people are likely to use → the field we store. */
const ALIASES: Record<string, string> = {
  video_url: "videoUrl", videourl: "videoUrl", url: "videoUrl", link: "videoUrl", vimeo: "videoUrl", "video link": "videoUrl", video: "videoUrl", "vimeo link": "videoUrl", "vimeo url": "videoUrl",
  title: "title", name: "title",
  description: "description", desc: "description", summary: "description",
  category: "category", topic: "category",
  show: "show", series: "show", program: "show",
  season: "season",
  episode: "episodeNumber", episode_number: "episodeNumber", "episode number": "episodeNumber", ep: "episodeNumber",
  tags: "tags", tag: "tags", keywords: "tags",
  thumbnail: "thumbnail", image: "thumbnail", poster: "thumbnail",
  duration: "duration", length: "duration", runtime: "duration",
  status: "status", access: "access",
};

export function rowsToVideos(rows: string[][]): { videos: Record<string, string>[]; unknownColumns: string[]; hasUrl: boolean } {
  if (!rows.length) return { videos: [], unknownColumns: [], hasUrl: false };
  const head = rows[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, " "));
  const map = head.map((h) => ALIASES[h] || ALIASES[h.replace(/ /g, "_")] || "");
  const unknownColumns = rows[0].filter((_, i) => !map[i] && rows[0][i].trim());
  const hasUrl = map.includes("videoUrl");
  const videos = rows.slice(1).map((r, idx) => {
    const o: Record<string, string> = { row: String(idx + 2) }; // spreadsheet row number (header is row 1)
    map.forEach((field, i) => { if (field && r[i] != null && r[i].trim() !== "") o[field] = r[i].trim(); });
    return o;
  });
  return { videos, unknownColumns, hasUrl };
}

export const VIDEO_CSV_TEMPLATE = toCsv([
  ["video_url", "title", "category", "show", "season", "episode", "tags", "status", "access", "description"],
  ["https://vimeo.com/123456789", "The Creation Case — Episode 1", "The Creation Case", "The Creation Case", "1", "1", "creation;science", "Published", "free", "Optional description"],
  ["https://vimeo.com/987654321/abcdef1234", "", "Teaching", "", "", "", "kids", "Draft", "members", "Title can be left empty: it is read from Vimeo"],
]);
