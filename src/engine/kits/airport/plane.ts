// Copied from ~/workspace/img2threejs-test/plane/createPlane.js (img2threejs procedural factory,
// Apache-2.0 skill; observed/inferred parts labelled there). Wheels added for tarmac grounding.
// Procedural airplane factory — img2threejs test, from EXIT reference frames.
// Observed: white fuselage fragments + dark window band through glass.
// Inferred (labelled): nose, wing, tail fin, engines, cheatline, window row.
import * as THREE from 'three';

export function createPlane(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'plane';
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf4f6f8, roughness: 0.25, clearcoat: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x22303c, roughness: 0.35, metalness: 0.2 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x2e6fd8, roughness: 0.4 });
  const grey = new THREE.MeshStandardMaterial({ color: 0xb9c0c6, roughness: 0.45, metalness: 0.35 });

  // Fuselage: lathe profile, nose +x
  const pts: THREE.Vector2[] = [];
  const profile = [[0.02,-3.4],[0.42,-3.1],[0.62,-2.4],[0.68,-1.2],[0.68,1.6],[0.62,2.5],[0.45,3.1],[0.18,3.55],[0.02,3.7]];
  for (const [r,y] of profile) pts.push(new THREE.Vector2(r,y));
  const fus = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), white);
  fus.rotation.z = -Math.PI/2; fus.name='fuselage'; g.add(fus);

  // Cockpit windows
  const cock = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14, -0.7, 1.4, 1.05, 0.55), dark);
  cock.position.set(3.05, 0.12, 0); cock.rotation.y = Math.PI/2; cock.name='cockpit'; g.add(cock);

  // Cabin window rows both sides
  const winGeo = new THREE.CapsuleGeometry(0.055, 0.05, 3, 8);
  for (const side of [1,-1]) for (let i=0;i<14;i++){
    const w = new THREE.Mesh(winGeo, dark);
    const x = 2.35 - i*0.36;
    w.position.set(x, 0.22, side*0.655); w.rotation.x = Math.PI/2; w.name='window'; g.add(w);
  }
  // Blue cheatline
  for (const side of [1,-1]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.09, 0.02), blue);
    c.position.set(-0.1, -0.08, side*0.67); c.name='cheatline'; g.add(c);
  }
  // Wing (swept, extruded shape)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0.7,0); wingShape.lineTo(-0.9,0); wingShape.lineTo(-1.7,2.5); wingShape.lineTo(-1.15,2.5); wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.09, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
  for (const side of [1,-1]) {
    const w = new THREE.Mesh(wingGeo, white);
    w.rotation.x = Math.PI/2; w.scale.y = side; w.position.set(0.1,-0.28,0); w.name='wing'; g.add(w);
  }
  // Engines under wings
  for (const side of [1,-1]) {
    const e = new THREE.Group();
    const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.26,0.22,0.85,20), grey);
    nac.rotation.z = Math.PI/2; e.add(nac);
    const intake = new THREE.Mesh(new THREE.CircleGeometry(0.21,20), dark);
    intake.position.x = 0.43; intake.rotation.y = Math.PI/2; e.add(intake);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.5,0.3,0.06), grey);
    pylon.position.set(-0.05,0.32,0); e.add(pylon);
    e.position.set(0.35,-0.72,side*1.35); e.name='engine'; g.add(e);
  }
  // Vertical tail fin (blue) + horizontal stabilizers
  const finShape = new THREE.Shape();
  finShape.moveTo(0,0); finShape.lineTo(-1.15,0.12); finShape.lineTo(-1.5,1.25); finShape.lineTo(-0.75,1.3); finShape.closePath();
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape,{depth:0.09,bevelEnabled:true,bevelSize:0.02,bevelThickness:0.02}), blue);
  fin.position.set(-2.15,0.45,-0.045); fin.name='tailFin'; g.add(fin);
  const stabShape = new THREE.Shape();
  stabShape.moveTo(0.35,0); stabShape.lineTo(-0.55,0); stabShape.lineTo(-0.95,1.05); stabShape.lineTo(-0.6,1.05); stabShape.closePath();
  const stabGeo = new THREE.ExtrudeGeometry(stabShape,{depth:0.06,bevelEnabled:false});
  for (const side of [1,-1]) {
    const s = new THREE.Mesh(stabGeo, white);
    s.rotation.x = Math.PI/2; s.scale.y = side; s.position.set(-2.8,0.28,0); s.name='stabilizer'; g.add(s);
  }
  // Landing gear (added in kit copy: grounding on tarmac)
  for (const [gx,gz] of [[2.2,0],[0.1,0.55],[0.1,-0.55]] as [number,number][]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.045,0.55,10), grey);
    strut.position.set(gx,-0.85,gz); g.add(strut);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.11,16), dark);
    wheel.rotation.x = Math.PI/2; wheel.position.set(gx,-1.16,gz); g.add(wheel);
  }
  g.traverse((o: THREE.Object3D)=>{ const m=o as THREE.Mesh; if(m.isMesh){m.castShadow=true;} });
  return g;
}
