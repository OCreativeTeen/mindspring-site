import * as THREE from 'three';
import { BOARD_TILES, getTilePosition } from './boardData.js';
import {
  getFabricBumpTexture,
  getGrassTexture,
  getGlowSpriteTexture,
  getWoodTexture,
  getHairBumpTexture,
  getPixarEyeTexture
} from './textures.js';

const SMURF_BLUE = 0x2299f8;

function stdMat(color, roughness = 0.55, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function smurfSkinMat() {
  return new THREE.MeshPhysicalMaterial({
    color: SMURF_BLUE,
    roughness: 0.44,
    metalness: 0.0,
    sheen: 0.5,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0x90d8ff),
    clearcoat: 0.06,
    clearcoatRoughness: 0.6
  });
}

function fabricMat(color) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.86,
    metalness: 0.0,
    bumpMap: getFabricBumpTexture(),
    bumpScale: 0.02,
    sheen: 0.65,
    sheenRoughness: 0.75,
    sheenColor: new THREE.Color(0xffffff)
  });
}

function hairMat(color) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.42,
    metalness: 0.05,
    bumpMap: getHairBumpTexture(),
    bumpScale: 0.018,
    sheen: 0.75,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(0xfff3b0)
  });
}

function eyeMat(irisHex = '#1e78c8') {
  return new THREE.MeshPhysicalMaterial({
    map: getPixarEyeTexture(irisHex),
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05
  });
}

/**
 * Create a Pixar-style sculpted Smurf Phrygian Hat with knitted cloth texture & rolled cuff
 */
function createSmurfHat(hatColor, droopy = false) {
  const hat = new THREE.Group();
  const hMat = fabricMat(hatColor);

  // Thick rolled brim cuff
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.072, 12, 24), hMat);
  cuff.rotation.x = Math.PI / 2;
  cuff.scale.set(1.02, 1.08, 0.95);
  cuff.castShadow = true;
  hat.add(cuff);

  // Main domed crown
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), hMat);
  crown.scale.set(1.0, 1.15, 1.05);
  crown.position.set(0, 0.16, -0.02);
  crown.castShadow = true;
  hat.add(crown);

  // Iconic curved bulbous top pouch leaning forward/sideways like in the Pixar movies
  const curveNeck = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.24, 10, 16), hMat);
  curveNeck.position.set(0.02, 0.38, -0.05);
  curveNeck.rotation.x = 0.55;
  curveNeck.rotation.z = -0.14;
  curveNeck.castShadow = true;
  hat.add(curveNeck);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), hMat);
  bulb.scale.set(1.05, 0.88, 1.25);
  bulb.position.set(0.05, 0.48, 0.08);
  bulb.castShadow = true;
  hat.add(bulb);

  if (droopy) {
    hat.scale.set(1.14, 1.12, 1.14);
    hat.rotation.z = 0.16;
    hat.rotation.x = 0.14;
  }

  return hat;
}

/**
 * Create a Pixar-quality 3D Smurf character inspired by Smurfs: The Lost Village
 */
