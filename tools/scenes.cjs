// Вечірнє місто для п’яти розділів. Запускати з кореня репозиторію.
const fs=require('node:fs');
let buf,seed;
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
const color=v=>v[0]==='$'?`url(#${v.slice(1)})`:'#'+v;
function r(x,y,w,h,c){buf+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color(c)}"/>`}
function p(d,c){buf+=`<path fill="${color(c)}" d="${d}"/>`}
function g(o=''){buf+='<g '+o+'>'}
function close(){buf+='</g>'}
function glow(x,y,a,b,c,o=.65){buf+=`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#${c})" opacity="${o}"/>`}
function light(x,y,s,c){r(x-s,y,2*s+1,1,c);r(x,y-s,1,2*s+1,c)}
function box(x,y,w,h,c){r(x,y+1,w,h-2,c);r(x+1,y,w-2,h,c)}
function stripe(x,y,n,c){for(let i=0;i<n;i++)r(x+i*3,y,1,1,c)}
function init(type) {
  seed=4077;
  buf=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 80" width="1024" height="320" shape-rendering="crispEdges">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#20203f"/><stop offset=".65" stop-color="#514986"/><stop offset="1" stop-color="#ac697b"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#433855"/><stop offset="1" stop-color="#211f39"/></linearGradient>
<linearGradient id="glass" x2="0" y2="1"><stop stop-color="#ffa35a"/><stop offset=".62" stop-color="#ffd48b"/><stop offset="1" stop-color="#ff9c58"/></linearGradient>
<linearGradient id="screen" x2="0" y2="1"><stop stop-color="#2c2561"/><stop offset="1" stop-color="#182444"/></linearGradient>
${Object.entries({warm:'ff8049',sun:'ffd889',mint:'5affd0',violet:'9970ff',rose:'fd589c',blue:'65a1ff'}).map(([k,c])=>`<radialGradient id="${k}"><stop stop-color="#${c}"/><stop offset="1" stop-color="#${c}" stop-opacity="0"/></radialGradient>`).join('')}
</defs>`;
  r(0,0,256,80,'$sky');glow(168,49,110,63,type==='books'?'rose':'violet',.24);
  for(let i=0;i<95;i++)r(10+rand(245),rand(52),1,1,['584c89','514d88','786baf','a99cd5','625d9a'][rand(5)]);
  for(const [x,y] of [[57,15],[101,30],[220,8],[121,9],[82,23],[241,26],[167,7],[39,37],[187,19]])light(x,y,1,'ac98dd');
  g('opacity=".45"');for(let i=0;i<9;i++){let x=rand(250),y=14+rand(25);r(x,y,8+rand(28),1,'7162a7');r(x+6,y-1,10,1,'6860a0');} close();
  let mx=88;
  glow(mx+3,13,18,17,'sun',.18);
  p('M89 7h5v1h2v1h1v2h1v5h-1v1h-2v2h-6v-1h-2v-2h-1v-6h1V8h2Z','ffe7a9');
  p('M88 5h5v1h2v2h1v5h-1v2h-2v1h-5v-1h-2v-2h-1V8h1V6h2Z','2d2b52');
  for(let layer=0;layer<3;layer++){
    let x=0;
    while(x<256){
      const w=5+rand(12),y=26+layer*11+rand(17);
      const c=['423c72','2e2e57','212340'][layer],d=['544987','393561','2d2c53'][layer];
      r(x,y,w,76-y,c);r(x+w-3,y,3,76-y,d);r(x+1,y-2,w-4,2,c);
      if(rand(4)===0){r(x+3,y-8,1,8,c);r(x+3,y-8,1,1,'f58c86')}
      for(let a=x+1;a<x+w-3;a+=3)for(let b=y+2;b<69;b+=4)if(!rand(3))r(a,b,1+rand(2),2,[d,d,'7a6393','eb936c','8978c7','7561a3'][rand(6)]);
      x+=w;
    }
  }
  r(0,67,256,13,'$floor');r(0,68,256,1,'5b5068');r(0,73,256,1,'15192b');
  r(0,74,256,6,'171b2f');
  for(let i=0;i<85;i++)r(40+rand(215),69+rand(11),rand(8)+1,1,['332a48','3e3658','645277','232442','594259'][rand(5)]);
  for(let i=0;i<10;i++)r(33+i*25,78,12,1,'3a3451');
}
function write(name){fs.writeFileSync('assets/'+name+'.svg',buf+'</svg>\n')}
const chars={
  B:['11110','11001','11001','11110','11001','11001','11110'],
  P:['11110','11001','11001','11110','11000','11000','11000'],
  I:['1111','0110','0110','0110','0110','0110','1111'],
  Z:['11111','00011','00110','01100','11000','11000','11111'],
  A:['01110','11011','11011','11111','11011','11011','11011'],
  C:['01111','11000','11000','11000','11000','11000','01111'],
  D:['11110','11011','11011','11011','11011','11011','11110'],
  E:['11111','11000','11000','11110','11000','11000','11111'],
  R:['11110','11001','11001','11110','11100','11010','11001']
};
function word(s,x,y,c) {
  for(const ch of s){
    const lines=chars[ch];
    let d='';
    lines.forEach((l,b)=>{for(const match of l.matchAll(/1+/g)){const a=match.index,w=match[0].length; d+=`M${x+a} ${y+b}h${w}v1h-${w}Z`}});
    p(d,c);
    x+=lines[0].length+2;
  }
}
function pole(x,y,flip=1){
  g(`transform="translate(${x} ${y}) scale(${flip} 1)"`);
  r(0,0,2,68-y,'141831');r(1,0,1,65-y,'474461');r(-1,64-y,4,5,'1a1a30');
  r(1,-1,9,2,'17192a');r(7,-2,5,2,'232440');r(6,0,7,1,'18172d');r(7,1,5,1,'ffdb8a');
  glow(9,4,13,14,'warm',.42);r(8,1,3,1,'ffffbc');
  p(`M7 2h5l7 ${64-y}h-20Z`,'$sun');close()
}
function bush(x,y){
  g(`transform="translate(${x} ${y})"`);
  box(-3,-4,9,5,'191c29');box(-2,-10,6,8,'182238');box(-1,-15,5,7,'14343f');
  r(-2,-11,2,4,'20504f');r(1,-12,2,7,'1e4149');r(-1,-14,2,5,'216354');r(0,-15,2,1,'448c72');
  r(-3,-9,1,3,'2a625a');r(2,-11,1,2,'377a63');r(4,-9,1,2,'31545b');
  r(-2,-5,7,1,'ca6a54');r(-2,-4,6,3,'813b40');r(-1,-4,2,3,'af5348');close();
}
const ink='13152e',shade='252348',plum='392858',butter='ffeea5',aqua='70ffe1',rose='ff87ac';
function street(c='warm') {
  glow(176,71,76,8,c,.38);
  for(let i=0;i<37;i++)r(109+rand(122),70+rand(9),rand(6)+1,1,
    (c==='warm'?['805265','ad645e','814465','af825a']:['636890','407b95','654a8c','88467d'])[rand(4)]);
  for(const [x,y] of [[105,19],[233,12],[78,42],[126,10],[211,17]])light(x,y,1+rand(2),c==='warm'?butter:'a3defe');
}
function books() {
  init('books');
  pole(95,34);pole(243,33,-1);street();
  glow(174,45,72,44,'warm',.28);
  // Дах, димар, цегла та світла вивіска у формі розгорнутої книжки.
  r(211,11,8,16,ink);r(212,12,4,11,'a5484c');r(210,10,10,2,'d66f58');
  r(214,7,3,1,'765677');r(216,5,7,1,'584567');r(222,4,2,1,'54476d');
  box(118,24,112,46,ink);r(120,26,108,41,'633046');
  for(let y=27;y<66;y+=3) for(let x=120+(y%2)*3;x<226;x+=6)
    r(x,y,5,2,x>217?'66354b':['90414a','a44b4b','b9514a','a24943'][rand(4)]);
  box(115,21,118,6,ink);r(116,21,115,1,'fba966');r(117,22,113,2,'cc6155');
  r(118,25,111,1,'743443');r(124,27,96,1,'64283b');
  for(const x of [146,198])r(x,15,3,6,ink);
  box(137,6,71,18,ink);box(138,7,69,16,'dc7346');box(139,8,67,14,'ffcc75');box(140,9,65,12,'672740');
  glow(176,15,50,14,'warm',.53);word('ABC',172,12,'c15542');word('ABC',172,11,butter);
  p('M145 13h6v1h3v1h2v-1h3v-1h6v8h-6v1h-8v-1h-6Z','ec6847');
  p('M146 10h6v1h2v1h2v-1h2v-1h6v9h-6v1h-6v-1h-6Z','fff6bd');
  r(154,12,2,8,'df7954');
  for(let y=12;y<18;y+=2){r(148,y,4,1,'ea9662');r(158,y,4,1,'e68d58')}
  light(197,15,1,butter);
  // Книжкові полиці і підвісні лампи.
  for(const [x,w] of [[123,23],[149,30],[182,16],[201,16],[220,6]]){
    r(x-1,33,w+2,34,ink);r(x,34,w,31,'82383e');r(x+1,35,w-2,28,'$glass');
    r(x,38,w,1,'ffca6a');r(x+1,64,w-2,1,'f7994d');
    if(x!==182){
      r(x+1,46,w-2,17,'77323d');
      for(let y=50;y<63;y+=6){
        r(x,y+1,w,1,'da7249');
        for(let px=x+2;px<x+w-2;px+=2){
          let h=rand(3)+2;
          r(px,y-h+1,1+rand(2),h,[aqua,'62b9bc',butter,'ff9c52','e7634c','fec669','da7183'][rand(7)]);
        }
      }
    }
    if(w>10) {
      let a=x+Math.floor(w/2);
      r(a,38,1,4,plum);r(a-1,41,3,1,'854147');r(a-2,42,5,1,'a64731');r(a-1,43,3,2,'fffbc6');glow(a,44,8,6,'sun',.73);
    }
  }
  r(183,46,14,1,'853641');r(184,58,12,8,'994042');r(185,60,10,4,'ba4b42');r(195,53,1,2,butter);
  r(181,67,18,1,'ffb865');r(180,68,20,2,'8d494c');r(179,70,22,1,ink);
  for(let x of [134,156,171,208]){r(x,39,2,25,'542036');r(x,40,1,23,'aa5546')}
  // Бірюзовий навіс, лоток і два вазони.
  r(118,37,102,2,'4b2c43');
  for(let i=0;i<14;i++){
    const x=120+7*i;
    const c=i%2?'ffc883':'36998c',d=i%2?'e78852':'246168';
    r(x+2,29,7,3,d);r(x+1,31,7,3,c);r(x,34,7,3,c);r(x,37,7,1,d);r(x+1,38,5,1,d);
  }
  for(let x=124;x<218;x+=14){r(x,38,1,1,'fffbb6');glow(x,38,4,5,'sun',.6)}
  box(141,59,19,10,ink);r(142,60,17,7,'9a4442');r(142,61,17,1,'e7895c');
  r(143,68,2,3,ink);r(156,68,2,3,ink);
  for(let x=143;x<158;x+=3)r(x,57-rand(2),2,4,[rose,'efb26d','65b7b4'][rand(3)]);
  bush(121,71);bush(176,72);bush(222,72);write('books');
}
function dome(){
  init('observatory');street('blue');
  glow(169,33,68,41,'violet',.42);
  // Планета з кільцями.
  g('transform="translate(219 18) rotate(-23)"');
  glow(0,0,20,17,'rose',.38);
  box(-7,-6,14,12,'ce649c');box(-6,-7,12,14,'dc74a7');r(-5,-5,10,2,'ffbb99');
  r(-7,-2,14,1,'f89292');r(-6,3,12,1,'9e608f');r(-4,6,8,1,'955580');
  p('M-7 -3h-5v1h-4v1h-2v2h3v1h6v1H9V2h6V1h3v-2h-3v-1h-4v-1H7v1h3v1h3v1h-3v1H-9V0h-5v-1h3v-1h4Z','ffdfb8');close();
  // Оглядовий майданчик і купол.
  box(116,45,107,25,ink);r(118,47,103,20,'4b4886');r(122,48,97,3,plum);
  for(let x=121;x<218;x+=8){
    r(x,52,6,10,ink);r(x+1,53,4,8,[butter,'6ad5ff','ba9bed','6784c5'][rand(4)]);
    r(x,56,6,1,plum);r(x+4,53,1,8,shade);
  }
  r(117,64,105,1,'7b69bc');r(115,67,110,2,'1b1a39');
  box(111,41,116,6,ink);r(112,42,114,2,'9686dc');r(112,45,114,1,'60ccef');
  for(let i=0;i<30;i++){
    const dx=Math.round(34*Math.sqrt(1-((30-i)/31)**2));
    r(163-dx,12+i,2*dx,1,ink);
    r(165-dx,12+i,2*dx-4,1,i<3?'c9d0ff':'7679c6');
    r(164,12+i,dx-3,1,'494582');r(163+Math.floor(dx*.65),12+i,Math.ceil(dx*.35)-2,1,'352d6d');
    r(164-Math.floor(dx*.67),12+i,3,1,'a19deb');r(164+Math.floor(dx*.42),12+i,1,1,'7477be');
  }
  r(125,39,76,3,'302960');r(127,39,72,1,'9e9def');
  box(149,43,27,26,ink);r(151,45,23,22,'5d5597');r(154,50,17,17,plum);r(155,51,15,15,'$glass');
  r(162,51,1,15,'9e5549');r(155,56,15,1,'a45652');r(151,46,23,1,aqua);glow(162,60,12,10,'warm',.45);
  r(151,68,23,1,'9ca0f2');r(149,69,27,2,'4d5088');r(146,71,33,1,ink);
  // Телескоп із лінзою.
  g('transform="translate(166 28) rotate(-23)"');
  box(-7,-8,17,18,ink);box(-4,-6,43,13,ink);r(-1,-5,37,9,'9aa8ea');
  r(-1,-5,36,3,'dbdfff');r(3,2,32,3,'6465a9');r(10,-6,4,12,'383259');r(26,-6,3,12,'383259');
  box(32,-8,8,16,ink);r(36,-7,3,14,'4f96b5');r(38,-5,2,10,aqua);glow(40,0,10,12,'mint',.4);close();
  for(const x of [117,207]){
    r(x,35,12,1,'97bcf8');r(x,36,12,4,'282847');r(x,40,12,1,'91d6ff');
    for(let i=0;i<4;i++)r(x+3*i,36,1,4,'4b427d');
  }
  pole(237,31,-1);bush(128,72);bush(194,71);light(114,24,2,'95eaff');write('observatory');
}
function warehouse(){
  init('warehouse');street('mint');pole(98,34);
  p('M115 28V25h6v-3h6v-2h6v-2h6v-2h7v-2h7v-2h7v-2h7V8h8v2h7v2h6v2h7v2h7v2h7v2h7v2h7v2h7v5H115Z',ink);
  r(117,27,112,43,ink);r(119,28,108,39,'396685');
  for(let y=28;y<67;y+=3)r(119,y,108,1,'285574');
  r(114,26,118,2,'53dfc5');r(115,28,116,1,'478a97');
  for(let x of [121,153,185]){
    r(x,35,30,32,ink);r(x+1,36,28,29,'262448');r(x+1,36,28,4,'99616b');
    r(x+1,37,28,1,'ffd08a');glow(x+15,42,22,16,'warm',.4);
    for(let y=40;y<64;y+=12) {
      r(x+1,y+11,28,1,'5e4a6a');
      for(let k=0;k<3;k++){
        let pos=x+2+k*9,h=7+rand(4);
        r(pos,y+11-h,8,h,['bc5d4d','ce8855','529892','9674ae'][rand(4)]);
        r(pos,y+11-h,8,1,'ffca88');r(pos+3,y+11-h,2,3,'f2bd81');r(pos+1,y+8,3,2,'f9e4b2');
      }
    }
  }
  box(154,10,34,19,ink);box(155,11,32,17,'38c79b');box(156,12,30,15,'163745');
  for(let s of [158,181]){
    r(s,14,4,1,aqua);r(s,24,4,1,aqua);r(s===158?s:s+3,14,1,10,aqua);
  }
  for(let i=0;i<3;i++){r(164,15+i*3,14,2,'4fbfb6');r(165,15+i*3,2,1,butter)}
  glow(171,20,27,16,'mint',.27);
  r(218,34,7,30,'2f425e');stripe(219,37,2,aqua);stripe(219,39,2,butter);
  // Навантажувач перед складом.
  r(149,47,16,19,ink);r(151,49,12,12,'649dcc');r(153,49,2,11,'b5dbee');r(159,56,4,5,'292745');
  box(142,59,25,10,ink);box(143,60,23,8,'e88b36');r(145,61,14,2,'ffc762');stripe(144,64,3,'5f363e');
  for(let x of [146,159]){box(x,65,7,7,ink);box(x+2,67,3,3,'9991ad')}
  r(168,46,2,24,'25213a');r(170,68,16,2,'101521');
  box(172,54,13,14,'703d37');r(173,55,11,12,'b87649');r(177,55,3,6,'e4b06a');r(174,63,4,2,butter);
  pole(243,33,-1);bush(119,71);bush(219,72);write('warehouse');
}
function train() {
  init('train');street('blue');
  // Лінії електропередач й два світлофори.
  for(let x of [111,215]){
    r(x,19,3,50,ink);r(x,20,1,48,'554568');r(x-10,18,25,2,ink);
    r(x-6,16,2,4,ink);r(x+9,16,2,4,ink);r(x+1,15,1,4,ink);
  }
  for(let x=0;x<256;x+=2){
    const t=((x+9)%104)/104;
    r(x,16+Math.round(17*t*(1-t)),2,1,ink);
    r(x,23+Math.round(8*t*(1-t)),2,1,'312948');
  }
  r(74,68,182,3,'131526');r(74,70,182,1,'746d99');
  r(74,75,182,2,'211e3a');
  for(let x=76;x<256;x+=8){r(x,71,3,4,'513146');r(x,72,3,1,'7b5c66')}
  // Пантограф і вагон.
  p('M148 33l-9 -5 14 -4h4l-13 4 10 5Z',ink);
  r(146,23,15,2,'161b36');
  for(let x of [123,180,196]){
    box(x-3,58,16,9,ink);box(x,62,6,6,'3f425f');box(x+1,63,4,4,ink);
  }
  box(111,31,93,33,ink);box(113,33,90,29,'6965a3');
  r(112,34,86,2,'f9bb8c');r(111,37,87,16,'352a52');
  r(112,53,85,3,'ea5573');r(112,57,86,3,'9c4072');
  for(let x of [115,125,146,156,166,187]){
    box(x,39,8,11,ink);r(x+1,40,6,9,'$glass');r(x+1,42,6,1,butter);r(x+1,39,6,1,'b77274');
    const j=rand(4);r(x+1+j,45,2,4,'834764');r(x+1,43,1,5,'fff8c2');
    glow(x+4,45,7,10,'warm',.3);
  }
  for(let x of [135,176]){
    r(x,37,10,24,ink);r(x+1,38,8,22,'cd6a83');r(x+2,40,6,10,'ffcc95');r(x+4,38,1,22,'573056');
    r(x+2,52,6,3,'a94060');r(x+1,60,8,1,'f19271');
  }
  box(197,31,22,35,ink);box(198,32,20,31,'f9968c');
  box(199,34,18,19,'372b54');r(200,35,16,4,ink);stripe(201,36,5,butter);stripe(201,37,5,butter);
  r(200,40,16,11,'4862a7');r(207,40,2,11,ink);r(201,41,2,8,'778ed4');r(210,41,2,8,'7684c6');
  r(198,54,20,7,'d94462');r(204,58,8,3,ink);
  for(let x of [200,213]){r(x,55,3,2,'fff4b6');glow(x+1,56,8,8,'sun',.62)}
  for(const [x,c,key] of [[101,rose,'rose'],[231,aqua,'mint']]){
    r(x+3,36,2,34,ink);box(x-1,24,10,22,ink);box(x,25,8,20,'272243');
    for(let j=0;j<3;j++)box(x+2,27+j*6,4,4,'0c1322');
    const y=x===101?27:39;box(x+2,y,4,4,c);glow(x+4,y+2,10,11,key,.67);r(x+2,y,2,1,'f6eab9');
    r(x+1,66,6,3,ink);
  }
  glow(160,66,65,5,'rose',.25);bush(246,71);write('train');
}
function rocket() {
  init('rocket');street('warm');glow(172,40,57,48,'blue',.24);
  // Стартова вежа і майданчик.
  for(let x of [127,203]){
    r(x,18,3,51,ink);r(x+1,15,1,51,'bf5561');r(x+12,19,3,51,ink);
    for(let y=18;y<65;y+=8) {
      r(x,y,15,2,'773557');r(x+2,y,10,1,'df6475');
      for(let i=0;i<8;i++)r(x+2+i,y+i,2,1,'602d50');
      r(x+11,y+1,2,2,'ffae60');
    }
    box(x-2,13,19,5,ink);r(x-1,14,17,2,'bd5472');r(x+3,8,1,6,ink);
    r(x+3,8,1,1,'ff5f87');glow(x+3,8,5,6,'rose',.62);
  }
  box(111,64,123,7,ink);r(113,65,119,2,'7a5472');
  for(let x=116;x<227;x+=6){r(x,68,3,1,'ffdc7d');r(x,69,3,1,'ff6567')}
  r(137,26,32,3,ink);r(182,35,27,3,ink);
  // Факел і двигуни.
  glow(172,62,38,23,'warm',.72);glow(172,64,22,12,'sun',.88);
  for(let x of [159,169,179]){
    box(x,50,8,6,ink);r(x+1,55,6,2,'f18149');
    for(let i=0;i<6;i++){
      const len=8+rand(9);r(x+i+1,57,1,len,'ff8945');r(x+i+1,57,1,len-4,butter);
    }
  }
  p('M156 53v-8h2v-6h3V22h2v-7h2v-5h2V7h2V4h3V2h2v2h2v3h2v3h2v5h2v7h2v17h3v6h2v8h-11v2h-12v-2Z',ink);
  r(163,20,19,28,'d2dbff');r(165,15,15,8,'edf7ff');r(166,21,6,23,'f7f5e9');
  r(177,19,4,28,'8589ba');r(181,26,1,19,'555582');
  p('M165 16v-4h2V9h2V6h2V4h3v2h2v3h2v3h2v4Z','fc6879');r(165,16,15,1,'b44472');r(169,9,2,5,'ffb477');
  box(167,21,11,12,'505680');box(168,22,9,10,ink);box(169,23,7,8,'53acd7');
  r(170,24,5,2,aqua);r(170,26,2,2,'bcf9ff');r(163,38,19,3,'fc6274');
  for(let x of [157,182]){box(x,31,6,21,ink);r(x+1,33,4,17,'c1c7f2');r(x+1,33,4,5,'fa6d80');r(x+1,45,4,6,'bc4567')}
  r(164,47,17,4,'646798');stripe(166,48,5,aqua);
  for(let layer=0;layer<2;layer++)for(let i=0;i<28;i++){
    const x=128+rand(83),w=6+rand(15),y=60+layer*6+rand(5);
    box(x,y,w,7+rand(4),layer?'78769a':['f1a392','dba4a1','f3b28e'][rand(3)]);
    r(x+2,y,w-4,2,layer?'908ab2':'ffcc9c');
  }
  glow(172,63,26,13,'sun',.7);pole(245,30,-1);write('rocket');
}
books();
dome();
warehouse();
train();
rocket();
