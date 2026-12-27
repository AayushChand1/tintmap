'use strict';

/* ------------------------------------------------------------------ *
 * Templates: flags and invented sample marks (no real brand logos)
 * ------------------------------------------------------------------ */
const svg=(vb,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;
const R_=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const burst=(cx,cy,n,r1,r2,f)=>{const p=[];for(let i=0;i<n*2;i++){const a=Math.PI*i/n,r=i%2?r2:r1;p.push((cx+r*Math.sin(a)).toFixed(1)+','+(cy-r*Math.cos(a)).toFixed(1))}return`<polygon points="${p.join(' ')}" fill="${f}"/>`};
const star=(cx,cy,r,f)=>{const p=[];for(let i=0;i<10;i++){const a=Math.PI*i/5,rr=i%2?r*.4:r;p.push((cx+rr*Math.sin(a)).toFixed(2)+','+(cy-rr*Math.cos(a)).toFixed(2))}return`<polygon points="${p.join(' ')}" fill="${f}"/>`};
const usaStars=()=>{let s='';for(let r=0;r<9;r++){const n=r%2?5:6;for(let c=0;c<n;c++)s+=star(6.3+c*12.6+(r%2?6.3:0),4.4+r*5.9,2.1,'#fff')}return s};
const spokes=(cx,cy,r,n,col)=>{let s='';for(let i=0;i<n;i++){const a=2*Math.PI*i/n;s+=`<line x1="${cx}" y1="${cy}" x2="${(cx+r*Math.cos(a)).toFixed(2)}" y2="${(cy+r*Math.sin(a)).toFixed(2)}" stroke="${col}" stroke-width=".5"/>`}return s};
const FLAGS=[
 {id:'nepal',name:'Nepal',svg:svg('0 0 110 150',`<path d="M6 6L104 74H52L104 144H6Z" fill="#DC143C" stroke="#003893" stroke-width="12" stroke-miterlimit="12"/><circle cx="27" cy="53" r="11" fill="#fff"/><circle cx="27" cy="49" r="10" fill="#DC143C"/>${burst(33,112,12,17,11,'#fff')}`)},
 {id:'japan',name:'Japan',svg:svg('0 0 300 200',R_(0,0,300,200,'#fff')+`<circle cx="150" cy="100" r="60" fill="#BC002D"/>`)},
 {id:'germany',name:'Germany',svg:svg('0 0 5 3',R_(0,0,5,1,'#000')+R_(0,1,5,1,'#DD0000')+R_(0,2,5,1,'#FFCE00'))},
 {id:'italy',name:'Italy',svg:svg('0 0 3 2',R_(0,0,1,2,'#008C45')+R_(1,0,1,2,'#F4F5F0')+R_(2,0,1,2,'#CD212A'))},
 {id:'france',name:'France',svg:svg('0 0 3 2',R_(0,0,1,2,'#0055A4')+R_(1,0,1,2,'#fff')+R_(2,0,1,2,'#EF4135'))},
 {id:'netherlands',name:'Netherlands',svg:svg('0 0 9 6',R_(0,0,9,2,'#AE1C28')+R_(0,2,9,2,'#fff')+R_(0,4,9,2,'#21468B'))},
 {id:'sweden',name:'Sweden',svg:svg('0 0 16 10',R_(0,0,16,10,'#006AA7')+R_(5,0,2,10,'#FECC02')+R_(0,4,16,2,'#FECC02'))},
 {id:'brazil',name:'Brazil',svg:svg('0 0 200 140',R_(0,0,200,140,'#009739')+`<polygon points="100,12 188,70 100,128 12,70" fill="#FEDD00"/><circle cx="100" cy="70" r="36" fill="#012169"/><path d="M66 76Q100 56 134 76" stroke="#fff" stroke-width="6" fill="none"/>`)},
 {id:'usa',name:'United States',svg:svg('0 0 190 100',R_(0,0,190,100,'#B22234')+[1,3,5,7,9,11].map(i=>R_(0,i*100/13,190,100/13,'#fff')).join('')+R_(0,0,76,7*100/13,'#3C3B6E')+`<g transform="translate(0,.4) scale(.97)">${usaStars()}</g>`)},
 {id:'uk',name:'United Kingdom',svg:svg('0 0 60 30',R_(0,0,60,30,'#012169')+`<path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" stroke="#C8102E" stroke-width="2"/><path d="M30 0V30M0 15H60" stroke="#fff" stroke-width="10"/><path d="M30 0V30M0 15H60" stroke="#C8102E" stroke-width="6"/>`)},
 {id:'india',name:'India',svg:svg('0 0 90 60',R_(0,0,90,20,'#FF9933')+R_(0,20,90,20,'#fff')+R_(0,40,90,20,'#138808')+`<circle cx="45" cy="30" r="8.5" fill="none" stroke="#000080" stroke-width="1"/>${spokes(45,30,8.5,24,'#000080')}<circle cx="45" cy="30" r="1.4" fill="#000080"/>`)},
 {id:'canada',name:'Canada',svg:svg('0 0 200 100',R_(0,0,200,100,'#D80621')+R_(50,0,100,100,'#fff')+`<polygon points="100,14 106,29 117,24 113,47 127,40 129,49 118,60 126,65 103,77 103,92 97,92 97,77 74,65 82,60 71,49 73,40 87,47 83,24 94,29" fill="#D80621"/>`)}
];
const LOGOS=[
 {key:'harbor',name:'Harbor Coffee',svg:svg('0 0 100 100',`<defs><clipPath id="c"><circle cx="50" cy="50" r="48"/></clipPath></defs><g clip-path="url(#c)">${R_(0,0,100,100,'#12355B')}<circle cx="50" cy="42" r="18" fill="#F4A259"/><path d="M0 62Q12 54 25 62T50 62T75 62T100 62V100H0Z" fill="#2EC4B6"/><path d="M0 78Q12 70 25 78T50 78T75 78T100 78V100H0Z" fill="#E8F1F2"/></g>`)},
 {key:'summit',name:'Summit Trek',svg:svg('0 0 100 100',`<path d="M5 86L38 30L60 64L70 50L96 86Z" fill="#264653"/><path d="M5 86L28 56L46 86Z" fill="#2A9D8F"/><path d="M38 30L47 46L38 42L30 47Z" fill="#fff"/><circle cx="74" cy="24" r="10" fill="#E9C46A"/>`)},
 {key:'bloom',name:'Bloom Studio',svg:svg('0 0 100 100',[0,72,144,216,288].map((a,i)=>`<ellipse cx="50" cy="29" rx="12" ry="21" fill="${i%2?'#8F2D56':'#D81159'}" transform="rotate(${a} 50 50)"/>`).join('')+`<circle cx="50" cy="50" r="9" fill="#FFBC42"/>`)},
 {key:'volt',name:'Volt Labs',svg:svg('0 0 100 100',`<rect x="4" y="4" width="92" height="92" rx="22" fill="#111827"/><polygon points="56,12 28,56 46,56 40,88 72,40 53,40" fill="#FACC15"/><circle cx="76" cy="26" r="6" fill="#38BDF8"/>`)}
];
const dataUri=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);

