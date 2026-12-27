import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

function loadGame() {
  const texts = [];
  const gradient = {addColorStop(){}};
  const ctx = new Proxy({
    fillText(text) { texts.push(String(text)); },
    createLinearGradient() { return gradient; },
    createRadialGradient() { return gradient; },
    measureText(text) { return {width: String(text).length * 10}; }
  }, {get(target, key) { return key in target ? target[key] : () => {}; }});
  const sandbox = {console, Math, setInterval:()=>0, clearInterval(){}};
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  for (const file of ['audio','art','levels','physics','game']) {
    vm.runInContext(readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8'),sandbox,{filename:file+'.js'});
  }
  sandbox.USRAudio = {ensure(){},startBgm(){},sfx:new Proxy({}, {get:()=>()=>{}})};
  sandbox.USRGame.init({getContext:()=>ctx});
  let time = 0;
  const frame = (count=1) => { for(let i=0;i<count;i++) sandbox.USRGame.frame(time+=16); };
  return {...sandbox, texts, frame};
}

test('title, lobby, party selection, placement, countdown and race render', () => {
  const g=loadGame(), game=g.USRGame;
  g.frame(); assert.ok(g.texts.some(t=>t.includes('SHEEP RACCOON')));
  game.openLobby(); g.frame(); game.handleClick(640,495); g.frame();
  game.startPartyMode(); g.frame();
  game.handleClick(270,320); g.frame(); game.rotateSelected(15);
  game.handleClick(600,400); g.frame(160);
  game.setKey('KeyD',true); g.frame(30); game.setKey('KeyW',true); g.frame(20);
  game.setKey('KeyW',false); game.setKey('KeyD',false); g.frame(2500);
  assert.ok(g.texts.some(t=>t.includes('回合') || t.includes('下一回合')));
});

test('coin course has eight coins and can reach result', () => {
  const g=loadGame();
  const course=g.USRLevels.createFindCoinsCourse('alpine');
  assert.equal(course.pieces.filter(p=>p.type==='coin').length,8);
  g.USRGame.startCoinsMode(); g.frame(2800);
  assert.ok(g.texts.some(t=>t.includes('Find the coins!')));
});

test('jump, collect and crash callbacks follow physics', () => {
  const g=loadGame(), p=g.USRPhysics;
  const r=p.createRacer({id:'p1',isPlayer:true,x:100,y:488});
  const ground={type:'wood_plank',x:100,y:500,w:150,h:24,rot:0};
  const events=[];
  p.stepRacer(r,[ground],{},0.016,0,{x:1200,y:500},{});
  assert.equal(r.grounded,true);
  p.stepRacer(r,[ground],{jumpPressed:true,jumpHeld:true},0.016,0,{x:1200,y:500},{onJump:()=>events.push('jump')});
  assert.ok(r.vy<0); assert.deepEqual(events,['jump']);
  p.stepRacer(r,[{type:'coin',x:r.x,y:r.y-24}],{},0,0,{x:1200,y:500},{onCoin:()=>events.push('coin')});
  assert.equal(r.coins,1);
  p.stepRacer(r,[{type:'sawblade',x:r.x,y:r.y-24}],{},0,0,{x:1200,y:500},{onCrash:()=>events.push('crash')});
  assert.equal(r.alive,false); assert.deepEqual(events,['jump','coin','crash']);
});
