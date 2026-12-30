// Draws one marigold: rings of ruffled petals, darker in the gaps, seen from the front.
function rnd(seed){let s=seed*9301+49297;return()=>((s=(s*9301+49297)%233280)/233280)}
function marigold(c,x,y,r,pal,seed=1){
  const R=rnd(seed);c.save();c.translate(x,y);c.rotate(R()*6.28);
  c.fillStyle=pal[0];c.beginPath();c.arc(0,0,r*.86,0,7);c.fill();
  const rings=[[1,17],[.84,15],[.68,13],[.52,10],[.35,7],[.18,4]];
  rings.forEach(([k,n],i)=>{const o=R()*6.28;
    for(let j=0;j<n;j++){const a=o+j/n*6.283+(R()-.5)*.16,L=r*k*(.94+R()*.1),w=r*k*(3.5/n)*(1.02+R()*.2);
      c.save();c.rotate(a);
      c.fillStyle=pal[0];petal(c,L*1.0,w*1.12);           // the gap's shadow
      c.fillStyle=pal[1+Math.min(pal.length-2,Math.floor((i+R()*1.5)/6*(pal.length-1)))];petal(c,L*.955,w*.94);
      c.restore();}
  });
  c.restore();
}
function petal(c,L,w){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.45,-w*.62,L*.84,-w*.56);
  c.quadraticCurveTo(L*.96,-w*.5,L*.93,-w*.26);c.quadraticCurveTo(L*1.04,-w*.12,L*.95,0);c.quadraticCurveTo(L*1.04,w*.14,L*.93,w*.28);
  c.quadraticCurveTo(L*.95,w*.52,L*.83,w*.56);c.quadraticCurveTo(L*.45,w*.62,0,0);c.fill();}
function leaf(c,x,y,L,a,dark,light,vein){c.save();c.translate(x,y);c.rotate(a);
  c.fillStyle=dark;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(L*.2,-L*.2,L*.62,-L*.2,L,0);c.bezierCurveTo(L*.62,L*.2,L*.2,L*.2,0,0);c.fill();
  c.fillStyle=light;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(L*.2,-L*.2,L*.62,-L*.2,L,0);c.lineTo(0,0);c.fill();
  c.strokeStyle=vein;c.lineWidth=L*.018;c.beginPath();c.moveTo(0,0);c.lineTo(L*.96,0);c.stroke();c.restore();}
const PAL={orange:['#A83A00','#E65C00','#F57A00','#FF9412','#FFB03A'],yellow:['#B86A00','#F0A000','#FFBC0A','#FFD02E','#FFE169'],deep:['#7E2200','#C74300','#E05A00','#F07414','#FF9233']};
