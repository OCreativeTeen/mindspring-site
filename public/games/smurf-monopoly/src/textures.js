import * as THREE from 'three';

/**
 * Procedural PBR textures for Pixar-style tactile surfaces (zero external downloads, fast on mobile)
 */
const cache = {};

export function getFabricBumpTexture() {
  if (cache.fabricBump) return cache.fabricBump;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  // Subtle knitted stitch weave
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const v = ((x + y) % 8 === 0) ? 165 : 100;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  cache.fabricBump = tex;
  return tex;
}

export function getGrassTexture() {
  if (cache.grass) return cache.grass;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4ea843';
  ctx.fillRect(0, 0, 512, 512);

  // Soft painterly Pixar meadow patches
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 6 + Math.random() * 24;
    const hue = 96 + Math.random() * 26;
    const light = 36 + Math.random() * 18;
    ctx.fillStyle = `hsla(${hue}, 52%, ${light}%, 0.25)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tiny grass blades
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(130, 215, 95, 0.35)' : 'rgba(38, 102, 42, 0.28)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y - 5 - Math.random() * 5);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  cache.grass = tex;
  return tex;
}

export function getGlowSpriteTexture(innerColor = '#ffffff', midColor = '#ffe082', outerColor = 'rgba(255,180,0,0)') {
  const key = `glow_${innerColor}_${midColor}`;
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.32, midColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache[key] = tex;
  return tex;
}

export function getWoodTexture() {
  if (cache.wood) return cache.wood;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#795548';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(62,39,35,0.28)' : 'rgba(141,110,99,0.22)';
    ctx.fillRect(0, y, 128, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  cache.wood = tex;
  return tex;
}

export function getHairBumpTexture() {
  if (cache.hairBump) return cache.hairBump;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 3) {
    const v = 90 + Math.floor(Math.random() * 80);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 2, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  cache.hairBump = tex;
  return tex;
}

export function getPixarEyeTexture(irisColor = '#1e78c8') {
  const key = `eye_${irisColor}`;
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');

  // Soft white sclera with gentle shading
  const bg = ctx.createRadialGradient(64, 64, 15, 64, 64, 64);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(0.8, '#f0f4f8');
  bg.addColorStop(1, '#cfd8dc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 128);

  // Colored iris
  const iris = ctx.createRadialGradient(64, 64, 6, 64, 64, 30);
  iris.addColorStop(0, '#0a2540');
  iris.addColorStop(0.55, irisColor);
  iris.addColorStop(0.88, '#0d3b66');
  iris.addColorStop(1, '#081c30');
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(64, 64, 30, 0, Math.PI * 2);
  ctx.fill();

  // Deep black pupil
  ctx.fillStyle = '#070b12';
  ctx.beginPath();
  ctx.arc(64, 64, 15, 0, Math.PI * 2);
  ctx.fill();

  // Dual Pixar specular catchlights
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.beginPath();
  ctx.arc(54, 52, 8.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(76, 73, 4.2, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache[key] = tex;
  return tex;
}
