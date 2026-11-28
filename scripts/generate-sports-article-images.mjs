import sharp from "sharp";
import path from "node:path";

const root = process.cwd();
const W = 800;
const H = 500;

const assets = [
  ["college-football-playoff-2026", "cfp-schedule-calendar.webp", "schedule", "POSTSEASON CALENDAR", ["DEC 18–19  •  FIRST ROUND", "DEC 30 / JAN 1  •  QUARTERFINALS", "JAN 14–15  •  SEMIFINALS", "JAN 25  •  CHAMPIONSHIP"]],
  ["college-football-playoff-2026", "cfp-12-team-bracket.webp", "bracket", "12-TEAM PLAYOFF", ["SEEDS 5–12", "FIRST ROUND", "QUARTERFINALS", "SEMIFINALS", "TITLE GAME"]],
  ["college-football-playoff-2026", "cfp-selection-day.webp", "selection", "SELECTION DAY", ["FINAL RANKING", "12-TEAM FIELD", "CAMPUS HOSTS", "BOWL PATHS"]],
  ["college-football-playoff-2026", "cfp-bowl-games.webp", "stadium", "BOWL ROAD", ["FIESTA", "COTTON", "PEACH", "ROSE", "ORANGE", "SUGAR"]],
  ["college-football-playoff-2026", "cfp-tv-viewing-options.webp", "television", "AUTHORIZED VIEWING", ["CHECK THE GAME", "MATCH THE CHANNEL", "VERIFY YOUR PLAN"]],
  ["college-football-playoff-2026", "cfp-streaming-devices.webp", "devices", "WATCH ON YOUR SCREEN", ["SMART TV", "FIRE TV", "APPLE TV", "GOOGLE TV", "MOBILE"]],
  ["college-football-playoff-2026", "cfp-home-network.webp", "network", "GAME-DAY NETWORK", ["MODEM", "ROUTER", "ETHERNET", "WI-FI", "TV"]],
  ["college-football-playoff-2026", "cfp-viewing-checklist.webp", "checklist", "FINAL VIEWING CHECK", ["CONFIRM KICKOFF", "OPEN THE OFFICIAL APP", "SIGN IN EARLY", "TEST VIDEO", "KEEP A BACKUP"]],
  ["nhl-winter-classic-2027", "winter-classic-date-time.webp", "schedule", "NEW YEAR'S EVE HOCKEY", ["THU  •  DEC 31, 2026", "6:00 PM ET  •  4:00 PM MT", "SALT LAKE CITY"]],
  ["nhl-winter-classic-2027", "avalanche-mammoth-preview.webp", "hockey", "MOUNTAIN-TIME MATCHUP", ["COLORADO", "OUTDOOR ICE", "UTAH"]],
  ["nhl-winter-classic-2027", "rice-eccles-outdoor-rink.webp", "stadium", "STADIUM TO RINK", ["FOOTBALL VENUE", "TEMPORARY ICE", "OPEN-AIR SIGHTLINES"]],
  ["nhl-winter-classic-2027", "winter-classic-us-tv.webp", "television", "U.S. VIEWING", ["TNT SPORTS", "VERIFY TV ACCESS", "CHECK PLAN"]],
  ["nhl-winter-classic-2027", "winter-classic-canada.webp", "regions", "CANADA VIEWING", ["SPORTSNET", "NATIONAL EVENT", "CHECK SPORTSNET+"]],
  ["nhl-winter-classic-2027", "winter-classic-devices.webp", "devices", "OFFICIAL APPS", ["SMART TV", "FIRE TV", "APPLE TV", "GOOGLE TV", "MOBILE"]],
  ["nhl-winter-classic-2027", "winter-classic-stream-quality.webp", "network", "MOTION + CONNECTION", ["UPDATE", "TEST", "USE ETHERNET", "REDUCE TRAFFIC", "RESTART"]],
  ["nhl-winter-classic-2027", "winter-classic-checklist.webp", "checklist", "PRE-GAME CHECK", ["6 PM ET", "TNT / SPORTSNET", "SIGN IN", "TEST LIVE VIDEO", "SET A BACKUP"]]
];

