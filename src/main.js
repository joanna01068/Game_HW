import Phaser from 'phaser';
import './style.css';
import './audio.js';
import './art.js';
import './levels.js';
import './physics.js';
import './game.js';

class RacingScene extends Phaser.Scene {
  constructor() { super('Racing'); }
  create() {
    const surface = this.textures.createCanvas('race-surface', 1280, 720);
    window.USRGame.init(surface.getSourceImage());
    window.USRGame.frame(0);
    surface.refresh();
    this.add.image(0, 0, 'race-surface').setOrigin(0);
    bindControls(this.game.canvas);
  }
  update(time) {
    window.USRGame.frame(time);
    this.textures.get('race-surface').refresh();
  }
}

function bindControls(canvas) {
  const game = window.USRGame, audio = window.USRAudio;
  const activate = () => { audio.ensure(); audio.startBgm(); };
  const point = e => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*1280/r.width, (e.clientY-r.top)*720/r.height];
  };
  canvas.addEventListener('pointermove', e => game.setMouse(...point(e)));
  canvas.addEventListener('pointerdown', e => {
    activate();
    if (e.button === 2) game.rotateSelected(15);
    else if (e.button === 0) game.handleClick(...point(e));
  });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  const soundButton = document.getElementById('audio');
  function toggleSound() {
    audio.ensure();
    const muted = audio.toggleMute();
    soundButton.textContent = muted ? '音效：關' : '音效：開';
    soundButton.setAttribute('aria-pressed', String(muted));
  }
  const keys = new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyA','KeyD','KeyW','KeyI','KeyJ','KeyL','KeyR','KeyM']);
  window.addEventListener('keydown', e => {
    if (!keys.has(e.code)) return;
    e.preventDefault();
    if (e.code === 'KeyM') { if (!e.repeat) toggleSound(); return; }
    activate();
    if (e.code === 'KeyR') { if (!e.repeat) game.rotateSelected(15); return; }
    game.setKey(e.code, true);
  });
  window.addEventListener('keyup', e => game.setKey(e.code, false));
  window.addEventListener('blur', () => keys.forEach(k => game.setKey(k, false)));
  for (const [id, action] of [['party',game.startPartyMode],['coins',game.startCoinsMode],['lobby',game.openLobby]]) {
    document.getElementById(id).addEventListener('click', () => { activate(); action(); document.activeElement?.blur(); });
  }
  soundButton.addEventListener('click', toggleSound);
}

new Phaser.Game({
  type: Phaser.AUTO, parent: 'stage', width: 1280, height: 720,
  backgroundColor: '#24384b',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: RacingScene,
  render: { antialias: true }
});
