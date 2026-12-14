
import { PAINTED_COPY } from "@/data/copy";
import * as THREE from "three";
import type { FilmMaterialPalette } from "./film-materials";
import type { FilmSet } from "./film-set-builder";
import { paintCornerPage } from "./film-sports-prints";
import { createReferenceAssembly, printBase, printText, REFERENCE_BLUE, REFERENCE_CREAM, REFERENCE_INK, type PropReference } from "./film-reference-props";

/** Personal belongings occupy an inspection return and the waiting bench. The
 * four project trays and their conveyor route remain clear. */
export function createSecurityReferences(palette: FilmMaterialPalette, references: readonly PropReference[], invalidate: () => void): FilmSet {
  const assemblies: ReturnType<typeof createReferenceAssembly>[] = [];
  const add = (id: string, build: (assembly: ReturnType<typeof createReferenceAssembly>) => void) => {
    const row = references.find(reference => reference.id === id); if (!row) return;
    const assembly = createReferenceAssembly(palette, row); build(assembly); assembly.finish(); assemblies.push(assembly);
  };

  add("security-bat-flip", ({ set }) => {
    // A slim case on the return counter keeps the souvenir out of the working lane.
    set.box([.74, .78, 1.54], [0, .39, 0], "dark", [0, 0, 0], .05);
    set.box([.78, .055, 1.58], [0, .80, 0], "walnut", [0, 0, 0], .035);
    const profile = [[.026, -.55], [.040, -.53], [.024, -.50], [.022, -.26], [.030, -.07], [.055, .14], [.071, .32], [.071, .50], [.045, .55], [0, .552]];
    const points = profile.map(([radius, y]) => new THREE.Vector2(radius, y));
    set.add(new THREE.LatheGeometry(points, 18), "walnut", [0, .97, 0], [Math.PI / 2, 0, 0]);
    set.add(new THREE.CylinderGeometry(.026, .026, .24, 12), "ink", [0, .97, -.36], [Math.PI / 2, 0, 0]);
    for (const [z, radius] of [[-.34, .026], [.30, .069]]) {
      set.box([.25, .035, .08], [0, .84, z], "gold");
      // Brass V blocks support the handle and the thicker barrel individually.
      for (const side of [-1, 1]) {
        set.rod([side * .04, .85, z], [side * (radius + .018), .97, z], .017, "gold");
      }
    }
  });

  add("security-corner-newspaper", ({ set, print }) => {
    // A compact bench stays to the right of the detector and outside the aisle.
    set.box([1.44, .10, .63], [0, .49, .05], "walnut", [0, 0, 0], .035);
    for (const x of [-.54, .54]) {
      set.rod([x, .06, .24], [x, .49, .24], .035, "steel"); set.rod([x, .06, -.18], [x, 1.11, -.18], .035, "steel");
    }
    set.box([1.42, .31, .055], [0, .96, -.18], "walnut", [0, 0, 0], .03);
    // A stiff match programme props against the bench back, just above the tray.
    const incline = -.23;
    set.box([1.06, .665, .032], [0, .88, -.055], "walnut", [incline, 0, 0]);
    print(1.04, .653, paintCornerPage,
      [{ text: "CORNER TAKEN QUICKLY", height: .134, center: [-.18, .04, 0] }],
      [0, .885, -.032], [incline, 0, 0]);
    // The corner flag leans beside the bench, entirely below its backrest.
    // Its former tall pole intruded into the project-photo sightline.
    set.add(new THREE.CylinderGeometry(.095, .13, .045, 12), "steel", [.95, .03, -.20]);
    set.rod([.95, .05, -.20], [.81, .96, -.20], .014, "ivory");
    const flag = new THREE.Shape(); flag.moveTo(0, 0); flag.lineTo(.30, -.045); flag.lineTo(.02, -.22); flag.closePath();
    set.add(new THREE.ExtrudeGeometry(flag, { depth: .012, bevelEnabled: false, steps: 1 }), "coral", [.81, .96, -.19]);
  });

  add("security-cap-wand", ({ set }) => {
    set.box([.88, .035, .59], [0, .025, 0], "ivory", [0, 0, 0], .045);
    for (const x of [-.44, .44]) set.box([.035, .13, .59], [x, .085, 0], "steel", [0, 0, 0], .018);
    for (const z of [-.295, .295]) set.box([.85, .13, .035], [0, .085, z], "steel", [0, 0, 0], .018);
    set.add(new THREE.SphereGeometry(.20, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), "cyan", [-.14, .08, -.02], [0, -.22, 0], [1, .80, 1]);
    const brim = new THREE.Shape(); brim.absellipse(0, 0, .22, .16, 0, Math.PI * 2, false, 0);
    set.add(new THREE.ExtrudeGeometry(brim, { depth: .014, bevelEnabled: false }), "cyan", [-.14, .07, .12], [-Math.PI / 2, 0, 0]);
    set.add(new THREE.SphereGeometry(.022, 8, 6), "dark", [-.14, .245, -.02]);
    set.rod([.16, .10, -.25], [.35, .10, .22], .016, "walnut");
    set.rod([.29, .10, .08], [.35, .10, .22], .025, "dark");
    for (let ring = 0; ring < 3; ring++) set.add(new THREE.SphereGeometry(.027, 8, 5), "gold", [.30 + ring * .016, .10, .10 + ring * .04]);
  });

  add("security-yellow-umbrella", ({ set }) => {
    set.rod([0, .06, 0], [.16, 1.48, 0], .014, "steel");
    set.add(new THREE.ConeGeometry(.14, 1.07, 8), "gold", [.07, .63, 0], [0, 0, -.11]);
    for (let n = 0; n < 5; n++) { const angle = n / 5 * Math.PI * 2; set.rod([.015, .12, 0], [.105 + Math.cos(angle) * .11, 1.09, Math.sin(angle) * .11], .004, "walnut"); }
    set.add(new THREE.TorusGeometry(.082, .023, 7, 14, Math.PI * 1.25), "dark", [.225, 1.48, 0], [0, 0, -.11]);
    set.box([.25, .035, .22], [0, .025, 0], "steel", [0, 0, 0], .025);
  });

  add("security-xray-biscuits", ({ set, print }) => {
    set.rod([0, .04, -.08], [0, .63, -.08], .04, "steel");
    set.box([.48, .06, .36], [0, .035, -.08], "dark", [0, 0, 0], .03);
    set.box([1.18, .85, .11], [0, .68, -.03], "ink", [0, 0, 0], .045);
    print(1.06, .73, (ctx, w, h) => {
      printBase(ctx, w, h, true);
      ctx.strokeStyle = REFERENCE_BLUE; ctx.lineWidth = 4; ctx.strokeRect(w * .07, h * .10, w * .86, h * .79);
      ctx.fillStyle = REFERENCE_BLUE; ctx.fillRect(w * .15, h * .23, w * .70, h * .54);
      // Plain typesetting is deliberately unlike a commercial wrapper logo.
      printText(ctx, PAINTED_COPY.oreo, h * .23, w * .23, h * .43, REFERENCE_CREAM);
      ctx.fillStyle = REFERENCE_INK; ctx.beginPath(); ctx.ellipse(w * .69, h * .65, w * .085, h * .052, -.15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = REFERENCE_CREAM; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w * .61, h * .66); ctx.lineTo(w * .77, h * .64); ctx.stroke();
    }, [{ text: "Oreo", height: .168, center: [-.16, .051, 0] }], [0, .68, .03], [0, 0, 0], true);
  });

  queueMicrotask(invalidate);
  return {
    groups: assemblies.map(assembly => assembly.root),
    update() {},
    dispose() { assemblies.forEach(assembly => assembly.dispose()); },
  };
}
