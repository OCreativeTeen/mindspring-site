export const CHARACTERS = [
  {
    id: 'papa',
    name: '蓝爸爸',
    enName: 'Papa Smurf',
    emoji: '🧙‍♂️',
    color: '#e74c3c',
    hatColor: 0xd93025,
    pantsColor: 0xd93025,
    trait: '炼金大师 · 开局自带护盾🛡️',
    startsWithShield: true,
    forageBonus: 0,
    role: 'papa'
  },
  {
    id: 'smurfette',
    name: '蓝妹妹',
    enName: 'Smurfette',
    emoji: '👱‍♀️',
    color: '#f48fb1',
    hatColor: 0xffffff,
    pantsColor: 0xffffff,
    trait: '采菇能手 · 采蘑菇+15🍄',
    startsWithShield: false,
    forageBonus: 15,
    role: 'smurfette'
  },
  {
    id: 'brainy',
    name: '聪聪',
    enName: 'Brainy Smurf',
    emoji: '🤓',
    color: '#4fc3f7',
    hatColor: 0xffffff,
    pantsColor: 0xffffff,
    trait: '机智学者 · 经过起点+20🍄',
    startsWithShield: false,
    goBonus: 20,
    forageBonus: 0,
    role: 'brainy'
  },
  {
    id: 'hefty',
    name: '健健',
    enName: 'Hefty Smurf',
    emoji: '💪',
    color: '#ffb74d',
    hatColor: 0xffffff,
    pantsColor: 0xffffff,
    trait: '勇敢大力 · 遇袭损失减半',
    startsWithShield: false,
    damageReduce: 0.5,
    forageBonus: 0,
    role: 'hefty'
  },
  {
    id: 'clumsy',
    name: '笨笨',
    enName: 'Clumsy Smurf',
    emoji: '🍀',
    color: '#81c784',
    hatColor: 0xffffff,
    pantsColor: 0xffffff,
    trait: '幸运之星 · 奇遇双倍好运',
    startsWithShield: false,
    luckyBonus: 20,
    forageBonus: 5,
    role: 'clumsy'
  }
];

/**
 * 24 tiles around a 7x7 square ring (indices 0..23):
 * Bottom row (0 -> 6): right-to-left? Let's do clockwise from Bottom-Right corner (0):
 * 0: (3, 3) -> 6: (-3, 3) -> 12: (-3, -3) -> 18: (3, -3)
 */