export function createSmurfModel(charConfig) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skin = smurfSkinMat();
  const pants = fabricMat(charConfig.pantsColor ?? 0xf9fafb);
  const darkMouthMat = stdMat(0x2a0c14, 0.6);
  const tongueMat = stdMat(0xe55365, 0.4);
  const browMat = stdMat(charConfig.role === 'papa' ? 0xf5f5f5 : 0x162238, 0.7);

  // Subtle glowing ownership ring at feet
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.57, 32),
    new THREE.MeshBasicMaterial({
      color: charConfig.color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.82
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.025;
  root.add(ring);

  // Legs
  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.18, 8, 12), pants);
  leftLeg.position.set(-0.135, 0.24, 0);
  leftLeg.castShadow = true;
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.18, 8, 12), pants);
  rightLeg.position.set(0.135, 0.24, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(rightLeg);

  // Chunky cartoon shoes
  const shoeMat = charConfig.role === 'smurfette' ? stdMat(0xffffff, 0.25) : pants;
  const leftShoe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), shoeMat);
  leftShoe.scale.set(0.95, 0.68, 1.42);
  leftShoe.position.set(-0.135, 0.095, 0.07);
  leftShoe.castShadow = true;
  bodyGroup.add(leftShoe);

  const rightShoe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), shoeMat);
  rightShoe.scale.set(0.95, 0.68, 1.42);
  rightShoe.position.set(0.135, 0.095, 0.07);
  rightShoe.castShadow = true;
  bodyGroup.add(rightShoe);

  // Torso
  if (charConfig.role === 'smurfette') {
    const dress = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.56, 20), fabricMat(0xffffff));
    dress.position.y = 0.56;
    dress.castShadow = true;
    bodyGroup.add(dress);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.14, 12), skin);
    neck.position.y = 0.84;
    bodyGroup.add(neck);
  } else {
    const pantsBase = new THREE.Mesh(new THREE.SphereGeometry(0.255, 18, 16), pants);
    pantsBase.scale.set(1.0, 0.88, 0.96);
    pantsBase.position.y = 0.44;
    pantsBase.castShadow = true;
    bodyGroup.add(pantsBase);

    const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.205, 0.2, 10, 16), skin);
    chest.scale.set(1.0, 1.0, 0.92);
    chest.position.y = 0.69;
    chest.castShadow = true;
    bodyGroup.add(chest);
  }

  // Cute round Smurf tail
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), skin);
  tail.position.set(0, 0.42, -0.25);
  bodyGroup.add(tail);

  // Sculpted Arms + Rounded Hands
  const armThick = charConfig.role === 'hefty' ? 0.088 : 0.072;
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24, 0.77, 0.02);
  const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(armThick, 0.24, 8, 10), skin);
  lUpper.position.set(-0.07, -0.14, 0.02);
  lUpper.rotation.z = -0.35;
  lUpper.castShadow = true;
  leftArm.add(lUpper);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), skin);
  lHand.position.set(-0.14, -0.29, 0.05);
  leftArm.add(lHand);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.24, 0.77, 0.02);
  const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(armThick, 0.24, 8, 10), skin);
  rUpper.position.set(0.07, -0.14, 0.02);
  rUpper.rotation.z = 0.35;
  rUpper.castShadow = true;
  rightArm.add(rUpper);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), skin);
  rHand.position.set(0.14, -0.29, 0.05);
  rightArm.add(rHand);
  bodyGroup.add(rightArm);

  // Sculpted Head + Chubby Cheeks
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.07, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.315, 24, 22), skin);
  head.scale.set(1.05, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Soft chubby cheeks
  const cheekGeo = new THREE.SphereGeometry(0.11, 12, 10);
  const cheekL = new THREE.Mesh(cheekGeo, skin);
  cheekL.position.set(-0.18, -0.06, 0.21);
  headGroup.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, skin);
  cheekR.position.set(0.18, -0.06, 0.21);
  headGroup.add(cheekR);

  // Sculpted Ears
  const earGeo = new THREE.SphereGeometry(0.095, 12, 10);
  const earL = new THREE.Mesh(earGeo, skin);
  earL.scale.set(0.55, 1.15, 0.85);
  earL.position.set(-0.33, -0.02, -0.02);
  earL.rotation.z = 0.2;
  headGroup.add(earL);

  const earR = new THREE.Mesh(earGeo, skin);
  earR.scale.set(0.55, 1.15, 0.85);
  earR.position.set(0.33, -0.02, -0.02);
  earR.rotation.z = -0.2;
  headGroup.add(earR);

  // Large Pixar Expressive Glossy Eyes (slightly touching in the middle just like the refs!)
  const irisColor = charConfig.role === 'smurfette' ? '#0097a7' : '#1565c0';
  const pEyeMat = eyeMat(irisColor);
  const eyeGeo = new THREE.SphereGeometry(0.092, 18, 16);

  const eyeL = new THREE.Mesh(eyeGeo, pEyeMat);
  eyeL.scale.set(0.92, 1.2, 0.65);
  eyeL.position.set(-0.082, 0.065, 0.255);
  eyeL.rotation.y = -Math.PI / 2;
  headGroup.add(eyeL);

  const eyeR = new THREE.Mesh(eyeGeo, pEyeMat);
  eyeR.scale.set(0.92, 1.2, 0.65);
  eyeR.position.set(0.082, 0.065, 0.255);
  eyeR.rotation.y = -Math.PI / 2;
  headGroup.add(eyeR);

  // Expressive Eyebrows
  const browGeo = new THREE.CapsuleGeometry(0.024, 0.085, 6, 8);
  const browL = new THREE.Mesh(browGeo, browMat);
  browL.rotation.z = Math.PI / 2 - 0.16;
  browL.position.set(-0.1, 0.20, 0.265);
  headGroup.add(browL);

  const browR = new THREE.Mesh(browGeo, browMat);
  browR.rotation.z = Math.PI / 2 + 0.16;
  browR.position.set(0.1, 0.20, 0.265);
  headGroup.add(browR);

  // Iconic Big Bulbous Pixar Smurf Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), skin);
  nose.scale.set(1.12, 0.88, 1.22);
  nose.position.set(0, -0.02, 0.325);
  nose.castShadow = true;
  headGroup.add(nose);

  // Cute Smiling Mouth (for non-bearded Smurfs)
  if (charConfig.role !== 'papa') {
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), darkMouthMat);
    mouth.scale.set(1.25, 0.55, 0.45);
    mouth.position.set(0, -0.155, 0.265);
    headGroup.add(mouth);

    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), tongueMat);
    tongue.scale.set(1.2, 0.45, 0.5);
    tongue.position.set(0, -0.17, 0.28);
    headGroup.add(tongue);
  }

  // Sculpted Phrygian Hat
  const hat = createSmurfHat(charConfig.hatColor ?? 0xf9fafb, charConfig.role === 'clumsy');
  hat.position.set(0, charConfig.role === 'clumsy' ? 0.18 : 0.21, -0.01);
  headGroup.add(hat);

  // Role-specific Pixar details matching reference images!
  if (charConfig.role === 'papa') {
    // Plush white full beard & curved thick mustache (Ref 2 & 3)
    const beardMat = hairMat(0xfafafa);
    const beardMain = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 16), beardMat);
    beardMain.scale.set(1.18, 0.92, 0.85);
    beardMain.position.set(0, -0.16, 0.14);
    beardMain.castShadow = true;
    headGroup.add(beardMain);

    const mustacheL = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.12, 8, 10), beardMat);
    mustacheL.rotation.z = Math.PI / 2 + 0.18;
    mustacheL.position.set(-0.095, -0.09, 0.285);
    headGroup.add(mustacheL);

    const mustacheR = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.12, 8, 10), beardMat);
    mustacheR.rotation.z = Math.PI / 2 - 0.18;
    mustacheR.position.set(0.095, -0.09, 0.285);
    headGroup.add(mustacheR);
  } else if (charConfig.role === 'smurfette') {
    // Sweeping golden blonde bangs + long silky flowing hair + eyelashes (Ref 5 & 6)
    const goldHair = hairMat(0xffd23f);

    // Sweeping front bang wave under hat brim
    const bangs = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.34, 10, 14), goldHair);
    bangs.rotation.z = Math.PI / 2 - 0.18;
    bangs.position.set(0.02, 0.21, 0.22);
    bangs.scale.set(0.85, 1.0, 0.78);
    bangs.castShadow = true;
    headGroup.add(bangs);

    // Flowing back hair volume
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 16), goldHair);
    hairBack.scale.set(1.08, 1.35, 0.92);
    hairBack.position.set(0, -0.08, -0.15);
    hairBack.castShadow = true;
    headGroup.add(hairBack);

    // Side golden locks cascading over shoulders
    const lockGeo = new THREE.CapsuleGeometry(0.115, 0.44, 10, 12);
    const lockL = new THREE.Mesh(lockGeo, goldHair);
    lockL.position.set(-0.29, -0.22, 0.02);
    lockL.rotation.z = 0.18;
    headGroup.add(lockL);

    const lockR = new THREE.Mesh(lockGeo, goldHair);
    lockR.position.set(0.29, -0.22, 0.02);
    lockR.rotation.z = -0.18;
    headGroup.add(lockR);

    // Cute black eyelashes
    const lashMat = stdMat(0x111111, 0.3);
    const lashGeo = new THREE.BoxGeometry(0.055, 0.014, 0.014);
    const lashL = new THREE.Mesh(lashGeo, lashMat);
    lashL.position.set(-0.17, 0.11, 0.29);
    lashL.rotation.z = -0.45;
    headGroup.add(lashL);

    const lashR = new THREE.Mesh(lashGeo, lashMat);
    lashR.position.set(0.17, 0.11, 0.29);
    lashR.rotation.z = 0.45;
    headGroup.add(lashR);
  } else if (charConfig.role === 'brainy') {
    // Iconic oversized connected black glasses (Ref 1 & 4)
    const frameMat = stdMat(0x141414, 0.2, 0.45);
    const rimGeo = new THREE.TorusGeometry(0.135, 0.022, 10, 24);

    const rimL = new THREE.Mesh(rimGeo, frameMat);
    rimL.position.set(-0.115, 0.065, 0.305);
    rimL.rotation.y = -0.18;
    headGroup.add(rimL);

    const rimR = new THREE.Mesh(rimGeo, frameMat);
    rimR.position.set(0.115, 0.065, 0.305);
    rimR.rotation.y = 0.18;
    headGroup.add(rimR);
  } else if (charConfig.role === 'hefty') {
    // Red athletic headband + red heart badge on arm
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.032, 10, 24), fabricMat(0xe53935));
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.18, 0);
    headGroup.add(band);

    const heartDot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), stdMat(0xe53935, 0.4));
    heartDot.position.set(-0.09, -0.1, 0.08);
    leftArm.add(heartDot);
  }

  // Magic Shield Bubble
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 24, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x4fc3f7,
      emissive: 0x0288d1,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.26,
      roughness: 0.08,
      clearcoat: 1.0
    })
  );
  shieldMesh.position.y = 0.85;
  shieldMesh.visible = false;
  root.add(shieldMesh);

  root.userData = {
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    shieldMesh,
    ring
  };
  return root;
}

