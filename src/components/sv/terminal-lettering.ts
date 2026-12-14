import * as THREE from "three";
import { paperPlane, terminalFont } from "./film-signs";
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
    ctx.fill(new Path2D("M-310 85Q4 36 247 57L129 66Q291 57 399 -49Q308 81 61 79L-180 96L-89 72Z"));
    paperPlane(ctx, 410, -49, 170);
    ctx.fillStyle = "#fff5d3";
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

// Print and frame use the same anchor on the wall. Security is only a few
// steps behind the camera, so its panel is closer to eye level and smaller.
export const airmailPanels = {
  checkin: { city: "KHI", x: -13.14, y: 4, z: -10.1, yaw: Math.PI/2, width: 12.9 },
  security: { city: "DXB", x: 2, y: 2.08, z: -31.47, yaw: Math.PI, width: 4.05 },
  concourse: { city: "YYZ", x: 4.8, y: 4.1, z: -49.47, yaw: Math.PI, width: 13.5 },
} as const;

// Postage panels on the return faces of the three halls. Use
// flat ink, offset registration and outlined landmarks like the profile sketch.
function airmail(city: "YYZ" | "DXB" | "KHI"): Draw {
  return ctx => {
    const ink = "#111c35", paper = "#ffedce";
    const [sky, shadow, sunset, place] = {
      YYZ: ["#37628b", "#293e65", "#ff755b", "Toronto"],
      DXB: ["#a34c5e", "#553454", "#ffd887", "Dubai"],
      KHI: ["#266f80", "#21445f", "#ff9555", "Karachi"],
    }[city];
    const path = (d: string, fill: string) => { ctx.fillStyle = fill; ctx.fill(new Path2D(d)); };
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1536, 512);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i%2 ? shadow : "#c75349";
      for (const y of [0, 498]) {
        ctx.save();ctx.translate(i*38, y);ctx.transform(1, 0, -.65, 1, 0, 0);
        ctx.fillRect(0, 0, 22, 14);ctx.restore();
      }
    }
    ctx.save();ctx.beginPath();ctx.rect(18, 28, 1500, 456);ctx.clip();
    const dusk = ctx.createLinearGradient(0, 0, 0, 420);
    dusk.addColorStop(0, ink); dusk.addColorStop(.65, sky); dusk.addColorStop(1, "#fa9b64");
    ctx.fillStyle = dusk; ctx.fillRect(0, 0, 1536, 512);
    ctx.fillStyle = sunset; ctx.beginPath(); ctx.arc(1172, 249, 179, 0, Math.PI * 2); ctx.fill();
    for (let y = 206; y < 358; y += 15) {
      ctx.fillStyle = sky; ctx.fillRect(986, y, 380, 1 + (y - 206) / 18);
    }
    ctx.fillStyle = paper; ctx.globalAlpha = .24;
    ctx.beginPath();
    for (let i = 0; i < 174; i++) for (let j = 0; j < 12; j++) {
      const x = 9 * i + 4 * (j % 2), y = 32 + j * 9, r = 3.4 - j * .26;
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill(); ctx.globalAlpha = 1;
    path("M966 195L1580 82 1310 150 1620 104ZM505 332L1520 116 1210 190Z", "#ffeccead");
    for (let i=0;i<53;i++) {
      const h = 38+Math.round(93*Math.sin(i*83)**2);
      ctx.fillStyle = shadow;ctx.fillRect(30*i, 411-h, 36, h);
      ctx.fillStyle = paper;
      for(let j=0;j<h-25;j+=17)ctx.fillRect(30*i+10, 425-h+j, 8, 6);
    }
    if (city==="YYZ") {
      path("M984 418L1014 212 989 184 989 170 1016 164 1024 38 1032 164 1059 170 1059 184 1035 212 1063 418ZM1082 412C1098 276 1350 276 1367 412Z",ink);
      path("M990 177H1058V182H990ZM1015 395L1025 231 1027 395ZM1103 367Q1204 336 1344 367Z",paper);
    } else if (city==="DXB") {
      path("M954 411L967 249H983V172H998V102H1007L1010 38 1015 131H1023V197H1033V281H1050L1064 411ZM1157 404Q1196 286 1300 185L1325 402Z",ink);
      const sail = new Path2D("M1294 211L1294 368H1184Q1224 275 1294 211Z");
      ctx.save(); ctx.clip(sail); ctx.fillStyle = paper; ctx.fill(sail);
      ctx.fillStyle = shadow;
      for (let i = 0; i < 13; i++) ctx.fillRect(1190, 359 - i * 10, 107, 3);
      ctx.restore();
    } else {
      path("M885 406V364H901V211H961C966 111 1178 111 1182 211H1243V364H1261V406Z",ink);
      path("M1020 370V291Q1072 193 1125 291V370ZM941 365V249H952V365ZM1190 365V249H1201V365Z",paper);
      for(const x of [788,1329]){
        ctx.save();ctx.translate(x,407);
        path("M-10 0Q6 -69 0 -146Q-33 -133 -47 -93Q-60 -137 -9 -153Q-43 -167 -85 -141Q-64 -181 -8 -173Q-11 -204 -47 -214Q-3 -227 9 -178Q35 -212 78 -196Q38 -192 22 -170Q59 -175 84 -137Q42 -157 24 -148Q60 -121 53 -90Q44 -126 12 -139L13 0Z",ink);
        ctx.restore();
      }
    }
    path("M0 282Q502 411 1536 382V512H0Z",ink);
    for(let i=0;i<54;i++) {
      ctx.fillStyle = i%3===0 ? sunset : shadow;
      ctx.fillRect(698+(i*173)%845,406+(i*37)%77,20+i%47,4);
    }
    ctx.font = `750 282px ${terminalFont()}`;
    ctx.fillStyle = ink; ctx.fillText(city, 69, 318, 586);
    ctx.fillStyle = "#e64156"; ctx.fillText(city, 66, 315, 586);
    ctx.fillStyle = paper; ctx.fillText(city, 61, 309, 586);
    ctx.font = "700 116px FilmHand, cursive";
    ctx.save(); ctx.translate(133, 452); ctx.rotate(-.09); ctx.fillText(place, 0, 0); ctx.restore();
    ctx.strokeStyle = paper; ctx.lineWidth = 5; ctx.setLineDash([14, 14]);
    ctx.stroke(new Path2D("M560 419 Q657 394 691 254 Q725 119 756 159 Q784 203 708 186 Q663 176 763 128"));
    ctx.setLineDash([]);
    paperPlane(ctx, 814, 110, 225);
    ctx.restore();
  };
}

