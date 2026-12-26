const actors = (()=>{
const createCanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height})
const loadImage=async src=>{const im=new Image();im.crossOrigin='anonymous';im.src=src;await im.decode();return im}
return [
(()=>{const titles=['На качелях','Сладко спит','Листопад','Восторг','Бабочка','Подтянулся','Пяточки','Почти чихнул','Ку-ку!','Светлячки']
const W=627,pi=Math.PI,S=Math.sin,C=Math.cos
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const cut=(a,b,t)=>smooth((t-a)/(b-a))
async function init(){}
function draw(b,k,t){
const g=b.getContext('2d'),u=t*2*pi
const ease=(a,b,c,d)=>cut(a,b,t)*(1-cut(c,d,t)),peak=(a,w)=>Math.exp(-(((t-a)/w)**2))
const A=ease(.08,.38,.66,.95),B=S(u),v=S(2*u),beat=S(3*u),bounce=peak(.36,.055)-peak(.74,.055)
const at=(x,y,r,f,s=1,z=s)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,z);f();g.restore()}
const path=(c,p,w=0)=>{let j=new Path2D(p);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(j)}else{g.fillStyle=c;g.fill(j)}}
const oval=(c,x,y,w,h=w,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.abs(w),Math.abs(h),r,0,pi*2);g.fill()}
const line=(c,w,...p)=>{g.beginPath();g.moveTo(p[0],p[1]);if(p.length===4)g.lineTo(...p.slice(2));else if(p.length===6)g.quadraticCurveTo(...p.slice(2));else g.bezierCurveTo(...p.slice(2));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function grad(x,y,a,b,...colors){let z=g.createLinearGradient(x,y,a,b);colors.forEach((c,j)=>z.addColorStop(j/(colors.length-1),c));return z}
function heart(x,y,s,r=0){if(s<.01)return;at(x,y,r,()=>{path(grad(0,-95,0,100,'#ff95ac','#ff446c'),'M0 -50C-69 -131 -180 -30 0 98C180 -30 69 -131 0 -50');oval('#fff3ef',-47,-44,16,8,-.6)},s)}
function spark(x,y,r,color='#ffb71c'){if(r<.01)return;at(x,y,B*.2,()=>path(color,'M0 -1Q.1 -.12 .77 0Q.1 .12 0 1Q-.1 .12 -.77 0Q-.1 -.12 0 -1'),r)}
g.setTransform(b.width/W,0,0,b.height/W,0,0);g.clearRect(0,0,W,W);g.lineCap='round';g.lineJoin='round'
const gold='#f7b844',cream='#ffe9c7',dark='#82482e',fur='#f9bc4b',ink='#4d2a24'
let sw=[68*B,9*B,13*v,20*v,29*B,0,9*v,5*B,50*v,20*B][k]
const pull=[0,0,0,49*A*(.6-.4*C(3*u)),0,119*A,22*A,29*peak(.44,.16),76*A,0][k]
const tilt=[-.21*B,.27*A,-.15*v,.11*beat*A,.23*B,-.09*A,.15*v,-.16*A,.42*v,-.18*B][k]
let shut=Math.max(peak(.84,.038),[0,ease(.13,.33,.72,.92),peak(.6,.063),A,0,peak(.27,.073),0,peak(.55,.06),ease(.12,.22,.38,.49),0][k])
let joy=[A,0,0,A,0,.4*A,.65*A,0,ease(.44,.53,.74,.92),.5*A][k]
const gas=[0,.25*A,0,.95*A,.38*A,0,0,.75*peak(.44,.108),.43*joy,.34*A][k]
const shake=k===7?peak(.55,.038):0
const X=310+sw,Y=378-pull-12*sw**2/4624+5*v+18*shake
const rot=-sw*.004
function leaf(x,y,r,z,c='#91b728'){
at(x,y,r,()=>{path(c,'M0 0Q-25 -37 11 -61Q37 -22 0 0');path('#ffffff26','M0 0Q-8 -32 11 -61Q4 -32 0 0')},z)
}
function rope(s){
const x=s<0?150:468,y=101
const dx=X+s*50*C(rot)-x,dy=Y+s*50*S(rot)-y
let bend=23+.52*pull-s*sw*.55
function pt(h,m){
let a=dx+4*s*bend*(1-2*h),b=dy,len=Math.hypot(a,b)
return [x+h*dx+4*h*(1-h)*s*bend+b*m/len,y+h*dy-a*m/len]
}
g.beginPath();g.moveTo(...pt(0,-14*s))
g.lineTo(...pt(0,14*s))
for(let j=0;j<9;j++){let h=j/9,r=14+14*S(h*pi*.78);g.quadraticCurveTo(...pt(h+.05,(r+8)*s),...pt(h+1/9,r*s));g.lineTo(...pt(h+.095,(r-4)*s))}
for(let j=20;j>=0;j--)g.lineTo(...pt(j/20,-s*(14+14*j/20)))
g.closePath();g.fillStyle=grad(x,y,x,Y,'#ffb938','#f4b745','#e8a235');g.fill()
}
rope(-1);rope(1)
line('#8e502c',24,92,85,230,110,282,78,367,87)
line('#8e502c',23,349,86,424,96,466,102,525,84)
for(let s of [-1,1])at(s<0?92:525,85,0,()=>{
line('#8e502c',9,54,9,-35,7);line('#8e502c',9,15,4,-3,-9)
leaf(5,-6,-1+.06*v,1.25,'#689828');leaf(-19,3,-2.05+.08*B,1.08);if(s<0)leaf(1,6,-2.55+.08*v,1,'#699926')
},-s,1)
line('#8e502c',9,274,89,305,56);leaf(297,66,-.91+.09*B,1,'#689528');leaf(303,61,.64+.06*v,1)
for(let s of [-1,1])at(s<0?150:468,101,0,()=>{
path(cream,'M-15 0 Q-17 -36 16 -36 C52 -36 42 5 26 -9 Q22 -11 21 -17 Q14 -17 16 0 C18 19 -16 19 -15 0')
},-s,1)
at(X,Y,rot,()=>{
oval("#eda735",0,-9,67,39)
for(let s of [-1,1]){
const kick=(k===6?.9*A*(.65+.35*s*beat):k===3?.43*A*(1+s*v):k===0?.37*B*s:.12*v*s)
at(s*36,87,-s*kick,()=>{
const shift=9*s*S(u-.32)
line('#edaa39',38,0,0,s*36,22,s*27,45,s*12,68)
at(11*s, 74,.16*s*v,()=>{
line('#a76548',25,1,0,18,8,14,24)
for(let j=0;j<3;j++){line('#7f503b',10,7+j*8,13,12+j*8,20,7+j*8,30-j*2);line('#ac6c4e',8.4,7+j*8,12,12+j*8,20,7+j*8,30-j*2)}
},s*(1+.25*kick),1+.25*kick)
line(fur,36,0,6,s*49,28,s*10,66)
for(let j=0;j<3;j++)oval(gold,(32-j*5)*s,37+j*8,6,13,.4*s)
})
}
path(grad(0,-8,0,126,'#eda835','#ffbf48','#f6b741'),'M0 -25Q50 -22 70 27L64 25Q84 65 66 54Q72 87 61 80C55 120 30 134 19 122Q10 132 0 124Q-13 133 -21 122Q-51 130 -64 79Q-77 90 -68 54Q-87 66 -64 26L-70 29Q-54 -20 0 -25')
for(let s of [-1,0,1])oval(cream,14*s,s?0:10,12,18,s*-.56)
at(0,-86+(k===1?15*A+4*A*v:0)+10*shake,tilt,()=>{
for(let s of [-1,1])at(0,0,0,()=>{
path(grad(0,-127,0,83,'#ffb63d','#f6b945','#f8bf51'),'M-2 -110 C15 -143 65 -125 35 -105C68 -112 101 -82 83 -80Q110 -72 110 -49L103 -52Q127 -26 108 7Q114 45 97 35Q95 74 75 61Q60 89 30 80L-3 72Z')
oval('#97512f',88,-6,16,15)
},s,1)
path(cream,'M3 -59 C-34 -88 -96 -51 -88 2 Q-86 40 -32 68 Q0 83 32 68Q90 40 90 -8 C89 -57 38 -86 3 -59')
path(dark,'M3 -34C-49 -70 -94 6 -41 37Q3 86 45 37C97 3 49 -68 3 -34')
for(let s of [-1,1]){
let gaze=(k===4?15*B:k===9?10*v:k===2?9*B:0)
let h=1-smooth(shut),x=3+s*34,y=-3
at(x,y,0,()=>{
let curve=(1-h)*(13-24*joy),w=16+3*h
let eye='M-'+w+' 0 C-'+w+' '+(curve-26*h-2)+' '+w+' '+(curve-26*h-2)+' '+w+' 0 C'+w+' '+(curve+26*h+2)+' -'+w+' '+(curve+26*h+2)+' -'+w+' 0Z'
path('#281919',eye)
if(h>.002){g.save();g.clip(new Path2D(eye));g.globalAlpha=h;oval('#fff',1+gaze*.58,-9*h,5.5,5.5*h);oval('#ffffff44',-6,9*h,2,2*h);g.restore()}

})
g.globalAlpha=.46*joy;oval('#fe9978',s*53,17,11,5);g.globalAlpha=1
}
oval('#b77858',3,29,23,22)
for(let s of [-1,1])oval('#623627',3+6*s,19-2*shake,3.3,4,s*.4)
let d=9*joy,w=10-4*gas
at(3,35,0,()=>{
let shape='M-'+w+' 0 Q0 '+(d-3-7*gas)+' '+w+' 0 Q0 '+(d+3+17*gas)+' -'+w+' 0'
path(ink,shape);g.save();g.clip(new Path2D(shape));oval('#fa8b86',0,14,8,6);g.restore()
})
})
})
if(k===8){let p=ease(.03,.24,.39,.61);for(let s of [-1,1])at(310+s*206,446,0,()=>leaf(0,0,-.96,5.95*p,s<0?'#77ae35':'#9cc337'),s,1)}
if(k===1)for(let i=0;i<3;i++){let p=(t*2+i/3)%1;at(417+p*53,254-108*p,.19*B,()=>path('#9c80db','M-10 -10H10L-10 10H11',5),S(pi*p)*A)}
if(k===2)for(let i=0;i<5;i++){let p=(t+i*.2)%1;leaf(67+i*123+37*S(p*9),103+p*521,p*8+i,S(pi*p)*.78,i%2?'#a1c43b':'#eb9354')}
if(k===3||k===8)for(let s of [-1,1])heart(X+165*s,Y-112-28*v,joy*.33,s*.3)
if(k===4)at(311+172*B,159+147*B*B,.3*v,()=>{for(let s of [-1,1])at(0,0,0,()=>{oval('#9071e2',16,-9,14,23,.44);oval('#ff8cbb',12,10,11);oval('#fff',18,-12,4)},s*(.65+.35*C(9*u)),1);line(ink,5,0,-9,0,11)},A)
if(k===7)for(let s of [-1,1])spark(311+145*s,334,14*shake)
if(k===9)for(let i=0;i<9;i++){
let a=u+i*pi*2/9,x=311+222*S(a),y=361+175*C(a),r=(6+3*S(3*a+u))*A
g.globalAlpha=.19;oval('#ffcd00',x,y,2.4*r);g.globalAlpha=1;spark(x,y,r*1.6,'#ffb501');oval('#fffabb',x,y,r*.44)
}
}
;return {init,draw,titles}})(),
(()=>{const titles=['Хитрая улыбка','Есть идея!','Смутилась','Обнимаю','Привет!','Задумалась','Ура!','Воздушный поцелуй','Любопытно','Танец и поклон']
const W=1254,pi=Math.PI,S=Math.sin,C=Math.cos
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const cut=(a,b,t)=>smooth((t-a)/(b-a))
let src,head,legs=[],skirt,glance,locks=[]
function sprite(img,path){
 const b=createCanvas(W,W),q=b.getContext('2d');q.clip(new Path2D(path));q.drawImage(img,0,0);return b
}
async function init(){
let im=await loadImage('face1.webp')
src=createCanvas(W,W)
let ctx=src.getContext('2d')
ctx.drawImage(im,0,0)
let img=ctx.getImageData(0,0,W,W),d=img.data,st=[0]
while(st.length){
let id=st.pop(),p=4*id
if(!d[p+3]||Math.min(d[p],d[p+1],d[p+2])<228)continue
d[p+3]=0;st.push(id-1,id+1,id-W,id+W)
}
ctx.putImageData(img,0,0)
head=sprite(src,'M380 40H850V346L805 360 Q804 402 780 403 L766 397 Q708 485 615 478 Q521 469 477 402 Q451 428 447 399 Q417 386 420 340H380Z')
glance=sprite(head,'M0 0H1254V1254H0Z')
let q=glance.getContext('2d'),m=q.getImageData(0,0,W,W)
for(let y=311;y<370;y++)for(let x=560;x<715;x++){
 let p=(W*y+x)*4,v=m.data
 if(v[p+1]>v[p]+3){v[p]=255;v[p+1]=250;v[p+2]=251}
}
q.putImageData(m,0,0)
legs=[sprite(src,'M480 906L543 899L606 904L612 1170L618 1253H469Z'),sprite(src,'M621 906L684 901L727 1252H617L616 1155Z')]
skirt=sprite(src,'M444 862L497 746L525 647L695 643L742 757L788 855Q742 883 679 899Q565 919 444 862')
locks=[sprite(src,'M456 411L502 409Q510 509 540 593Q576 725 515 828L494 820Z'),sprite(src,'M753 417L780 411L748 815L726 831Q662 740 697 596Z')]
}
function draw(b,k,t){
const g=b.getContext('2d'),u=t*2*pi
const ease=(a,b,c,d)=>cut(a,b,t)*(1-cut(c,d,t)),peak=(a,w)=>Math.exp(-(((t-a)/w)**2))
const A=ease(.08,.38,.66,.95),B=S(u),v=S(2*u),beat=S(3*u),bounce=peak(.36,.055)-peak(.74,.055)
const at=(x,y,r,f,s=1,z=s)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,z);f();g.restore()}
const path=(c,p,w=0)=>{let j=new Path2D(p);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(j)}else{g.fillStyle=c;g.fill(j)}}
const oval=(c,x,y,w,h=w,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.abs(w),Math.abs(h),r,0,pi*2);g.fill()}
const line=(c,w,...p)=>{g.beginPath();g.moveTo(p[0],p[1]);if(p.length===4)g.lineTo(...p.slice(2));else if(p.length===6)g.quadraticCurveTo(...p.slice(2));else g.bezierCurveTo(...p.slice(2));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function grad(x,y,a,b,...colors){let z=g.createLinearGradient(x,y,a,b);colors.forEach((c,j)=>z.addColorStop(j/(colors.length-1),c));return z}
function heart(x,y,s,r=0){if(s<.01)return;at(x,y,r,()=>{path(grad(0,-95,0,100,'#ff95ac','#ff446c'),'M0 -50C-69 -131 -180 -30 0 98C180 -30 69 -131 0 -50');oval('#fff3ef',-47,-44,16,8,-.6)},s)}
function spark(x,y,r,color='#ffb71c'){if(r<.01)return;at(x,y,B*.2,()=>path(color,'M0 -1Q.1 -.12 .77 0Q.1 .12 0 1Q-.1 .12 -.77 0Q-.1 -.12 0 -1'),r)}
g.setTransform(b.width/W,0,0,b.height/W,0,0);g.clearRect(0,0,W,W);g.lineCap='round';g.lineJoin='round'
let tilt=0,body=0,dy=0,jump=0,foot=0,blush=0,eyeX=0,eyeY=0,wink=0,smile=0,open=0,kiss=0,arms=[0,0],headY=0
let blink=peak(.82,.039)
switch(k){
case 0:eyeX=-17*S(u)*A;tilt=.145*A;wink=peak(.52,.05);smile=A;break
case 1:eyeX=-12*A;eyeY=-5*A;tilt=.09*A;arms[0]=A;open=ease(.25,.36,.58,.76);body=.04*A;break
case 2:blush=A;blink=Math.max(blink,ease(.28,.39,.56,.67));headY=16*A;tilt=-.17*A;body=.055*v*A;break
case 3:arms=[A,A];smile=A;blink=Math.max(blink,ease(.35,.44,.62,.7));tilt=-.12*A;blush=A*.62;break
case 4:tilt=.12*A;arms[0]=A;smile=A;open=.7*A;body=-.078*A;break
case 5:eyeX=19*B*A;tilt=.19*B;arms[1]=A;eyeY=-5*A;break
case 6:jump=ease(.22,.42,.49,.71);dy=14*peak(.19,.06)+12*peak(.72,.055);arms=[ease(.18,.37,.6,.81),ease(.2,.38,.57,.79)];open=jump;blink=Math.max(blink,jump);foot=jump;break
case 7:arms[1]=ease(.06,.3,.64,.92);kiss=ease(.23,.32,.5,.61);wink=peak(.51,.09);tilt=-.09*A;blush=.6*A;break
case 8:body=-.16*B;tilt=-.14*B;eyeX=15*B;eyeY=-5*A;blink=peak(.54,.038);break
case 9:let dance=ease(0,.1,.49,.62),bow=ease(.55,.71,.78,.97);body=.12*beat*dance;tilt=-.11*beat*dance+.1*bow;headY=28*bow;dy=11*bow;foot=dance*beat;arms=[dance,dance];blink=Math.max(blink,bow);smile=A;break
}
const skin='#ffc19a',brown='#763932',purple='#c78ec6',stripe='#ab74ae'
function face(){
g.drawImage(head,0,0)
const foundation=grad(0,288,0,465,'#ffcca9','#ffc69f','#ffc69f')
path(foundation,'M489 304L521 285Q623 278 746 283L777 301L778 329L753 379Q700 465 625 463Q535 450 503 366Z')
oval('#bd654b',522,405,4.4,4.9)
for(let [x,y] of [[552,410],[566,416],[579,406],[706,402],[719,407]])oval('#e5987366',x,y,1.8)
for(let side of [-1,1]){
const left=side<0,x=left?575:698,f=Math.min(1,Math.max(blink,left?wink:0)*1.06),o=1-f
at(639,left?347:345,0,()=>{
const a=-22+37*f,b=-52+89*f,c=-40+67*f,d=19*f
const lid='M'+(8*f)+' '+d+' C33 '+c+' 90 '+b+' 125 '+a
const edge=lid+' C'+(131-41*f)+' '+(34+3*f)+' '+(71-38*f)+' '+(96-69*f)+' '+(8*f)+' '+d+'Z'
if(o>.001){
g.save();g.clip(new Path2D(edge))
g.fillStyle='#fffafb';g.fillRect(-2,-65,142,163)
oval('#579261',(left?50:48)+side*eyeX,-5+eyeY,26.8,29)
g.restore()
}
const lash='#522a22'
path(lash,lid+' Q129 '+(a-3)+' 125 '+(a-6)+' C90 '+(b-6)+' 33 '+(c-3-3*f)+' '+(8*f)+' '+(d-4*f)+'Z')
for(let j=0;j<3;j++){
const t=.79+.095*j,r=1-t,bez=(i,h,m,n)=>i*r*r*r+3*h*r*r*t+3*m*r*t*t+n*t*t*t
const xx=bez(8*f,33,90,125),yy=bez(d,c,b,a)
at(xx,yy-2,-.12*f,()=>path(lash,'M-6 0 Q6 -4 12 -18 Q14 -20 14 -16 Q14 -3 2 1 Z'),1-.24*f,1-.27*f)
}
},side,1)
if(blush>.01){g.globalAlpha=.41*blush;oval('#f37974',x+side*13,411,30,12);g.globalAlpha=1}
}
oval('#f6a982',642,399,11,6)
const h=smile,p=kiss,w=21+7*h-13*p
at(657-6*h,430,-.13,()=>{
const y1=(4-8*h)*(1-p)*(1-open),y2=(-7+3*h)*(1-p)*(1-open),mid=(14+4*h)*(1-p)*(1-open)
const top=mid-4-18*open-10*p,low=mid+5+17*open+10*p
const lip='M'+(-w)+' '+y1+' C'+(-.65*w)+' '+top+' '+(.55*w)+' '+top+' '+w+' '+y2+' C'+(.63*w)+' '+low+' '+(-.64*w)+' '+low+' '+(-w)+' '+y1+'Z'
g.save();g.clip(new Path2D(lip));g.fillStyle='#d66c50';g.fillRect(-32,-32,64,64)
g.globalAlpha=open;g.fillStyle='#833f37';g.fillRect(-32,-32,64,64);oval('#f68b82',1,12,15,6);g.restore()
})
}
function arm(s,p,front){
let ax=616+s*69,ay=509
let up=-.14,fore=-.27,L=135,R=135,wrist=0
let z=cut(.39,.66,t),wave=S(3*u-.45)
let target={
1:[1.14,3.04,147,190,.08],
3:[.53,-2.05,162,94,.20],
4:[.89,2.88+.27*wave,155,158,.28*S(3*u-1.1)],
5:[.31,-2.56,144,189,.12],
6:[2.15,2.42,150,157,-.2],
7:[ .36+z*.71,-2.22-2.37*z,137,205-79*z,-.26*z],
9:[1.09-.25*beat*s,1.62-.28*beat*s,144,148,.22*beat*s]
}[k]
let q=p*p*(2-p)
if(target){
up+=(target[0]-up)*p+.22*S(pi*p)
fore+=(target[1]-fore)*q
if(k===7&&s===1)fore=-.27+(-2.31+4.27*z)*q-2*pi*z;
L+=(target[2]-L)*p;R+=(target[3]-R)*q;wrist=target[4]*q-.18*S(pi*p)
}
let ex=ax+s*L*S(up),ey=ay+L*C(up),hx=ex+s*R*S(fore),hy=ey+R*C(fore)
if(k===3){hy-=14*A;hx-=s*11*A}
let angle=Math.atan2(hx-ex,hy-ey)
let cx=hx-20*S(angle),cy=hy-20*C(angle)
function sleeve(x,y,endX,endY,r,tint){
let len=Math.hypot(endX-x,endY-y)
at(x,y,-Math.atan2(endX-x,endY-y),()=>{
let shape='M-'+r+' 0 Q0 -'+(2*r)+' '+r+' 0 Q'+(r+5)+' '+len*.5+' 21 '+len+' Q0 '+(len+7)+' -21 '+len+' Q-'+(r+4)+' '+len*.5+' -'+r+' 0'
oval(tint,0,0,r,r)
path(grad(-r,0,r,0,'#bb81b8',tint,'#d59ece'),shape)
for(let j of [-15,-5,5,15])line('#af74af77',1.7,j,0,j+2,len*.5,j*.84,len-3)
},1,1)
}
if(!front){sleeve(ax,ay,ex,ey,26,'#ce96c9');return}
sleeve(ex,ey,cx,cy,23,'#d19aca')
at(hx,hy,-angle-s*wrist,()=>{
let spread=q*([4,6,7,9].includes(k)?1:0)
const fill=grad(-22,0,24,0,'#f9b58e','#ffcca6','#ffcca5')
path(fill,'M-16 -23 Q-27 4 -19 17 Q-16 29 1 28 Q22 28 22 9 L17 -23Z')
for(let i=0;i<4;i++){
let a=(i-1.5)*10,x=a*(1+.45*spread),y=18+[11,17,14,7][i]*spread+(k===1&&i===0?32*q:0)
line('#ffcca5',11,a,8,x,y)
}
line('#ffbf95',14,-12,-6,-23,0,-22-spread*10,10+spread*4)
for(let i=-1;i<=1;i++)line('#dc906a88',1.4,10*i,24-Math.abs(i)*2,10*i,19-Math.abs(i)*2)
},s,1)
at(cx,cy,-angle,()=>{path('#c58dc4','M-22 -8H22V3Q0 10 -22 3Z');line('#b77bb5',2,-21,-7,0,0,21,-7)})
}
at(615,677-jump*82,0,()=>{
g.translate(-615,-677)
for(let s of [-1,1])at(615+s*39,889,-s*(k===9?Math.max(0,foot*s)*.32:foot*.26),()=>{
g.scale(s,1)
path(grad(0,-24,0,185,'#54313e','#6b464f','#68414c'),'M-32 -66H42 C41 8 19 34 22 63 C32 153 -4 207 -2 260 Q-2 272 17 291 L28 313 L-24 323 Q-39 298 -35 259 C-31 185 -36 84 -32 -66Z')
path(grad(0,278,0,350,'#d7a8d1','#b883b8'),'M-35 273 C-33 292 -1 320 19 293 Q56 323 45 340 C34 359 -15 353 -36 313 Q-44 297 -35 273Z')
line('#edd0e8',3.3,12,314,-9,303,-10,327,12,314)
line('#edd0e8',3.3,12,314,26,293,38,313,12,314)
line('#edd0e8',3.3,12,314,6,325);line('#edd0e8',3.3,12,314,26,320)
})
at(614,855+dy,body,()=>{
g.translate(-614,-855);oval('#764225',616,396,136,109)
let sw=-body*40+tilt*33+v*4
path(grad(423,0,790,0,'#8e542d','#ac6734','#744226','#a15c2b','#854827'),`M421 328 Q425 578 ${491+sw} 790 Q619 830 ${734+sw} 790 Q795 597 806 323Z`)
at(616,677,-body*.6+.04*foot,()=>{path('#502650','M-66 -40H66L171 178 Q20 270 -172 185Z');for(let m=-3;m<4;m++){let b=m*45;g.save();g.clip(new Path2D('M-65 -40H65L171 178 Q20 270 -172 185Z'));path(grad(b-24,0,b+25,0,'#4e254e','#663663'),'M'+m*17+' -35 L'+(b+25)+' 240 H'+(b-16)+'Z');g.restore()}})
path(grad(520,510,710,585,'#c38ac4','#d29dd0','#b17db6'),'M538 488Q548 471 584 487L601 454H641L652 490Q709 484 708 520Q695 566 663 643H576Q524 519 538 488')
for(let j=-4;j<=4;j++)line('#b77db6',2,619+j*15,495,641+j*14,576,616+j*9,641)
path('#b67db5','M589 463L645 465L651 500Q619 513 583 498Z')
for(let side of [-1,1])at(615,345,tilt*.20+body*.15,()=>{
g.scale(side,1)
path(grad(60,0,160,0,'#bc7338','#ecb675','#b57137','#96562a'),'M106 21 C139 168 10 313 103 481 C76 335 164 203 161 23Z')
path('#ffcd8b66','M143 63 C145 223 76 312 103 466 C56 321 145 185 143 63Z')
},1,1)
at(615,366+headY,tilt,()=>{g.translate(-615,-366);face()})
arm(-1,arms[0]);arm(1,arms[1])
if(k===3)heart(616,745-157*A,1.33*A+.035*S(3*u)*A)
arm(-1,arms[0],true);arm(1,arms[1],true)
})
})
if(k===0){spark(840,270,29*wink);spark(877,232,16*wink)}
if(k===1&&A>.01)at(319,201,0,()=>{oval('#ffbd24',0,-6,57);oval('#ffe795',-15,-22,14);line('#9765ba',17,-21,48,21,48);line('#704b94',14,-14,68,14,68);for(let j=-3;j<=3;j++)line('#ffaa13',9,79*S(j*.72),-79*C(j*.72),100*S(j*.72),-100*C(j*.72))},A+.08*bounce)
if(k===3)for(let m of [-1,1])heart(620+m*246,607-145*A,.37*A,m*.22)
if(k===5&&A>.01)at(945,201,.24*B,()=>{path('#9460d8','M-45 -34C-42 -117 98 -79 27 -8L0 13V27',27);oval('#9460d8',0,69,15)},A)
if(k===6)for(let j=0;j<16;j++){let v=j*pi/8+t*.42; spark(616+483*S(v),464+372*C(v),A*(j%3?21:40),['#ffb129','#f26593','#70c6bf'][j%3])}
if(k===7)for(let m=0;m<3;m++){let f=(t-.43-.055*m)*2.3;if(f>0&&f<1)heart(734+362*f,437-167*f+m*68,S(pi*f)*.48,.21*B)}
if(k===8)at(618+B*355,134+195*B*B,.25*v,()=>{for(let s of [-1,1])at(0,0,0,()=>{oval('#aa78e5',29,-23,27,44,.48);oval('#f98ab7',22,18,21);oval('#fff4e5',36,-30,10)},s*(.65+.35*C(8*u)),1);line('#512e6e',10,0,-13,0,20)},ease(0,.1,.9,1))
if(k===9){for(let j of [-1,1])spark(620+j*290,642+102*j*beat,33*A)}
}
;return {init,draw,titles}})(),
(()=>{const titles=['Кто здесь?','Клюёт носом','Лист на макушке','Маленькое сердечко','Бабочка','Потягушки','Чешет ушко','Апчхи!','Ку-ку!','Звёздная ночь']
const W=627,pi=Math.PI,S=Math.sin,C=Math.cos
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const cut=(a,b,t)=>smooth((t-a)/(b-a))
let head,feet
async function init(){
let im=await loadImage('face2.webp')
function part(shape){
 const layer=createCanvas(1254,1254),ctx=layer.getContext('2d')
 ctx.clip(new Path2D(shape.replace(/[0-9]+/g,n=>String(2*n))));ctx.drawImage(im,0,0)
 let pixels=ctx.getImageData(0,0,1254,1254),d=pixels.data
 for(let i=0;i<d.length;i+=4)if(Math.min(d[i],d[i+1],d[i+2])>232)d[i+3]=0
 ctx.putImageData(pixels,0,0)
 return layer
}
head=part('M150 0H480V274L391 277Q309 336 228 277H150Z')
feet=part('M193 425L205 400L228 396Q263 383 307 461Q342 392 380 395L402 400L416 430V510L389 528Q400 559 362 556L308 543L234 556Q206 541 222 523L187 494Z')
let ctx=head.getContext('2d');ctx.scale(2,2)
for(let [x,y] of [[291,208],[372,176]]){
ctx.fillStyle='#32262c';ctx.beginPath();ctx.arc(x,y,23,0,Math.PI*2);ctx.fill()
}
}
function draw(b,k,t){
const g=b.getContext('2d'),u=t*2*pi
const ease=(a,b,c,d)=>cut(a,b,t)*(1-cut(c,d,t)),peak=(a,w)=>Math.exp(-(((t-a)/w)**2))
const A=ease(.08,.38,.66,.95),B=S(u),v=S(2*u),beat=S(3*u),bounce=peak(.36,.055)-peak(.74,.055)
const at=(x,y,r,f,s=1,z=s)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,z);f();g.restore()}
const path=(c,p,w=0)=>{let j=new Path2D(p);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(j)}else{g.fillStyle=c;g.fill(j)}}
const oval=(c,x,y,w,h=w,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.abs(w),Math.abs(h),r,0,pi*2);g.fill()}
const line=(c,w,...p)=>{g.beginPath();g.moveTo(p[0],p[1]);if(p.length===4)g.lineTo(...p.slice(2));else if(p.length===6)g.quadraticCurveTo(...p.slice(2));else g.bezierCurveTo(...p.slice(2));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function grad(x,y,a,b,...colors){let z=g.createLinearGradient(x,y,a,b);colors.forEach((c,j)=>z.addColorStop(j/(colors.length-1),c));return z}
function heart(x,y,s,r=0){if(s<.01)return;at(x,y,r,()=>{path(grad(0,-95,0,100,'#ff95ac','#ff446c'),'M0 -50C-69 -131 -180 -30 0 98C180 -30 69 -131 0 -50');oval('#fff3ef',-47,-44,16,8,-.6)},s)}
function spark(x,y,r,color='#ffb71c'){if(r<.01)return;at(x,y,B*.2,()=>path(color,'M0 -1Q.1 -.12 .77 0Q.1 .12 0 1Q-.1 .12 -.77 0Q-.1 -.12 0 -1'),r)}
g.setTransform(b.width/W,0,0,b.height/W,0,0);g.clearRect(0,0,W,W);g.lineCap='round';g.lineJoin='round'
const dark='#492b45',cream='#ffedc8',ink='#1b0f10'
const sneeze=peak(.56,.05),dream=ease(.13,.41,.69,.92)
const turn=[.35*v,.25*A,-.14*A,.26*A,.34*B,.37*A,-.18*A,.21*A,.34*A,.16*B][k]
const lean=[24*v,0,0,4*v,16*B,0,-12*A,0,0,7*v][k]
const rise=[-7*A,27*A+7*A*beat,8*peak(.46,.065),0,-5*A,-27*A,0,-16*A+50*sneeze,14*A,0][k]+3*v+12
const lift=k===8?ease(.07,.34,.52,.84):k===3?A:k===6?A:0
const joy=[.25,0,.4,1,.65,.6,.48,0,.98,.46][k]*(k===8?ease(.52,.67,.78,.97):A)
const closed=Math.max(peak(.89,.035),[0,dream,peak(.455,.051),ease(.37,.45,.6,.68),0,A,A*.93,sneeze,ease(.27,.34,.55,.63),0][k])
const lookX=k===4?8*B:k===0?8*v:k===9?6*B:0
const lookY=k===2?-6*A:k===4?-4*A:k===9?-5*A:0
function leaf(x,y,r,z){at(x,y,r,()=>{path('#8cb936','M0 0Q-39 -30 3 -68Q37 -32 0 0');path('#afcf43','M0 0Q-39 -30 3 -68Q-7 -29 0 0');line('#628826',3,0,7,0,-34)},z)}
line('#673a2b',15,109,598,166,556)
line('#673a2b',15,493,598,438,560)
for(let i=0;i<2;i++)line(i?'#804936':'#633628',i?33:47,19,563-i*6,232,548-i*6,375,551-i*6,606,563-i*6)
for(const x of [18,607])oval('#ce9061',x,561,10,20)
path(grad(290,270,300,528,'#472940','#41273f','#2a1828'),`M${310+lean} ${233+rise} Q${366+lean} ${244+rise} 364 331 Q434 528 350 530 H257Q191 478 257 325 Q240 ${260+rise} ${310+lean} ${233+rise}`)
g.drawImage(feet,0,0,627,627)
const hx=314+lean,hy=174+rise
function hand(s,front=false){
const p=k===6&&s===1?0:lift
const x0=310+s*60+lean*.7,y0=300+rise*.74
let endX=312+s*236,endY=537
const target=k===8?[hx+s*43+10,hy+24]:k===6?[hx-112,hy+43+12*S(5*u)]:[310+s*70,394+3*v]
let x=endX+(target[0]-endX)*p+s*30*S(pi*p),y=endY+(target[1]-endY)*p
let cx=310+s*(155+74*p),cy=405+p*(k===3?65:-14)
const shade=grad(x0,y0,x,y,'#43283e','#50304b','#492b45')
if(front){line(shade,44,(x0+2*cx+x)/4,(y0+2*cy+y)/4,(cx+x)/2,(cy+y)/2,x,y)}else line(shade,44,x0,y0,cx,cy,x,y)
for(let j=front?5:1;j<=9;j++){
let h=j/10,r=1-h,px=r*r*x0+2*r*h*cx+h*h*x,py=r*r*y0+2*r*h*cy+h*h*y
let a=Math.atan2(r*(cy-y0)+h*(y-cy),r*(cx-x0)+h*(x-cx))
at(px,py,a,()=>{for(const side of [-1,1])oval(shade,1,16*side,19,7,side*.17)})
}
at(x,y,-s*.43*(1-p)+s*p*.3,()=>{
line(cream,28,-14,15,-26,-20,18,-23,18,3)
oval(cream,0,0,23,23)
},-s,1)
}

function face(){
g.drawImage(head,-314,-174,627,627)
at(17,18,-.376,()=>{
for(const s of [-1,1]){
const h=1-smooth(closed)
at(44*s,0,0,()=>{
let c=closed*(12-24*joy)
let shape=`M-21 0 C-21 ${c-26*h-2} 21 ${c-26*h-2} 21 0 C21 ${c+26*h+2} -21 ${c+26*h+2} -21 0Z`
path(ink,shape)
if(h>.001){g.save();g.clip(new Path2D(shape));g.globalAlpha=h;oval('#fff',5+lookX,-10+lookY,6.6);oval('#fff',11+lookX,3+lookY,2.4);g.restore()}
g.globalAlpha=joy*.65;oval('#f28b91',s*9,24,9,4);g.globalAlpha=1
})
}
oval('#a08692',1,36,19.5,19)
for(let s of [-1,1])oval('#382331',1+6*s,31,2.6,4)
let gape=k===7?8*peak(.435,.082):k===1?5*dream:k===8?6*joy:0
path('#442834',`M-13 42Q1 ${40+11*joy-gape} 15 42Q1 ${45+11*joy+gape} -13 42`)
})
if(k===2){
let f=cut(.04,.45,t),fall=cut(.66,.97,t)
leaf(-8+30*S(f*pi)+158*fall,-142-22*(1-f)+289*fall,1.53+.15*v+4*fall,ease(.02,.24,.8,.99)*.83)
}
}
at(hx,hy,turn,face)
if(k===3){hand(-1);hand(1);heart(310,455-68*A+3*v,1.02*A)}
hand(-1,k===3);hand(1,k===3)
if(k===0)at(519,129,.15*v,()=>{path('#9061dd','M-18 -9C-24 -48 44 -39 7 0L0 6V12',10);oval('#9061dd',0,29,6)},A)
if(k===1)for(let i=0;i<3;i++){let p=(t*2+i/3)%1;at(460+p*66,166-105*p,.18*B,()=>path('#9c80db','M-10 -10H10L-10 10H11',5),S(pi*p)*A)}
if(k===3||k===8)for(let s of [-1,1])heart(312+s*191,302-89*joy,.28*joy,.2*s)
if(k===4)at(312+202*B,64+140*B*B,.3*v,()=>{for(let s of [-1,1])at(0,0,0,()=>{oval('#9071e2',16,-9,14,23,.44);oval('#ff8cbb',12,10,11);oval('#fff',18,-12,4)},s*(.65+.35*C(9*u)),1);line(ink,5,0,-9,0,11)},A)
if(k===5||k===7)for(let s of [-1,1])spark(313+179*s,173,23*(k===5?A:sneeze))
if(k===9)for(let i=0;i<10;i++){let a=u+i*pi/5;spark(313+251*S(a),264+220*C(a),(16+6*S(3*a+u))*A)}
}
;return {init,draw,titles}})(),
(()=>{const titles=['Фирменный лайк','Выше бровь','Точно!','От сердца','Привет!','Хм…','Победа','Подмигнул','Ну-ка, ну-ка','Дай пять']
const W=1254,pi=Math.PI,S=Math.sin,C=Math.cos
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const cut=(a,b,t)=>smooth((t-a)/(b-a))
let src,head,legs=[],skirt,glance,locks=[]
function sprite(img,path){
 const b=createCanvas(W,W),q=b.getContext('2d');q.clip(new Path2D(path));q.drawImage(img,0,0);return b
}
async function init(){
let im=await loadImage('face3.webp')
src=createCanvas(W,W)
let ctx=src.getContext('2d')
ctx.drawImage(im,0,0)
let img=ctx.getImageData(0,0,W,W),d=img.data,st=[0]
while(st.length){
let id=st.pop(),p=4*id
if(!d[p+3]||Math.min(d[p],d[p+1],d[p+2])<228)continue
d[p+3]=0;st.push(id-1,id+1,id-W,id+W)
}
ctx.putImageData(img,0,0)
head=sprite(src,'M412 0H840V393L716 417 Q615 522 520 429 L414 380Z')
let q=head.getContext('2d')
q.globalCompositeOperation='source-atop';q.fillStyle='#ffba91'
q.fill(new Path2D('M483 215H730L728 320Q711 363 662 367L658 410H576L570 366Q501 358 488 310Z'))
q.fillRect(588,369,72,41)
legs=[sprite(src,'M520 759Q618 794 691 759L711 787L730 800L840 1252H415Z')]
shirt=sprite(src,'M529 513L579 485L589 465H661L684 495L816 529L739 823L687 758Q627 780 541 759L545 640L532 566Z')
thumb=sprite(src,'M360 401H490L508 548L478 574Q481 623 407 608L370 566Z')
}
let thumb,shirt
function draw(b,k,t){
const g=b.getContext('2d'),u=t*2*pi
const ease=(a,b,c,d)=>cut(a,b,t)*(1-cut(c,d,t)),peak=(a,w)=>Math.exp(-(((t-a)/w)**2))
const A=ease(.08,.38,.66,.95),B=S(u),v=S(2*u),beat=S(3*u),bounce=peak(.36,.055)-peak(.74,.055)
const at=(x,y,r,f,s=1,z=s)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,z);f();g.restore()}
const path=(c,p,w=0)=>{let j=new Path2D(p);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(j)}else{g.fillStyle=c;g.fill(j)}}
const oval=(c,x,y,w,h=w,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.abs(w),Math.abs(h),r,0,pi*2);g.fill()}
const line=(c,w,...p)=>{g.beginPath();g.moveTo(p[0],p[1]);if(p.length===4)g.lineTo(...p.slice(2));else if(p.length===6)g.quadraticCurveTo(...p.slice(2));else g.bezierCurveTo(...p.slice(2));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function grad(x,y,a,b,...colors){let z=g.createLinearGradient(x,y,a,b);colors.forEach((c,j)=>z.addColorStop(j/(colors.length-1),c));return z}
function heart(x,y,s,r=0){if(s<.01)return;at(x,y,r,()=>{path(grad(0,-95,0,100,'#ff95ac','#ff446c'),'M0 -50C-69 -131 -180 -30 0 98C180 -30 69 -131 0 -50');oval('#fff3ef',-47,-44,16,8,-.6)},s)}
function spark(x,y,r,color='#ffb71c'){if(r<.01)return;at(x,y,B*.2,()=>path(color,'M0 -1Q.1 -.12 .77 0Q.1 .12 0 1Q-.1 .12 -.77 0Q-.1 -.12 0 -1'),r)}
g.setTransform(b.width/W,0,0,b.height/W,0,0);g.clearRect(0,0,W,W);g.lineCap='round';g.lineJoin='round'
const lift=ease(.09,.36,.63,.94),P=A,sm=[.8,0,.7,.95,.8,0,1,.95,0,.8][k]*P
const tilt=[-.08,.15,-.095,-.12,.10,.138,-.10,.105,-.18,.06][k]*P
const jump=k===6?ease(.22,.44,.49,.73):0
const nod=[12,0,-6,9,0,5,0,13,6,0][k]*P+(k===0?7*S(3*u)*P:0)
let blink=peak(.83,.033)
if(k===3)blink=Math.max(blink,ease(.38,.47,.59,.69))
if(k===6)blink=Math.max(blink,jump)
function face(){
g.drawImage(head,0,0)
for(const s of [-1,1]){
const f=smooth(Math.min(1,1.08*Math.max(blink,k===7&&s<0?peak(.495,.087):0)))
const x=s<0?542:671
let raise=([3,s<0?30:-3,13,0,8,s>0?-7:9,10,s<0?-8:16,6,12][k])*P
at(x,251-raise,-s*.035+(k===1||k===5?s*.13*P:0),()=>{
path(grad(-45,0,45,0,'#61402f','#784b35'),'M-46 2Q-45 -8 -34 -9 Q0 -13 35 -9Q47 -8 48 4Q48 10 40 9Q0 5 -40 9 Q-48 10 -46 2Z')
})
at(x,268,0,()=>{
const l=f*41,top=-5+f*62,base=102-f*45
let edge='M-46 '+l+' Q0 '+top+' 46 '+l+' C56 '+(base-25*(1-f))+' -56 '+(base-25*(1-f))+' -46 '+l+'Z'
if(f<.99){
g.save()
g.clip(new Path2D('M-46 '+l+' Q0 '+top+' 46 '+l+' C'+(59-44*f)+' '+(95-43*f)+' '+(-59+44*f)+' '+(95-43*f)+' -46 '+l+'Z'))
g.fillStyle='#fffafa';g.fillRect(-60,-10,120,115)
oval('#43596e',-s*15+(k===8?20:k===5?-14:k===1?10:0)*P,11+(k===3?15:k===5?-4:k===8?3+6*v:0)*P,19,20)
g.restore()}
line('#56392d',4+2*f,-45,l,0,top,45,l)
})
}
oval('#e89364',597,349,26,10)
let o=(k===6?jump:k===2||k===4?.65*P:0),h=(k===5||k===1||k===8?-1:0)*P
at(618,393,-.16+.16*sm,()=>{
const w=25+10*sm+6*h,mid=9+11*sm+17*h
const lip='M-'+w+' -2 Q0 '+(mid-5-26*o)+' '+w+' -5 Q0 '+(mid+5+26*o)+' -'+w+' -2Z'
path('#bf5746',lip);g.save();g.clip(new Path2D(lip));g.globalAlpha=o;oval('#713438',0,0,42,38);oval('#f58f78',0,20,20,10);g.restore()
})
}
function arm(){
let a=[.75,.28,1.02,.37,.93,.26,2.13,.37,.37,1.15][k],r=[-2.95,-.22,3.01,-2.16,2.88+.3*S(3*u),-2.60,2.54,-.27,-.23,2.82][k]
let p=P,q=p*p*(2-p)
let upper=.26+(a-.26)*p+.14*S(pi*p)
let fore=-.16+(r+.16)*q
let ex=533-154*S(upper),ey=551+154*C(upper)
let R=145+([92,145,175,145,170,239,158,145,145,165][k]-145)*q
let x=ex-R*S(fore),y=ey+R*C(fore)
const skin=grad(ex-26,ey,ex+31,ey,'#ffb489','#ffbf93','#ffa879')
line(skin,51,533,551,ex,ey)
at(533,551,upper,()=>{
oval('#13545c',0,0,38)
path(grad(-38,0,38,0,'#12505a','#175861','#10434c'),'M-38 0Q-42 45 -34 75Q0 82 34 75Q42 22 38 0Z')
line('#0f424c',13,-29,72,0,78,29,72)
for(let i=-3;i<=3;i++)line('#1a535b',3,i*9,70,i*9,78)
})
if(k===3)heart(634,721-107*p,1.09*p+.035*beat*p)
line(skin,49,ex,ey,x,y)
const spread=[4,9].includes(k)?q:0
if(k===0){
at(x,y,-.17*(1-p)+.05*beat*p,()=>{g.drawImage(thumb,-438,-548)},.62+.38*q+.04*peak(.41,.069))
return
}
at(x,y,fore+(k===4?.26*S(3*u-.6)*q:0),()=>{
const fill=grad(-33,0,33,0,'#ffa978','#ffc397','#ffb382')
oval(fill,0,12,29,34)
for(let i=0;i<4;i++){
let a=(i-1.5)*13
line('#ffbb8e',14,a,14,a*(1+.45*spread),34+[20,30,26,17][i]*spread+(i===0&&k===2?45*q:0))}
line('#ffb282',17,-17,1,-29,3,-28-15*spread,22)
if(!spread)for(let i=-1;i<2;i++)line('#df905e88',2,i*13,37,i*13,27)
},1+.56*spread*(k===9?1:0))
}
at(617,800-14*jump,0,()=>{
g.scale(1-.077*jump,1-.077*jump);g.translate(-617,-800)
path('#213051','M548 728H685L707 795L538 805Z');g.drawImage(legs[0],0,0)
let lean=[0,.03,-.05,-.02,-.075,.035,-.04,.05,-.087,.045][k]*P
at(621,747,lean,()=>{
g.translate(-621,-747)
path('#ffb186','M586 416H662V507H586Z')
oval('#14515a',549,546,30,35);g.drawImage(shirt,0,0)
at(619,424+nod,tilt,()=>{g.translate(-619,-424);face()})
arm()
})
})
if(k===0||k===7){spark(346,423,34*P);spark(314,467,17*P)}
if(k===2){spark(303,207,54*P);spark(241,245,21*P)}
if(k===3)for(let s of [-1,1])heart(622+s*254,603-134*P,.34*P,s*.19)
if(k===5)at(931,203,.15*B,()=>{path('#8960db','M-45 -34C-42 -117 98 -79 27 -8L0 13V27',27);oval('#8960db',0,70,15)},P)
if(k===6)for(let j=0;j<14;j++){let v=j*pi/7+t*.42;spark(616+483*S(v),464+372*C(v),P*(j%3?21:40),['#ffb129','#f26593','#70c6bf'][j%3])}
if(k===8)at(963,186+75*v,.22*v,()=>{for(let s of [-1,1])at(0,0,0,()=>{oval('#aa78e5',29,-23,27,44,.48);oval('#f98ab7',22,18,21)},s*(.65+.35*C(8*u)),1);line('#512e6e',10,0,-13,0,20)},P)
if(k===9&&P>.001)for(let i=-2;i<=2;i++){let a=i*.49;line('#ffb735',9*P+.001,320+114*S(a),402-114*C(a),320+(114+41*P)*S(a),402-(114+41*P)*C(a))}
}
;return {init,draw,titles}})(),
]})();
function hero(i,k=0){return '<canvas aria-hidden="true" width="360" height="360" data-actor="'+i+'" data-pose="'+k+'"></canvas>'}
function animateActors(){
 if(!window.requestAnimationFrame)return
 document.querySelectorAll('canvas[data-actor]:not([data-ready])').forEach(async b=>{
 b.dataset.ready=1
 const a=actors[+b.dataset.actor],k=+b.dataset.pose
 try{await (a.loaded??=a.init())}catch{b.hidden=true;return}
 let start=performance.now(),last=-100
 function frame(t){
 if(!b.isConnected)return
 if(t-last>32&&b.getBoundingClientRect().bottom>=0&&b.getBoundingClientRect().top<=innerHeight){
 last=t;a.draw(b,k,((t-start)/4200+.18)%1)}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(frame)
 }
 frame(start)
 })
}