/**
 * Create Pixar-style 3D Gargamel (格格巫) matching Ref 7 (giant red shoes, black wool robe, big nose, toothy grin)
 */
export function createGargamelModel() {
  const group = new THREE.Group();
  const robeMat = fabricMat(0x1b1720);
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0bfa0,
    roughness: 0.5,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xffd8c2)
  });
  const hairDark = stdMat(0x181518, 0.85);
  const redShoeMat = stdMat(0xc62828, 0.35);

  // Giant bright-red cartoon shoes (Ref 7!)
  const shoeGeo = new THREE.SphereGeometry(0.26, 14, 12);
  const shoeL = new THREE.Mesh(shoeGeo, redShoeMat);
  shoeL.scale.set(1.0, 0.65, 1.55);
  shoeL.position.set(-0.26, 0.16, 0.16);
  shoeL.castShadow = true;
  group.add(shoeL);

  const shoeR = new THREE.Mesh(shoeGeo, redShoeMat);
  shoeR.scale.set(1.0, 0.65, 1.55);
  shoeR.position.set(0.26, 0.16, 0.16);
  shoeR.castShadow = true;
  group.add(shoeR);

  // Ragged black wool robe
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 1.55, 16), robeMat);
  robe.position.y = 0.96;
  robe.castShadow = true;
  group.add(robe);

  // Thick folded cowl collar
  const cowl = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.11, 10, 20), robeMat);
  cowl.rotation.x = Math.PI / 2 + 0.2;
  cowl.position.set(0, 1.68, 0.04);
  group.add(cowl);

  // Big bald head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 16), skinMat);
  head.scale.set(0.95, 1.15, 0.98);
  head.position.set(0, 2.02, 0.14);
  head.castShadow = true;
  group.add(head);

  // Big ears
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), skinMat);
  earL.position.set(-0.34, 2.02, 0.1);
  group.add(earL);
  const earR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), skinMat);
  earR.position.set(0.34, 2.02, 0.1);
  group.add(earR);

  // Shaggy dark side hair tufts
  const tuftL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), hairDark);
  tuftL.scale.set(0.8, 1.2, 1.1);
  tuftL.position.set(-0.3, 2.18, 0.06);
  group.add(tuftL);
  const tuftR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), hairDark);
  tuftR.scale.set(0.8, 1.2, 1.1);
  tuftR.position.set(0.3, 2.18, 0.06);
  group.add(tuftR);

  // Huge round pink bulbous nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), stdMat(0xe89c8a, 0.48));
  nose.scale.set(1.15, 0.95, 1.25);
  nose.position.set(0, 1.98, 0.48);
  group.add(nose);

  // Big expressive eyes + thick arched black eyebrows
  const gEyeMat = eyeMat('#6d4c41');
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), gEyeMat);
  eyeL.position.set(-0.11, 2.1, 0.41);
  eyeL.rotation.y = -Math.PI / 2;
  group.add(eyeL);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), gEyeMat);
  eyeR.position.set(0.11, 2.1, 0.41);
  eyeR.rotation.y = -Math.PI / 2;
  group.add(eyeR);

  const browGeo = new THREE.CapsuleGeometry(0.032, 0.14, 6, 8);
  const browL = new THREE.Mesh(browGeo, hairDark);
  browL.position.set(-0.12, 2.24, 0.42);
  browL.rotation.z = Math.PI / 2 - 0.35;
  group.add(browL);
  const browR = new THREE.Mesh(browGeo, hairDark);
  browR.position.set(0.12, 2.24, 0.42);
  browR.rotation.z = Math.PI / 2 + 0.35;
  group.add(browR);

  // Wide mischievous open grin + single tooth
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), stdMat(0x2a080c, 0.7));
  mouth.scale.set(1.25, 0.75, 0.4);
  mouth.position.set(0, 1.8, 0.42);
  group.add(mouth);

  const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.04), stdMat(0xffffff, 0.3));
  tooth.position.set(0.055, 1.84, 0.45);
  group.add(tooth);

  // Magic Staff with glowing purple crystal
  const staffGroup = new THREE.Group();
  staffGroup.position.set(0.54, 1.0, 0.25);
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.055, 2.1, 10),
    new THREE.MeshStandardMaterial({ map: getWoodTexture(), roughness: 0.85 })
  );
  stick.castShadow = true;
  staffGroup.add(stick);

  const orb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.19, 1),
    new THREE.MeshStandardMaterial({
      color: 0xd500f9,
      emissive: 0xaa00ff,
      emissiveIntensity: 1.5,
      roughness: 0.15
    })
  );
  orb.position.y = 1.15;
  staffGroup.add(orb);
  group.add(staffGroup);

  group.userData = { staffGroup, orb };
  return group;
}

