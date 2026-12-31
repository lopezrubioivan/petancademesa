import * as THREE from 'three';
import {
  OBSTACLE_R,
  TALL_NOSAUCER_R,
  ESPRESSO_R,
  CAN_R,
  QUINTO_R,
  TERCIO_R,
  VERMUT_R,
  TORTILLA_R,
} from './constants.js';

export {
  OBSTACLE_R,
  TALL_NOSAUCER_R,
  ESPRESSO_R,
  CAN_R,
  QUINTO_R,
  TERCIO_R,
  VERMUT_R,
  TORTILLA_R,
};

export function makeTeaspoonGeometry(length = 0.95, neckHalfW = 0.015, tipHalfW = 0.038, depth = 0.01) {
  const halfLen = length / 2;
  const arcY = halfLen - tipHalfW * 1.1;
  const shape = new THREE.Shape();
  shape.moveTo(-neckHalfW, -halfLen);
  shape.lineTo(neckHalfW, -halfLen);
  shape.bezierCurveTo(neckHalfW * 1.05, -halfLen * 0.2, tipHalfW * 0.95, halfLen * 0.55, tipHalfW, arcY);
  shape.absarc(0, arcY, tipHalfW, 0, Math.PI, false);
  shape.bezierCurveTo(-tipHalfW * 0.95, halfLen * 0.55, -neckHalfW * 1.05, -halfLen * 0.2, -neckHalfW, -halfLen);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.25,
    bevelSize: depth * 0.25,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.center();
  geo.rotateY(Math.PI / 2);
  return geo;
}

