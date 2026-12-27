'use strict';

/* ------------------------------------------------------------------ *
 * Map style presets. Each turns the 3 palette colors into map roles.
 * ------------------------------------------------------------------ */
const PRESETS={
 noir:{name:'Noir',fn(P){const{A,B,C}=P,bg=tone(A,.17,.5),G=oklch(C).C<.025?A:C; // a grey accent would leave muddy woods
 
  return{bg,land:bg,resid:tone(A,.2,.5),water:tone(B,.12,.7),waterway:tone(B,.2,.7),park:tone(G,.215,.5),wood:tone(G,.195,.5),
   building:tone(A,.25,.45),buildingLine:tone(A,.31,.45),runway:tone(A,.3,.4),
   road:{service:tone(A,.3,.5),path:tone(A,.38,.5),minor:tone(A,.36,.6),tertiary:tone(A,.47,.7),secondary:fitOn(mix(B,P.offW,.15),bg,5),primary:fitOn(B,bg,5),trunk:fitOn(C,bg,5),motorway:fitOn(C,bg,6)},
   casing:bg,rail:tone(A,.4,.4),boundary:tone(A,.5,.5),label:fitOn(tone(A,.9,.2),bg,8),halo:bg,labelWater:fitOn(tone(B,.55,.6),bg,3),labelRoad:fitOn(tone(A,.75,.3),bg,5),
   paper:bg,title:fitOn(P.offW,bg,8),sub:fitOn(tone(A,.78,.3),bg,4.5),accent:fitOn(C,bg,3.5)}}},
 atlas:{name:'Atlas',fn(P){const{A,B,C}=P,bg=tone(A,.965,.18);
  return{bg,land:bg,resid:tone(A,.94,.15),water:tone(B,.84,.6),waterway:tone(B,.78,.6),park:tone(C,.9,.45),wood:tone(C,.86,.45),
   building:tone(A,.9,.2),buildingLine:tone(A,.83,.25),runway:tone(A,.88,.2),
   road:{service:tone(A,.995,.05),path:tone(A,.7,.3),minor:tone(A,.995,.05),tertiary:tone(A,.995,.05),secondary:mix(fitOn(A,bg,3),bg,.5),primary:fitOn(A,bg,3),trunk:fitOn(C,bg,3),motorway:fitOn(C,bg,3)},
   casing:tone(A,.82,.2),rail:tone(A,.65,.3),boundary:tone(A,.6,.4),label:fitOn(tone(A,.3,.5),bg,8),halo:bg,labelWater:fitOn(tone(B,.45,.7),bg,4),labelRoad:fitOn(tone(A,.45,.4),bg,4.5),
   paper:bg,title:fitOn(tone(A,.22,.5),bg,10),sub:fitOn(tone(A,.42,.4),bg,5),accent:fitOn(C,bg,3)}}},
 bold:{name:'Bold',fn(P){const{A,B,C}=P,bg=A,fg=bestOn(bg,P.offW,P.offB),m=(t)=>mix(bg,fg,t);
  return{bg,land:bg,resid:m(.05),water:fitOn(B,bg,1.35),waterway:fitOn(B,bg,1.35),park:mix(bg,C,.45),wood:mix(bg,C,.55),
   building:m(.1),buildingLine:m(.2),runway:m(.2),
   road:{service:m(.3),path:m(.35),minor:m(.42),tertiary:m(.6),secondary:m(.8),primary:fg,trunk:fg,motorway:fitOn(C,bg,2.2)},
   casing:bg,rail:m(.4),boundary:m(.4),label:fg,halo:bg,labelWater:bestOn(fitOn(B,bg,1.35),P.offW,P.offB),labelRoad:m(.8),
   paper:bg,title:fg,sub:m(.8),accent:fitOn(C,bg,2)}}},
 ink:{name:'Ink',fn(P){const{A,B,C}=P,bg=P.offW,ink=fitOn(A,bg,6),m=t=>mix(bg,ink,t);
  return{bg,land:bg,resid:bg,water:tone(B,.88,.6),waterway:tone(B,.8,.6),park:tone(C,.92,.4),wood:tone(C,.9,.4),
   building:m(.08),buildingLine:m(.3),runway:m(.2),
   road:{service:m(.45),path:m(.5),minor:m(.6),tertiary:m(.75),secondary:m(.88),primary:ink,trunk:ink,motorway:fitOn(C,bg,3.5)},
   casing:bg,rail:m(.5),boundary:m(.5),label:ink,halo:bg,labelWater:fitOn(tone(B,.45,.7),bg,4),labelRoad:m(.8),
   paper:bg,title:ink,sub:m(.75),accent:fitOn(C,bg,3)}}},
 blueprint:{name:'Blueprint',fn(P){const{A,B,C}=P,bg=tone(A,.33,.95),w=P.offW,m=t=>mix(bg,w,t);
  return{bg,land:bg,resid:tone(A,.345,.9),water:tone(A,.27,.9),waterway:tone(A,.4,.8),park:tone(B,.38,.6),wood:tone(B,.36,.6),
   building:tone(A,.38,.8),buildingLine:m(.4),runway:m(.25),
   road:{service:m(.25),path:m(.3),minor:m(.4),tertiary:m(.55),secondary:m(.75),primary:w,trunk:w,motorway:fitOn(C,bg,5)},
   casing:bg,rail:m(.5),boundary:m(.5),label:w,halo:bg,labelWater:m(.7),labelRoad:m(.85),
   paper:bg,title:w,sub:m(.8),accent:fitOn(C,bg,3.5)}}},
 pop:{name:'Pop',fn(P){const{A,B,C}=P,bg=mix(P.offW,A,.22),m=t=>mix(bg,A,t),wh=tone(A,.995,.05);
  return{bg,land:bg,resid:m(.08),water:fitOn(B,bg,1.4),waterway:fitOn(B,bg,1.4),park:mix(bg,C,.7),wood:mix(bg,C,.8),
   building:m(.25),buildingLine:m(.45),runway:m(.3),
   road:{service:wh,path:m(.5),minor:wh,tertiary:wh,secondary:wh,primary:fitOn(A,bg,3),trunk:fitOn(A,bg,3),motorway:fitOn(mix(A,C,.5),bg,3)},
   casing:m(.35),rail:m(.5),boundary:m(.6),label:fitOn(tone(A,.25,.7),bg,8),halo:bg,labelWater:bestOn(fitOn(B,bg,1.4),P.offW,P.offB),labelRoad:fitOn(m(.9),bg,5),
   paper:bg,title:fitOn(tone(A,.22,.7),bg,9),sub:fitOn(m(.85),bg,5),accent:fitOn(C,bg,3)}}}
};