export const BOARD_TILES = [
  {
    index: 0,
    type: 'start',
    name: '蓝精灵村广场',
    shortName: '村广场',
    icon: '🏡',
    color: '#2ecc71',
    desc: '蓝精灵的家园！经过或停留可领取 60 🍄 村庄补给。'
  },
  {
    index: 1,
    type: 'property',
    group: 'alchemy',
    name: '蓝爸爸实验室',
    shortName: '实验室',
    icon: '⚗️',
    color: '#e74c3c',
    price: 70,
    rent: [25, 50, 90],
    upgradeCost: 55,
    desc: '充满神奇魔药的小屋，升级蘑菇屋可收取更高蘑菇租金！'
  },
  {
    index: 2,
    type: 'forage',
    name: '晨露蘑菇坡',
    shortName: '采蘑菇',
    icon: '🍄',
    color: '#27ae60',
    minReward: 35,
    maxReward: 65,
    desc: '清晨长满新鲜森林蘑菇的山坡，快来采摘吧！'
  },
  {
    index: 3,
    type: 'property',
    group: 'alchemy',
    name: '魔法图书馆',
    shortName: '图书馆',
    icon: '📚',
    color: '#e74c3c',
    price: 80,
    rent: [28, 55, 100],
    upgradeCost: 60,
    desc: '藏着古老蓝精灵咒语书的蘑菇阁楼。'
  },
  {
    index: 4,
    type: 'ambush',
    villain: 'azrael',
    name: '阿兹猫伏击点',
    shortName: '阿兹猫!',
    icon: '🐱',
    color: '#d35400',
    penalty: 45,
    desc: '喵呜！阿兹猫藏在灌木丛里扑了出来！小心掉落蘑菇！'
  },
  {
    index: 5,
    type: 'property',
    group: 'garden',
    name: '蓝妹妹花园',
    shortName: '花花园',
    icon: '🌸',
    color: '#ec407a',
    price: 90,
    rent: [32, 65, 115],
    upgradeCost: 65,
    desc: '开满玫瑰与蓝莓花的梦幻花园。'
  },
  {
    index: 6,
    type: 'cage',
    name: '格格巫的笼子',
    shortName: '铁笼子',
    icon: '⛓️',
    color: '#7f8c8d',
    desc: '只是路过参观不会有事；若被格格巫抓进来，需暂停1回合或交 40 🍄 逃脱。'
  },
  {
    index: 7,
    type: 'property',
    group: 'garden',
    name: '蝴蝶草坪',
    shortName: '蝴蝶坪',
    icon: '🦋',
    color: '#ec407a',
    price: 95,
    rent: [35, 70, 125],
    upgradeCost: 70,
    desc: '微风拂过，彩色蝴蝶飞舞的阳光草坪。'
  },
  {
    index: 8,
    type: 'event',
    name: '蓝精灵奇遇',
    shortName: '奇遇卡',
    icon: '✨',
    color: '#9b59b6',
    desc: '触发一段经典的蓝精灵村故事奇遇！'
  },
  {
    index: 9,
    type: 'property',
    group: 'bakery',
    name: '贪吃鬼面包房',
    shortName: '面包房',
    icon: '🥐',
    color: '#f39c12',
    price: 110,
    rent: [40, 80, 140],
    upgradeCost: 75,
    desc: '烤得香喷喷的蓝莓派让路过的蓝精灵流口水！'
  },
  {
    index: 10,
    type: 'forage',
    name: '黄金蘑菇丛',
    shortName: '金蘑菇',
    icon: '🌟',
    color: '#2ecc71',
    minReward: 45,
    maxReward: 80,
    desc: '阳光照耀下的黄金蘑菇丛，有机会采到超级大蘑菇！'
  },
  {
    index: 11,
    type: 'property',
    group: 'bakery',
    name: '蓝莓果酱坊',
    shortName: '果酱坊',
    icon: '🫐',
    color: '#f39c12',
    price: 115,
    rent: [42, 85, 145],
    upgradeCost: 80,
    desc: '用新鲜蓝莓熬制甜蜜果酱的温馨工坊。'
  },
  {
    index: 12,
    type: 'feast',
    name: '魔法蘑菇林',
    shortName: '蘑菇林',
    icon: '🍄',
    color: '#16a085',
    minReward: 60,
    maxReward: 95,
    desc: '蓝精灵村最丰饶的秘密蘑菇圣地！免费大丰收！'
  },
  {
    index: 13,
    type: 'property',
    group: 'craft',
    name: '巧巧工坊',
    shortName: '巧巧坊',
    icon: '🔧',
    color: '#2980b9',
    price: 125,
    rent: [46, 92, 160],
    upgradeCost: 85,
    desc: '巧巧在这里发明各种神奇的木制小机关！'
  },
  {
    index: 14,
    type: 'ambush',
    villain: 'gargamel',
    name: '格格巫陷阱',
    shortName: '格格巫!',
    icon: '🧙',
    color: '#6c3483',
    penalty: 60,
    desc: '桀桀桀！格格巫挥舞魔杖设下了捕网！快保护好蘑菇！'
  },
  {
    index: 15,
    type: 'property',
    group: 'craft',
    name: '水车磨坊',
    shortName: '水磨坊',
    icon: '⚙️',
    color: '#2980b9',
    price: 130,
    rent: [48, 96, 165],
    upgradeCost: 90,
    desc: '叮咚作响的小溪水车，为全村提供动力。'
  },
  {
    index: 16,
    type: 'event',
    name: '魔法故事卡',
    shortName: '故事卡',
    icon: '📜',
    color: '#9b59b6',
    desc: '抽取一张蓝精灵魔法故事卡，看看会发生什么！'
  },
  {
    index: 17,
    type: 'forage',
    name: '萤火虫菇谷',
    shortName: '萤火菇',
    icon: '✨',
    color: '#27ae60',
    minReward: 40,
    maxReward: 75,
    desc: '夜晚也会发光的萤火虫山谷，遍地魔法蘑菇！'
  },
  {
    index: 18,
    type: 'castle',
    villain: 'gargamel',
    name: '格格巫城堡',
    shortName: '黑城堡',
    icon: '🏰',
    color: '#4a235a',
    penalty: 55,
    desc: '糟糕！误闯格格巫与阿兹猫的老巢！被施法抢走蘑菇并关进笼子！'
  },
  {
    index: 19,
    type: 'property',
    group: 'lake',
    name: '水晶湖畔',
    shortName: '水晶湖',
    icon: '💎',
    color: '#00acc1',
    price: 145,
    rent: [55, 110, 185],
    upgradeCost: 95,
    desc: '湖水清澈如水晶，倒映着蓝精灵村的天空。'
  },
  {
    index: 20,
    type: 'forage',
    name: '彩虹蘑菇圈',
    shortName: '彩虹菇',
    icon: '🌈',
    color: '#2ecc71',
    minReward: 50,
    maxReward: 85,
    desc: '传说中的精灵彩虹蘑菇圈，采摘收获满满！'
  },
  {
    index: 21,
    type: 'ambush',
    villain: 'azrael',
    name: '黑暗沼泽',
    shortName: '黑沼泽',
    icon: '🐾',
    color: '#c0392b',
    penalty: 55,
    desc: '格格巫派阿兹猫在沼泽巡逻，一不小心踩中埋伏！'
  },
  {
    index: 22,
    type: 'event',
    name: '蓝精灵奇遇',
    shortName: '奇遇卡',
    icon: '🎁',
    color: '#8e44ad',
    desc: '蓝精灵村总是充满惊喜与恶作剧！'
  },
  {
    index: 23,
    type: 'property',
    group: 'lake',
    name: '瀑布秘境',
    shortName: '秘瀑布',
    icon: '🏞️',
    color: '#00acc1',
    price: 160,
    rent: [60, 120, 200],
    upgradeCost: 100,
    desc: '村庄最珍贵的宝地，坐落着闪耀的彩虹瀑布！'
  }
];