/* every other country comes from the open-source flag-icons package (MIT) on jsDelivr.
   The FLAGS drawings above are used as they are, so the popular ones work offline. */
const FLAG_CDN='https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/';
const CODES=('ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bv bw by bz ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm do dz ec ee eg eh er es et eu fi fj fk fm fo fr ga gb gb-eng gb-nir gb-sct gb-wls gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu id ie il im in io iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt tv tw tz ua ug um us uy uz va vc ve vg vi vn vu wf ws xk ye yt za zm zw').split(' ');
const SPECIAL={'gb-eng':'England','gb-nir':'Northern Ireland','gb-sct':'Scotland','gb-wls':'Wales',xk:'Kosovo'};
let regionNames=null;try{regionNames=new Intl.DisplayNames(['en'],{type:'region'})}catch(e){}
const countryName=c=>SPECIAL[c]||(regionNames&&regionNames.of(c.toUpperCase()))||c.toUpperCase();
const LOCAL_CODE={nepal:'np',japan:'jp',germany:'de',italy:'it',france:'fr',netherlands:'nl',sweden:'se',brazil:'br',usa:'us',uk:'gb',india:'in',canada:'ca'};
const POPULAR=FLAGS.map(f=>({key:LOCAL_CODE[f.id],name:f.name,svg:f.svg}));
const ALL=CODES.map(key=>POPULAR.find(p=>p.key===key)||{key,name:countryName(key)}).sort((a,b)=>a.name.localeCompare(b.name));
const ALIASES={us:'usa america',gb:'uk great britain england',tr:'turkey',kr:'south korea',kp:'north korea',ci:'ivory coast',cz:'czech republic',mm:'burma',nl:'holland',ae:'uae emirates',cd:'drc congo',sz:'swaziland',mk:'macedonia',cv:'cape verde',va:'vatican'};
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