export function createDrinkObstacleGroup(texLoader = new THREE.TextureLoader()) {
  const group = new THREE.Group();
  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: 0xf6f5f2,
    roughness: 0.14,
    clearcoat: 0.75,
    clearcoatRoughness: 0.12,
  });

  // 1. Tall glass + saucer sub-group (cortado, café con leche, café del tiempo, etc.)
  const tallGroup = new THREE.Group();
  const saucerPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.54, 0),
    new THREE.Vector2(0.95, 0.08),
    new THREE.Vector2(OBSTACLE_R, 0.14),
    new THREE.Vector2(OBSTACLE_R - 0.05, 0.15),
    new THREE.Vector2(0.54, 0.05),
    new THREE.Vector2(0, 0.05),
  ];
  const saucerMesh = new THREE.Mesh(new THREE.LatheGeometry(saucerPts, 36), porcelainMat);
  saucerMesh.castShadow = true;
  saucerMesh.receiveShadow = true;
  tallGroup.add(saucerMesh);

  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.51, 0.37, 1.14, 24),
    new THREE.MeshPhysicalMaterial({ color: 0xb68150, roughness: 0.25, clearcoat: 0.45 })
  );
  liquid.position.y = 0.63;
  tallGroup.add(liquid);

  const foam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.512, 0.51, 0.06, 24),
    new THREE.MeshStandardMaterial({ color: 0xe8d4b8, roughness: 0.5 })
  );
  foam.position.y = 1.22;
  tallGroup.add(foam);

  // Single large organic rounded ice cube for café del tiempo
  const iceGroup = new THREE.Group();
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8f7ff,
    transparent: true,
    opacity: 0.78,
    roughness: 0.06,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const iceHalf = 0.16;
  const iceCr = 0.045;
  const iceShape = new THREE.Shape();
  iceShape.moveTo(-iceHalf + iceCr, -iceHalf);
  iceShape.lineTo(iceHalf - iceCr, -iceHalf);
  iceShape.quadraticCurveTo(iceHalf, -iceHalf, iceHalf, -iceHalf + iceCr);
  iceShape.lineTo(iceHalf, iceHalf - iceCr);
  iceShape.quadraticCurveTo(iceHalf, iceHalf, iceHalf - iceCr, iceHalf);
  iceShape.lineTo(-iceHalf + iceCr, iceHalf);
  iceShape.quadraticCurveTo(-iceHalf, iceHalf, -iceHalf, iceHalf - iceCr);
  iceShape.lineTo(-iceHalf, -iceHalf + iceCr);
  iceShape.quadraticCurveTo(-iceHalf, -iceHalf, -iceHalf + iceCr, -iceHalf);

  const iceGeo = new THREE.ExtrudeGeometry(iceShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.07,
    bevelSegments: 5,
    curveSegments: 8,
  });
  iceGeo.center();
  // Subtle organic melt-variation on vertices
  const posAttr = iceGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const wobble = 1 + 0.055 * Math.sin(vx * 9 + vy * 7) * Math.cos(vz * 8);
    posAttr.setXYZ(i, vx * wobble, vy * (1 + 0.04 * Math.cos(vx * 8)), vz * wobble);
  }
  iceGeo.computeVertexNormals();

  const iceCube = new THREE.Mesh(iceGeo, iceMat);
  iceCube.position.set(0.08, 1.18, 0.08);
  iceCube.rotation.set(0.24, 0.52, -0.18);
  iceCube.renderOrder = 1;
  iceGroup.add(iceCube);

  iceGroup.visible = false;
  tallGroup.add(iceGroup);

  const glassMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.57, 0.42, 1.5, 28, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.32,
      roughness: 0.08,
      clearcoat: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  glassMesh.position.y = 0.8;
  glassMesh.castShadow = true;
  glassMesh.renderOrder = 3;
  tallGroup.add(glassMesh);

  const tallSpoonMat = new THREE.MeshStandardMaterial({ color: 0xd8dde4, metalness: 0.92, roughness: 0.16 });
  const spoonMesh = new THREE.Mesh(makeTeaspoonGeometry(1.92, 0.018, 0.044, 0.012), tallSpoonMat);
  // Rests on the inner glass rim (-0.56, 1.55) and dips to the glass bottom (+0.26, 0.08)
  spoonMesh.position.set(-0.208, 0.918, 0);
  spoonMesh.rotation.z = 0.51;
  tallGroup.add(spoonMesh);
  group.add(tallGroup);

  // 2. Smaller white ceramic espresso cup with handle + small saucer (café solo)
  const espressoGroup = new THREE.Group();
  const espSaucerPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.38, 0),
    new THREE.Vector2(0.68, 0.06),
    new THREE.Vector2(ESPRESSO_R, 0.11),
    new THREE.Vector2(ESPRESSO_R - 0.04, 0.12),
    new THREE.Vector2(0.38, 0.04),
    new THREE.Vector2(0, 0.04),
  ];
  const espSaucer = new THREE.Mesh(new THREE.LatheGeometry(espSaucerPts, 32), porcelainMat);
  espSaucer.castShadow = true;
  espSaucer.receiveShadow = true;
  espressoGroup.add(espSaucer);

  const cupPts = [
    new THREE.Vector2(0, 0.04),
    new THREE.Vector2(0.24, 0.04),
    new THREE.Vector2(0.27, 0.14),
    new THREE.Vector2(0.37, 0.46),
    new THREE.Vector2(0.41, 0.68),
    new THREE.Vector2(0.365, 0.68),
    new THREE.Vector2(0.33, 0.46),
    new THREE.Vector2(0.23, 0.14),
    new THREE.Vector2(0, 0.12),
  ];
  const cupMesh = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 32), porcelainMat);
  cupMesh.castShadow = true;
  cupMesh.receiveShadow = true;
  espressoGroup.add(cupMesh);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, 0.56, 0),
    new THREE.Vector3(0.56, 0.54, 0),
    new THREE.Vector3(0.57, 0.34, 0),
    new THREE.Vector3(0.31, 0.22, 0),
  ]);
  const handleMesh = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 18, 0.042, 10, false), porcelainMat);
  handleMesh.castShadow = true;
  espressoGroup.add(handleMesh);

  const espCoffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.24, 0.36, 24),
    new THREE.MeshStandardMaterial({ color: 0x0e0602, roughness: 0.22 })
  );
  espCoffee.position.y = 0.36;
  espressoGroup.add(espCoffee);

  const espCrema = new THREE.Mesh(
    new THREE.CylinderGeometry(0.345, 0.34, 0.03, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b1c0b, roughness: 0.46 })
  );
  espCrema.position.y = 0.55;
  espressoGroup.add(espCrema);

  const espSpoonMat = new THREE.MeshStandardMaterial({ color: 0xd8dde4, metalness: 0.92, roughness: 0.16 });
  const espSpoon = new THREE.Mesh(makeTeaspoonGeometry(0.95, 0.015, 0.038, 0.01), espSpoonMat);
  // Angled so it rests on the inner rim (-0.37, 0.68) and dips to the cup bottom (+0.14, 0.14)
  espSpoon.position.set(-0.198, 0.495, 0);
  espSpoon.rotation.z = 0.76;
  espressoGroup.add(espSpoon);

  espressoGroup.visible = false;
  group.add(espressoGroup);

  // 3. Aluminum beer can sub-group (lata de cerveza abierta con etiqueta)
  const canGroup = new THREE.Group();
  const canAlumMat = new THREE.MeshStandardMaterial({ color: 0xd8dde3, metalness: 0.88, roughness: 0.2 });
  const canBodyMat = new THREE.MeshStandardMaterial({ color: 0x1a5a38, metalness: 0.58, roughness: 0.26 });

  if (!window._beerCanTex) {
    const tex = texLoader.load('assets/beer-can-label.jpg');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    tex.anisotropy = 8;
    window._beerCanTex = tex;
  }

  const canPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.36, 0),
    new THREE.Vector2(0.45, 0.09),
    new THREE.Vector2(0.45, 1.24),
    new THREE.Vector2(0.37, 1.38),
    new THREE.Vector2(0.37, 1.42),
    new THREE.Vector2(0, 1.42),
  ];
  const canBody = new THREE.Mesh(new THREE.LatheGeometry(canPts, 32), canBodyMat);
  canBody.castShadow = true;
  canBody.receiveShadow = true;
  canGroup.add(canBody);

  const canLabelMat = new THREE.MeshStandardMaterial({
    map: window._beerCanTex,
    bumpMap: window._beerCanTex,
    bumpScale: 0.008,
    metalness: 0.45,
    roughness: 0.25,
  });
  const canLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.453, 0.453, 1.13, 36, 1, true), canLabelMat);
  canLabel.position.y = 0.665;
  canLabel.rotation.y = Math.PI * 0.5;
  canGroup.add(canLabel);

  const canTopRim = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.026, 12, 32), canAlumMat);
  canTopRim.rotation.x = Math.PI / 2;
  canTopRim.position.y = 1.405;
  canGroup.add(canTopRim);

  const canTopLid = new THREE.Mesh(new THREE.CircleGeometry(0.36, 28), canAlumMat);
  canTopLid.rotation.x = -Math.PI / 2;
  canTopLid.position.y = 1.422;
  canGroup.add(canTopLid);

  const canHole = new THREE.Mesh(
    new THREE.CircleGeometry(0.088, 20),
    new THREE.MeshBasicMaterial({ color: 0x0e1012 })
  );
  canHole.rotation.x = -Math.PI / 2;
  canHole.scale.set(0.85, 1.25, 1);
  canHole.position.set(0, 1.424, 0.14);
  canGroup.add(canHole);

  const canHoleRim = new THREE.Mesh(new THREE.RingGeometry(0.086, 0.104, 20), canAlumMat);
  canHoleRim.rotation.x = -Math.PI / 2;
  canHoleRim.scale.set(0.85, 1.25, 1);
  canHoleRim.position.set(0, 1.425, 0.14);
  canGroup.add(canHoleRim);

  const tabShape = new THREE.Shape();
  const tw = 0.068;
  const tl = 0.125;
  tabShape.moveTo(-tw * 0.72, -tl);
  tabShape.quadraticCurveTo(0, -tl - 0.02, tw * 0.72, -tl);
  tabShape.quadraticCurveTo(tw, -tl * 0.5, tw, 0);
  tabShape.quadraticCurveTo(tw, tl * 0.65, tw * 0.75, tl);
  tabShape.quadraticCurveTo(0, tl + 0.02, -tw * 0.75, tl);
  tabShape.quadraticCurveTo(-tw, tl * 0.65, -tw, 0);
  tabShape.quadraticCurveTo(-tw, -tl * 0.5, -tw * 0.72, -tl);

  const holeBack = new THREE.Path();
  holeBack.absellipse(0, -tl * 0.48, tw * 0.62, tl * 0.3, 0, Math.PI * 2, true, 0);
  tabShape.holes.push(holeBack);

  const holeFront = new THREE.Path();
  holeFront.absellipse(0, tl * 0.34, tw * 0.58, tl * 0.28, 0, Math.PI * 2, true, 0);
  tabShape.holes.push(holeFront);

  const tabGeo = new THREE.ExtrudeGeometry(tabShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 14,
  });
  tabGeo.rotateX(-Math.PI / 2);

  const canTabGroup = new THREE.Group();
  const canTab = new THREE.Mesh(tabGeo, canAlumMat);
  canTabGroup.add(canTab);

  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.022, 14), canAlumMat);
  rivet.position.set(0, 0.008, -0.015);
  canTabGroup.add(rivet);

  canTabGroup.position.set(0, 1.432, -0.015);
  canTabGroup.rotation.x = 0.12;
  canGroup.add(canTabGroup);

  canGroup.visible = false;
  group.add(canGroup);

  // 4. Classic beer bottle sub-group (quinto / tercio with Sangrabiel label)
  const bottleGroup = new THREE.Group();
  const bottleGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x113d22,
    roughness: 0.1,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const bottlePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.3, 0),
    new THREE.Vector2(0.34, 0.06),
    new THREE.Vector2(0.34, 1.02),
    new THREE.Vector2(0.31, 1.18),
    new THREE.Vector2(0.21, 1.36),
    new THREE.Vector2(0.145, 1.54),
    new THREE.Vector2(0.132, 1.94),
    new THREE.Vector2(0.154, 1.99),
    new THREE.Vector2(0.136, 2.04),
    new THREE.Vector2(0.105, 2.04),
    new THREE.Vector2(0, 2.0),
  ];
  const bottleBody = new THREE.Mesh(new THREE.LatheGeometry(bottlePts, 36), bottleGlassMat);
  bottleBody.castShadow = true;
  bottleBody.receiveShadow = true;
  bottleGroup.add(bottleBody);

  const bottleLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.343, 0.343, 0.74, 36, 1, true), canLabelMat);
  bottleLabel.position.y = 0.56;
  bottleLabel.rotation.y = Math.PI * 0.5;
  bottleGroup.add(bottleLabel);

  const bottleMouth = new THREE.Mesh(
    new THREE.CircleGeometry(0.106, 20),
    new THREE.MeshBasicMaterial({ color: 0x0a0c0d })
  );
  bottleMouth.rotation.x = -Math.PI / 2;
  bottleMouth.position.y = 2.042;
  bottleGroup.add(bottleMouth);

  bottleGroup.visible = false;
  group.add(bottleGroup);

  // 5. Classic wide short vermouth tumbler (vaso bajo ancho) with ice, orange slice & olive on a toothpick
  const vermutGroup = new THREE.Group();
  const vermutGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.3,
    roughness: 0.06,
    clearcoat: 1.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const vermutBaseGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.43, 0.1, 32),
    vermutGlassMat
  );
  vermutBaseGlass.position.y = 0.05;
  vermutBaseGlass.renderOrder = 3;
  vermutGroup.add(vermutBaseGlass);

  const vermutGlassWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.44, 1.02, 32, 1, true),
    vermutGlassMat
  );
  vermutGlassWall.position.y = 0.53;
  vermutGlassWall.castShadow = true;
  vermutGlassWall.renderOrder = 3;
  vermutGroup.add(vermutGlassWall);

  const vermutLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.495, 0.425, 0.68, 30),
    new THREE.MeshPhysicalMaterial({
      color: 0x7c160c,
      transparent: true,
      opacity: 0.78,
      roughness: 0.1,
      clearcoat: 0.6,
    })
  );
  vermutLiquid.position.y = 0.44;
  vermutLiquid.renderOrder = 0;
  vermutGroup.add(vermutLiquid);

  // Large rounded ice cube inside the vermouth
  const vermutIce = new THREE.Mesh(iceGeo, iceMat);
  vermutIce.scale.setScalar(1.05);
  vermutIce.position.set(0.08, 0.62, 0.06);
  vermutIce.rotation.set(0.18, 0.45, -0.2);
  vermutIce.renderOrder = 1;
  vermutGroup.add(vermutIce);

  // Half-round orange slice tucked next to the ice inside the glass
  const orangeGroup = new THREE.Group();
  const orangeFlesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.032, 24, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xf59b23, roughness: 0.45 })
  );
  orangeFlesh.rotation.x = Math.PI / 2;
  orangeFlesh.renderOrder = 2;
  orangeGroup.add(orangeFlesh);

  const orangeRind = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.022, 8, 22, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xe66a0c, roughness: 0.5 })
  );
  orangeRind.renderOrder = 2;
  orangeGroup.add(orangeRind);
  orangeGroup.position.set(-0.2, 0.66, -0.05);
  orangeGroup.rotation.set(0.25, 0.55, 0.75);
  vermutGroup.add(orangeGroup);

  // Wooden toothpick + green olive skewered across the top rim
  const pickGroup = new THREE.Group();
  const toothpick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.96, 8),
    new THREE.MeshStandardMaterial({ color: 0xd8b98a, roughness: 0.65 })
  );
  toothpick.renderOrder = 2;
  pickGroup.add(toothpick);

  const olive = new THREE.Mesh(
    new THREE.SphereGeometry(0.086, 16, 14),
    new THREE.MeshStandardMaterial({ color: 0x6b8e2e, roughness: 0.35 })
  );
  olive.scale.set(1.0, 1.28, 1.0);
  olive.position.y = 0.04;
  olive.renderOrder = 2;
  pickGroup.add(olive);

  const pimiento = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.4 })
  );
  pimiento.position.y = 0.14;
  pimiento.renderOrder = 2;
  pickGroup.add(pimiento);

  pickGroup.position.set(0.14, 0.94, 0.06);
  pickGroup.rotation.z = -0.78;
  vermutGroup.add(pickGroup);

  vermutGroup.visible = false;
  group.add(vermutGroup);

  // 6. Juicy pincho de tortilla on a small white plate (Nou Pinet style)
  const tortillaGroup = new THREE.Group();
  const tortPlatePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.68, 0),
    new THREE.Vector2(1.04, 0.08),
    new THREE.Vector2(TORTILLA_R, 0.14),
    new THREE.Vector2(TORTILLA_R - 0.05, 0.15),
    new THREE.Vector2(0.68, 0.05),
    new THREE.Vector2(0, 0.05),
  ];
  const tortPlate = new THREE.Mesh(new THREE.LatheGeometry(tortPlatePts, 36), porcelainMat);
  tortPlate.castShadow = true;
  tortPlate.receiveShadow = true;
  tortillaGroup.add(tortPlate);

  // Procedural golden-toasted tortilla crust texture
  const tortCanvas = document.createElement('canvas');
  tortCanvas.width = 128;
  tortCanvas.height = 128;
  const tctx = tortCanvas.getContext('2d');
  tctx.fillStyle = '#e2b13c';
  tctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 45; i++) {
    tctx.fillStyle = i % 3 === 0 ? 'rgba(165, 108, 22, 0.22)' : 'rgba(248, 214, 104, 0.25)';
    tctx.beginPath();
    tctx.arc(Math.random() * 128, Math.random() * 128, 4 + Math.random() * 12, 0, Math.PI * 2);
    tctx.fill();
  }
  const tortTex = new THREE.CanvasTexture(tortCanvas);
  tortTex.colorSpace = THREE.SRGBColorSpace;

  const wedgeShape = new THREE.Shape();
  const wr = 0.92;
  const wa = 0.58; // ~66 deg wedge
  wedgeShape.moveTo(0, 0);
  wedgeShape.lineTo(Math.cos(-wa) * wr, Math.sin(-wa) * wr);
  wedgeShape.absarc(0, 0, wr, -wa, wa, false);
  wedgeShape.lineTo(0, 0);
  const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.055,
    bevelSegments: 6,
    curveSegments: 20,
  });
  wedgeGeo.rotateX(-Math.PI / 2);

  const wedgeMat = new THREE.MeshStandardMaterial({ map: tortTex, roughness: 0.62 });
  const wedgeMesh = new THREE.Mesh(wedgeGeo, wedgeMat);
  wedgeMesh.position.set(-0.42, 0.105, 0.08);
  wedgeMesh.rotation.y = 0.15;
  wedgeMesh.castShadow = true;
  wedgeMesh.receiveShadow = true;
  tortillaGroup.add(wedgeMesh);

  // Glossy oozing runny egg puddle + potato & green pepper chunks at the cut edge
  const oozeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe69514,
    roughness: 0.1,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
  });
  const oozeShape = new THREE.Shape();
  oozeShape.absellipse(0, 0, 0.36, 0.22, 0, Math.PI * 2, false, 0);
  const oozeGeo = new THREE.ExtrudeGeometry(oozeShape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  oozeGeo.rotateX(-Math.PI / 2);
  const oozeMesh = new THREE.Mesh(oozeGeo, oozeMat);
  oozeMesh.position.set(0.06, 0.055, 0.26);
  oozeMesh.rotation.y = -0.3;
  tortillaGroup.add(oozeMesh);

  const potatoMat = new THREE.MeshStandardMaterial({ color: 0xf4d26a, roughness: 0.45 });
  const pepperMat = new THREE.MeshStandardMaterial({ color: 0x5d8f2f, roughness: 0.5 });
  const chunkOffsets = [
    [0.02, 0.11, 0.22, 0.065],
    [-0.12, 0.12, 0.28, 0.055],
    [0.14, 0.10, 0.16, 0.06],
    [-0.04, 0.135, 0.14, 0.05],
  ];
  chunkOffsets.forEach(([cx, cy, cz, cr], idx) => {
    const chunk = new THREE.Mesh(
      new THREE.BoxGeometry(cr * 1.4, cr * 0.7, cr),
      idx === 2 ? pepperMat : potatoMat
    );
    chunk.position.set(cx, cy, cz);
    chunk.rotation.set(0.3 * idx, 0.6 * idx, 0.2);
    tortillaGroup.add(chunk);
  });

  const piparra = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.012, 0.42, 8),
    new THREE.MeshStandardMaterial({ color: 0x6f8426, roughness: 0.4 })
  );
  piparra.position.set(-0.26, 0.11, -0.44);
  piparra.rotation.set(0.06, 0.35, Math.PI / 2);
  tortillaGroup.add(piparra);

  tortillaGroup.visible = false;
  group.add(tortillaGroup);

  return {
    group,
    setStyle(styleType, liquidHex, foamHex, itemId = '') {
      tallGroup.visible = styleType === 'tall';
      espressoGroup.visible = styleType === 'espresso';
      canGroup.visible = styleType === 'can';
      bottleGroup.visible = styleType === 'bottle';
      vermutGroup.visible = styleType === 'vermut';
      tortillaGroup.visible = styleType === 'tortilla';
      if (styleType === 'bottle') {
        bottleGroup.scale.setScalar(itemId === 'quinto' ? 0.82 : 1.0);
      }
      liquid.material.color.setHex(liquidHex);
      foam.material.color.setHex(foamHex);
      const hasIce = styleType === 'tall' && (itemId === 'tiempo' || itemId === 'hielo');
      saucerMesh.visible = !hasIce;
      tallGroup.position.y = hasIce ? -0.05 : 0;
      iceGroup.visible = hasIce;
      spoonMesh.visible = !hasIce;
      liquid.material.transparent = false;
      liquid.material.opacity = 1.0;
      liquid.material.needsUpdate = true;
      foam.material.transparent = hasIce;
      foam.material.opacity = hasIce ? 0.32 : 1.0;
      foam.material.needsUpdate = true;
    },
  };
}