/**
 * Create Pixar-style 3D Azrael the Cat (阿兹猫) matching Ref 7 (orange fur, white muzzle/chest, pink tongue, S-curve tail)
 */
export function createAzraelModel() {
  const group = new THREE.Group();
  const furMat = hairMat(0xdf6b1d);
  const whiteFur = hairMat(0xf8f8f8);
  const cEyeMat = eyeMat('#9ccc65');

  // Body
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.5, 10, 14), furMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.42, 0);
  body.castShadow = true;
  group.add(body);

  // White fluffy chest
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), whiteFur);
  chest.scale.set(0.95, 0.9, 0.8);
  chest.position.set(0, 0.38, 0.25);
  group.add(chest);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), furMat);
  head.scale.set(1.12, 0.96, 1.0);
  head.position.set(0, 0.64, 0.42);
  head.castShadow = true;
  group.add(head);

  // Wide white muzzle cheeks (Ref 7!)
  const muzzleL = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), whiteFur);
  muzzleL.scale.set(1.2, 0.85, 0.95);
  muzzleL.position.set(-0.11, 0.56, 0.58);
  group.add(muzzleL);

  const muzzleR = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), whiteFur);
  muzzleR.scale.set(1.2, 0.85, 0.95);
  muzzleR.position.set(0.11, 0.56, 0.58);
  group.add(muzzleR);

  // Black cat nose + cheeky pink tongue peeking out
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.055, 3), stdMat(0x1a1a1a, 0.3));
  nose.rotation.x = Math.PI;
  nose.position.set(0, 0.61, 0.71);
  group.add(nose);

  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), stdMat(0xe53935, 0.35));
  tongue.scale.set(1.0, 0.5, 1.3);
  tongue.position.set(-0.07, 0.52, 0.69);
  group.add(tongue);

  // Pointy cat ears (right ear notched!)
  const earGeo = new THREE.ConeGeometry(0.1, 0.26, 8);
  const earL = new THREE.Mesh(earGeo, furMat);
  earL.position.set(-0.18, 0.88, 0.4);
  earL.rotation.z = 0.25;
  group.add(earL);

  const earR = new THREE.Mesh(earGeo, furMat);
  earR.position.set(0.18, 0.86, 0.4);
  earR.rotation.z = -0.25;
  earR.scale.y = 0.82;
  group.add(earR);

  // Big sneaky yellow-green Pixar cat eyes
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), cEyeMat);
  eyeL.position.set(-0.095, 0.69, 0.63);
  eyeL.rotation.y = -Math.PI / 2;
  group.add(eyeL);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), cEyeMat);
  eyeR.position.set(0.095, 0.69, 0.63);
  eyeR.rotation.y = -Math.PI / 2;
  group.add(eyeR);

  // Black whiskers
  const whiskMat = stdMat(0x111111, 0.5);
  [-1, 1].forEach((side) => {
    for (let i = -1; i <= 1; i++) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.28, 4), whiskMat);
      w.rotation.z = Math.PI / 2 + i * 0.18 * side;
      w.position.set(side * 0.22, 0.57 + i * 0.025, 0.64);
      group.add(w);
    }
  });

  // Legs
  const pawGeo = new THREE.CapsuleGeometry(0.065, 0.24, 6, 8);
  [
    [-0.14, 0.19, 0.22],
    [0.14, 0.19, 0.22],
    [-0.14, 0.19, -0.22],
    [0.14, 0.19, -0.22]
  ].forEach(([x, y, z]) => {
    const paw = new THREE.Mesh(pawGeo, furMat);
    paw.position.set(x, y, z);
    paw.castShadow = true;
    group.add(paw);
  });

  // Tall graceful S-curved fluffy tail (Ref 7!)
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.45, -0.34),
    new THREE.Vector3(0, 0.78, -0.56),
    new THREE.Vector3(0, 1.15, -0.44),
    new THREE.Vector3(0, 1.32, -0.66)
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.068, 8, false), furMat);
  tail.castShadow = true;
  group.add(tail);

  group.userData = { tail };
  return group;
}