// A band of glazed eight-point tiles runs underneath the cinema prints.
function tileBorder(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#182d43";
  ctx.fillRect(0,0,1536,96);
  for(let x=0; x<=1536; x+=96){
    ctx.save();ctx.translate(x,48);ctx.rotate(Math.PI/4);
    ctx.fillStyle="#d8924e";ctx.fillRect(-33,-33,66,66);
    for(let i=0;i<2;i++) {
      ctx.rotate(Math.PI/4); ctx.fillStyle="#dbbd89";ctx.fillRect(-24,-24,48,48);
    }
    for(let i=0;i<8;i++) {
      ctx.rotate(Math.PI/4);
      ctx.fillStyle=i%2 ? "#1b4758" : "#3a787b";
      ctx.fill(new Path2D("M0 -28L9 -12 0 -3 -9 -12Z"));
    }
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
  if (room !== "gate") {
    const { city, x, y, z, yaw, width } = airmailPanels[room];
    const face: SetVector = [x+.09*Math.sin(yaw), y, z+.09*Math.cos(yaw)];
    mount(city + " airmail", new THREE.PlaneGeometry(width,width/3), face, yaw, 1536, 512, airmail(city));
  }
  if (room === "concourse") {
    mount("Ceramic border", new THREE.PlaneGeometry(11.52,.72), [.69,1.09,-83.30], 0, 1536, 96, tileBorder);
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