function escape(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function text(x, y, value, size = 22, weight = 700, fill = "#f8fafc", anchor = "start") {
  return `<text x="${x}" y="${y}" font-family="Arial,Helvetica,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${size > 25 ? 1.4 : .3}">${escape(value)}</text>`;
}

function card(x, y, w, h, label, accent = "#f59e0b") {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#10233f" stroke="#315078" stroke-width="2"/><rect x="${x}" y="${y}" width="7" height="${h}" rx="4" fill="${accent}"/>${text(x + 20, y + h / 2 + 7, label, 18, 700)}</g>`;
}

function art(kind, items) {
  if (kind === "schedule") return items.map((v, i) => card(80, 165 + i * 66, 640, 48, v, i % 2 ? "#38bdf8" : "#f59e0b")).join("");
  if (kind === "bracket") {
    const first = ["5 vs 12", "6 vs 11", "7 vs 10", "8 vs 9"];
    let out = `${text(100, 145, "FIRST ROUND", 13, 800, "#93b6d7", "middle")}${text(290, 145, "QUARTERFINALS", 13, 800, "#93b6d7", "middle")}${text(480, 145, "SEMIFINALS", 13, 800, "#93b6d7", "middle")}${text(675, 145, "TITLE", 13, 800, "#93b6d7", "middle")}`;
    first.forEach((label, i) => { out += card(20, 165 + i * 70, 160, 42, label, "#f59e0b"); });
    for (let i = 0; i < 4; i++) out += card(210, 165 + i * 70, 160, 42, `QF ${i + 1}`, "#38bdf8");
    for (let i = 0; i < 2; i++) out += card(400, 200 + i * 140, 160, 42, `SF ${i + 1}`, "#f59e0b");
    out += card(590, 270, 170, 42, "CHAMPIONSHIP", "#38bdf8");
    out += `<path d="M180 186H210M180 256H210M180 326H210M180 396H210M370 186H385V221H400M370 256H385V221M370 326H385V361H400M370 396H385V361M560 221H575V291H590M560 361H575V291" fill="none" stroke="#6b89ad" stroke-width="4"/>`;
    return out;
  }
  if (kind === "selection") return `<circle cx="190" cy="285" r="95" fill="#10233f" stroke="#f59e0b" stroke-width="10"/><path d="M145 285l30 30 60-75" fill="none" stroke="#f8fafc" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>${items.map((v, i) => card(345, 165 + i * 68, 360, 50, v, "#38bdf8")).join("")}`;
  if (kind === "stadium") return `<path d="M80 165 Q400 55 720 165 L670 365 Q400 420 130 365Z" fill="#10233f" stroke="#58769c" stroke-width="5"/><ellipse cx="400" cy="275" rx="220" ry="82" fill="#1d6a4a"/><rect x="295" y="225" width="210" height="100" rx="42" fill="#dceef4" stroke="#f8fafc" stroke-width="8"/>${items.map((v, i) => card(35 + (i % 3) * 255, 400 + Math.floor(i / 3) * 55, 220, 42, v, i % 2 ? "#38bdf8" : "#f59e0b")).join("")}`;
  if (kind === "television") return `<rect x="105" y="150" width="430" height="250" rx="18" fill="#07111f" stroke="#6b89ad" stroke-width="8"/><rect x="135" y="180" width="370" height="190" rx="8" fill="#153a59"/><path d="M270 250q130-90 220 35q-130 95-260 20Z" fill="#1f7a51"/><circle cx="335" cy="285" r="24" fill="#b66a35"/><path d="M535 275h75v45h-75" fill="#f59e0b"/><path d="M280 420h80m-40-20v20" stroke="#6b89ad" stroke-width="10"/>${items.map((v, i) => card(570, 165 + i * 76, 180, 55, v, "#38bdf8")).join("")}`;
  if (kind === "devices") return `<rect x="60" y="170" width="360" height="225" rx="14" fill="#07111f" stroke="#6b89ad" stroke-width="7"/><rect x="85" y="195" width="310" height="165" rx="5" fill="#1d5c74"/><rect x="470" y="205" width="110" height="190" rx="18" fill="#10233f" stroke="#f59e0b" stroke-width="6"/><rect x="620" y="245" width="85" height="150" rx="14" fill="#10233f" stroke="#38bdf8" stroke-width="6"/>${items.map((v, i) => text(90 + (i % 3) * 235, 445 + Math.floor(i / 3) * 25, v, 16, 800, i % 2 ? "#7dd3fc" : "#fbbf24")).join("")}`;
  if (kind === "network") return `${items.map((v, i) => `<g><circle cx="${90 + i * 155}" cy="285" r="54" fill="#10233f" stroke="${i % 2 ? "#38bdf8" : "#f59e0b"}" stroke-width="7"/>${text(90 + i * 155, 292, v, 14, 800, "#f8fafc", "middle")}${i < items.length - 1 ? `<path d="M144 ${285}H${191 + i * 155}" stroke="#6b89ad" stroke-width="6" stroke-dasharray="10 9"/>` : ""}</g>`).join("")}<path d="M230 170q170-120 340 0M280 210q120-80 240 0" fill="none" stroke="#38bdf8" stroke-width="6" opacity=".6"/>`;
  if (kind === "checklist") return items.map((v, i) => `<g><rect x="110" y="${155 + i * 60}" width="42" height="42" rx="9" fill="#1d6a4a" stroke="#6ee7b7" stroke-width="3"/><path d="M121 ${176 + i * 60}l8 8 15-18" fill="none" stroke="#f8fafc" stroke-width="6" stroke-linecap="round"/>${text(175, 184 + i * 60, v, 19, 700)}</g>`).join("");
  if (kind === "hockey") return `<ellipse cx="400" cy="320" rx="310" ry="125" fill="#dceef4" stroke="#f8fafc" stroke-width="8"/><circle cx="400" cy="320" r="55" fill="none" stroke="#c35f55" stroke-width="6"/><path d="M290 210l45 80-55 80m230-160l-45 80 55 80" fill="none" stroke="#10233f" stroke-width="24" stroke-linecap="round"/><path d="M255 390l115-70m175 70l-115-70" stroke="#b66a35" stroke-width="10"/><circle cx="400" cy="320" r="10" fill="#07111f"/>${text(170, 445, items[0], 18, 800, "#7dd3fc", "middle")}${text(400, 445, items[1], 18, 800, "#f8fafc", "middle")}${text(630, 445, items[2], 18, 800, "#fbbf24", "middle")}`;
  if (kind === "regions") return `<path d="M130 260l55-70 90 15 50-45 110 35 70-25 85 55 80 10-35 60 35 45-95 25-80-20-90 40-70-35-95 15-55-55Z" fill="#21496c" stroke="#7dd3fc" stroke-width="6"/><circle cx="400" cy="285" r="22" fill="#f59e0b"/><path d="M400 285q90-125 190-35" fill="none" stroke="#f59e0b" stroke-width="6" stroke-dasharray="12 10"/>${items.map((v, i) => card(140 + i * 220, 400, 190, 52, v, i % 2 ? "#38bdf8" : "#f59e0b")).join("")}`;
  return "";
}

function svg(kind, title, items) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#07111f"/><stop offset="1" stop-color="#162f50"/></linearGradient><radialGradient id="glow"><stop stop-color="#256a91" stop-opacity=".45"/><stop offset="1" stop-color="#07111f" stop-opacity="0"/></radialGradient></defs><rect width="800" height="500" fill="url(#bg)"/><circle cx="670" cy="80" r="240" fill="url(#glow)"/><path d="M0 112h800" stroke="#315078" stroke-width="2"/>${text(50, 73, title, 30, 800)}${text(50, 102, "ZORBA SPORTS VIEWING GUIDE", 14, 700, "#93b6d7")}${art(kind, items)}</svg>`;
}

for (const [folder, file, kind, title, items] of assets) {
  const output = path.join(root, "public", "images", "sports", folder, file);
  await sharp(Buffer.from(svg(kind, title, items))).webp({ quality: 76, effort: 6 }).toFile(output);
  console.log(path.relative(root, output));
}
