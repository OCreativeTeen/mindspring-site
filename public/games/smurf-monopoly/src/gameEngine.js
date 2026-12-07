import * as THREE from 'three';
import { BOARD_TILES, STORY_CARDS, getTilePosition } from './boardData.js';
import {
  createSmurfModel,
  createMushroomHouse,
  createGargamelModel,
  createAzraelModel,
  DICE_FACE_ROTATIONS
} from './models.js';
import { sound } from './sound.js';

const PLAYER_OFFSETS = [
  [-0.5, -0.45],
  [0.5, -0.45],
  [-0.5, 0.45],
  [0.5, 0.45]
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class SmurfMonopolyGame {
  constructor({ scene, camera, controls, world, diceMesh, ui }) {
    this.scene = scene;
    this.camera = camera;
    this.controls = controls;
    this.world = world;
    this.diceMesh = diceMesh;
    this.ui = ui;

    this.players = [];
    this.properties = {}; // tileIndex -> { ownerId, level, houseMesh }
    this.currentPlayerIndex = 0;
    this.round = 1;
    this.goalMushrooms = 600;
    this.isAnimating = false;
    this.gameOver = false;
    this.followCamera = true;
    this.cameraTargetGoal = null;

    this.particles = [];
    this.tempActors = [];
    this.activeAnimations = [];
  }

  startNewGame({ selectedChars, humanCount, goalMushrooms }) {
    this.cleanupEntities();
    this.players = [];
    this.properties = {};
    this.currentPlayerIndex = 0;
    this.round = 1;
    this.goalMushrooms = goalMushrooms;
    this.isAnimating = false;
    this.gameOver = false;

    const startPos = getTilePosition(0);

    selectedChars.forEach((charCfg, idx) => {
      const mesh = createSmurfModel(charCfg);
      const [ox, oz] = PLAYER_OFFSETS[idx];
      mesh.position.set(startPos.x + ox, 0.28, startPos.z + oz);
      mesh.rotation.y = -Math.PI / 2;
      this.scene.add(mesh);

      const player = {
        id: idx,
        char: charCfg,
        name: charCfg.name,
        isAI: idx >= humanCount,
        mushrooms: 220,
        tileIndex: 0,
        trappedTurns: 0,
        hasShield: !!charCfg.startsWithShield,
        bankrupt: false,
        mesh
      };
      mesh.userData.shieldMesh.visible = player.hasShield;
      this.players.push(player);
    });

    this.ui.clearLog();
    this.ui.addLog(`🎉 蓝精灵3D大富翁开始！目标：率先达到 ${this.goalMushrooms} 🍄！`, 'good');
    this.updateAllUI();
    this.focusCameraOnTile(0, true);
    this.beginTurn();
  }

  cleanupEntities() {
    this.players.forEach((p) => this.scene.remove(p.mesh));
    Object.values(this.properties).forEach((prop) => {
      if (prop.houseMesh) this.scene.remove(prop.houseMesh);
    });
    this.tempActors.forEach((a) => this.scene.remove(a));
    this.tempActors = [];
    this.particles.forEach((p) => this.scene.remove(p.mesh));
    this.particles = [];
  }

  get currentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  setFollowCamera(enabled) {
    this.followCamera = enabled;
    if (enabled && this.currentPlayer) {
      this.focusCameraOnPosition(this.currentPlayer.mesh.position);
    }
  }

  resetCameraOverview() {
    this.followCamera = false;
    this.cameraTargetGoal = new THREE.Vector3(0, 0, 0);
    this.animateVector(this.camera.position, new THREE.Vector3(0, 17.5, 19.5), 650);
  }

  focusCameraOnTile(tileIndex, instant = false) {
    const pos = getTilePosition(tileIndex);
    this.focusCameraOnPosition(new THREE.Vector3(pos.x, 0.5, pos.z), instant);
  }

  focusCameraOnPosition(vec3, instant = false) {
    if (!this.followCamera && !instant) return;
    if (instant) {
      this.controls.target.copy(vec3);
      this.cameraTargetGoal = null;
    } else {
      this.cameraTargetGoal = vec3.clone();
    }
  }

  animateVector(targetVec, destVec, durationMs) {
    const start = targetVec.clone();
    const startTime = performance.now();
    this.activeAnimations.push({
      update: (now) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const ease = 1 - Math.pow(1 - t, 3);
        targetVec.lerpVectors(start, destVec, ease);
        return t >= 1;
      }
    });
  }

  /**
   * Project a 3D world position to screen coordinates for floating +50 🍄 labels
   */
  spawnFloatingText(worldPos, text, kind = 'gain') {
    const projected = worldPos.clone().add(new THREE.Vector3(0, 1.8, 0)).project(this.camera);
    const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;
    this.ui.showFloatingPop(x, y, text, kind);
  }

  spawnParticles(origin, colorHex, count = 18, speed = 4.5) {
    const geo = new THREE.SphereGeometry(0.11, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin).add(new THREE.Vector3(0, 0.8, 0));
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.4 + Math.random() * 0.8) * speed;
      const vel = new THREE.Vector3(
        Math.cos(angle) * spd,
        2.5 + Math.random() * 4.0,
        Math.sin(angle) * spd
      );
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 1.0 });
    }
  }

  changeMushrooms(player, delta, reason = '') {
    player.mushrooms = Math.max(0, player.mushrooms + delta);
    if (delta > 0) {
      this.spawnFloatingText(player.mesh.position, `+${delta} 🍄`, 'gain');
    } else if (delta < 0) {
      this.spawnFloatingText(player.mesh.position, `${delta} 🍄`, 'loss');
    }
    this.updateAllUI();
    if (reason) {
      this.ui.addLog(reason, delta >= 0 ? 'good' : 'danger');
    }
  }

  updateAllUI() {
    this.ui.renderPlayers(this.players, this.currentPlayerIndex, this.properties);
    this.ui.updateTopStats(this.round, this.goalMushrooms);
    if (this.currentPlayer) {
      this.ui.updateTurnBanner(this.currentPlayer);
    }
  }

  async beginTurn() {
    if (this.gameOver) return;
    const player = this.currentPlayer;
    if (player.bankrupt) {
      this.nextTurn();
      return;
    }

    this.updateAllUI();
    if (this.followCamera) {
      this.focusCameraOnPosition(player.mesh.position);
    }

    // Check if trapped in Gargamel's Cage
    if (player.trappedTurns > 0) {
      if (player.isAI) {
        await sleep(700);
        if (player.mushrooms >= 120) {
          this.changeMushrooms(player, -40, `🔓 ${player.name} 支付 40 🍄 逃出了格格巫的笼子！`);
          player.trappedTurns = 0;
        } else {
          player.trappedTurns -= 1;
          this.ui.addLog(`⛓️ ${player.name} 被关在格格巫的笼子里，本回合暂停！`, 'danger');
          await sleep(800);
          this.nextTurn();
          return;
        }
      } else {
        this.ui.setRollEnabled(false);
        const choice = await this.ui.showModal({
          icon: '⛓️',
          title: `${player.name} 被困在格格巫的笼子！`,
          desc: '你可以支付 40 🍄 立刻撬锁逃脱继续掷骰子，或者乖乖等待 1 回合。',
          theme: 'danger',
          actions: [
            ...(player.mushrooms >= 40
              ? [{ label: '🔓 支付 40 🍄 立刻逃脱', value: 'pay', style: 'primary' }]
              : []),
            { label: '⏳ 暂停本回合', value: 'wait', style: 'secondary' }
          ]
        });
        if (choice === 'pay') {
          this.changeMushrooms(player, -40, `🔓 ${player.name} 支付 40 🍄 逃出了格格巫的笼子！`);
          player.trappedTurns = 0;
        } else {
          player.trappedTurns -= 1;
          this.ui.addLog(`⛓️ ${player.name} 在笼子里休息了一回合。`, 'danger');
          this.nextTurn();
          return;
        }
      }
    }

    if (player.isAI) {
      this.ui.setRollEnabled(false);
      await sleep(700);
      await this.rollAndMove();
    } else {
      this.ui.setRollEnabled(true);
    }
  }

  async rollAndMove() {
    if (this.isAnimating || this.gameOver) return;
    this.isAnimating = true;
    this.ui.setRollEnabled(false);

    const player = this.currentPlayer;
    const roll = Math.floor(Math.random() * 6) + 1;

    sound.playDice();
    await this.animateDiceRoll(roll);
    this.ui.addLog(`🎲 ${player.name} 掷出了 ${roll} 点！`);

    await this.movePlayerSteps(player, roll);
    await this.handleTileLanding(player, BOARD_TILES[player.tileIndex]);

    if (!this.checkVictory()) {
      this.isAnimating = false;
      this.nextTurn();
    }
  }

  async animateDiceRoll(result) {
    const dice = this.diceMesh;
    const duration = 780;
    const startTime = performance.now();
    const targetRot = DICE_FACE_ROTATIONS[result];
    const extraSpinsX = Math.PI * 4;
    const extraSpinsY = Math.PI * 2;
    const extraSpinsZ = Math.PI * 4;

    return new Promise((resolve) => {
      this.activeAnimations.push({
        update: (now) => {
          const t = Math.min(1, (now - startTime) / duration);
          const ease = 1 - Math.pow(1 - t, 3);
          // Bounce height
          const bounce = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * 3.8;
          dice.position.y = 0.85 + bounce;
          dice.rotation.x = targetRot.x + (1 - ease) * extraSpinsX;
          dice.rotation.y = targetRot.y + (1 - ease) * extraSpinsY;
          dice.rotation.z = targetRot.z + (1 - ease) * extraSpinsZ;
          if (t >= 1) {
            dice.position.y = 0.85;
            dice.rotation.copy(targetRot);
            resolve();
            return true;
          }
          return false;
        }
      });
    });
  }

  async movePlayerSteps(player, steps) {
    const dir = steps >= 0 ? 1 : -1;
    const count = Math.abs(steps);

    for (let s = 0; s < count; s++) {
      const nextIndex = (player.tileIndex + dir + 24) % 24;
      const passedStart = dir > 0 && nextIndex === 0;
      player.tileIndex = nextIndex;
      await this.hopPlayerToTile(player, nextIndex);

      if (passedStart) {
        const reward = 60 + (player.char.goBonus || 0);
        sound.playCoin();
        this.spawnParticles(player.mesh.position, 0xffd54f, 16);
        this.changeMushrooms(
          player,
          reward,
          `🏡 ${player.name} 经过蓝精灵村广场，领取 ${reward} 🍄 补给！`
        );
      }
    }
  }

  async hopPlayerToTile(player, tileIndex) {
    const targetPos = getTilePosition(tileIndex);
    const [ox, oz] = PLAYER_OFFSETS[player.id];
    const dest = new THREE.Vector3(targetPos.x + ox, 0.28, targetPos.z + oz);
    const start = player.mesh.position.clone();

    // Face movement direction
    const dx = dest.x - start.x;
    const dz = dest.z - start.z;
    if (Math.hypot(dx, dz) > 0.01) {
      player.mesh.rotation.y = Math.atan2(dx, dz);
    }

    if (this.followCamera) {
      this.focusCameraOnPosition(dest);
    }

    sound.playHop();
    const duration = 260;
    const startTime = performance.now();

    return new Promise((resolve) => {
      this.activeAnimations.push({
        update: (now) => {
          const t = Math.min(1, (now - startTime) / duration);
          const pos = new THREE.Vector3().lerpVectors(start, dest, t);
          pos.y = 0.28 + Math.sin(t * Math.PI) * 1.15;
          player.mesh.position.copy(pos);

          // Cute squash & stretch
          const stretch = 1 + Math.sin(t * Math.PI) * 0.14;
          player.mesh.userData.bodyGroup.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));

          if (t >= 1) {
            player.mesh.position.copy(dest);
            player.mesh.userData.bodyGroup.scale.set(1, 1, 1);
            resolve();
            return true;
          }
          return false;
        }
      });
    });
  }

  async handleTileLanding(player, tile) {
    switch (tile.type) {
      case 'start': {
        // Already got pass-go reward if stepped onto 0; if landed via card, give bonus
        break;
      }
      case 'forage':
      case 'feast': {
        await this.handleForageTile(player, tile);
        break;
      }
      case 'ambush': {
        await this.handleVillainAmbush(player, tile, false);
        break;
      }
      case 'castle': {
        await this.handleVillainAmbush(player, tile, true);
        break;
      }
      case 'event': {
        await this.handleStoryEvent(player);
        break;
      }
      case 'property': {
        await this.handlePropertyTile(player, tile);
        break;
      }
      case 'cage': {
        this.ui.addLog(`⛓️ ${player.name} 路过格格巫的笼子，小心翼翼地溜走了。`);
        await sleep(450);
        break;
      }
    }
  }

  async handleForageTile(player, tile) {
    const base = Math.floor(tile.minReward + Math.random() * (tile.maxReward - tile.minReward + 1));
    const bonus = player.char.forageBonus || 0;
    const isGolden = Math.random() < 0.28;
    const total = base + bonus + (isGolden ? 25 : 0);

    sound.playCoin();
    this.spawnParticles(player.mesh.position, isGolden ? 0xffd54f : 0x2ecc71, 24, 5.2);
    await this.playCelebrationHop(player);

    const extraText = isGolden ? '✨ 还采到了一朵稀有黄金蘑菇 (+25🍄)！' : '';
    const msg = `🍄 ${player.name} 在【${tile.name}】采蘑菇大丰收，获得 ${total} 🍄！`;
    this.changeMushrooms(player, total, msg);

    if (!player.isAI) {
      await this.ui.showModal({
        icon: isGolden ? '🌟' : '🍄',
        title: `${tile.name} · 采蘑菇丰收！`,
        desc: `你背着小篮子钻进蘑菇丛，收获满满 ${total} 🍄！${extraText}`,
        theme: 'forage',
        actions: [{ label: '🧺 开心收下', value: 'ok', style: 'primary' }]
      });
    } else {
      await sleep(550);
    }
  }

  async handleVillainAmbush(player, tile, sendToCage) {
    const isAzrael = tile.villain === 'azrael';
    const villainName = isAzrael ? '阿兹猫' : '格格巫';

    // Spawn animated 3D villain right next to the player!
    await this.playVillainAttackAnimation(player, isAzrael);

    // Check Magic Shield
    if (player.hasShield) {
      player.hasShield = false;
      player.mesh.userData.shieldMesh.visible = false;
      sound.playShield();
      this.spawnParticles(player.mesh.position, 0x4fc3f7, 26, 5.5);
      this.spawnFloatingText(player.mesh.position, '🛡️ 护盾抵挡!', 'info');
      this.ui.addLog(`🛡️ ${player.name} 的蓝爸爸隐身护盾发威，成功挡住了${villainName}的偷袭！`, 'good');
      this.updateAllUI();
      if (!player.isAI) {
        await this.ui.showModal({
          icon: '🛡️',
          title: `魔法护盾挡住了${villainName}！`,
          desc: `${villainName}气急败坏地扑了个空，你的蘑菇完好无损！`,
          actions: [{ label: '😎 太棒了', value: 'ok', style: 'primary' }]
        });
      }
      return;
    }

    let loss = tile.penalty;
    if (player.char.damageReduce) {
      loss = Math.round(loss * player.char.damageReduce);
    }

    this.changeMushrooms(
      player,
      -loss,
      `💥 ${player.name} 在【${tile.name}】遭到${villainName}袭击，损失了 ${loss} 🍄！`
    );

    if (sendToCage) {
      player.trappedTurns = 1;
      player.tileIndex = 6; // Gargamel's Cage
      await this.hopPlayerToTile(player, 6);
      this.ui.addLog(`⛓️ ${player.name} 被格格巫抓进了铁笼子！`, 'danger');
    }

    if (!player.isAI) {
      await this.ui.showModal({
        icon: isAzrael ? '🐱' : '🧙',
        title: `${villainName}发动袭击！`,
        desc: sendToCage
          ? `糟糕！格格巫和阿兹猫抓住了你，抢走 ${loss} 🍄 并把你关进了铁笼子！`
          : `${tile.desc} 你惊慌逃跑时掉落了 ${loss} 🍄！${player.char.damageReduce ? '（健健勇敢抵抗，损失减半！）' : ''}`,
        theme: 'danger',
        actions: [{ label: '😣 赶紧逃跑', value: 'ok', style: 'danger' }]
      });
    } else {
      await sleep(600);
    }
  }

  async playVillainAttackAnimation(player, isAzrael) {
    sound.playAttack();
    const villain = isAzrael ? createAzraelModel() : createGargamelModel();
    const pPos = player.mesh.position.clone();
    // Place villain slightly towards center of board facing player
    const toCenter = new THREE.Vector3(-pPos.x, 0, -pPos.z).normalize();
    const startPos = pPos.clone().addScaledVector(toCenter, 2.4);
    startPos.y = 0.28;
    const attackPos = pPos.clone().addScaledVector(toCenter, 0.95);
    attackPos.y = 0.28;

    villain.position.copy(startPos);
    villain.lookAt(pPos.x, 0.28, pPos.z);
    this.scene.add(villain);
    this.tempActors.push(villain);

    // Lunge forward
    const duration = 560;
    const startTime = performance.now();
    await new Promise((resolve) => {
      this.activeAnimations.push({
        update: (now) => {
          const t = Math.min(1, (now - startTime) / duration);
          villain.position.lerpVectors(startPos, attackPos, Math.sin(t * Math.PI * 0.5));
          if (isAzrael) {
            villain.position.y = 0.28 + Math.sin(t * Math.PI) * 1.45;
          } else {
            villain.userData.staffGroup.rotation.x = -Math.sin(t * Math.PI) * 0.9;
          }
          if (t >= 1) {
            resolve();
            return true;
          }
          return false;
        }
      });
    });

    // Impact burst + Smurf wobble
    this.spawnParticles(pPos, isAzrael ? 0xff7043 : 0xab47bc, 24, 5.5);
    const origRotZ = player.mesh.rotation.z;
    const shakeStart = performance.now();
    await new Promise((resolve) => {
      this.activeAnimations.push({
        update: (now) => {
          const t = Math.min(1, (now - shakeStart) / 360);
          player.mesh.rotation.z = Math.sin(t * Math.PI * 5) * 0.32 * (1 - t);
          if (t >= 1) {
            player.mesh.rotation.z = origRotZ;
            resolve();
            return true;
          }
          return false;
        }
      });
    });

    await sleep(220);
    this.scene.remove(villain);
    this.tempActors = this.tempActors.filter((a) => a !== villain);
  }

  async playCelebrationHop(player) {
    const startTime = performance.now();
    const duration = 380;
    const baseY = player.mesh.position.y;
    return new Promise((resolve) => {
      this.activeAnimations.push({
        update: (now) => {
          const t = Math.min(1, (now - startTime) / duration);
          player.mesh.position.y = baseY + Math.sin(t * Math.PI) * 1.1;
          player.mesh.rotation.y += 0.16;
          if (t >= 1) {
            player.mesh.position.y = baseY;
            resolve();
            return true;
          }
          return false;
        }
      });
    });
  }

  async handleStoryEvent(player) {
    const card = STORY_CARDS[Math.floor(Math.random() * STORY_CARDS.length)];
    let extraNote = '';

    if (!player.isAI) {
      await this.ui.showModal({
        icon: card.icon,
        title: `蓝精灵奇遇 · ${card.title}`,
        desc: card.desc,
        actions: [{ label: '✨ 接受奇遇', value: 'ok', style: 'primary' }]
      });
    } else {
      this.ui.addLog(`✨ ${player.name} 抽到奇遇卡【${card.title}】！`);
      await sleep(500);
    }

    if (card.effect === 'shield') {
      player.hasShield = true;
      player.mesh.userData.shieldMesh.visible = true;
      sound.playShield();
      this.spawnParticles(player.mesh.position, 0x4fc3f7, 20);
      this.ui.addLog(`🛡️ ${player.name} 获得了蓝爸爸的魔法隐身护盾！`, 'good');
      this.updateAllUI();
    } else if (card.effect === 'mushrooms') {
      let amt = card.amount;
      if (amt > 0 && player.char.luckyBonus) amt += player.char.luckyBonus;
      if (amt > 0) sound.playCoin();
      else sound.playAttack();
      this.spawnParticles(player.mesh.position, amt > 0 ? 0xffd54f : 0xff5252, 18);
      this.changeMushrooms(
        player,
        amt,
        `${card.icon} ${player.name} 触发【${card.title}】(${amt > 0 ? '+' : ''}${amt} 🍄)`
      );
    } else if (card.effect === 'move') {
      await this.movePlayerSteps(player, card.steps);
      await this.handleTileLanding(player, BOARD_TILES[player.tileIndex]);
    } else if (card.effect === 'mushrooms_and_move') {
      sound.playCoin();
      this.changeMushrooms(player, card.amount, `${card.icon} ${player.name} 获得了 ${card.amount} 🍄！`);
      await this.movePlayerSteps(player, card.steps);
    } else if (card.effect === 'goto_start') {
      player.tileIndex = 0;
      await this.hopPlayerToTile(player, 0);
      sound.playCoin();
      this.changeMushrooms(player, 60, `🪁 ${player.name} 飞回村广场并领取 60 🍄！`);
    }
  }

  async handlePropertyTile(player, tile) {
    const prop = this.properties[tile.index];

    // 1. Unowned property -> Buy?
    if (!prop) {
      if (player.mushrooms < tile.price) {
        this.ui.addLog(`🏠 ${player.name} 来到【${tile.name}】，但蘑菇不足未能购买。`);
        return;
      }

      let wantsToBuy = false;
      if (player.isAI) {
        wantsToBuy = player.mushrooms >= tile.price + 45;
      } else {
        const res = await this.ui.showModal({
          icon: tile.icon,
          title: `购买【${tile.name}】？`,
          desc: tile.desc,
          extra: `建造费用：<b>${tile.price} 🍄</b><br/>路过租金：Lv.1 ${tile.rent[0]}🍄 / Lv.2 ${tile.rent[1]}🍄 / Lv.3 ${tile.rent[2]}🍄`,
          actions: [
            { label: `🍄 花费 ${tile.price} 建造蘑菇屋`, value: 'buy', style: 'primary' },
            { label: '暂不购买', value: 'skip', style: 'secondary' }
          ]
        });
        wantsToBuy = res === 'buy';
      }

      if (wantsToBuy) {
        this.changeMushrooms(player, -tile.price, `🏡 ${player.name} 在【${tile.name}】建起了一座蘑菇屋！`);
        this.buildOrUpgradeHouse(tile.index, player, 1);
      }
      return;
    }

    // 2. Owned by self -> Upgrade?
    if (prop.ownerId === player.id) {
      if (prop.level >= 3 || player.mushrooms < tile.upgradeCost) return;

      let wantsUpgrade = false;
      if (player.isAI) {
        wantsUpgrade = player.mushrooms >= tile.upgradeCost + 70;
      } else {
        const nextLv = prop.level + 1;
        const res = await this.ui.showModal({
          icon: '🍄',
          title: `升级【${tile.name}】至 Lv.${nextLv}？`,
          desc: '升级后的豪华蘑菇屋会让其他蓝精灵路过时支付更多蘑菇！',
          extra: `升级费用：<b>${tile.upgradeCost} 🍄</b><br/>租金提升：${tile.rent[prop.level - 1]}🍄 → <b>${tile.rent[nextLv - 1]}🍄</b>`,
          actions: [
            { label: `⬆️ 花费 ${tile.upgradeCost} 升级`, value: 'upgrade', style: 'primary' },
            { label: '保持现状', value: 'skip', style: 'secondary' }
          ]
        });
        wantsUpgrade = res === 'upgrade';
      }

      if (wantsUpgrade) {
        this.changeMushrooms(
          player,
          -tile.upgradeCost,
          `✨ ${player.name} 将【${tile.name}】升级为 Lv.${prop.level + 1} 蘑菇屋！`
        );
        this.buildOrUpgradeHouse(tile.index, player, prop.level + 1);
      }
      return;
    }

    // 3. Owned by another Smurf -> Pay Rent!
    const owner = this.players[prop.ownerId];
    if (owner.bankrupt) return;

    const rent = tile.rent[prop.level - 1];
    const paid = Math.min(player.mushrooms, rent);
    sound.playCoin();
    this.changeMushrooms(
      player,
      -paid,
      `💰 ${player.name} 拜访了 ${owner.name} 的【${tile.name}】，支付 ${paid} 🍄 招待费！`
    );
    this.changeMushrooms(owner, paid);

    if (!player.isAI) {
      await this.ui.showModal({
        icon: '🏡',
        title: `路过 ${owner.name} 的蘑菇屋`,
        desc: `你在【${tile.name}】(Lv.${prop.level}) 歇脚并品尝了蓝莓茶，支付给 ${owner.name} ${paid} 🍄！`,
        actions: [{ label: '好的', value: 'ok', style: 'primary' }]
      });
    } else {
      await sleep(500);
    }
  }

  buildOrUpgradeHouse(tileIndex, player, level) {
    const existing = this.properties[tileIndex];
    if (existing && existing.houseMesh) {
      this.scene.remove(existing.houseMesh);
    }

    const pos = getTilePosition(tileIndex);
    // Place house slightly inside the tile ring towards center so it never blocks walking Smurfs
    const inward = new THREE.Vector3(-pos.x, 0, -pos.z).normalize();
    const housePos = new THREE.Vector3(pos.x, 0.28, pos.z).addScaledVector(inward, 1.55);

    const houseMesh = createMushroomHouse(player.char.color, level, this.world.windowMaterials);
    houseMesh.position.copy(housePos);
    houseMesh.lookAt(0, 0.28, 0);
    houseMesh.scale.setScalar(0.05);
    this.scene.add(houseMesh);

    sound.playBuild();
    this.spawnParticles(housePos, 0xffd54f, 18);

    // Pop-in scale animation
    const targetScale = level === 1 ? 0.85 : level === 2 ? 1.05 : 1.25;
    const startTime = performance.now();
    this.activeAnimations.push({
      update: (now) => {
        const t = Math.min(1, (now - startTime) / 420);
        const overshoot = 1 + Math.sin(t * Math.PI) * 0.22;
        houseMesh.scale.setScalar(Math.max(0.05, t * targetScale * overshoot));
        if (t >= 1) {
          houseMesh.scale.setScalar(targetScale);
          return true;
        }
        return false;
      }
    });

    this.properties[tileIndex] = {
      ownerId: player.id,
      level,
      houseMesh
    };
    this.updateAllUI();
  }

  checkVictory() {
    const winner = this.players.find((p) => !p.bankrupt && p.mushrooms >= this.goalMushrooms);
    if (!winner) return false;

    this.gameOver = true;
    sound.playWin();
    this.spawnParticles(winner.mesh.position, 0xffd54f, 45, 7);
    this.ui.addLog(`🏆 恭喜 ${winner.name} 率先收集到 ${winner.mushrooms} 🍄，成为蓝精灵村大富翁！`, 'good');

    this.ui.showModal({
      icon: '🏆',
      title: `${winner.name} 赢得蓝精灵大富翁！`,
      desc: `${winner.name} 凭借 ${winner.mushrooms} 🍄 成为蓝精灵村最富有、最受爱戴的精灵大亨！`,
      theme: 'forage',
      actions: [{ label: '🔄 再来一局', value: 'restart', style: 'primary' }]
    }).then(() => {
      this.ui.showStartScreen();
    });

    return true;
  }

  nextTurn() {
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
    if (this.currentPlayerIndex === 0) {
      this.round += 1;
    }
    this.beginTurn();
  }

  /**
   * Called every animation frame from main.js
   */
  update(dt, elapsed, now) {
    // 1. Active one-shot animations
    for (let i = this.activeAnimations.length - 1; i >= 0; i--) {
      const done = this.activeAnimations[i].update(now);
      if (done) this.activeAnimations.splice(i, 1);
    }

    // 2. Smooth camera target follow
    if (this.followCamera && this.cameraTargetGoal) {
      this.controls.target.lerp(this.cameraTargetGoal, Math.min(1, dt * 4.5));
    }

    // 3. Idle Smurf breathing / bobbing
    this.players.forEach((p, idx) => {
      if (!p.mesh) return;
      const body = p.mesh.userData.bodyGroup;
      body.position.y = Math.sin(elapsed * 3.2 + idx * 1.4) * 0.04;
      if (p.hasShield) {
        p.mesh.userData.shieldMesh.rotation.y += dt * 1.2;
      }
    });

    // 4. Environment subtle life (clouds, trees, mushrooms, Gargamel & Azrael)
    this.world.clouds.forEach((c) => {
      c.userData.angle += dt * c.userData.speed;
      c.position.x = Math.cos(c.userData.angle) * c.userData.radius;
      c.position.z = Math.sin(c.userData.angle) * c.userData.radius;
    });

    this.world.swayingTrees.forEach((t, idx) => {
      t.rotation.z = Math.sin(elapsed * 1.4 + idx) * 0.025;
    });

    this.world.forageProps.forEach((m, idx) => {
      m.position.y = 0.28 + Math.sin(elapsed * 2.5 + idx) * 0.04;
    });

    if (this.world.gargamelGuard) {
      this.world.gargamelGuard.userData.orb.scale.setScalar(1 + Math.sin(elapsed * 4) * 0.12);
    }
    if (this.world.azraelGuard) {
      this.world.azraelGuard.userData.tail.rotation.z = Math.sin(elapsed * 4.5) * 0.28;
    }

    // 5. Particle physics
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt * 1.35;
      p.vel.y -= dt * 9.8;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }
  }
}
