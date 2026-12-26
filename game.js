const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,dpr,playing=false,last=0,spawnTimer=0,shotTimer=0,elapsed=0,screenShake=0;
const mouse={x:innerWidth/2,y:innerHeight/2,down:false};
const keys={}; const player={x:0,y:0,r:15,health:100,angle:0};
let enemies=[],bullets=[],particles=[],score=0,kills=0,ammo=6,reserve=24,reloading=false,combo=1,comboTimer=0;

function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);if(!player.x){player.x=W/2;player.y=H/2}}
addEventListener('resize',resize);resize();

function reset(){player.x=W/2;player.y=H/2;player.health=100;enemies=[];bullets=[];particles=[];score=0;kills=0;ammo=6;reserve=24;reloading=false;combo=1;comboTimer=0;spawnTimer=0;elapsed=0;updateHUD()}

function spawn(){const side=Math.floor(Math.random()*4),m=80;let x,y;if(side===0){x=Math.random()*W;y=-m}else if(side===1){x=W+m;y=Math.random()*H}else if(side===2){x=Math.random()*W;y=H+m}else{x=-m;y=Math.random()*H}enemies.push({x,y,r:14+Math.random()*5,hp:2+Math.floor(elapsed/35),speed:42+Math.random()*25+elapsed*.32,hit:0})}
function shoot(){if(!playing||reloading||shotTimer>0)return;if(ammo<=0){reload();return}ammo--;shotTimer=.18;const a=player.angle;bullets.push({x:player.x+Math.cos(a)*25,y:player.y+Math.sin(a)*25,vx:Math.cos(a)*650,vy:Math.sin(a)*650,life:.9});screenShake=3;updateHUD()}
function reload(){if(reloading||ammo===6||reserve<=0)return;reloading=true;setTimeout(()=>{if(!playing)return;const n=Math.min(6-ammo,reserve);ammo+=n;reserve-=n;reloading=false;updateHUD()},850)}

function update(dt){elapsed+=dt;if(!playing)return;let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(touch.active){dx=touch.dx;dy=touch.dy}const l=Math.hypot(dx,dy)||1;player.x=Math.max(22,Math.min(W-22,player.x+dx/l*210*dt));player.y=Math.max(22,Math.min(H-22,player.y+dy/l*210*dt));if(touch.aim){player.angle=Math.atan2(mouse.y-player.y,mouse.x-player.x)}else player.angle=Math.atan2(mouse.y-player.y,mouse.x-player.x);shotTimer=Math.max(0,shotTimer-dt);if(mouse.down)shoot();
 spawnTimer-=dt;if(spawnTimer<=0&&enemies.length<18){spawn();spawnTimer=Math.max(.38,1.15-elapsed*.012)}
 for(const b of bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt}bullets=bullets.filter(b=>b.life>0&&b.x>-40&&b.x<W+40&&b.y>-40&&b.y<H+40);
 for(const e of enemies){const a=Math.atan2(player.y-e.y,player.x-e.x);e.x+=Math.cos(a)*e.speed*dt;e.y+=Math.sin(a)*e.speed*dt;e.hit=Math.max(0,e.hit-dt);if(Math.hypot(player.x-e.x,player.y-e.y)<player.r+e.r){player.health-=22*dt;if(player.health<=0){player.health=0;finish(false)}}for(const b of bullets){if(b.life>0&&Math.hypot(b.x-e.x,b.y-e.y)<e.r+b.r*.3){b.life=0;e.hp--;e.hit=.12;e.x+=Math.cos(a)*18;e.y+=Math.sin(a)*18;if(e.hp<=0){e.dead=true;kills++;combo=comboTimer>0?Math.min(5,combo+1):1;comboTimer=2;score+=100*combo;for(let i=0;i<7;i++)particles.push({x:e.x,y:e.y,vx:(Math.random()-.5)*180,vy:(Math.random()-.5)*180,life:.6+Math.random()*.5})}}}}
 enemies=enemies.filter(e=>!e.dead);comboTimer-=dt;if(comboTimer<=0)combo=1;screenShake*=.86;updateHUD()
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;p.vx*=.96;p.vy*=.96}particles=particles.filter(p=>p.life>0)
}

function updateHUD(){document.getElementById('healthBar').style.width=Math.max(0,player.health)+'%';document.getElementById('healthText').textContent=Math.ceil(player.health);document.getElementById('ammo').textContent=reloading?'—':ammo;document.querySelector('.ammo span').textContent='/ '+reserve;document.getElementById('score').textContent=String(score).padStart(6,'0');document.getElementById('combo').textContent='x'+combo+' COMBO';document.getElementById('objectiveText').textContent='HUNT '+Math.max(12-kills,0)+' HOUNDS';if(kills>=12&&playing)finish(true)}

