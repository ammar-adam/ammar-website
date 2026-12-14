import { terminalFont } from "./film-signs";

type Canvas = CanvasRenderingContext2D;
export type Sport = "football" | "baseball" | "basketball";

// All three prints use the same trim, paper, type scale and two spot inks.
const paper = "#ffecc9";
const prints = {
  baseball: { ink: "#123a63", accent: "#d44b36", date: "14 OCT 2015", line: "BAUTISTA  /  BOTTOM OF THE 7TH" },
  basketball: { ink: "#332441", accent: "#da5035", date: "12 MAY 2019", line: "LEONARD  /  GAME SEVEN" },
  football: { ink: "#43243a", accent: "#cf413b", date: "16 MAY 2021", line: "WEST BROM  1  /  LIVERPOOL  2" },
} as const;

function shape(ctx: Canvas, path: string, color: string) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(path));
}

function line(ctx: Canvas, path: string, color: string, width: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(path));
}

function disc(ctx: Canvas, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function halftone(ctx: Canvas, clip: string, color: string) {
  ctx.save();
  ctx.clip(new Path2D(clip));
  ctx.beginPath();
  for (let y = 0; y < 500; y += 13) {
    const radius = 1.6 + 1.8 * y / 500;
    for (let x = (y / 13) % 2 * 6.5; x < 740; x += 13) {
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
  }
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function batFlip(ctx: Canvas, ink: string, red: string) {
  // A low stadium roof sweeps up behind the single tumbling bat.
  shape(ctx, "M-20 471 Q140 293 429 300 Q588 298 749 173 L750 505 H-20Z", ink);
  halftone(ctx, "M0 253 Q237 77 576 59 Q449 98 365 187 Q167 183 0 328Z", ink);
  line(ctx, "M-20 440 Q167 287 420 285 Q601 292 760 148 M-20 464 Q175 302 425 301", red, 5);
  ctx.save();
  ctx.translate(390, 248);
  ctx.rotate(-.87);
  const bat = "M-235 -7 Q-244 -8 -246 -2 L-246 5 Q-243 11 -233 10 L-219 6 Q-159 5 -103 9 Q-38 15 52 22 Q121 29 207 25 Q225 25 228 16 L229 -12 Q227 -24 209 -25 Q120 -29 52 -23 Q-32 -16 -102 -10 Q-170 -5 -220 -6Z";
  ctx.save();
  ctx.translate(7, 8);
  shape(ctx, bat, paper);
  ctx.restore();
  shape(ctx, bat, red);
  line(ctx, "M-203 1 Q-154 -1 -101 2 M-47 1 Q73 -11 185 -10 M1 11 Q106 3 195 8", ink, 3);
  for (let x = -214; x < -131; x += 10) line(ctx, `M${x} -5 l-5 11`, ink, 3);
  ctx.restore();
  line(ctx, "M87 357 Q43 239 150 145 M76 340 Q44 239 124 163 M508 107 Q614 89 630 157", ink, 5);
  // Infield in perspective, with three square bases and five-sided home plate.
  line(ctx, "M484 412 L573 360 665 409 577 466Z", paper, 3);
  for (const [x, y] of [[484, 412], [573, 360], [665, 409]]) {
    shape(ctx, `M${x} ${y-6} l8 5 -8 5 -8 -5Z`, paper);
  }
  shape(ctx, "M572 459 h11 v7 l-5 5 -6 -5Z", paper);
}

function fourBounces(ctx: Canvas, ink: string, red: string) {
  shape(ctx, "M0 0H720V500H0Z", ink);
  halftone(ctx, "M0 0H720V56L0 362Z", "#756077");
  // Backboard, rim and knotted net sit in three distinct depth planes.
  const board = "M393 202 L678 116 678 324 393 391Z";
  shape(ctx, board, paper);
  line(ctx, board, red, 9);
  line(ctx, "M467 270 l124 -34 v75 l-124 32Z", ink, 6);
  shape(ctx, "M449 347 l128 -30 6 9 -126 30Z", red);
  const rim = "M352 344 C363 322 462 310 490 324 C515 338 469 353 415 359 C373 364 344 359 352 344Z";
  shape(ctx, rim, ink);
  line(ctx, rim, red, 8);
  for (let i = 0; i < 6; i++) {
    const x = 357 + i * 23;
    const y = 350 + Math.sin(i / 5 * Math.PI) * 8 - i * 3;
    line(ctx, `M${x} ${y} l20 32 -8 23 10 20 M${x} ${y} l-7 31 18 23 -2 14`, paper, 3);
  }
  // Four rebound traces meet the lip; the last curls into the hoop.
  line(ctx, "M24 243 Q166 -39 349 329 Q372 136 402 323 Q419 201 438 322 Q455 246 462 325 Q457 352 432 380", paper, 4);
  ctx.save();
  ctx.translate(259, 104);
  ctx.rotate(-.36);
  disc(ctx, 0, 0, 78, ink);
  disc(ctx, -4, -5, 74, red);
  line(ctx, "M-77 -5 L70 -5 M-5 -78 L-5 68 M-64 -47 Q1 -24 55 -50 M-61 39 Q-5 8 52 42", ink, 5);
  ctx.restore();
  line(ctx, "M131 147 Q159 89 194 63 M127 163 Q154 111 177 98", red, 5);
}

function header(ctx: Canvas, ink: string, red: string) {
  shape(ctx, "M0 0H720V500H0Z", red);
  // A two-plane goal seen from the corner. The pitch is a paper knockout.
  shape(ctx, "M0 444 L720 252 V500 H0Z", paper);
  halftone(ctx, "M0 0H720V81L0 288Z", ink);
  const net = "M368 186 L674 106 674 310 368 389Z";
  ctx.save();
  ctx.clip(new Path2D(net));
  for (let x = 147; x < 900; x += 23) {
    line(ctx, `M${x} 50 l99 389 M${x} 50 l-97 389`, ink, 2.3);
  }
  ctx.restore();
  line(ctx, "M334 411V166 L652 78V333 M334 166l34 20 306 -80 -22 -28", paper, 10);
  line(ctx, "M368 186v203l306 -79V106", ink, 5);
  line(ctx, "M-19 378 Q142 76 378 226 Q448 286 587 194 M-15 397 Q145 101 314 192", paper, 6);
  const x = 395, y = 223;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.22);
  disc(ctx, 4, 6, 52, ink);
  disc(ctx, 0, 0, 52, paper);
  shape(ctx, "M-10 -20 l25 1 8 20 -20 16 -21 -15Z M-43 -27l14 -15 15 -7 -5 16 -15 9Z M31 -38l14 14 5 18 -12 -5 -8 -14Z M33 29l-8 15 -17 6 2 -14 12 -10Z M-44 11l12 10 3 16 -13 -10Z", ink);
  line(ctx, "M-9 -20l-10 -13 M17 -14l15 -13 M14 10l8 15 M-16 6l-16 16", ink, 2);
  ctx.restore();
  // Graphic of the keeper's gloved hand below the heading ball.
  shape(ctx, "M84 499 L176 342 165 309 Q162 297 172 300 L190 312 183 280 Q183 271 192 276 l16 26 -5 -36 q3 -10 10 -2 l12 34 1 -37 q5 -9 11 -1 l6 39 9 -25 q5 -6 10 1 l-5 43 -20 39 -68 142Z", ink);
  line(ctx, "M179 347 l53 19 M174 354 l51 19 M181 391 l-41 76", red, 6);
}

export function paintSportsPrint(ctx: Canvas, width: number, height: number, sport: Sport, title: string, caption: string) {
  const { ink, accent, date, line: footer } = prints[sport];
  ctx.save();
  ctx.scale(width / 768, height / 890);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 768, 890);
  ctx.fillStyle = ink;
  ctx.fillRect(24, 23, 720, 7);
  ctx.textBaseline = "alphabetic";
  ctx.font = "bold 25px monospace";
  ctx.fillText(date, 24, 66);
  ctx.textAlign = "right";
  ctx.fillText(sport === "football" ? "THE HAWTHORNS" : "TORONTO", 744, 66);
  ctx.textAlign = "left";
  const family = terminalFont();
  ctx.font = `815 117px ${family}`;
  ctx.fillStyle = accent;
  ctx.fillText(title, 24, 181, 716);
  ctx.fillStyle = ink;
  ctx.fillText(title, 20, 177, 716);
  ctx.save();
  ctx.translate(24, 207);
  ctx.beginPath();
  ctx.rect(0, 0, 720, 500);
  ctx.clip();
  if (sport === "baseball") batFlip(ctx, ink, accent);
  else if (sport === "basketball") fourBounces(ctx, ink, accent);
  else header(ctx, ink, accent);
  ctx.restore();
  ctx.fillStyle = ink;
  ctx.font = `775 74px ${family}`;
  ctx.fillText(caption, 24, 801, 720);
  ctx.font = "bold 25px monospace";
  ctx.fillText(footer, 26, 850, 706);
  ctx.fillRect(24, 865, 720, 4);
  ctx.restore();
}

export function paintCornerPage(ctx: Canvas, width: number, height: number) {
  const ink = "#302635", red = "#b72c3d";
  ctx.save();
  ctx.scale(width / 900, height / 565);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 900, 565);
  ctx.fillStyle = ink;
  ctx.font = "bold 27px monospace";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("ANFIELD", 34, 48);
  ctx.textAlign = "right";
  ctx.fillText("07 MAY 2019", 866, 48);
  ctx.textAlign = "left";
  ctx.fillRect(34, 65, 832, 5);
  ctx.font = `815 117px ${terminalFont()}`;
  ctx.fillText("CORNER", 29, 193, 490);
  ctx.fillText("TAKEN", 29, 316, 490);
  ctx.fillStyle = red;
  ctx.fillText("QUICKLY", 29, 441, 485);
  // Match diagram: the diagonal cutback from the right corner to Origi.
  ctx.fillRect(553, 96, 313, 354);
  line(ctx, "M581 124 H838V423 H581Z M630 124V234 H788V124 M665 124v51h88v-51 M685 124v-12h49v12", paper, 5);
  line(ctx, "M815 124 q0 21 23 22", paper, 4);
  ctx.setLineDash([8, 6]);
  line(ctx, "M829 137 Q775 154 728 193", paper, 5);
  ctx.setLineDash([]);
  line(ctx, "M727 194l-37 -56 m0 13 v-13l13 6", paper, 5);
  disc(ctx, 728, 194, 10, ink);
  disc(ctx, 828, 138, 7, paper);
  ctx.fillStyle = paper;
  ctx.font = "bold 37px monospace";
  ctx.fillText("66 → 27", 628, 345);
  ctx.fillStyle = ink;
  ctx.fillRect(34, 472, 832, 4);
  ctx.font = "bold 33px monospace";
  ctx.fillText("LIVERPOOL  4", 34, 526);
  ctx.textAlign = "right";
  ctx.fillText("BARCELONA  0", 866, 526);
  ctx.restore();
}
