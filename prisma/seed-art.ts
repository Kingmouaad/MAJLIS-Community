// Drawings for the demo posts, made from shapes. No real photos of real people.

type Size = { width: number; height: number };
const times = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("");

/** Pointed arches in front of the first light, mirrored in the courtyard pool. */
function courtyard({ width: w, height: h }: Size) {
  const floor = h * 0.7;
  const bay = w / 5;
  const wall = `<path fill-rule="evenodd" d="M0 ${h * 0.2}H${w}V${floor}H0Z${times(5, (i) => {
    const [x, r] = [i * bay + bay * 0.14, bay * 0.72];
    const top = h * 0.28;
    return `M${x} ${floor}V${top + r * 0.62}C${x} ${top + r * 0.25} ${x + r * 0.3} ${top + r * 0.2} ${x + r / 2} ${top}C${x + r * 0.7} ${top + r * 0.2} ${x + r} ${top + r * 0.25} ${x + r} ${top + r * 0.62}V${floor}Z`;
  })}"/>`;
  return `<defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#1d2a4a"/><stop offset=".45" stop-color="#8a4a5e"/><stop offset=".72" stop-color="#f08a4b"/><stop offset="1" stop-color="#ffd08a"/></linearGradient>
      <linearGradient id="pool" x2="0" y2="1"><stop stop-color="#e98a50"/><stop offset="1" stop-color="#2a2f4c"/></linearGradient>
    </defs>
    <rect width="${w}" height="${floor}" fill="url(#sky)"/>
    <circle cx="${w / 2}" cy="${h * 0.6}" r="${h * 0.1}" fill="#fff0cf"/>
    <path d="M0 ${floor}V${h * 0.62}Q${w * 0.2} ${h * 0.55} ${w * 0.45} ${h * 0.63}T${w} ${h * 0.6}V${floor}Z" fill="#6b3a4a"/>
    <g fill="#241b26">${wall}</g>
    <path d="M0 ${h * 0.2}h${w}v${h * 0.025}H0Z" fill="#f5a63d"/>
    <rect y="${floor}" width="${w}" height="${h - floor}" fill="#33232d"/>
    <path d="M${w * 0.22} ${floor + h * 0.05}H${w * 0.78}L${w * 0.92} ${h}H${w * 0.08}Z" fill="url(#pool)"/>
    ${times(5, (i) => `<rect x="${w * (0.44 - i * 0.02)}" y="${floor + h * (0.08 + i * 0.04)}" width="${w * (0.12 + i * 0.04)}" height="${h * 0.008}" fill="#fff0cf" opacity="${0.8 - i * 0.14}"/>`)}`;
}

/** The letter nun in gold leaf, measured with the diamond dots calligraphers use. */
function goldLetter({ width: w, height: h }: Size) {
  const dot = (x: number, y: number, s = 46) => `<path d="M${x} ${y - s}l${s} ${s}-${s} ${s}-${s}-${s}Z"/>`;
  return `<defs><linearGradient id="gold" x2="1" y2="1"><stop stop-color="#ffe2a0"/><stop offset=".5" stop-color="#d9962f"/><stop offset="1" stop-color="#f8cf7c"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="#1c2b28"/>
    <rect x="${w * 0.06}" y="${w * 0.06}" width="${w * 0.88}" height="${h - w * 0.12}" fill="none" stroke="url(#gold)" stroke-width="5"/>
    <rect x="${w * 0.08}" y="${w * 0.08}" width="${w * 0.84}" height="${h - w * 0.16}" fill="none" stroke="url(#gold)" stroke-width="2"/>
    <g fill="url(#gold)" transform="scale(${w / 960} ${h / 1200})">
      <path d="M770 250C800 420 806 560 760 660C700 790 560 850 420 826C280 802 190 700 206 560C212 510 232 470 262 440C250 520 262 610 330 664C420 734 560 726 640 650C706 588 712 470 690 306Z"/>
      ${dot(480, 470)}
      <g opacity=".75">${times(5, (i) => dot(866, 330 + i * 62, 22))}</g>
    </g>`;
}

const plate = (x: number, y: number, r: number, food: string) =>
  `<circle cx="${x + r * 0.08}" cy="${y + r * 0.12}" r="${r}" fill="#000" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fbf4e6"/><circle cx="${x}" cy="${y}" r="${r * 0.74}" fill="${food}"/>`;
const dates = (x: number, y: number, r: number) =>
  times(3, (i) => `<ellipse cx="${x + Math.cos(i * 2.1) * r * 0.32}" cy="${y + Math.sin(i * 2.1) * r * 0.32}" rx="${r * 0.24}" ry="${r * 0.14}" fill="#5b2a1c" transform="rotate(${i * 60} ${x} ${y})"/>`);
const FOOD = ["#e2572f", "#f5a63d", "#2f7a66", "#f2d7a0"];

/** Long tables from above, a plate at every place. */
function longTables({ width: w, height: h }: Size) {
  const r = h * 0.062;
  return `<rect width="${w}" height="${h}" fill="#b5301a"/>
    ${times(3, (t) => {
      const y = h * (0.19 + t * 0.31);
      return `<rect x="-20" y="${y - h * 0.115}" width="${w + 40}" height="${h * 0.23}" fill="#f6ecdc"/>
        <path d="${times(26, (i) => `M${i * w * 0.04} ${y - 9}l${w * 0.02} 9-${w * 0.02} 9Z`)}" fill="#dd2f14"/>
        ${times(8, (i) => [-1, 1].map((side) => {
          const [x, py] = [w * (0.065 + i * 0.125), y + side * h * 0.068];
          return plate(x, py, r * 0.82, FOOD[(i * 3 + t + side + 1) % 4]) + ((i + t) % 3 ? "" : dates(x, py, r));
        }).join(""))}`;
    })}`;
}

/** Bowls and dates on one tray, ready to go out. */
function platter({ width: w, height: h }: Size) {
  const [x, y, r] = [w / 2, h / 2, h * 0.43];
  return `<rect width="${w}" height="${h}" fill="#1f5b4e"/>
    <path d="${times(16, (i) => `M${i * w * 0.0667} 0l${w * 0.0333} 44 ${w * 0.0333}-44ZM${i * w * 0.0667} ${h}l${w * 0.0333}-44 ${w * 0.0333} 44Z`)}" fill="#f5a63d"/>
    <circle cx="${x + 12}" cy="${y + 18}" r="${r}" opacity=".2"/><circle cx="${x}" cy="${y}" r="${r}" fill="#d9962f"/><circle cx="${x}" cy="${y}" r="${r * 0.93}" fill="#f0bd63"/>
    ${times(8, (i) => {
      const [px, py] = [x + Math.cos((i * Math.PI) / 4) * r * 0.66, y + Math.sin((i * Math.PI) / 4) * r * 0.66];
      return plate(px, py, r * 0.22, FOOD[i % 4]) + (i % 2 ? dates(px, py, r * 0.2) : "");
    })}
    ${plate(x, y, r * 0.32, "#5b2a1c")}${dates(x, y, r * 0.5).replaceAll("#5b2a1c", "#f5a63d")}`;
}

const ART = { courtyard, goldLetter, longTables, platter };
export type ArtName = keyof typeof ART;

export const drawArt = (name: ArtName, size: Size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${size.height}" viewBox="0 0 ${size.width} ${size.height}">${ART[name](size)}</svg>`;