/**
 * Create a Pixar-style Mushroom House with warm windows that brighten at night
 */
export function createMushroomHouse(colorHex, level = 1, windowMaterialsRegistry = null) {
  const group = new THREE.Group();
  const scale = level === 1 ? 0.85 : level === 2 ? 1.05 : 1.26;

  // Slightly tapered sculpted stalk
  const stalk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.45, 0.66, 18),
    fabricMat(0xfff4dc)
  );
  stalk.position.y = 0.33;
  stalk.castShadow = true;
  stalk.receiveShadow = true;
  group.add(stalk);

  // Glossy fairy-tale mushroom cap
  const capMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.36,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35
  });
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    capMat
  );
  cap.position.y = 0.58;
  cap.castShadow = true;
  group.add(cap);

  // Cream underside gill rim
  const gills = new THREE.Mesh(new THREE.CircleGeometry(0.63, 20), stdMat(0xf5e6c8, 0.8));
  gills.rotation.x = Math.PI / 2;
  gills.position.y = 0.59;
  group.add(gills);

  // Raised cream mushroom spots
  const spotMat = stdMat(0xfffdf5, 0.45);
  [
    [0.33, 0.94, 0.25, 0.11],
    [-0.32, 0.97, 0.21, 0.1],
    [0.04, 1.12, -0.28, 0.12],
    [-0.3, 0.86, -0.33, 0.09],
    [0.36, 0.83, -0.22, 0.1]
  ].forEach(([sx, sy, sz, sr]) => {
    const spot = new THREE.Mesh(new THREE.SphereGeometry(sr, 12, 10), spotMat);
    spot.scale.set(1, 0.65, 1);
    spot.position.set(sx, sy, sz);
    group.add(spot);
  });

  // Arched wooden door + gold doorknob
  const woodMat = new THREE.MeshStandardMaterial({ map: getWoodTexture(), roughness: 0.75 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.32, 0.08), woodMat);
  door.position.set(0, 0.17, 0.39);
  group.add(door);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), stdMat(0xffd54f, 0.2, 0.8));
  knob.position.set(0.06, 0.17, 0.44);
  group.add(knob);

  // Warm glowing fairy-tale windows (reacts to night cycle!)
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffe57f,
    emissive: 0xffa726,
    emissiveIntensity: 0.45,
    roughness: 0.2
  });
  if (windowMaterialsRegistry) windowMaterialsRegistry.push(winMat);

  const win1 = new THREE.Mesh(new THREE.CircleGeometry(0.095, 14), winMat);
  win1.position.set(0.27, 0.37, 0.31);
  win1.rotation.y = 0.72;
  group.add(win1);

  const win2 = new THREE.Mesh(new THREE.CircleGeometry(0.095, 14), winMat);
  win2.position.set(-0.27, 0.37, 0.31);
  win2.rotation.y = -0.72;
  group.add(win2);

  if (level >= 2) {
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.38, 10), stdMat(0xa1887f, 0.85));
    chimney.position.set(0.27, 1.06, 0);
    group.add(chimney);
  }

  if (level >= 3) {
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.17, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffd54f,
        emissive: 0xffa000,
        emissiveIntensity: 0.9,
        metalness: 0.55,
        roughness: 0.2
      })
    );
    star.position.y = 1.36;
    group.add(star);
  }

  group.scale.setScalar(scale);
  return group;
}

/**
 * Create a charming fairy-tale Village Streetlamp (路灯) that lights up at night!
 */
