'use strict';
(function(){
 const start=performance.now();
 if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(n){return this[n<0?this.length+n:n]}});
 if(!String.prototype.at)Object.defineProperty(String.prototype,'at',{value:function(n){return this[n<0?this.length+n:n]}});
 const canvas=window.CanvasRenderingContext2D?.prototype;
 if(canvas&&!canvas.roundRect)canvas.roundRect=function(x,y,w,h,r){
  r=Math.min(Array.isArray(r)?r[0]:r||0,Math.abs(w)/2,Math.abs(h)/2);
  this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()
 };
 if(window.HTMLDialogElement&&!HTMLDialogElement.prototype.showModal){
  HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')};
  HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')}
 }
 function ready(){
  const splash=document.getElementById('splash');
  if(!splash)return;
  const min=matchMedia('(prefers-reduced-motion:reduce)').matches?0:740;
  setTimeout(()=>{splash.classList.add('out');setTimeout(()=>splash.remove(),245)},Math.max(0,min-(performance.now()-start)))
 }
 document.addEventListener('DOMContentLoaded',ready,{once:true});setTimeout(ready,5000);
 window.addEventListener('load',()=>{
  if('serviceWorker'in navigator&&isSecureContext&&/\/station\/asia\/$/.test(new URL('.',location.href).pathname)){
   navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{})
  }
 })
})();
