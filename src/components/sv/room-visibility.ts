import * as THREE from "three";

/** Hide props behind the opaque room dividers, including from the shadow pass. */
export function createRoomVisibility(scene: THREE.Scene) {
  const bounds = new WeakMap<THREE.Object3D, THREE.Box3>();
  const hidden: THREE.Object3D[] = [];
  const size = new THREE.Vector3();
  function restore() {
    for (const object of hidden) object.visible = true;
    hidden.length = 0;
  }
  function apply(cameraZ: number, lookingAround = false) {
    // Open the adjacent room before its doorway enters the frame. Using the
    // eye position keeps visibility in sync when a visitor reverses direction.
    const [near, far] = lookingAround ? (cameraZ > -31 ? [-51,25] : cameraZ > -49 ? [-88,-17] : cameraZ > -84 ? [-150,-32] : [-300,-50])
      : cameraZ > -24 ? [-33,25] : cameraZ > -32 ? [-51,25]
      : cameraZ > -40 ? [-51,-29] : cameraZ > -50 ? [-88,-29]
      : cameraZ > -78 ? [-88,-48] : cameraZ > -85 ? [-150,-48] : [-300,-80];
    for (const object of scene.children) {
      // Architecture batches span rooms; the traveler moves through them.
      if (!object.visible || object instanceof THREE.Light || object instanceof THREE.InstancedMesh || object instanceof THREE.Line || object.name === "articulated-traveler" || object.name === "film-traveler-3d" || object.name === "traveler-contact-shadow") continue;
      let box = bounds.get(object);
      if (!box) { box = new THREE.Box3().setFromObject(object); bounds.set(object, box); }
      if (box.isEmpty()) continue;
      box.getSize(size);
      if (size.x > 60 || size.z > 60) continue;
      if (box.max.z < near || box.min.z > far) { hidden.push(object); object.visible = false; }
    }
  }
  return { restore, apply };
}