export function createStreetlamp(x, z) {
  const group = new THREE.Group();
  const ironMat = stdMat(0x2c353d, 0.45, 0.65);

  // Curved iron/wood post
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 2.15, 10), ironMat);
  post.position.y = 1.07;
  post.castShadow = true;
  group.add(post);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.2, 10), ironMat);
  base.position.y = 0.1;
  group.add(base);

  // Curved top arm
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.07, 0.07), ironMat);
  arm.position.set(0.2, 2.12, 0);
  group.add(arm);

  // Lantern cap
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 6), ironMat);
  roof.position.set(0.38, 2.02, 0);
  group.add(roof);

  // Glowing glass bulb
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e1,
    emissive: 0xffb300,
    emissiveIntensity: 0.1,
    roughness: 0.15
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), bulbMat);
  bulb.position.set(0.38, 1.84, 0);
  group.add(bulb);

  // Soft additive warm glow halo sprite
  const haloMat = new THREE.SpriteMaterial({
    map: getGlowSpriteTexture('#fffde7', 'rgba(255, 200, 70, 0.65)', 'rgba(255, 140, 0, 0)'),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const halo = new THREE.Sprite(haloMat);
  halo.position.set(0.38, 1.84, 0);
  halo.scale.set(2.2, 2.2, 1);
  group.add(halo);

  // Real warm PointLight for night illumination
  const light = new THREE.PointLight(0xffb74d, 0, 9.5, 1.6);
  light.position.set(0.38, 1.75, 0);
  group.add(light);

  group.position.set(x, 0, z);
  group.userData = { bulbMat, haloMat, light };
  return group;
}

/**
 * Create a lush Pixar-style rounded storybook tree (soft clustered foliage blobs)
 */
function createPixarTree(x, z, scale = 1) {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ map: getWoodTexture(), roughness: 0.88 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.35, 10), trunkMat);
  trunk.position.y = 0.67;
  trunk.castShadow = true;
  tree.add(trunk);

  const leafColors = [0x2e8b3c, 0x3fa34d, 0x52b755, 0x2a7a36];
  const clusters = [
    [0, 1.85, 0, 0.92, 0],
    [-0.55, 1.55, 0.25, 0.68, 1],
    [0.55, 1.58, -0.18, 0.7, 2],
    [0.12, 1.5, 0.55, 0.64, 3],
    [-0.1, 2.38, -0.05, 0.66, 2]
  ];
  clusters.forEach(([cx, cy, cz, r, ci]) => {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(r, 14, 12),
      new THREE.MeshPhysicalMaterial({
        color: leafColors[ci],
        roughness: 0.72,
        sheen: 0.35,
        sheenColor: new THREE.Color(0xa5e887)
      })
    );
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    puff.receiveShadow = true;
    tree.add(puff);
  });

  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  return tree;
}

/**
 * Create a cute collectible forest mushroom cluster for Forage tiles
 */
export function createForageMushroom(golden = false) {
  const group = new THREE.Group();
  const capColor = golden ? 0xffca28 : 0xff5252;
  const positions = [
    [0, 0, 0, 1.0],
    [-0.24, 0, 0.16, 0.68],
    [0.22, 0, -0.14, 0.72]
  ];

  positions.forEach(([x, y, z, sc]) => {
    const m = new THREE.Group();
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.24, 10), stdMat(0xfff8e1, 0.6));
    stalk.position.y = 0.12;
    m.add(stalk);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshPhysicalMaterial({
        color: capColor,
        emissive: golden ? 0xff8f00 : 0x550000,
        emissiveIntensity: golden ? 0.45 : 0.12,
        roughness: 0.3,
        clearcoat: 0.35
      })
    );
    cap.position.y = 0.22;
    cap.castShadow = true;
    m.add(cap);

    m.position.set(x, y, z);
    m.scale.setScalar(sc);
    group.add(m);
  });

  return group;
}

/**
 * Create a 3D Dice with crisp canvas pip faces (1..6)
 */
export function createDiceMesh() {
  const pipMap = {
    1: [[0.5, 0.5]],
    2: [[0.26, 0.26], [0.74, 0.74]],
    3: [[0.24, 0.24], [0.5, 0.5], [0.76, 0.76]],
    4: [[0.26, 0.26], [0.74, 0.26], [0.26, 0.74], [0.74, 0.74]],
    5: [[0.24, 0.24], [0.76, 0.24], [0.5, 0.5], [0.24, 0.76], [0.76, 0.76]],
    6: [[0.26, 0.22], [0.74, 0.22], [0.26, 0.5], [0.74, 0.5], [0.26, 0.78], [0.74, 0.78]]
  };

  function makeFaceMat(num) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#d7ccc8';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 120, 120);

    ctx.fillStyle = num === 1 || num === 4 ? '#e53935' : '#1e293b';
    for (const [px, py] of pipMap[num]) {
      ctx.beginPath();
      ctx.arc(px * 128, py * 128, num === 1 ? 18 : 12, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.25, clearcoat: 0.4 });
  }

  const materials = [
    makeFaceMat(3),
    makeFaceMat(4),
    makeFaceMat(1),
    makeFaceMat(6),
    makeFaceMat(2),
    makeFaceMat(5)
  ];

  const dice = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), materials);
  dice.castShadow = true;
  dice.position.set(0, 1.3, 0);
  return dice;
}

export const DICE_FACE_ROTATIONS = {
  1: new THREE.Euler(0, 0, 0),
  6: new THREE.Euler(Math.PI, 0, 0),
  2: new THREE.Euler(-Math.PI / 2, 0, 0),
  5: new THREE.Euler(Math.PI / 2, 0, 0),
  3: new THREE.Euler(0, 0, Math.PI / 2),
  4: new THREE.Euler(0, 0, -Math.PI / 2)
};

