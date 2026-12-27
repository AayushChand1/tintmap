'use strict';

/* ------------------------------------------------------------------ *
 * MapLibre style (OpenMapTiles schema, served by OpenFreeMap)
 * ------------------------------------------------------------------ */
function buildStyle(R,o){
  const Z=[5,8,10,12,14,16,18,20];
  const T={motorway:[.6,1.2,2,3.4,6.4,13,26,52],trunk:[.5,1,1.7,3,5.6,12,24,48],primary:[.35,.8,1.4,2.5,5,11,22,44],secondary:[.2,.5,1,1.9,4.2,9.6,19,38],tertiary:[0,.3,.7,1.4,3.4,8,16,32],minor:[0,0,.45,1,2.4,6.4,13,26],service:[0,0,0,.4,1.4,3.8,8,16],path:[0,0,0,.25,.8,1.8,3.2,5]};
  const CL={motorway:['motorway'],trunk:['trunk'],primary:['primary'],secondary:['secondary'],tertiary:['tertiary'],minor:['minor'],service:['service'],path:['path','track']};
  const tiers=['motorway','trunk','primary','secondary'];
  if(o.detail>=2)tiers.push('tertiary','minor');
  if(o.detail>=3)tiers.push('service','path');
  const flat=tiers.flatMap(t=>CL[t]);
  const pick=t=>CL[t].length>1?CL[t]:CL[t][0];
  const by=(fn,def)=>{const e=['match',['get','class']];for(const t of tiers)e.push(pick(t),fn(t));e.push(def);return e};
  const wid=extra=>['interpolate',['exponential',1.5],['zoom'],...Z.flatMap((z,i)=>[z,by(t=>{const v=T[t][i]*o.road;return v>0?+(v+extra*Math.min(1,v/1.5)).toFixed(3):0},0)])];
  const rank={motorway:6,trunk:5,primary:4,secondary:3,tertiary:2,minor:1,service:0,path:0};
  const font=f=>[f];
  const NAME=['coalesce',['get','name_en'],['get','name:en'],['get','name:latin'],['get','name']];
  const fz=(...s)=>['interpolate',['linear'],['zoom'],...s];
  const L=[];
  L.push({id:'bg',type:'background',paint:{'background-color':R.bg}});
  L.push({id:'lc-grass',type:'fill',source:'omt','source-layer':'landcover',filter:['match',['get','class'],['grass','farmland','wetland'],true,false],paint:{'fill-color':R.park,'fill-opacity':.55}});
  L.push({id:'lc-wood',type:'fill',source:'omt','source-layer':'landcover',filter:['==',['get','class'],'wood'],paint:{'fill-color':R.wood,'fill-opacity':.8}});
  L.push({id:'lu-res',type:'fill',source:'omt','source-layer':'landuse',filter:['match',['get','class'],['residential','suburb','neighbourhood'],true,false],paint:{'fill-color':R.resid}});
  L.push({id:'lu-green',type:'fill',source:'omt','source-layer':'landuse',filter:['match',['get','class'],['cemetery','garden','pitch','playground','track'],true,false],paint:{'fill-color':R.park,'fill-opacity':.8}});
  L.push({id:'park',type:'fill',source:'omt','source-layer':'park',paint:{'fill-color':R.park,'fill-opacity':.85}});
  L.push({id:'water',type:'fill',source:'omt','source-layer':'water',paint:{'fill-color':R.water}});
  L.push({id:'waterway',type:'line',source:'omt','source-layer':'waterway',filter:['match',['get','class'],['river','canal','stream'],true,false],layout:{'line-cap':'round'},paint:{'line-color':R.waterway,'line-width':['interpolate',['exponential',1.4],['zoom'],8,.3,12,1.2,14,2.4,16,5,19,14]}});
  L.push({id:'aero-area',type:'fill',source:'omt','source-layer':'aeroway',filter:['==',['geometry-type'],'Polygon'],paint:{'fill-color':R.runway,'fill-opacity':.6}});
  L.push({id:'aero-line',type:'line',source:'omt','source-layer':'aeroway',filter:['all',['==',['geometry-type'],'LineString'],['==',['get','class'],'runway']],paint:{'line-color':R.runway,'line-width':['interpolate',['exponential',1.5],['zoom'],10,1,14,8,17,26]}});
  if(o.buildings)L.push({id:'building',type:'fill',source:'omt','source-layer':'building',minzoom:12.5,paint:{'fill-color':R.building,'fill-outline-color':R.buildingLine,'fill-opacity':['interpolate',['linear'],['zoom'],12.5,0,14,1]}});
  const sort=by(t=>rank[t],-1);
  const lineF=['all',['==',['geometry-type'],'LineString'],['match',['get','class'],flat,true,false]];
  const tun=['case',['==',['get','brunnel'],'tunnel'],.55,1];
  L.push({id:'road-casing',type:'line',source:'omt','source-layer':'transportation',filter:lineF,layout:{'line-cap':'round','line-join':'round','line-sort-key':sort},paint:{'line-color':R.casing,'line-width':wid(1.6),'line-opacity':tun}});
  L.push({id:'road',type:'line',source:'omt','source-layer':'transportation',filter:lineF,layout:{'line-cap':'round','line-join':'round','line-sort-key':sort},paint:{'line-color':by(t=>R.road[t],R.road.minor),'line-width':wid(0),'line-opacity':tun}});
  if(o.detail>=2)L.push({id:'rail',type:'line',source:'omt','source-layer':'transportation',minzoom:11,filter:['==',['get','class'],'rail'],paint:{'line-color':R.rail,'line-width':['interpolate',['linear'],['zoom'],11,.4,16,1.6],'line-dasharray':[4,3]}});
  L.push({id:'boundary',type:'line',source:'omt','source-layer':'boundary',maxzoom:11,filter:['all',['<=',['get','admin_level'],4],['!=',['get','maritime'],1]],paint:{'line-color':R.boundary,'line-opacity':.65,'line-width':['interpolate',['linear'],['zoom'],3,.5,10,1.8],'line-dasharray':[3,2]}});
  if(o.labels!=='none'){
    const halo=(w=1.6)=>({'text-halo-color':R.halo,'text-halo-width':w,'text-halo-blur':.4});
    L.push({id:'lbl-water',type:'symbol',source:'omt','source-layer':'water_name',minzoom:4,layout:{'text-field':NAME,'text-font':font('Noto Sans Italic'),'text-size':fz(4,11,10,15,14,20),'text-letter-spacing':.12,'text-max-width':8},paint:{'text-color':R.labelWater,...halo(1.2)}});
    const pl=(id,cls,min,max,sz,f,up,ls,color)=>({id,type:'symbol',source:'omt','source-layer':'place',minzoom:min,maxzoom:max,filter:cls,layout:{'text-field':NAME,'text-font':font(f),'text-size':sz,'text-transform':up?'uppercase':'none','text-letter-spacing':ls,'text-max-width':8,'text-padding':6,'symbol-sort-key':['coalesce',['get','rank'],99]},paint:{'text-color':color,...halo(2)}});
    L.push(pl('pl-country',['==',['get','class'],'country'],2,6,fz(2,11,6,20),'Noto Sans Bold',true,.18,R.label));
    L.push(pl('pl-state',['match',['get','class'],['state','province'],true,false],4,8,fz(4,10,8,15),'Noto Sans Regular',true,.2,R.labelRoad));
    L.push(pl('pl-city',['==',['get','class'],'city'],4,16,fz(4,12,8,18,12,28,15,38),'Noto Sans Bold',true,.12,R.label));
    L.push(pl('pl-town',['==',['get','class'],'town'],8,16,fz(8,11,12,18,15,24),'Noto Sans Bold',true,.1,R.label));
    L.push(pl('pl-village',['match',['get','class'],['village','hamlet'],true,false],11,16,fz(11,10,14,15,17,20),'Noto Sans Regular',true,.08,R.labelRoad));
    L.push(pl('pl-hood',['match',['get','class'],['suburb','quarter','neighbourhood'],true,false],12,18,fz(12,10,15,15,18,20),'Noto Sans Regular',true,.12,R.labelRoad));
    if(o.labels==='full')L.push({id:'lbl-road',type:'symbol',source:'omt','source-layer':'transportation_name',minzoom:12.5,filter:['match',['get','class'],['motorway','trunk','primary','secondary','tertiary','minor'],true,false],layout:{'symbol-placement':'line','text-field':NAME,'text-font':font('Noto Sans Regular'),'text-size':fz(13,9,16,13,18,17),'text-transform':'uppercase','text-letter-spacing':.08,'symbol-spacing':320},paint:{'text-color':R.labelRoad,...halo(1.4)}});
  }
  return{version:8,name:'poster',glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:{omt:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},layers:L,transition:{duration:0,delay:0}}}
