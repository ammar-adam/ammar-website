type Canvas = CanvasRenderingContext2D;

const ink = "#101a30";
const paper = "#fff1d2";
const gold = "#ffcf67";
const cyan = "#71d7db";

export function terminalFont() {
  return getComputedStyle(document.documentElement).getPropertyValue("--font-inter").trim() || "Arial, sans-serif";
}

// The same folded note that guides visitors into the terminal from the skyline.
export function paperPlane(ctx: Canvas, x: number, y: number, width: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width / 60, width / 60);
  ctx.translate(-30, -22);
  const silhouette = new Path2D("M4 12L56 3 25 40 21 27 14 31 15 19Z");
  ctx.save();
  ctx.translate(1.7, 2.6);
  ctx.fillStyle = "#f3415c"; ctx.fill(silhouette);
  ctx.translate(-3.6, -4);
  ctx.fillStyle = cyan; ctx.fill(silhouette);
  ctx.restore();
  ctx.fillStyle = paper; ctx.fill(silhouette);
  ctx.fillStyle = cyan; ctx.fill(new Path2D("M21 24L56 3 15 19 14 31 22 27Z"));
  ctx.fillStyle = ink; ctx.fill(new Path2D("M21 24L14 31 22 27Z"));
  ctx.lineWidth = 1.5; ctx.lineJoin = "round"; ctx.strokeStyle = ink;
  ctx.stroke(silhouette); ctx.stroke(new Path2D("M15 19L56 3 21 24 25 40"));
  ctx.restore();
}

// Size in units of the physical sign's height. Each texture matches its own
// mount, so glyphs stay the same shape on a counter, overhead sign or tray.
export function paintSign(ctx: Canvas, width: number, height: number, family: string,
  title: string, subtitle: string, desk?: number) {
  ctx.scale(height, height);
  const span = width / height;
  ctx.fillStyle = ink; ctx.fillRect(0, 0, span, 1);
  function type(text: string, x: number, y: number, size: number, max: number, color: string, centered = false) {
    // Measure at native resolution before fitting. Small CSS pixel fonts are
    // quantised by some browsers even with a large canvas transform.
    ctx.save(); ctx.scale(1 / height, 1 / height);
    ctx.font = `650 ${size * height}px ${family}`;
    const fit = Math.min(1, max * height / Math.max(1, ctx.measureText(text).width));
    ctx.font = `650 ${size * height * fit}px ${family}`;
    const glyphs = ctx.measureText(text);
    ctx.textAlign = centered ? "center" : "left";
    ctx.fillStyle = color;
    ctx.fillText(text, x * height, y * height + (glyphs.actualBoundingBoxAscent - glyphs.actualBoundingBoxDescent) / 2);
    ctx.restore();
  }
  if (desk !== undefined) {
    type(String(desk).padStart(2, "0"), .39, .50, .39, .58, cyan, true);
    ctx.fillStyle = "#557089"; ctx.fillRect(.79, .19, .015, .62);
    type(title, .97, subtitle ? .62 : .5, .41, span - 1.09, paper);
    if (subtitle) type(subtitle, .98, .26, .185, span - 1.10, cyan);
    return;
  }
  if (span < 3) {
    type(title, span / 2, subtitle ? .38 : .5, subtitle ? .49 : .67, span - .18, paper, true);
    if (subtitle) type(subtitle, span / 2, .794, .21, span - .18, cyan, true);
    return;
  }
  const direction = (title + subtitle).includes("←") ? -1 : (title + subtitle).includes("→") ? 1 : 0;
  const start = direction === -1 ? 1 : .22;
  const max = span - 1.23;
  type(title.replace(/[←→]/g, "").trim(), start, subtitle ? .645 : .5, .47, max, paper);
  if (subtitle) type(subtitle.replace(/[←→]/g, "").trim(), start, .244, .211, max, gold);
  if (direction) {
    ctx.translate(direction < 0 ? .5 : span - .5, .5);
    ctx.scale(direction, 1);
    ctx.strokeStyle = gold; ctx.lineWidth = .074;
    ctx.stroke(new Path2D("M-.295 0H.25M.018 -.247L.265 0 .018 .247"));
  } else {
    paperPlane(ctx, span - .56, .5, .8);
  }
}