function createTileTexture(tile) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = tile.type === 'castle' || tile.type === 'ambush' ? '#2c1e36' : '#fbf7ea';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = tile.color;
  ctx.fillRect(0, 0, 256, 56);

  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);

  ctx.font = '72px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile.icon, 128, 122);

  ctx.fillStyle = tile.type === 'castle' || tile.type === 'ambush' ? '#fff3e0' : '#1e293b';
  ctx.font = 'bold 34px "Microsoft YaHei", "PingFang SC", sans-serif';
  ctx.fillText(tile.shortName, 128, 196);

  ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
  if (tile.type === 'property') {
    ctx.fillStyle = '#d35400';
    ctx.fillText(`${tile.price} 🍄`, 128, 232);
  } else if (tile.type === 'forage' || tile.type === 'feast') {
    ctx.fillStyle = '#1e8449';
    ctx.fillText('采摘蘑菇', 128, 232);
  } else if (tile.type === 'ambush' || tile.type === 'castle') {
    ctx.fillStyle = '#ff7675';
    ctx.fillText('危险伏击!', 128, 232);
  } else if (tile.type === 'start') {
    ctx.fillStyle = '#1e8449';
    ctx.fillText('+60 🍄', 128, 232);
  } else if (tile.type === 'cage') {
    ctx.fillStyle = '#5d6d7e';
    ctx.fillText('格格巫笼', 128, 232);
  } else {
    ctx.fillStyle = '#7d3c98';
    ctx.fillText('抽故事卡', 128, 232);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Build the Pixar-style 3D Smurf Village Board, Streetlamps, Wildflowers & Environment
 */
export function buildWorld(scene) {
  const world = {
    tileMeshes: [],
    forageProps: [],
    swayingTrees: [],
    clouds: [],
    streetlamps: [],
    windowMaterials: [],
    gargamelGuard: null,
    azraelGuard: null,
    waterMesh: null
  };

  // Textured lush green meadow island
  const grassMat = new THREE.MeshStandardMaterial({
    map: getGrassTexture(),
    roughness: 0.9,
    metalness: 0.0
  });
  const islandTop = new THREE.Mesh(new THREE.CylinderGeometry(15.0, 14.0, 1.0, 56), grassMat);
  islandTop.position.y = -0.52;
  islandTop.receiveShadow = true;
  scene.add(islandTop);

  const islandEarth = new THREE.Mesh(new THREE.CylinderGeometry(14.0, 9.6, 2.3, 36), stdMat(0x6d4c41, 0.94));
  islandEarth.position.y = -2.15;
  scene.add(islandEarth);

  // Sparkling animated Blue River
  const riverGeo = new THREE.PlaneGeometry(11.4, 2.0, 16, 4);
  const riverMat = new THREE.MeshPhysicalMaterial({
    color: 0x29b6f6,
    emissive: 0x0277bd,
    emissiveIntensity: 0.18,
    roughness: 0.12,
    metalness: 0.15,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1
  });
  const waterMesh = new THREE.Mesh(riverGeo, riverMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.rotation.z = 0.55;
  waterMesh.position.set(0, 0.025, 0.4);
  scene.add(waterMesh);
  world.waterMesh = waterMesh;

  // Textured Wooden Bridge with side railings
  const woodMat = new THREE.MeshStandardMaterial({ map: getWoodTexture(), roughness: 0.8 });
  const bridgeGroup = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 2.6), woodMat);
  deck.castShadow = true;
  bridgeGroup.add(deck);
  [-0.72, 0.72].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 2.6), woodMat);
    rail.position.set(rx, 0.24, 0);
    bridgeGroup.add(rail);
  });
  bridgeGroup.position.set(-1.3, 0.14, 1.2);
  bridgeGroup.rotation.y = 0.55;
  scene.add(bridgeGroup);

  // Centerpiece Giant Papa Smurf Village Mushroom Houses
  const centerHouse = createMushroomHouse(0xe53935, 3, world.windowMaterials);
  centerHouse.scale.setScalar(1.98);
  centerHouse.position.set(0, 0, -2.15);
  scene.add(centerHouse);

  const miniHut1 = createMushroomHouse(0x42a5f5, 1, world.windowMaterials);
  miniHut1.position.set(-3.15, 0, -2.45);
  miniHut1.rotation.y = 0.5;
  scene.add(miniHut1);

  const miniHut2 = createMushroomHouse(0xffca28, 2, world.windowMaterials);
  miniHut2.position.set(3.05, 0, 2.25);
  miniHut2.rotation.y = -0.8;
  scene.add(miniHut2);

  // Charming Village Streetlamps (路灯) around the board — automatically turn ON at night!
  const lampCoords = [
    [5.8, 5.8, -2.3],
    [-5.8, 5.8, -0.8],
    [-5.8, -5.8, 0.8],
    [5.8, -5.8, 2.3],
    [0.0, 4.4, -Math.PI / 2],
    [-4.3, 0.0, 0]
  ];
  lampCoords.forEach(([lx, lz, rotY]) => {
    const lamp = createStreetlamp(lx, lz);
    lamp.rotation.y = rotY;
    scene.add(lamp);
    world.streetlamps.push(lamp);
  });

  // Blooming colorful wildflowers scattered across the meadow
  const flowerColors = [0xff80ab, 0xffeb3b, 0xffffff, 0x80d8ff, 0xffab40];
  const flowerGeo = new THREE.SphereGeometry(0.08, 8, 6);
  for (let i = 0; i < 42; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = i < 20 ? 2.2 + Math.random() * 3.0 : 10.6 + Math.random() * 3.2;
    const f = new THREE.Mesh(flowerGeo, stdMat(flowerColors[i % flowerColors.length], 0.5));
    f.scale.set(1, 0.6, 1);
    f.position.set(Math.cos(a) * r, 0.06, Math.sin(a) * r);
    scene.add(f);
  }

  // Lush Pixar-style rounded trees
  const treeCoords = [
    [-4.2, 2.6, 0.92], [-3.8, -0.5, 0.82], [3.8, -1.6, 0.96], [2.4, -3.5, 0.85],
    [-11.3, 6.2, 1.25], [-11.6, -5.5, 1.3], [11.3, 6.4, 1.22], [11.5, 1.2, 1.12],
    [-6.2, -11.3, 1.3], [1.5, -11.6, 1.15], [-5.2, 11.5, 1.2], [5.8, 11.3, 1.25]
  ];
  treeCoords.forEach(([x, z, sc]) => {
    const t = createPixarTree(x, z, sc);
    scene.add(t);
    world.swayingTrees.push(t);
  });

  // Spooky Gargamel's Dark Stone Tower outside corner 18
  const towerGroup = new THREE.Group();
  const towerPos = getTilePosition(18);
  towerGroup.position.set(towerPos.x + 2.75, 0, towerPos.z - 2.65);

  const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.45, 3.7, 12), stdMat(0x3a3245, 0.9));
  towerBase.position.y = 1.85;
  towerBase.castShadow = true;
  towerGroup.add(towerBase);

  const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.48, 1.9, 12), stdMat(0x1f1629, 0.85));
  towerRoof.position.y = 4.55;
  towerRoof.castShadow = true;
  towerGroup.add(towerRoof);

  const towerWin = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.58, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xd500f9, emissive: 0xaa00ff, emissiveIntensity: 1.4 })
  );
  towerWin.position.set(-0.7, 2.45, 0.98);
  towerWin.rotation.y = -0.65;
  towerGroup.add(towerWin);
  scene.add(towerGroup);

  // Place Pixar Gargamel & Azrael lurking near Gargamel's Castle
  const gargamel = createGargamelModel();
  gargamel.position.set(towerPos.x + 1.55, 0, towerPos.z - 0.85);
  gargamel.rotation.y = -2.3;
  scene.add(gargamel);
  world.gargamelGuard = gargamel;

  const azrael = createAzraelModel();
  azrael.position.set(towerPos.x + 0.15, 0, towerPos.z - 1.8);
  azrael.rotation.y = -2.5;
  scene.add(azrael);
  world.azraelGuard = azrael;

  // Floating Puffy Clouds (tinted dynamically by Day/Sunset/Night!)
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  world.cloudMat = cloudMat;
  for (let i = 0; i < 7; i++) {
    const cloud = new THREE.Group();
    [[0, 0, 0, 1.3], [1.15, -0.1, 0.2, 0.95], [-1.05, -0.15, -0.1, 0.9], [0.4, 0.45, -0.2, 0.85]].forEach(
      ([cx, cy, cz, r]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), cloudMat);
        puff.position.set(cx, cy, cz);
        cloud.add(puff);
      }
    );
    const angle = (i / 7) * Math.PI * 2;
    cloud.position.set(Math.cos(angle) * 32, 13 + (i % 3) * 2.2, Math.sin(angle) * 32);
    cloud.userData = { angle, radius: 32 + (i % 3) * 3.5, speed: 0.02 + (i % 3) * 0.006 };
    scene.add(cloud);
    world.clouds.push(cloud);
  }

  // Create the 24 Board Tiles
  const tileGeo = new THREE.BoxGeometry(2.38, 0.28, 2.38);
  const sideMat = stdMat(0xd7ccc8, 0.78);

  BOARD_TILES.forEach((tile) => {
    const pos = getTilePosition(tile.index);
    const topTex = createTileTexture(tile);
    const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.52 });
    const mesh = new THREE.Mesh(tileGeo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
    mesh.position.set(pos.x, 0.14, pos.z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    mesh.userData = { tileIndex: tile.index };
    scene.add(mesh);
    world.tileMeshes.push(mesh);

    if (tile.type === 'forage' || tile.type === 'feast') {
      const mush = createForageMushroom(tile.index === 10 || tile.type === 'feast');
      mush.position.set(pos.x * 0.82, 0.28, pos.z * 0.82);
      scene.add(mush);
      world.forageProps.push(mush);
    }

    if (tile.type === 'cage') {
      const cage = new THREE.Group();
      const barMat = stdMat(0x546e7a, 0.4, 0.65);
      for (let b = 0; b < 4; b++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6), barMat);
        const a = (b / 4) * Math.PI * 2 + Math.PI / 4;
        bar.position.set(Math.cos(a) * 0.65, 0.5, Math.sin(a) * 0.65);
        cage.add(bar);
      }
      const topFrame = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.04, 6, 16), barMat);
      topFrame.rotation.x = Math.PI / 2;
      topFrame.position.y = 1.0;
      cage.add(topFrame);
      cage.position.set(pos.x - 0.55, 0.28, pos.z + 0.55);
      cage.scale.setScalar(0.65);
      scene.add(cage);
    }
  });

  return world;
}
