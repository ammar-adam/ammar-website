import * as THREE from "three";
import type { FilmArtRoom } from "./film-room-art";
import type { SetVector } from "./film-set-builder";

type Draw = (ctx: CanvasRenderingContext2D) => void;

function postmark(city: string): Draw {
  return ctx => {
    ctx.translate(360, 169);
    ctx.rotate(-.105);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 152px FilmHand, cursive";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#12142c";
    ctx.lineWidth = 11;
    ctx.strokeText(city, 0, 0, 530);
    ctx.fillStyle = "#ec3d51";
    ctx.fillText(city, 4, 4, 530);
    ctx.fillStyle = "#fff0cc";
    ctx.fillText(city, -2, -2, 530);
    ctx.fillStyle = "#ffd577";
    // Two quick brush strokes below the lettering turn into a climbing jet trail.
    ctx.fill(new Path2D("M-310 85Q4 36 247 57L129 66Q291 57 399 -49Q308 81 61 79L-180 96L-89 72Z"));
    ctx.fillStyle = "#fff5d3";
    ctx.fill(new Path2D("M356 -31L410 -81L379 -93L386 -100L429 -96L459 -120Q481 -134 466 -112L438 -83L439 -38L432 -32L422 -70L386 -40L385 -26L379 -21L371 -34Z"));
    for (const [x, y, size] of [[-289,-80,26],[-317,-35,13],[316,35,22]]) {
      ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
      ctx.fill(new Path2D("M-1 0Q0 0 0 -1.4Q0 0 1 0Q0 0 0 1.4Q0 0 -1 0"));
      ctx.restore();
    }
  };
}

function scarf(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#b91332"; ctx.fillRect(0, 0, 1536, 144);
  ctx.fillStyle = "#ffefd2";
  for (const x of [0, 42, 94, 1412, 1464, 1516]) ctx.fillRect(x, 0, 26, 144);
  for (const y of [9, 130]) ctx.fillRect(0, y, 1536, 5);
  ctx.font = "900 97px Arial, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("LIVERPOOL FC", 768, 78, 920);
  // Woven chevrons at the ends and pinstripes in the knit.
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(768 + side * 485, 72); ctx.scale(side, 1);
    for (let i = 0; i < 3; i++) {
      ctx.fill(new Path2D("M0 -34L38 0L0 34L21 34L60 0L21 -34Z"));
      ctx.translate(32, 0);
    }
    ctx.restore();
  }
  ctx.fillStyle = "#660d2430";
  for (let i = 0; i < 1536; i += 5) ctx.fillRect(i, 0, 1, 144);
}

function coffeeSign(ctx: CanvasRenderingContext2D) {
  ctx.translate(192, 192);
  ctx.beginPath(); ctx.arc(0, 0, 185, 0, Math.PI * 2);
  ctx.fillStyle = "#122538"; ctx.fill();
  ctx.shadowBlur = 22; ctx.shadowColor = "#ff5f47";
  ctx.lineWidth = 11; ctx.lineJoin = ctx.lineCap = "round";
  ctx.strokeStyle = "#ff694e"; ctx.beginPath(); ctx.arc(0, 0, 165, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowColor = "#ffbb52"; ctx.strokeStyle = "#ffebaa";
  ctx.stroke(new Path2D("M-94 -16H72Q67 65 17 71H-32Q-82 65 -94 -16ZM72 -4C140 -16 101 55 58 48M-90 91H84"));
  for (const x of [-44,-11,22]) {
    ctx.save(); ctx.translate(x, 0);
    ctx.stroke(new Path2D("M0 -46C24 -68 -24 -77 0 -103"));
    ctx.restore();
  }
}

// Each sign is a world-space print on its own support, loaded with the room.
export function addTerminalLettering(root: THREE.Group, room: FilmArtRoom) {
  const prints: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  function mount(name: string, shape: THREE.BufferGeometry, at: SetVector, yaw: number, width: number, height: number, draw: Draw) {
    const canvas = document.createElement("canvas");
    canvas.width = width; canvas.height = height;
    draw(canvas.getContext("2d")!);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const mesh = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ map, alphaTest: .3, toneMapped: false }));
    mesh.name = name;
    mesh.position.set(...at); mesh.rotation.y = yaw;
    root.add(mesh); prints.push(mesh);
  }
  const cities = {
    checkin: ["Dubai", -5.25, 5.9, -30.40, 5.35],
    security: ["Toronto", 7.22, 6.33, -48.40, 4.8],
    concourse: ["Karachi", -2.12, 6.82, -83.39, 5.5],
  } as const;
  if (room !== "gate") {
    const [name, x, y, z, span] = cities[room];
    mount(name, new THREE.PlaneGeometry(span, span * .375), [x,y,z], 0, 896, 336, postmark(name));
  }
  if (room === "concourse") {
    const fabric = new THREE.PlaneGeometry(7.65, .70, 48, 3);
    const v = fabric.getAttribute("position");
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i);
      v.setY(i, v.getY(i) + .021 * x * x);
      v.setZ(i, .046 * Math.sin(x * 5) + .012 * Math.sin(x * 12));
    }
    mount("Liverpool scarf", fabric, [-9.29, 5.28, -71.82], 0, 1536, 144, scarf);
    mount("Café neon", new THREE.PlaneGeometry(1.38, 1.38), [-3.98, 4.18, -71.77], -.36, 384, 384, coffeeSign);
  }
  return () => {
    for (const mesh of prints) {
      mesh.geometry.dispose(); mesh.material.map?.dispose(); mesh.material.dispose();
    }
  };
}
