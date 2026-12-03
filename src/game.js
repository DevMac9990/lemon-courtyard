/* Cocos2d-JS scene: sprites, touch input, actions, particles, and board transitions. */
(function(){
'use strict';
const $=id=>document.getElementById(id),R=LemonRules,CELL=64,OFFSET=32;
const point=(r,c)=>cc.p(c*CELL+OFFSET,448-r*CELL-OFFSET);
const safeLoad=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const safeSave=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
let scene,toastTimer,audio,returnFocus;
const state={board:[],nodes:[],score:0,moves:24,level:1,target:1500,best:Number(safeLoad('lemon-best',0))||0,tools:{hint:3,shuffle:2,hammer:2},busy:false,ended:false,hammer:false,sound:safeLoad('lemon-sound',true)===true,keyboard:[0,0]};
function toast(message){$('floating-message').textContent=message;$('floating-message').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('floating-message').classList.remove('show'),1400);}
function playSound(count=2){if(!state.sound)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume();[0,1,2].slice(0,count>=5?3:2).forEach((v)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+v*.065;o.type='sine';o.frequency.value=[523.25,659.25,783.99][v];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.07,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.23);});}catch{}}
function update(){
 $('score').textContent=state.score.toLocaleString();$('target').textContent=$('side-target').firstChild.textContent=state.target.toLocaleString();$('moves').textContent=state.moves;$('level-label').textContent='第 '+String(state.level).padStart(2,'0')+' 关';$('progress').style.width=Math.min(100,state.score/state.target*100)+'%';$('best').innerHTML=state.best.toLocaleString()+'<small> 分</small>';
 document.querySelector('.moves').classList.toggle('low',state.moves<=5);document.querySelectorAll('.score-stars i').forEach((s,i)=>s.classList.toggle('earned',state.score>=state.target*[.33,.66,1][i]));
 ['hint','shuffle','hammer'].forEach(k=>{$('count-'+k).textContent=state.tools[k];$('tool-'+k).disabled=state.tools[k]===0||state.ended||state.busy;});
 $('tool-hammer').classList.toggle('selected',state.hammer);$('hint-text').textContent=state.hammer?'选择一个水果，小木锤帮你消掉它':'点击 2 个或更多相邻同色水果，就能消除';
 $('sound').setAttribute('aria-pressed',String(state.sound));$('sound').setAttribute('aria-label',state.sound?'关闭音乐与音效':'开启音乐与音效');$('sound').querySelector('span').textContent=state.sound?'音乐与音效开启':'音乐与音效关闭';
}
function modal(icon,title,body,action,callback,closable=true){returnFocus=document.activeElement;$('modal-icon').textContent=icon;$('modal-title').textContent=title;$('modal-body').innerHTML=body;$('modal-action').textContent=action;$('modal-action').onclick=()=>{closeModal();if(callback)callback();};$('modal-close').hidden=!closable;$('modal').hidden=false;$('modal-action').focus();}
function closeModal(){if(!$('modal-close').hidden){$('modal').hidden=true;returnFocus?.focus?.();}else{$('modal').hidden=true;}}
function blocked(){return state.busy||state.ended||!$('modal').hidden;}
function start(level=1){
 clearTimeout(toastTimer);$('floating-message').classList.remove('show');$('floating-message').textContent='';
 state.level=level;state.target=1500+(level-1)*500;state.score=0;state.moves=24;state.tools={hint:3,shuffle:2,hammer:2};state.busy=false;state.ended=false;state.hammer=false;state.board=R.ensurePlayable(R.createBoard());state.keyboard=[0,0];scene.clearHighlights();scene.renderBoard(true);update();
}
function settle(){
 state.busy=false;
 if(state.score>=state.target){state.ended=true;safeSave('lemon-level',Math.max(state.level+1,Number(safeLoad('lemon-level',1))||1));modal('✿','收获满满的小快乐','<p>第 '+state.level+' 关完成！你为小院收集了</p><div class="modal-score">'+state.score.toLocaleString()+' <small style="font-size:14px">分</small></div><p>还剩 '+state.moves+' 步，真是甜甜的一局。</p>','去下一站 →',()=>start(state.level+1),false);}
 else if(state.moves===0){state.ended=true;modal('☁','休息一下，再来一局','<p>这次收集了 <b>'+state.score.toLocaleString()+' 分</b>，<br>距离目标还差 '+(state.target-state.score).toLocaleString()+' 分。<br>多找几颗连在一起的水果试试吧。</p>','再试一次',()=>start(state.level),false);}
 else if(!R.bestGroup(state.board).length){state.board=R.shuffled(state.board);scene.renderBoard(true);toast('没有相邻水果，帮你换一盘');}
 update();
}
function remove(r,c){
 if(blocked())return;scene.clearHighlights();const hammer=state.hammer,g=hammer?[[r,c]]:R.groupAt(state.board,r,c);
 if(g.length<2&&!hammer){const n=state.nodes[r][c];n.runAction(cc.sequence(cc.rotateTo(.055,-10),cc.rotateTo(.055,10),cc.rotateTo(.055,0)));$('hint-text').textContent='这颗水果有点孤单，试试连在一起的吧';return;}
 state.busy=true;state.hammer=false;if(hammer)state.tools.hammer--;else state.moves--;
 const gain=R.scoreFor(g.length);state.score+=gain;if(state.score>state.best){state.best=state.score;safeSave('lemon-best',state.best);}update();playSound(g.length);
 if(g.length>=5)toast((g.length>=8?'太棒了！':'甜蜜连消！')+' +'+gain);
 const pop=GameUI.text(scene.fx,'+'+gain,point(r,c).x,point(r,c).y+12,28,'#fff6ab','#704327');pop.runAction(cc.sequence(cc.spawn(cc.moveBy(.7,cc.p(0,55)),cc.fadeOut(.7)),cc.removeSelf()));const old=state.nodes;g.forEach(([y,x])=>{const n=old[y][x];scene.particles(n.getPosition(),state.board[y][x]);n.runAction(cc.sequence(cc.spawn(cc.scaleTo(.17,0),cc.fadeOut(.16)),cc.removeSelf()));});
 const result=R.collapse(state.board,g);state.board=result.board;
 scene.scheduleOnce(function(){
   const next=Array.from({length:R.SIZE},()=>Array(R.SIZE));
   result.motions.forEach(m=>{let n;if(m.fresh){n=scene.fruit(m.type);n.setPosition(point(m.from,m.col));scene.fruits.addChild(n);}else n=old[m.from][m.col];next[m.to][m.col]=n;n.runAction(cc.moveTo(.27+Math.abs(m.to-m.from)*.025,point(m.to,m.col)).easing(cc.easeBackOut(1.15)));});
   state.nodes=next;scene.scheduleOnce(settle,.54);
 },.18);
}
window.LemonScene=cc.Scene.extend({
 onEnter:function(){this._super();scene=this;this.boardRoot=new cc.Node();this.boardRoot.setPosition(16,238);this.addChild(this.boardRoot,2);this.boardRoot.addChild(new cc.LayerColor(cc.color(113,80,45,255),448,448));this.background=new cc.DrawNode();this.boardRoot.addChild(this.background);for(let r=0;r<7;r++)for(let c=0;c<7;c++){const p=point(r,c);this.background.drawRect(cc.p(p.x-29,p.y-29),cc.p(p.x+29,p.y+29),cc.color(249,224,162,255),0,cc.color(0,0,0,0));}
 this.fruits=new cc.Node();this.boardRoot.addChild(this.fruits);this.highlights=new cc.Node();this.boardRoot.addChild(this.highlights,3);this.fx=new cc.Node();this.boardRoot.addChild(this.fx,5);
 cc.eventManager.addListener({event:cc.EventListener.TOUCH_ONE_BY_ONE,swallowTouches:true,onTouchBegan:function(touch){const p=scene.boardRoot.convertToNodeSpace(touch.getLocation());if(p.x<0||p.y<0||p.x>=448||p.y>=448)return false;remove(Math.floor((448-p.y)/CELL),Math.floor(p.x/CELL));return true;}},this);
 const canvas=$('gameCanvas');canvas.tabIndex=0;canvas.addEventListener('keydown',e=>{if(blocked())return;let [r,c]=state.keyboard;const dirs={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};if(dirs[e.key]){e.preventDefault();r=Math.max(0,Math.min(6,r+dirs[e.key][0]));c=Math.max(0,Math.min(6,c+dirs[e.key][1]));state.keyboard=[r,c];scene.highlight([[r,c]]);}else if(e.key==='Enter'||e.key===' '){e.preventDefault();remove(r,c);}else if(e.key==='Escape'){state.hammer=false;scene.clearHighlights();update();}},true);
 bindUI();start();this.ui=GameUI.create(this,'lemon');
 },
 fruit:function(type){const sprite=new cc.Sprite(LemonArt.textures[type]);sprite.setScale(62/sprite.getContentSize().width);return sprite;},
 renderBoard:function(animate){this.fruits.removeAllChildren();state.nodes=Array.from({length:7},()=>Array(7));for(let r=0;r<7;r++)for(let c=0;c<7;c++){const n=this.fruit(state.board[r][c]);n.setPosition(point(r,c));this.fruits.addChild(n);state.nodes[r][c]=n;if(animate){const scale=n.getScale();n.setScale(0);n.runAction(cc.sequence(cc.delayTime((r+c)*.018),cc.scaleTo(.28,scale).easing(cc.easeBackOut())));}}},
 clearHighlights:function(){this.highlights.removeAllChildren();},
 highlight:function(group){this.clearHighlights();group.forEach(([r,c])=>{const d=new cc.DrawNode(),p=point(r,c);d.drawCircle(cc.p(0,0),26,0,40,false,2,cc.color(137,164,94,235));d.setPosition(p);this.highlights.addChild(d);d.runAction(cc.repeatForever(cc.sequence(cc.spawn(cc.scaleTo(.55,1.08),cc.fadeTo(.55,95)),cc.spawn(cc.scaleTo(.55,1),cc.fadeTo(.55,255)))));});},
 particles:function(p,type){const colors=[cc.color(236,201,91),cc.color(235,151,156),cc.color(159,188,132),cc.color(175,164,208),cc.color(238,180,124)];for(let i=0;i<6;i++){const d=new cc.DrawNode();d.drawDot(cc.p(0,0),2+Math.random()*2,colors[type]);d.setPosition(p);this.fx.addChild(d);const a=Math.PI*2*i/6;d.runAction(cc.sequence(cc.spawn(cc.moveBy(.4,cc.p(Math.cos(a)*36,Math.sin(a)*36)),cc.fadeOut(.4),cc.scaleTo(.4,.2)),cc.removeSelf()));}}
});
function bindUI(){
 $('tool-hint').onclick=()=>{if(blocked()||!state.tools.hint)return;state.hammer=false;state.tools.hint--;const g=R.bestGroup(state.board);scene.highlight(g);toast('这里有 '+g.length+' 颗小快乐');update();};
 $('tool-shuffle').onclick=()=>{if(blocked()||!state.tools.shuffle)return;state.tools.shuffle--;state.hammer=false;scene.clearHighlights();state.board=R.shuffled(state.board);scene.renderBoard(true);toast('换个心情，再出发');playSound();update();};
 $('tool-hammer').onclick=()=>{if(blocked()||!state.tools.hammer)return;state.hammer=!state.hammer;scene.clearHighlights();update();};
 $('restart').onclick=()=>{if(state.busy)return;modal('↻','重新收集小快乐？','<p>本关分数和步数将重新开始，<br>最佳纪录会好好保留。</p>','重新开始',()=>start(state.level));};
 $('guide-nav').onclick=()=>modal('☼','小院的快乐指南','<p>在 24 步内达到目标分数，就能去下一站。</p><ul><li>点击 <b>2 个以上相邻同色水果</b> 即可消除。</li><li>一次消除越多，得分越高；5 个起额外加 50 分。</li><li>小提示会圈出最大的水果组合。</li><li>换一换会重排棋盘；小木锤消除任意单颗。</li><li>道具不消耗步数，每关重新补充。</li><li>也可以用方向键选格，空格或回车消除。</li></ul>','开始收集快乐');
 $('sound').onclick=()=>{state.sound=!state.sound;safeSave('lemon-sound',state.sound);if(state.sound)playSound();update();};
 $('modal-close').onclick=closeModal;$('modal').onclick=e=>{if(e.target===$('modal')&&!$('modal-close').hidden)closeModal();};document.addEventListener('keydown',e=>{if($('modal').hidden)return;if(e.key==='Escape'&&!$('modal-close').hidden)closeModal();if(e.key==='Tab'){const nodes=[$('modal-close'),$('modal-action')].filter(n=>!n.hidden);if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes[nodes.length-1].focus();}else if(!e.shiftKey&&document.activeElement===nodes[nodes.length-1]){e.preventDefault();nodes[0].focus();}}});
}
})();
