/* Leaf sampling campaign. Only station tree keys and names as recorded.
   Reuse the RTK anchors in annotations.json, independently of the canopy-P raster and the devices. */
(function () {
  'use strict';
  var rows = [
  [
    "辽东栎",
    "Liaodong oak",
    [
      "VIT03",
      "VIT21",
      "VIT26",
      "T149",
      "t166"
    ]
  ],
  [
    "五角枫",
    "Shantung maple",
    [
      "VIT05",
      "VIT09",
      "T08",
      "T153",
      "T123"
    ]
  ],
  [
    "油松",
    "Chinese pine",
    [
      "VIT18",
      "VIT22",
      "VIT23",
      "T03",
      "T46"
    ]
  ],
  [
    "蒙椴",
    "Mongolian linden",
    [
      "VIT11",
      "VIT14",
      "T100",
      "T115"
    ]
  ],
  [
    "黑桦",
    "Dahurian birch",
    [
      "VIT20",
      "VIT28",
      "T138",
      "t168"
    ]
  ],
  [
    "胡桃楸",
    "Manchurian walnut",
    [
      "VIT01",
      "VIT13",
      "T121"
    ]
  ],
  [
    "落叶松",
    "Larch",
    [
      "VIT02",
      "VIT16",
      "T88"
    ]
  ],
  [
    "山杨",
    "Korean aspen",
    [
      "VIT04",
      "VIT12",
      "VIT17"
    ]
  ],
  [
    "糠椴",
    "Amur linden",
    [
      "VIT06",
      "VIT19"
    ]
  ],
  [
    "白桦",
    "White birch",
    [
      "VIT07",
      "VIT15"
    ]
  ],
  [
    "黄檗",
    "Amur cork tree",
    [
      "VIT29",
      "VIT30"
    ]
  ],
  [
    "华北落叶松",
    "Prince Rupprecht’s larch",
    [
      "T134",
      "T65"
    ]
  ]
];
  var main = document.getElementById('chkMain');
  if (!main || window.LeafPH) return;
  var style = document.createElement('style');
  style.textContent = [
    '#leafPhBlock{margin:2px 0 3px;border:1px solid transparent;border-radius:5px}',
    '#leafPhBlock.active{background:#fff3f1;border-color:#f2c6bd;padding:1px 3px 5px}',
    '#leafPhBlock label{display:flex;align-items:center;gap:0;padding-left:3px}',
    '#leafPhBlock #chkLeafPH{accent-color:#bd3b3b}',
    '#leafPhBlock.active label{font-weight:700;color:#8a2627}',
    '#leafPhBlock .sample-key{flex:0 0 auto;width:10px;height:13px;margin:0 4px 0 auto;border:1px solid white;border-radius:90% 5% 90% 10%;transform:rotate(13deg);background:#ed524a;box-shadow:0 0 0 1px #952f2a}',
    '#legend3d #leafPhLegend{border-top:1px solid #ffffff36;margin-top:4px;padding-top:4px;color:#fff4ec;font-weight:600}',
    '#legend3d #leafPhLegend:before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#ec423c;border:1.3px solid white;margin-right:6px}',
    '#legend3d.collapsed #leafPhLegend,#leafPhLegend[hidden]{display:none!important}',
    '#leafPhBlock .sample-key:after{display:block;content:"";width:1px;height:9px;background:white;transform:translate(4px,3px) rotate(30deg)}',
    '#leafPhOptions[hidden],#leafPhBlock[hidden]{display:none!important}',
    '#leafPhOptions{position:relative;padding:0 4px;color:#5b3730}',
    '#leafPHSpecies{box-sizing:border-box;width:100%;max-width:195px;min-width:144px;color:#36221f;font:13px/1.35 Arial,"Microsoft YaHei",sans-serif;border:1px solid #d8b1ab;border-radius:4px;padding:5px 3px;background:#fff;cursor:pointer}',
    '#leafPhDetails{display:flex;align-items:center;justify-content:space-between;margin-top:5px;gap:4px;font:12px/1.4 Arial,"Microsoft YaHei",sans-serif}',
    '#leafPhLocate{border:0;color:#96332b;background:transparent;font:inherit;font-weight:bold;cursor:pointer;padding:3px 2px;border-radius:3px}',
    '#leafPhLocate:hover{background:#fae0db}#leafPhLocate:disabled{opacity:.5;cursor:default}',
    '#leafPhInfo{position:fixed;z-index:1800;max-width:225px;box-sizing:border-box;pointer-events:none;background:#fff;color:#452420;border-left:4px solid #eb5049;padding:8px 11px;font:600 13px/1.6 Arial,"Microsoft YaHei",sans-serif;border-radius:4px;white-space:pre-line;box-shadow:0 2px 8px rgba(0,0,0,.24)}',
    'body.ui-off #leafPhInfo{display:none}',
    '@media(min-width:641px){body:has(#layersPanel.open) #legend3d{left:12px;right:auto;max-height:calc(100vh - 182px)}#legend3d .lg-body{overflow:auto;scrollbar-width:thin}}',
    '@media(min-width:641px) and (max-height:940px){.layers-panel label{padding-block:3.5px}}',
    '@media(min-width:641px) and (max-height:760px){.layers-panel label{padding-block:2.5px}.layers-panel{padding-block:7px}}'
  ].join('\n');
  document.head.appendChild(style);
  var legend=document.createElement('div');legend.id='leafPhLegend';legend.hidden=true;
  document.getElementById('legend3d').appendChild(legend);
  var box=document.createElement('div');
  box.id='leafPhBlock';
  box.innerHTML='<label><input type="checkbox" id="chkLeafPH" aria-controls="leafPhOptions"><span id="lblLeafPH"></span><i class="sample-key" aria-hidden="true"></i></label>'+
    '<div id="leafPhOptions" hidden><select id="leafPHSpecies"></select><div id="leafPhDetails"><span id="leafPhTally" role="status" aria-live="polite"></span><button type="button" id="leafPhLocate"></button></div></div>';
  main.closest('label').after(box);
  var info=document.createElement('div');
  info.id='leafPhInfo';info.hidden=true;info.setAttribute('role','status');document.body.appendChild(info);
  var toggle=document.getElementById('chkLeafPH'),choices=document.getElementById('leafPHSpecies');
  var button=document.getElementById('leafPhLocate'),tally=document.getElementById('leafPhTally');
  var label=document.getElementById('lblLeafPH'), options=document.getElementById('leafPhOptions');
  var all=[],list=[],ids=new Set(),selected='',ready=false,target=null;
  var zh=function(){return LANG==='zh';};
  function sp(record){return record.group[zh()?0:1];}
  function bind(pts){
    var source=new Map(pts.map(function(t){return [t.name,t]}));
    all=[];
    rows.forEach(function(g){
      g[2].forEach(function(n){
        var t=source.get(n);
        if(t&&Number.isFinite(t.E)&&Number.isFinite(t.N))
          all.push({name:n,E:t.E,N:t.N,Z:t.Z,group:g});
      });
    });
    ready=true;translate();
  }
  function update(){
    var on=toggle.checked && !window.STA_ACTIVE;
    box.classList.toggle('active',on);options.hidden=!on;
    toggle.setAttribute('aria-expanded',String(on));
    list=on?all.filter(function(q){return !choices.value || q.group[0]===choices.value;}):[];
    ids=new Set(list.map(function(q){return q.name}));
    info.hidden=true;selected='';target=null;
    button.disabled=!list.length;
    legend.hidden=!list.length;
    if(list.length)legend.textContent=(zh()?'叶片 pH · ':'Leaf pH · ')+(choices.value?sp(list[0]):(zh()?'采样树':'samples'))+'  '+list.length;
    if(!ready){tally.textContent=zh()?'正在载入树位…':'Loading…';return;}
    tally.textContent=all.length?(zh()?'东灵山 · '+list.length+' 株':'Dongling · '+list.length+(list.length===1?' tree':' trees')):(zh()?'暂无可用树位':'No trees found');
  }
  function translate(){
    var last=choices.value;
    label.textContent=zh()?'叶片 pH 采样树':'Leaf pH samples';
    box.title=zh()?'按采样登记名筛选。标记表示采叶位置。':'Filter by the species name on each sample record.';
    button.textContent=zh()?'定位':'Locate';
    choices.setAttribute('aria-label',zh()?'按叶片 pH 采样树种筛选':'Filter leaf pH samples by species');
    choices.replaceChildren(new Option(zh()?'全部树种':'All species',''));
    rows.forEach(function(g){
      var n=all.filter(function(t){return t.group===g;}).length;
      if(n)choices.add(new Option(g[zh()?0:1]+'  ('+n+')',g[0]));
    });
    choices.value=last;update();
  }
  function station(){box.hidden=!!window.STA_ACTIVE;update();}
  function selectedPoint(best){
    selected=best&&best.kind==='leaf-ph'?best.name:'';
    info.hidden=true;
    if(!selected)return false;
    info.textContent=(zh()?'叶片 pH 采样树':'Leaf pH sample')+'\n'+best.name+'  ·  '+best.label;
    return true;
  }
  function alt(t){
    var z=window.groundZ?window.groundZ(t.E,t.N):NaN;
    return Number.isFinite(z)?z:(Number.isFinite(t.Z)?t.Z:1250);
  }
  function locate(){
    if(!list.length||window.STA_ACTIVE)return;
    var v=viewer.scene.view, a=v.position.clone(),b=v.getPivot().clone();
    var x=list.map(function(t){return t.E;}),y=list.map(function(t){return t.N;});
    var mid=function(arr){return (Math.min.apply(null,arr)+Math.max.apply(null,arr))/2};
    var mx=mid(x),my=mid(y),mz=mid(list.map(alt))+8;
    var aspect=innerWidth/innerHeight;
    var dist=Math.max(142,Math.max.apply(null,list.map(function(t){
      var dz=alt(t)-mz, dy=t.N-my;
      return 45+Math.max(Math.abs(.898*dy+.44*dz)*2.39,Math.abs(t.E-mx)*2.66/aspect)-(.44*dy-.898*dz);
    })));
    if(typeof camStopNow==='function')camStopNow();
    var end=b.clone().set(mx+(innerWidth>=700?dist*.115:0),my,mz);
    target={from:a,pivot:b,to:end.clone().add(a.clone().set(0,-.44*dist,.898*dist)),end:end,at:performance.now()};
    if(innerWidth<640) {var close=document.getElementById('layersBtn');if(close&&document.getElementById('layersPanel').classList.contains('open'))close.click();}
  }
  function step(){
    var w=target,v=viewer.scene.view,t=Math.min(1,(performance.now()-w.at)/950),f=t*t*(3-2*t);
    v.position.copy(w.from).lerp(w.to,f);v.lookAt(w.pivot.clone().lerp(w.end,f));
    if(t===1)target=null;
  }
  toggle.addEventListener('change',update);choices.addEventListener('change',update);button.addEventListener('click',locate);
  choices.addEventListener('keydown',function(e){e.stopPropagation();});
  window.addEventListener('pointerdown',function(){target=null},true);
  window.addEventListener('wheel',function(){target=null},{passive:true});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')selectedPoint(null);});
  // Project each marker from the surveyed base every frame. Do not assign a crown polygon or an instrument to a leaf.
  function paint(){
    if(target)step();
    if(!list.length||window.STA_ACTIVE)return;
    var cam=viewer.scene.getActiveCamera();if(!cam||!viewer.scene.pointclouds.length)return;
    var V=cam.matrixWorldInverse.elements,P=cam.projectionMatrix.elements,ctx=dctx;
    var hits=[],boxes=[],got=false;
    ctx.save();ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);ctx.globalAlpha=1;
    list.forEach(function(t){
      var h=alt(t),m=projXYZ(V,P,t.E,t.N,h+2);
      if(!m||m[0]<-12||m[1]<-12||m[0]>innerWidth+12||m[1]>innerHeight+22)return;
      var x=m[0],y=m[1]-12,hot=t.name===selected;
      var hit={x:x,y:y,name:t.name,kind:'leaf-ph',label:sp(t),E:t.E,N:t.N,Z:h+2};
      hits.push(hit);DOTSCREEN.push(hit);
      ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
      ctx.strokeStyle='#4b201e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,3);ctx.lineTo(0,12);ctx.stroke();
      ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.stroke();
      ctx.shadowColor='#281719a8';ctx.shadowBlur=3*devicePixelRatio;
      ctx.fillStyle=hot?'#aa151d':'#e63d39';ctx.beginPath();
      ctx.arc(0,0,hot?10.6:8.8,0,2*Math.PI);ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.65;ctx.stroke();
      ctx.shadowBlur=0;ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(-3.6,3.9);
      ctx.quadraticCurveTo(-6,-3,4.9,-5);ctx.quadraticCurveTo(5.6,5,-3.6,3.9);ctx.fill();
      ctx.strokeStyle='#d93430';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(-3.8,4);ctx.lineTo(1.8,-1.6);ctx.stroke();ctx.restore();
      if(hot){
        got=true;info.hidden=false;
        info.style.left=Math.max(8,Math.min(innerWidth-info.offsetWidth-8,x+14))+'px';
        info.style.top=Math.max(8,Math.min(innerHeight-info.offsetHeight-8,y-info.offsetHeight-4))+'px';
      }
    });
    if(!got)info.hidden=true;
    if(NAME_ON && (choices.value||hits.length<=12)){
      ctx.font='600 12px Arial,"Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      hits.forEach(function(p){
        if(p.name===selected)return;
        var str=choices.value?p.name:p.name+' · '+p.label;
        var w=Math.ceil(ctx.measureText(str).width)+14,h=20;
        var pos=[[14,-10],[-14-w,-10],[-w/2,-35],[-w/2,18]];
        for(var k=0;k<pos.length;k++){
          var a=Math.round(p.x+pos[k][0]),b=Math.round(p.y+pos[k][1]);
          if(a<0||b<1||a+w>innerWidth||b+h>innerHeight)continue;
          if(boxes.some(function(q){return a+w+2>q.x&&q.x+q.w+2>a&&b+h+2>q.y&&q.y+h+2>b;}))continue;
          if(hits.some(function(q){return q!==p&&q.x+10>a&&q.x-10<a+w&&q.y+12>b&&q.y-11<b+h;}))continue;
          ctx.fillStyle='rgba(66,17,20,.92)';ctx.beginPath();
          if(ctx.roundRect)ctx.roundRect(a,b,w,h,4);else ctx.rect(a,b,w,h);
          ctx.fill();ctx.fillStyle='#fff';ctx.fillText(str,a+w/2,b+h/2+.5);boxes.push({x:a,y:b,w:w});break;
        }
      });
    }
    ctx.restore();
  }
  window.LeafPH={bind:bind,station:station,paint:paint,translate:translate,selectPoint:selectedPoint,shown:function(n){return ids.has(n)}};
  if(window.ANNOT)bind(ANNOT.maintrees||[]);else translate();
  station();
}());
