import * as THREE from 'three';
import { getGlowSpriteTexture } from './textures.js';

/**
 * Dynamic Pixar-style Day / Golden Sunset / Starry Night Celestial & Lighting System
 * Includes: Gradient Sky Dome, 3D Sun + Halo, 3D Moon + Halo, Twinkling Starfield,
 * Night Fireflies, Dynamic Shadows, and Automatic Village Streetlamps!
 */
export class SkySystem {
  constructor(scene, world, sunLight, hemiLight) {
    this.scene = scene;
    this.world = world;
    this.sunLight = sunLight;
    this.hemiLight = hemiLight;

    // 0.0..1.0 cycle: 0.22 sunrise, 0.42 bright day, 0.72 golden sunset, 0.94 starry night
    this.timeOfDay = 0.36; // Start in bright sunlit morning/day
    this.mode = 'auto'; // 'auto' | 'day' | 'sunset' | 'night'
    this.cycleSpeed = 1 / 85; // ~85 seconds per full day-night cycle

    this.buildSkyDome();
    this.buildSunAndMoon();
    this.buildStars();
    this.buildFireflies();
  }

  buildSkyDome() {
    const geo = new THREE.SphereGeometry(88, 32, 24);
    this.skyUniforms = {
      topColor: { value: new THREE.Color(0x2b8be6) },
      horizonColor: { value: new THREE.Color(0xa6e1ff) },
      bottomColor: { value: new THREE.Color(0x52a8e8) }
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = h >= 0.0
            ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55))
            : mix(horizonColor, bottomColor, pow(clamp(-h, 0.0, 1.0), 0.5));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.skyDome = new THREE.Mesh(geo, mat);
    this.scene.add(this.skyDome);
  }

  buildSunAndMoon() {
    // 3D Glowing Sun
    this.sunGroup = new THREE.Group();
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff7c2 })
    );
    this.sunGroup.add(sunDisc);

    const sunHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getGlowSpriteTexture('#ffffff', 'rgba(255, 224, 102, 0.85)', 'rgba(255, 160, 40, 0)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    sunHalo.scale.set(16, 16, 1);
    this.sunGroup.add(sunHalo);
    this.scene.add(this.sunGroup);

    // 3D Glowing Moon
    this.moonGroup = new THREE.Group();
    const moonDisc = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0xf4f7ff,
        emissive: 0xdbeafe,
        emissiveIntensity: 0.9,
        roughness: 0.85
      })
    );
    this.moonGroup.add(moonDisc);

    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getGlowSpriteTexture('#f8fbff', 'rgba(165, 210, 255, 0.55)', 'rgba(80, 130, 255, 0)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    moonHalo.scale.set(12, 12, 1);
    this.moonGroup.add(moonHalo);
    this.scene.add(this.moonGroup);
  }

  buildStars() {
    const count = 320;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.08 + Math.random() * 0.92); // Upper hemisphere
      const r = 74;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.95,
      map: getGlowSpriteTexture('#ffffff', 'rgba(210, 235, 255, 0.8)', 'rgba(255,255,255,0)'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.stars = new THREE.Points(geo, this.starMat);
    this.scene.add(this.stars);
  }

  buildFireflies() {
    this.fireflies = [];
    const flyMat = new THREE.SpriteMaterial({
      map: getGlowSpriteTexture('#fffde7', 'rgba(180, 255, 110, 0.8)', 'rgba(120, 255, 80, 0)'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.fireflyMat = flyMat;

    for (let i = 0; i < 24; i++) {
      const sprite = new THREE.Sprite(flyMat);
      sprite.scale.set(0.48, 0.48, 1);
      const a = Math.random() * Math.PI * 2;
      const r = 2.0 + Math.random() * 11.5;
      const baseY = 0.9 + Math.random() * 2.5;
      sprite.position.set(Math.cos(a) * r, baseY, Math.sin(a) * r);
      sprite.userData = { a, r, baseY, speed: 0.4 + Math.random() * 0.6, phase: Math.random() * Math.PI * 2 };
      this.scene.add(sprite);
      this.fireflies.push(sprite);
    }
  }

  cycleMode() {
    const order = ['auto', 'day', 'sunset', 'night'];
    const idx = (order.indexOf(this.mode) + 1) % order.length;
    this.mode = order[idx];
    return this.mode;
  }

  getModeLabel() {
    if (this.mode === 'day') return '☀️ 白天';
    if (this.mode === 'sunset') return '🌅 黄昏';
    if (this.mode === 'night') return '🌙 夜晚';
    // Auto mode shows current phase icon
    const phase = this.getPhaseName();
    return `⏱️ ${phase}`;
  }

  getPhaseName() {
    const t = this.timeOfDay;
    if (t >= 0.24 && t < 0.66) return '日间';
    if (t >= 0.66 && t < 0.80) return '黄昏';
    if (t >= 0.16 && t < 0.24) return '清晨';
    return '夜晚';
  }

  update(dt, elapsed) {
    if (this.mode === 'auto') {
      this.timeOfDay = (this.timeOfDay + dt * this.cycleSpeed) % 1;
    } else {
      const target = this.mode === 'day' ? 0.44 : this.mode === 'sunset' ? 0.72 : 0.96;
      // Shortest circular lerp
      let diff = target - this.timeOfDay;
      if (diff > 0.5) diff -= 1;
      if (diff < -0.5) diff += 1;
      this.timeOfDay = (this.timeOfDay + diff * Math.min(1, dt * 3.5) + 1) % 1;
    }

    // Sun angle: 0.25 = sunrise (east), 0.5 = noon (top), 0.75 = sunset (west), 0.0/1.0 = midnight (below)
    const sunAngle = (this.timeOfDay - 0.25) * Math.PI * 2;
    const orbitX = 42;
    const orbitY = 24;
    const sunX = Math.cos(sunAngle) * orbitX;
    const sunY = Math.sin(sunAngle) * orbitY;
    const sunZ = -36;

    this.sunGroup.position.set(sunX, sunY, sunZ);
    this.sunGroup.visible = sunY > -4;

    // Moon is opposite the Sun along the scenic back horizon so it's visible above the village at night
    this.moonGroup.position.set(-sunX, -sunY, -36);
    this.moonGroup.visible = -sunY > -4;

    // Normalized factors
    const sunHeight = Math.sin(sunAngle); // -1 (midnight) to +1 (noon)
    const dayness = THREE.MathUtils.clamp((sunHeight + 0.12) / 0.55, 0, 1);
    const sunsetness = THREE.MathUtils.clamp(1 - Math.abs(sunHeight - 0.06) / 0.32, 0, 1);
    const nightness = THREE.MathUtils.clamp((-sunHeight + 0.12) / 0.42, 0, 1);

    // Sky Colors: Day -> Sunset -> Night
    const dayTop = new THREE.Color(0x2084e6);
    const dayHor = new THREE.Color(0x9ee0ff);
    const sunsetTop = new THREE.Color(0x4a3b7c);
    const sunsetHor = new THREE.Color(0xff8c5a);
    const nightTop = new THREE.Color(0x070d24);
    const nightHor = new THREE.Color(0x162447);

    const topCol = nightTop.clone().lerp(dayTop, dayness).lerp(sunsetTop, sunsetness * 0.85);
    const horCol = nightHor.clone().lerp(dayHor, dayness).lerp(sunsetHor, sunsetness * 0.92);

    this.skyUniforms.topColor.value.copy(topCol);
    this.skyUniforms.horizonColor.value.copy(horCol);
    this.skyUniforms.bottomColor.value.copy(horCol).multiplyScalar(0.75);

    if (this.scene.fog) {
      this.scene.fog.color.copy(horCol);
    }

    // Cloud tinting
    if (this.world.cloudMat) {
      const cloudCol = new THREE.Color(0x3a486b)
        .lerp(new THREE.Color(0xffffff), dayness)
        .lerp(new THREE.Color(0xffb894), sunsetness * 0.75);
      this.world.cloudMat.color.copy(cloudCol);
    }

    // Directional Light follows Sun during day, Moon at night
    if (sunHeight >= -0.05) {
      this.sunLight.position.set(sunX * 0.5, Math.max(8, sunY * 0.55), sunZ * 0.5 + 14);
      const sunCol = new THREE.Color(0xfff6e0).lerp(new THREE.Color(0xff9248), sunsetness * 0.85);
      this.sunLight.color.copy(sunCol);
      this.sunLight.intensity = 0.5 + dayness * 1.25;
    } else {
      this.sunLight.position.set(-sunX * 0.45, Math.max(10, -sunY * 0.5), 14);
      this.sunLight.color.set(0x88b4ff);
      this.sunLight.intensity = 0.25 + nightness * 0.35;
    }

    // Hemisphere ambient fill light
    this.hemiLight.color.copy(horCol);
    this.hemiLight.groundColor.set(0x2d5a34).lerp(new THREE.Color(0x141d2e), nightness * 0.8);
    this.hemiLight.intensity = 0.32 + dayness * 0.65;

    // Stars twinkle at night
    this.starMat.opacity = nightness * (0.78 + Math.sin(elapsed * 2.5) * 0.2);
    this.stars.rotation.y = elapsed * 0.008;

    // Fireflies awaken at dusk & night!
    this.fireflyMat.opacity = nightness * (0.65 + Math.sin(elapsed * 4.2) * 0.35);
    if (nightness > 0.05) {
      this.fireflies.forEach((f) => {
        const u = f.userData;
        const t = elapsed * u.speed + u.phase;
        f.position.x = Math.cos(u.a + Math.sin(t * 0.5) * 0.2) * u.r;
        f.position.z = Math.sin(u.a + Math.cos(t * 0.5) * 0.2) * u.r;
        f.position.y = u.baseY + Math.sin(t * 1.7) * 0.35;
      });
    }

    // Automatic Village Streetlamps (路灯) turn ON at dusk & night!
    const lampPower = THREE.MathUtils.clamp((nightness + sunsetness * 0.65), 0, 1);
    this.world.streetlamps.forEach((lamp, idx) => {
      const flicker = 0.96 + Math.sin(elapsed * 6 + idx * 1.7) * 0.04;
      lamp.userData.bulbMat.emissiveIntensity = 0.1 + lampPower * 2.4 * flicker;
      lamp.userData.haloMat.opacity = lampPower * 0.85 * flicker;
      lamp.userData.light.intensity = lampPower * 7.0 * flicker;
    });

    // Mushroom House windows brighten warmly at night!
    this.world.windowMaterials.forEach((wMat) => {
      wMat.emissiveIntensity = 0.25 + lampPower * 2.0;
    });
  }
}