function draw(){ctx.clearRect(0,0,W,H);const shake=screenShake?(Math.random()-.5)*screenShake:0;ctx.save();ctx.translate(shake,shake);
 ctx.fillStyle='#181b16';ctx.fillRect(-10,-10,W+20,H+20);ctx.globalAlpha=.38;ctx.fillStyle='#25291f';for(let x=-30;x<W+30;x+=82)for(let y=-30;y<H+30;y+=82){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+35,y-12);ctx.lineTo(x+66,y+8);ctx.lineTo(x+31,y+20);ctx.closePath();ctx.fill()}ctx.globalAlpha=1;
 // moonlit arena markings
 ctx.strokeStyle='rgba(197,194,170,.055)';ctx.lineWidth=1;for(let r=130;r<900;r+=130){ctx.beginPath();ctx.arc(W/2,H/2,r,0,Math.PI*2);ctx.stroke()}ctx.beginPath();ctx.moveTo(0,H*.5);ctx.lineTo(W,H*.5);ctx.moveTo(W*.5,0);ctx.lineTo(W*.5,H);ctx.stroke();
 // shots
 for(const b of bullets){ctx.strokeStyle='#ead8a8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-b.vx*.018,b.y-b.vy*.018);ctx.stroke()}
 // enemies stylized hounds
 for(const e of enemies){ctx.save();ctx.translate(e.x,e.y);const a=Math.atan2(player.y-e.y,player.x-e.x);ctx.rotate(a);ctx.fillStyle=e.hit?'#d86655':'#3a3e34';ctx.beginPath();ctx.ellipse(0,0,e.r+4,e.r*.72,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#252820';ctx.beginPath();ctx.moveTo(e.r*.2,-e.r*.5);ctx.lineTo(e.r*1.15,-e.r*.25);ctx.lineTo(e.r*1.05,e.r*.25);ctx.lineTo(e.r*.15,e.r*.5);ctx.fill();ctx.fillStyle='#11130f';ctx.beginPath();ctx.arc(e.r*.72,-e.r*.18,2,0,7);ctx.fill();ctx.restore()}
 // blood moon particles (stylized red flecks)
 for(const p of particles){ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle='#862c27';ctx.fillRect(p.x,p.y,3,3)}ctx.globalAlpha=1;
 // player
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.angle);ctx.fillStyle='#b6b39f';ctx.beginPath();ctx.arc(0,0,player.r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#292d27';ctx.beginPath();ctx.arc(-3,-2,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#6a2c28';ctx.fillRect(7,-4,29,8);ctx.fillStyle='#d0caba';ctx.fillRect(31,-2,12,4);ctx.restore();
 ctx.restore();
 // vignette
 const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.18,W/2,H/2,Math.max(W,H)*.68);g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(4,7,5,.72)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);

function finish(victory){playing=false;document.getElementById('endScreen').classList.remove('hidden');document.getElementById('endTitle').textContent=victory?'THE HUNT IS DONE':'TRACK LOST';document.getElementById('endKills').textContent=kills;document.getElementById('endScore').textContent=score}
function start(){reset();playing=true;document.getElementById('startScreen').classList.add('hidden');document.getElementById('endScreen').classList.add('hidden')}
document.getElementById('startButton').onclick=start;document.getElementById('restartButton').onclick=start;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='r')reload()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;const c=document.getElementById('crosshair');c.style.left=e.clientX+'px';c.style.top=e.clientY+'px'});addEventListener('mousedown',()=>mouse.down=true);addEventListener('mouseup',()=>mouse.down=false);
const touch={active:false,dx:0,dy:0,aim:false,id:null};const joy=document.getElementById('joystick'),stick=document.getElementById('stick');
joy.addEventListener('pointerdown',e=>{touch.active=true;touch.id=e.pointerId;joy.setPointerCapture(e.pointerId);joyMove(e)});joy.addEventListener('pointermove',e=>{if(touch.active&&e.pointerId===touch.id)joyMove(e)});function joyMove(e){const r=joy.getBoundingRect?joy.getBoundingRect():joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy),m=32;if(l>m){dx=dx/l*m;dy=dy/l*m}touch.dx=dx/m;touch.dy=dy/m;stick.style.transform=`translate(${dx}px,${dy}px)`}
function joyEnd(){touch.active=false;touch.dx=touch.dy=0;stick.style.transform='translate(0,0)'}joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){touch.aim=true;mouse.x=e.clientX;mouse.y=e.clientY;mouse.down=true}});canvas.addEventListener('pointermove',e=>{if(touch.aim&&e.pointerType==='touch'){mouse.x=e.clientX;mouse.y=e.clientY}});canvas.addEventListener('pointerup',()=>{mouse.down=false;touch.aim=false});document.getElementById('shootButton').addEventListener('pointerdown',e=>{e.prevent.preventDefault?e.prevent.preventDefault():e.preventDefault();mouse.down=true});document.getElementById('shootButton').addEventListener('pointerup',()=>mouse.down=false);
