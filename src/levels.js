// Track Pieces Catalog, Party Box Pools & Preset Courses (1280x720 world)
window.USRLevels = (function () {
  const PIECE_DEFS = [
    { type: 'wood_plank', name: '木板橋', cat: 'build', w: 150, h: 24, desc: '平坦實用的木製賽道' },
    { type: 'wood_curve', name: '彎曲木弧道', cat: 'build', w: 170, h: 36, desc: '高速俯衝與飛躍的 U 型木坡' },
    { type: 'red_truss', name: '紅鐵架跳台', cat: 'build', w: 140, h: 52, desc: '適合起飛與做特技的斜坡' },
    { type: 'bounce_pad', name: '彈跳床', cat: 'build', w: 76, h: 18, desc: '踩上去會高高彈起！' },
    { type: 'boost_pad', name: '加速帶', cat: 'build', w: 110, h: 14, desc: '瞬間衝刺加速' },
    { type: 'honey', name: '黏黏蜂蜜', cat: 'trap', w: 100, h: 12, desc: '讓經過的選手速度大幅變慢' },
    { type: 'sawblade', name: '旋轉鋸片', cat: 'trap', w: 62, h: 62, desc: '碰到會直接撞毀！' },
    { type: 'spike_bar', name: '尖刺木條', cat: 'trap', w: 130, h: 30, desc: '充滿尖刺的障礙物' },
    { type: 'pendulum', name: '紫金大擺錘', cat: 'trap', w: 60, h: 110, desc: '左右擺盪把車手敲飛！' },
    { type: 'coin', name: '金幣', cat: 'bonus', w: 32, h: 32, desc: '收集可獲得額外分數' },
    { type: 'umbrella_item', name: '降落傘道具', cat: 'bonus', w: 36, h: 36, desc: '補充空中滑翔傘次數' }
  ];

  function getPieceDef(type) {
    return PIECE_DEFS.find((d) => d.type === type);
  }

  function rollPartyBox(count = 5) {
    const builds = PIECE_DEFS.filter((d) => d.cat === 'build');
    const traps = PIECE_DEFS.filter((d) => d.cat === 'trap');
    const bonus = PIECE_DEFS.filter((d) => d.cat === 'bonus');
    const pool = [
      builds[Math.floor(Math.random() * builds.length)],
      builds[Math.floor(Math.random() * builds.length)],
      traps[Math.floor(Math.random() * traps.length)],
      traps[Math.floor(Math.random() * traps.length)],
      bonus[Math.floor(Math.random() * bonus.length)]
    ];
    return pool.slice(0, count).map((d) => ({ ...d, rot: 0 }));
  }

  function createPartyBaseCourse(theme) {
    return {
      theme,
      start: { x: 110, y: 470 },
      finish: { x: 1160, y: 370 },
      pieces: [
        { type: 'wood_plank', x: 135, y: 495, w: 190, h: 26, rot: 0, locked: true },
        { type: 'wood_plank', x: 1145, y: 395, w: 170, h: 26, rot: 0, locked: true },
        // A starter central bridge with a small gap to build around
        { type: 'wood_curve', x: 420, y: 500, w: 170, h: 36, rot: 0, locked: false },
        { type: 'wood_plank', x: 850, y: 435, w: 150, h: 24, rot: -8, locked: false },
        { type: 'coin', x: 420, y: 445, w: 32, h: 32, rot: 0 },
        { type: 'coin', x: 850, y: 375, w: 32, h: 32, rot: 0 }
      ]
    };
  }

  // "Find the Coins!" Time Trial (inspired by 64.4s & 55.8s)
  function createFindCoinsCourse(theme = 'alpine') {
    return {
      theme,
      start: { x: 100, y: 500 },
      finish: { x: 1175, y: 240 },
      pieces: [
        { type: 'wood_plank', x: 130, y: 525, w: 200, h: 26, rot: 0, locked: true },
        { type: 'wood_curve', x: 325, y: 535, w: 185, h: 36, rot: 0 },
        { type: 'boost_pad', x: 325, y: 536, w: 110, h: 14, rot: 0 },
        { type: 'red_truss', x: 525, y: 470, w: 150, h: 52, rot: 0 },
        { type: 'bounce_pad', x: 675, y: 530, w: 76, h: 18, rot: 0 },
        { type: 'wood_plank', x: 765, y: 345, w: 170, h: 24, rot: 0 },
        { type: 'pendulum', x: 765, y: 210, w: 60, h: 110, rot: 0, phase: 0.4 },
        { type: 'wood_curve', x: 965, y: 360, w: 175, h: 36, rot: 0 },
        { type: 'sawblade', x: 590, y: 545, w: 62, h: 62, rot: 0 },
        { type: 'sawblade', x: 965, y: 430, w: 62, h: 62, rot: 0 },
        { type: 'wood_plank', x: 1165, y: 265, w: 170, h: 26, rot: 0, locked: true },
        // 8 Coins!
        { type: 'coin', x: 255, y: 485, w: 32, h: 32, rot: 0 },
        { type: 'coin', x: 390, y: 475, w: 32, h: 32, rot: 0 },
        { type: 'coin', x: 545, y: 390, w: 32, h: 32, rot: 0 },
        { type: 'coin', x: 675, y: 420, w: 32, h: 32, rot: 0 },
        { type: 'coin', x: 745, y: 295, w: 32, h: 32, rot: 0 },
        { type: 'coin', x: 840, y: 295, w: 32, h: 32, rot: 0 },
        { type: 'coin', x: 965, y: 300, w: 32, h: 32, rot: 0 },
        { type: 'coin', x: 1085, y: 220, w: 32, h: 32, rot: 0 }
      ]
    };
  }

  return {
    PIECE_DEFS,
    getPieceDef,
    rollPartyBox,
    createPartyBaseCourse,
    createFindCoinsCourse
  };
})();
