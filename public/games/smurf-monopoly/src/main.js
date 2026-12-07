import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CHARACTERS, BOARD_TILES } from './boardData.js';
import { buildWorld, createDiceMesh } from './models.js';
import { SkySystem } from './skySystem.js';
import { SmurfMonopolyGame } from './gameEngine.js';
import { sound } from './sound.js';

// ---------- Three.js Scene Setup ----------
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x82cfff);
scene.fog = new THREE.FogExp2(0x82cfff, 0.012);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 150);
camera.position.set(0, 17.5, 19.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
container.appendChild(renderer.domElement);

// Soft studio PBR environment reflection for Pixar glossy eyes, water & materials
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.42;

// Smooth Mouse Orbit / Drag / Zoom Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.enablePan = true;
controls.enableRotate = true;
controls.enableZoom = true;
controls.minDistance = 8;
controls.maxDistance = 36;
controls.maxPolarAngle = Math.PI * 0.46;
controls.target.set(0, 0, 0);

// Lighting
const hemiLight = new THREE.HemisphereLight(0xdff4ff, 0x3b7a3e, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.55);
sunLight.position.set(14, 24, 14);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 60;
const d = 18;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// Subtle magical purple rim light near Gargamel's Castle
const castleLight = new THREE.PointLight(0xab47bc, 2.2, 12);
castleLight.position.set(10, 3.5, -10);
scene.add(castleLight);

// Build 3D World, Dynamic Sky (Sun/Moon/Stars/Streetlamps) & Dice
const world = buildWorld(scene);
const skySystem = new SkySystem(scene, world, sunLight, hemiLight);
const diceMesh = createDiceMesh();
scene.add(diceMesh);

// ---------- UI Controller ----------
const ui = {
  topBar: document.getElementById('top-bar'),
  playersPanel: document.getElementById('players-panel'),
  logPanel: document.getElementById('log-panel'),
  logList: document.getElementById('log-list'),
  actionBar: document.getElementById('action-bar'),
  startOverlay: document.getElementById('start-overlay'),
  eventOverlay: document.getElementById('event-overlay'),
  eventCard: document.getElementById('event-card'),
  eventIcon: document.getElementById('event-icon'),
  eventTitle: document.getElementById('event-title'),
  eventDesc: document.getElementById('event-desc'),
  eventExtra: document.getElementById('event-extra'),
  eventActions: document.getElementById('event-actions'),
  btnRoll: document.getElementById('btn-roll'),
  turnAvatar: document.getElementById('turn-avatar'),
  turnText: document.getElementById('turn-text'),
  roundNum: document.getElementById('round-num'),
  goalNum: document.getElementById('goal-num'),
  floatingLayer: document.getElementById('floating-layer'),
  tooltip: document.getElementById('tile-tooltip'),

  showHUD(show) {
    [this.topBar, this.playersPanel, this.logPanel, this.actionBar].forEach((el) => {
      el.classList.toggle('hidden', !show);
    });
  },

  showStartScreen() {
    this.showHUD(false);
    this.startOverlay.classList.remove('hidden');
  },

  setRollEnabled(enabled) {
    this.btnRoll.disabled = !enabled;
  },

  updateTopStats(round, goal) {
    this.roundNum.textContent = round;
    this.goalNum.textContent = `${goal} 🍄`;
  },

  updateTurnBanner(player) {
    this.turnAvatar.textContent = player.char.emoji;
    this.turnText.textContent = player.isAI
      ? `${player.name} (电脑) 正在思考...`
      : `轮到 ${player.name} 行动！`;
  },

  renderPlayers(players, activeIdx, properties) {
    this.playersPanel.innerHTML = '';
    players.forEach((p, idx) => {
      const ownedCount = Object.values(properties).filter((pr) => pr.ownerId === p.id).length;
      const card = document.createElement('div');
      card.className = `player-card ${idx === activeIdx ? 'active-turn' : ''} ${p.bankrupt ? 'bankrupt' : ''}`;
      card.innerHTML = `
        <div class="player-header">
          <div class="player-identity">
            <span class="player-dot" style="background:${p.char.color}"></span>
            <span class="player-name">${p.char.emoji} ${p.name}</span>
          </div>
          <span class="player-tag">${p.isAI ? 'AI' : '玩家'}</span>
        </div>
        <div class="player-stats">
          <span class="mushrooms-val">🍄 ${p.mushrooms}</span>
          <span>🏡 ${ownedCount} 座屋</span>
        </div>
        <div class="player-badges">
          ${p.hasShield ? '<span class="mini-badge">🛡️ 隐身护盾</span>' : ''}
          ${p.trappedTurns > 0 ? '<span class="mini-badge trap">⛓️ 被关笼子</span>' : ''}
        </div>
      `;
      this.playersPanel.appendChild(card);
    });
  },

  clearLog() {
    this.logList.innerHTML = '';
  },

  addLog(text, kind = 'normal') {
    const item = document.createElement('div');
    item.className = `log-item ${kind}`;
    item.textContent = text;
    this.logList.prepend(item);
    while (this.logList.children.length > 25) {
      this.logList.removeChild(this.logList.lastChild);
    }
  },

  showFloatingPop(x, y, text, kind = 'gain') {
    const el = document.createElement('div');
    el.className = `floating-pop ${kind}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.textContent = text;
    this.floatingLayer.appendChild(el);
    setTimeout(() => el.remove(), 1550);
  },

  showModal({ icon, title, desc, extra = '', theme = '', actions = [] }) {
    return new Promise((resolve) => {
      this.eventCard.className = `modal-card event-card ${theme ? `${theme}-theme` : ''}`;
      this.eventIcon.textContent = icon;
      this.eventTitle.textContent = title;
      this.eventDesc.textContent = desc;

      if (extra) {
        this.eventExtra.innerHTML = extra;
        this.eventExtra.classList.remove('hidden');
      } else {
        this.eventExtra.classList.add('hidden');
      }

      this.eventActions.innerHTML = '';
      actions.forEach((act) => {
        const btn = document.createElement('button');
        btn.className =
          act.style === 'danger'
            ? 'danger-btn'
            : act.style === 'secondary'
            ? 'secondary-btn'
            : 'primary-btn';
        btn.textContent = act.label;
        btn.onclick = () => {
          this.eventOverlay.classList.add('hidden');
          resolve(act.value);
        };
        this.eventActions.appendChild(btn);
      });

      this.eventOverlay.classList.remove('hidden');
    });
  }
};

// ---------- Game Instance ----------
const game = new SmurfMonopolyGame({ scene, camera, controls, world, diceMesh, ui });

// ---------- Start Screen Setup ----------
let selectedCharId = CHARACTERS[0].id;
let selectedPlayerCount = 4;
let selectedMode = 'ai';
let selectedGoal = 600;

const charGrid = document.getElementById('character-grid');
CHARACTERS.forEach((c) => {
  const el = document.createElement('div');
  el.className = `char-option ${c.id === selectedCharId ? 'selected' : ''}`;
  el.innerHTML = `
    <div class="char-emoji">${c.emoji}</div>
    <div class="char-name">${c.name}</div>
    <div class="char-trait">${c.trait}</div>
  `;
  el.onclick = () => {
    selectedCharId = c.id;
    charGrid.querySelectorAll('.char-option').forEach((n) => n.classList.remove('selected'));
    el.classList.add('selected');
  };
  charGrid.appendChild(el);
});

function bindSegmented(containerId, attr, onSelect) {
  const box = document.getElementById(containerId);
  box.querySelectorAll('button').forEach((btn) => {
    btn.onclick = () => {
      box.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      onSelect(btn.dataset[attr]);
    };
  });
}

bindSegmented('player-count-select', 'count', (v) => (selectedPlayerCount = Number(v)));
bindSegmented('mode-select', 'mode', (v) => (selectedMode = v));
bindSegmented('goal-select', 'goal', (v) => (selectedGoal = Number(v)));

document.getElementById('btn-start-game').onclick = () => {
  const primary = CHARACTERS.find((c) => c.id === selectedCharId);
  const others = CHARACTERS.filter((c) => c.id !== selectedCharId);
  const roster = [primary, ...others].slice(0, selectedPlayerCount);
  const humanCount = selectedMode === 'local' ? selectedPlayerCount : 1;

  ui.startOverlay.classList.add('hidden');
  ui.showHUD(true);
  game.startNewGame({
    selectedChars: roster,
    humanCount,
    goalMushrooms: selectedGoal
  });
};

// ---------- HUD Buttons ----------
ui.btnRoll.onclick = () => game.rollAndMove();

const btnSkyMode = document.getElementById('btn-sky-mode');
btnSkyMode.onclick = () => {
  skySystem.cycleMode();
  btnSkyMode.textContent = skySystem.getModeLabel();
};

const btnOverview = document.getElementById('btn-cam-overview');
const btnFollow = document.getElementById('btn-cam-follow');

btnOverview.onclick = () => {
  btnFollow.classList.remove('active');
  btnOverview.classList.add('active');
  game.resetCameraOverview();
};

btnFollow.onclick = () => {
  const next = !game.followCamera;
  game.setFollowCamera(next);
  btnFollow.classList.toggle('active', next);
  btnOverview.classList.toggle('active', !next);
};

// If the user drags with mouse, let OrbitControls shine smoothly!
renderer.domElement.addEventListener('pointerdown', () => {
  // Keep followCamera toggleable, user can always orbit freely around target
});

document.getElementById('btn-sound').onclick = (e) => {
  const on = sound.toggle();
  e.currentTarget.textContent = on ? '🔊' : '🔇';
};

document.getElementById('btn-restart').onclick = () => {
  ui.showStartScreen();
};

document.getElementById('btn-toggle-log').onclick = (e) => {
  ui.logPanel.classList.toggle('collapsed');
  e.currentTarget.textContent = ui.logPanel.classList.contains('collapsed') ? '+' : '−';
};

// ---------- Tile Hover Tooltip via Raycaster ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener('pointermove', (e) => {
  if (!ui.startOverlay.classList.contains('hidden')) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(world.tileMeshes, false);
  if (hits.length > 0) {
    const idx = hits[0].object.userData.tileIndex;
    const tile = BOARD_TILES[idx];
    const prop = game.properties[idx];
    let meta = tile.desc;
    if (tile.type === 'property') {
      if (prop) {
        const owner = game.players[prop.ownerId];
        meta = `归属：${owner.name} (Lv.${prop.level}) · 租金 ${tile.rent[prop.level - 1]} 🍄`;
      } else {
        meta = `无主空地 · 价格 ${tile.price} 🍄 · 初始租金 ${tile.rent[0]} 🍄`;
      }
    }
    ui.tooltip.innerHTML = `<div class="tt-title">${tile.icon} ${tile.name}</div><div class="tt-meta">${meta}</div>`;
    ui.tooltip.style.left = `${e.clientX + 14}px`;
    ui.tooltip.style.top = `${e.clientY + 14}px`;
    ui.tooltip.classList.remove('hidden');
  } else {
    ui.tooltip.classList.add('hidden');
  }
});

// ---------- Resize & Animation Loop ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
let lastSkyLabel = '';
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();
  const now = performance.now();

  controls.update();
  skySystem.update(dt, elapsed);
  const label = skySystem.getModeLabel();
  if (label !== lastSkyLabel) {
    btnSkyMode.textContent = label;
    lastSkyLabel = label;
  }
  game.update(dt, elapsed, now);
  renderer.render(scene, camera);
}

animate();
