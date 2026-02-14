const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const SCALE = 4;
const WIDTH = 320;
const HEIGHT = 180;

canvas.width = WIDTH * SCALE;
canvas.height = HEIGHT * SCALE;
ctx.scale(SCALE, SCALE);

let keys = {};
document.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

let state = "menu";

class Player{
constructor(){
this.x=20;
this.y=100;
this.w=16;
this.h=24;
this.vx=0;
this.vy=0;
this.speed=2;
this.jump=5;
this.onGround=false;
this.energy=100;
this.pulse=false;
this.pulseR=0;
}

update(){
if(this.energy<=0){state="gameover";}

this.energy-=0.02;

if(keys["a"]) this.vx=-this.speed*(this.energy/100);
else if(keys["d"]) this.vx=this.speed*(this.energy/100);
else this.vx=0;

if(keys["w"] && this.onGround){
this.vy=-this.jump;
this.onGround=false;
}

this.vy+=0.3;
this.x+=this.vx;
this.y+=this.vy;

if(this.y+this.h>150){
this.y=150-this.h;
this.vy=0;
this.onGround=true;
}

if(keys["e"] && !this.pulse && this.energy>10){
this.pulse=true;
this.pulseR=0;
this.energy-=10;
}

if(this.pulse){
this.pulseR+=4;
if(this.pulseR>50) this.pulse=false;
}
}

draw(){
ctx.fillStyle="#00e5ff";
ctx.fillRect(this.x,this.y,this.w,this.h);

if(this.pulse){
ctx.beginPath();
ctx.arc(this.x+8,this.y+12,this.pulseR,0,Math.PI*2);
ctx.strokeStyle="rgba(0,229,255,0.5)";
ctx.stroke();
}
}
}

class Enemy{
constructor(x){
this.x=x;
this.y=126;
this.w=16;
this.h=24;
this.alive=true;
}

update(player){
if(!this.alive)return;

let dist=player.x-this.x;
if(Math.abs(dist)<100){
this.x+=Math.sign(dist)*0.5;
}

if(
player.x<this.x+this.w &&
player.x+player.w>this.x &&
player.y<this.y+this.h &&
player.y+player.h>this.y
){
player.energy-=0.2;
}

if(player.pulse){
let dx=(player.x-this.x);
let d=Math.abs(dx);
if(d<player.pulseR){
this.alive=false;
player.energy+=10;
}
}
}

draw(){
if(!this.alive)return;
ctx.fillStyle="#333";
ctx.fillRect(this.x,this.y,this.w,this.h);
ctx.fillStyle="red";
ctx.fillRect(this.x+6,this.y+6,4,4);
}
}

class Shard{
constructor(x,y){
this.x=x;
this.y=y;
this.size=6;
this.collected=false;
}

update(player){
if(this.collected)return;

if(
player.x<this.x+this.size &&
player.x+player.w>this.x &&
player.y<this.y+this.size &&
player.y+player.h>this.y
){
this.collected=true;
player.energy+=15;
}
}

draw(){
if(this.collected)return;
ctx.fillStyle="#ffd700";
ctx.fillRect(this.x,this.y,this.size,this.size);
}
}

class Boss{
constructor(){
this.x=260;
this.y=90;
this.w=32;
this.h=40;
this.hp=5;
}

update(player){
if(this.hp<=0){state="win";}

let dist=player.x-this.x;
if(Math.abs(dist)<150){
this.x+=Math.sign(dist)*0.3;
}

if(player.pulse){
let dx=(player.x-this.x);
let d=Math.abs(dx);
if(d<player.pulseR){
this.hp--;
player.energy+=5;
}
}
}

draw(){
ctx.fillStyle="#550000";
ctx.fillRect(this.x,this.y,this.w,this.h);
ctx.fillStyle="white";
ctx.fillText("HP:"+this.hp,this.x,this.y-5);
}
}

const player=new Player();
const enemies=[new Enemy(120),new Enemy(200)];
const shards=[new Shard(150,110),new Shard(220,110)];
const boss=new Boss();

function drawGround(){
ctx.fillStyle="#222";
ctx.fillRect(0,150,WIDTH,30);
}

function drawUI(){
ctx.fillStyle="gray";
ctx.fillRect(10,10,100,6);
ctx.fillStyle="#00e5ff";
ctx.fillRect(10,10,player.energy,6);
}

function gameLoop(){
ctx.clearRect(0,0,WIDTH,HEIGHT);

if(state==="menu"){
ctx.fillStyle="white";
ctx.fillText("Pulse of Zero",100,80);
ctx.fillText("Press Enter",110,100);
if(keys["enter"]) state="play";
}

else if(state==="play"){
player.update();
enemies.forEach(e=>e.update(player));
shards.forEach(s=>s.update(player));
boss.update(player);

drawGround();
player.draw();
enemies.forEach(e=>e.draw());
shards.forEach(s=>s.draw());
boss.draw();
drawUI();
}

else if(state==="gameover"){
ctx.fillStyle="red";
ctx.fillText("Game Over",110,90);
}

else if(state==="win"){
ctx.fillStyle="lime";
ctx.fillText("Time Restored!",90,90);
}

requestAnimationFrame(gameLoop);
}

gameLoop();