export const STORY_CARDS = [
  {
    title: '蓝爸爸的隐身药水',
    icon: '🛡️',
    desc: '蓝爸爸赠予你一瓶魔法隐身护盾！下次遇到格格巫或阿兹猫攻击时可完全抵挡！',
    effect: 'shield'
  },
  {
    title: '乐乐的爆炸礼盒',
    icon: '🎁',
    desc: '“送你的礼物！”砰！乐乐的恶作剧礼盒炸出一团黑烟，吓得你掉了 35 🍄！',
    effect: 'mushrooms',
    amount: -35
  },
  {
    title: '蓝莓丰收节',
    icon: '🫐',
    desc: '全村举办蓝莓丰收庆典，大家为你送上了 65 🍄 节日奖励！',
    effect: 'mushrooms',
    amount: 65
  },
  {
    title: '被阿兹猫追着跑！',
    icon: '🐱',
    desc: '阿兹猫突然从树后窜出！你拼命狂奔向前冲刺 3 格！',
    effect: 'move',
    steps: 3
  },
  {
    title: '蓝妹妹的花环祝福',
    icon: '🌸',
    desc: '蓝妹妹为你戴上幸运花环，收获 50 🍄 并且心情大好！',
    effect: 'mushrooms',
    amount: 50
  },
  {
    title: '大胡子乐手吹喇叭',
    icon: '🎺',
    desc: '走音的喇叭声把树上的松果和蘑菇都震了下来！你捡到了 45 🍄！',
    effect: 'mushrooms',
    amount: 45
  },
  {
    title: '聪聪的长篇大论',
    icon: '📖',
    desc: '聪聪拉着你讲了半小时村规，你偷偷溜走时顺手采到了 40 🍄，但后退了 2 格。',
    effect: 'mushrooms_and_move',
    amount: 40,
    steps: -2
  },
  {
    title: '巧巧的蘑菇滑翔翼',
    icon: '🪁',
    desc: '搭上巧巧的新发明，直接飞回蓝精灵村广场并领取 60 🍄！',
    effect: 'goto_start'
  },
  {
    title: '格格巫的迷雾咒语',
    icon: '🌫️',
    desc: '森林突然起雾，格格巫顺手偷走了你篮子里的 40 🍄！',
    effect: 'mushrooms',
    amount: -40
  },
  {
    title: '秘密金蘑菇地图',
    icon: '🗺️',
    desc: '你在树洞里发现藏宝图，挖出满满一篮 80 🍄！',
    effect: 'mushrooms',
    amount: 80
  }
];

/**
 * Returns 3D board coordinates (x, z) for tile index 0..23
 * Ring of 7x7 tiles, tileSpacing = 2.6
 */
export const TILE_SPACING = 2.65;

export function getTilePosition(index) {
  const i = ((index % 24) + 24) % 24;
  const half = 3; // -3 .. +3
  let gx = 0;
  let gz = 0;

  if (i <= 6) {
    // Bottom edge: right (+3) to left (-3), z = +3
    gx = half - i;
    gz = half;
  } else if (i <= 12) {
    // Left edge: bottom (+3) to top (-3), x = -3
    gx = -half;
    gz = half - (i - 6);
  } else if (i <= 18) {
    // Top edge: left (-3) to right (+3), z = -3
    gx = -half + (i - 12);
    gz = -half;
  } else {
    // Right edge: top (-3) to bottom (+3), x = +3
    gx = half;
    gz = -half + (i - 18);
  }

  return {
    x: gx * TILE_SPACING,
    z: gz * TILE_SPACING,
    gx,
    gz
  };
}
