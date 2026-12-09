(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var SRC=(document.currentScript&&document.currentScript.src)||"";
var BASE=new URL("../",SRC).href;
var fmt$=function(v){return "$"+Math.round(v).toLocaleString("en-US")};
var el=function(tag,cls,text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; };
/* ---------- phone menu ---------- */
var menu=document.querySelector(".hd .menu");
if(menu) menu.addEventListener("click",function(){ var hd=menu.closest(".hd"), open=!hd.classList.contains("open"); hd.classList.toggle("open",open); menu.setAttribute("aria-expanded",open?"true":"false"); });
/* ---------- search: towns, neighborhoods (ZIP mailing names) and ZIP codes ---------- */
var IDX=null;
function loadIdx(cb){ if(IDX) return cb(); fetch(BASE+"towns.json").then(function(r){return r.json()}).then(function(j){IDX=j;cb()}).catch(function(){}); }
/* "Franklin Township (Gloucester County)" -> "Franklin", as on the town pages */
function short(n){ return n.indexOf(" (")<0?n:n.split(" (")[0].replace(/ (Township|Borough|Town|City|Village)$/,""); }
function find(q,max){ q=q.trim().toLowerCase(); if(!q) return []; var out=[];
  if(/^\d{3,5}$/.test(q)){ IDX.forEach(function(t){ t.z.forEach(function(z,i){ if(z.indexOf(q)===0) out.push({t:t,i:i}); }); });
    out.sort(function(a,b){return a.t.z[a.i]<b.t.z[b.i]?-1:1}); return out.slice(0,max); }
  IDX.forEach(function(t){ var n=t.n.toLowerCase(), i;
    if(n.indexOf(q)===0) out.push({r:0,t:t}); else if(n.indexOf(q)>0) out.push({r:1,t:t});
    else { for(i=0;i<t.m.length;i++) if(t.m[i].toLowerCase().indexOf(q)>=0){ out.push({r:2,t:t,i:i}); break; } } });
  out.sort(function(a,b){return a.r-b.r||a.t.n.localeCompare(b.t.n)}); return out.slice(0,max); }
function hitLink(h,price){ var t=h.t, a=el("a"), z=h.i==null?null:t.z[h.i];
  a.href=BASE+t.s+"/"+(z&&t.z.length>1?"?zip="+z:"");
  var txt=el("span","ht"); txt.appendChild(el("b",null,t.n));
  var sub;
  if(z==null) sub=t.c+" · "+(t.z.length===1?"ZIP "+t.z[0]:t.z.length+" ZIP codes");
  else { var m=t.m[h.i], own=short(t.n).indexOf(m)===0; sub="ZIP "+z+(own?"":" · "+m+" is part of "+short(t.n))+" · "+t.c; }
  txt.appendChild(el("small",null,sub)); a.appendChild(txt);
  if(price) a.appendChild(el("span","hp",fmt$(t.p)));
  return a; }
function arrows(list,inp){ list.addEventListener("keydown",function(e){ var as=[].slice.call(list.querySelectorAll("a")), i=as.indexOf(document.activeElement);
  if(e.key==="ArrowDown"&&i<as.length-1){ e.preventDefault(); as[i+1].focus(); }
  else if(e.key==="ArrowUp"){ e.preventDefault(); if(i>0) as[i-1].focus(); else inp.focus(); }
  else if(e.key==="Escape"){ list.hidden=true; inp.focus(); } }); }
function wire(inp,list,opt){
  function show(){ var r=find(inp.value,opt.max); list.innerHTML="";
    if(opt.none) opt.none.hidden=!(inp.value.trim().length>1&&!r.length);
    if(!r.length){ list.hidden=true; return; }
    r.forEach(function(h){ var li=el("li"); li.appendChild(hitLink(h,opt.price)); list.appendChild(li); });
    if(opt.browse){ var li=el("li","all"), a=el("a",null,"Browse all "+IDX.length+" towns →"); a.href=BASE; li.appendChild(a); list.appendChild(li); }
    list.hidden=false; }
  inp.addEventListener("input",function(){ loadIdx(show) });
  inp.addEventListener("focus",function(){ loadIdx(function(){ if(inp.value.trim()) show(); }) });
  inp.addEventListener("keydown",function(e){ if(e.key==="Enter"){ var a=list.querySelector("a"); if(a&&!list.hidden){ e.preventDefault(); location.href=a.href; } } else if(e.key==="Escape"){ list.hidden=true; } else if(e.key==="ArrowDown"){ var f=list.querySelector("a"); if(f&&!list.hidden){ e.preventDefault(); f.focus(); } } });
  arrows(list,inp);
  if(opt.closeOn) document.addEventListener("click",function(e){ if(!e.target.closest(opt.closeOn)) list.hidden=true; });
  return show; }
var hin=$("tsearch"), hlist=$("tresults");
if(hin&&hlist) wire(hin,hlist,{max:5,browse:true,closeOn:".srch"});
/* ---------- Towns page: search and the browse list ---------- */
var lq=$("lq");
if(lq){
  var lshow=wire(lq,$("lresults"),{max:6,price:true,none:$("lnone"),closeOn:".look"});
  var q0=new URLSearchParams(location.search).get("q"); if(q0){ lq.value=q0; loadIdx(lshow); }
}
var tb=document.querySelector("#ttable tbody");
if(tb){
  var ROWS=[].slice.call(tb.rows), fc=$("fc"), fp=$("fp"), fs=$("fs"), more=$("bmore"), N=12;
  var key={name:function(a,b){return a.cells[0].textContent.localeCompare(b.cells[0].textContent)},
    plo:function(a,b){return a.dataset.p-b.dataset.p}, phi:function(a,b){return b.dataset.p-a.dataset.p}, tax:function(a,b){return a.dataset.x-b.dataset.x}};
  var draw=function(){ var c=fc.value, mx=+fp.value||Infinity;
    var hit=ROWS.filter(function(r){return (!c||r.dataset.c===c)&&+r.dataset.p<=mx}).sort(key[fs.value]||key.name);
    ROWS.forEach(function(r){ r.hidden=true; });
    hit.forEach(function(r,i){ tb.appendChild(r); r.hidden=i>=N; });
    var shown=Math.min(N,hit.length);
    $("bcount").textContent=hit.length===ROWS.length?"Showing "+shown+" of "+hit.length:hit.length+" town"+(hit.length===1?"":"s")+" match · showing "+shown;
    more.hidden=hit.length<=N; more.textContent="Show "+Math.min(24,hit.length-N)+" more"; };
  [fc,fp].forEach(function(s){ s.addEventListener("change",function(){ N=12; draw(); }); });
  fs.addEventListener("change",draw);
  more.addEventListener("click",function(){ N+=24; draw(); });
  var fromHash=function(){ var m=/^#county-(.+)$/.exec(location.hash); if(m&&fc.querySelector('option[value="'+m[1]+'"]')){ fc.value=m[1]; N=12; draw(); var b=document.querySelector(".browse"); if(b) b.scrollIntoView(); } };
  draw(); fromHash(); window.addEventListener("hashchange",fromHash);
}
/* ---------- "for you" card: same payment math as the main app ---------- */
var dEl=$("town-data"); if(!dEl) return;
var T=JSON.parse(dEl.textContent);
var CREDIT={"760":{conv:0,gov:0,pmi:.30,ins:1},"720":{conv:.15,gov:0,pmi:.45,ins:1},"680":{conv:.35,gov:0,pmi:.80,ins:1.15},"640":{conv:.60,gov:.125,pmi:1.31,ins:1.40},"620":{conv:1,gov:.25,pmi:1.5,ins:1.8}};
var LOANS={fha:{down:3.5,mi:.55,uf:1.75},conv:{down:5,mi:.6,uf:0},va:{down:0,mi:0,uf:2.15}};
var INS_COUNTY={"Cape May":1.4,"Atlantic":1.35,"Ocean":1.25,"Monmouth":1.15,"Essex":1.15,"Hudson":1.1,"Passaic":1.1,"Union":1.1,"Camden":1.05};
function creditOf(v){return CREDIT[v]||CREDIT["720"]}
function rateFor(loan,credit){var c=creditOf(credit);return +(T.mort+(loan==="conv"?c.conv:c.gov)).toFixed(3)}
function miFor(loan,down,credit){ if(loan==="fha")return .55; if(loan==="va")return 0; if(down>=20)return 0; var ltv=100-down,f=ltv>95?1.3:ltv>90?1.15:ltv>85?1:.55; return +(creditOf(credit).pmi*f).toFixed(2); }
function insFor(price,county,credit){ var f=(INS_COUNTY[county]||1)*creditOf(credit).ins; return Math.max(1200,Math.round(price*.004*f/50)*50); }
function pmt(loan,rate,years){ var r=rate/100/12,n=years*12; if(loan<=0)return 0; if(r===0)return loan/n; return loan*r/(1-Math.pow(1+r,-n)); }
function closeItems(price,loan,rate,taxMo,insYr){ var attorney=1800,title=Math.max(1800,Math.round(price*.005/50)*50),lender=2200,insp=1000,prepaid=Math.round(taxMo*2+insYr+loan*rate/100/365*15); return {total:attorney+title+lender+insp+prepaid}; }
function computeOwn(d,price){ price=price==null?d.price:price;
  var downAmt=price*d.down/100,base=price-downAmt,loan=base*(1+(d.uf||0)/100),pi=pmt(loan,d.rate,30),
  miOn=d.loan==="fha"||(d.loan==="conv"&&d.down<20),mi=miOn?base*(d.mi||0)/100/12:0,tax=price*d.tax/100/12,ins=d.ins/12,
  close=closeItems(price,loan,d.rate,tax,ins*12).total;
  return {pi:pi,mi:mi,tax:tax,ins:ins,total:pi+mi+tax+ins,cash:downAmt+close,down:downAmt,close:close}; }
function maxPrice(d,gross,hs,as){ function ok(p){var c=computeOwn(d,p);return c.total<=hs*gross&&c.total+d.debt<=as*gross}
  var lo=0,hi=Math.max(d.price*4,2e6); for(var i=0;i<50;i++){var mid=(lo+hi)/2; if(ok(mid))lo=mid; else hi=mid;} return Math.floor(lo/5000)*5000; }
function stored(){ try{ var s=JSON.parse(localStorage.getItem("njinv_binp")||"null"); return s&&typeof s==="object"?s:null; }catch(e){ return null; } }
var S=stored();
var loan=S&&LOANS[S.loan]?S.loan:"conv", credit=S&&S.credit?String(S.credit):"720";
var down=S&&S.down!=null&&isFinite(S.down)&&(S.down>0||loan==="va")?+S.down:10;
var rate=(S&&S.rateManual&&S.rate>0)?+S.rate:rateFor(loan,credit);
var debt=S&&S.debt>0?+S.debt:0, income=S&&S.inc>0?+S.inc:0;
var box=$("foryou-body"), inc=$("inc-in");
if(inc&&income) inc.value=income.toLocaleString("en-US");
function dFor(price){ return {price:price,down:down,rate:rate,loan:loan,mi:miFor(loan,down,credit),uf:LOANS[loan].uf,tax:T.tax,
    ins:Math.round(insFor(price,T.county,credit)/50)*50+(T.floodAdd||0),debt:debt}; }
function render(){
  var d=dFor(T.price);
  var o=computeOwn(d), gross=income/12, h=income>0?o.total/gross:null, b=income>0?(o.total+debt)/gross:null;
  var tag="",cls="",msg;
  var pi=Math.round(o.pi+o.mi),tx=Math.round(o.tax),ins=Math.round(o.ins),tot=pi+tx+ins;
  if(income>0){
    var cmf=maxPrice(d,gross,.28,.36), lnd=maxPrice(d,gross,1,.43);
    if(h<=.28&&b<=.36){tag="Under 28% of income";cls="good"} else if(h<=.36&&b<=.43){tag=h>.28?"28–36% of income":"Debts over 36% of income";cls="ok"} else {tag=h>.36?"Over 36% of income":"Debts over 43% of income";cls="bad"}
    msg="A typical "+fmt$(T.price)+" home here takes <b>"+Math.round(h*100)+"%</b> of your income. Housing stays under 28% of your income at a price of about <b>"+fmt$(cmf)+"</b> or less; many lenders would go to about "+fmt$(lnd)+". A rule of thumb, not a lending decision.";
  } else msg="A typical "+fmt$(T.price)+" home here, with "+down+"% down. Add your household income to see whether it fits.";
  var chip=$("foryou-chip"); chip.textContent=tag; chip.className="chip "+cls; chip.hidden=!tag;
  $("fy-total").innerHTML=fmt$(o.total)+" <small>a month</small>";
  $("fy-msg").innerHTML=msg;
  var bar=$("fy-bar"); bar.setAttribute("aria-label","Payment split: mortgage "+fmt$(pi)+", tax "+fmt$(tx)+", insurance "+fmt$(ins));
  bar.innerHTML='<i style="width:'+(pi/tot*100).toFixed(1)+'%;background:#0f5c4d"></i><i style="width:'+(tx/tot*100).toFixed(1)+'%;background:#c98a1e"></i><i style="width:'+(ins/tot*100).toFixed(1)+'%;background:#4a6fa5"></i>';
  $("fy-pi").textContent=fmt$(pi); $("fy-tax").textContent=fmt$(tx); $("fy-ins").textContent=fmt$(ins); $("fy-cash").textContent=fmt$(o.cash);
  $("fy-assume").textContent=(income>0?fmt$(income)+" income · ":"")+down+"% down · "+rate.toFixed(2)+"% rate";
  renderPick();
}
/* ---------- ZIP cards: tap one to compare it with the town ---------- */
var ZS=T.zips||[], pick=null, k$=function(v){return fmt$(Math.round(v/1000)*1000)};
function setPick(z){ pick=z; document.querySelectorAll(".zc").forEach(function(b){ b.setAttribute("aria-pressed",b.dataset.z===z?"true":"false"); }); renderPick(); }
function renderPick(){ var out=$("zpick"); if(!out) return;
  var z=ZS.filter(function(x){return x[0]===pick})[0]; if(!z){ out.hidden=true; out.textContent=""; return; }
  var v=z[2], dlt=v-T.price, m=computeOwn(dFor(v)).total, sh=income>0?m*12/income:null;
  out.textContent=z[1]+" ("+z[0]+"): a typical home is about "+k$(v)+", "+(Math.abs(dlt)<10000?"close to the town's typical home":"about "+k$(Math.abs(dlt))+(dlt>0?" more":" less")+" than the town's typical home")+
    ". With "+down+"% down that's about "+fmt$(m)+" a month"+(sh!=null?", "+Math.round(sh*100)+"% of your income, so it "+(sh<=.28?"fits":sh<=.36?"is a stretch":"is out of reach"):"")+
    ". Typical rent "+fmt$(z[4])+" a month.";
  out.hidden=false; }
document.querySelectorAll(".zc").forEach(function(b){ b.addEventListener("click",function(){ setPick(pick===b.dataset.z?null:b.dataset.z); }); });
/* "You searched 08830" banner when the page opens from a ZIP that isn't the town's own name */
var qz=new URLSearchParams(location.search).get("zip"), note=$("zipnote");
var hitZ=ZS.filter(function(x){return x[0]===qz})[0];
var fromMap=new URLSearchParams(location.search).get("from")==="map";
if(hitZ&&ZS.length>1) setPick(hitZ[0]);
if(note&&hitZ&&(fromMap||!hitZ[5])){
  var sp=el("span");
  sp.appendChild(document.createTextNode(fromMap?"You picked ZIP ":"You searched ")); sp.appendChild(el("b",null,hitZ[0]));
  sp.appendChild(document.createTextNode(hitZ[5]?". It's one of "+T.name+"'s "+ZS.length+" ZIP codes, so it's on this page. ":". "+hitZ[1]+" is one of "+T.name+"'s "+ZS.length+" ZIP codes, so it's on this page. "));
  var go=el("a",null,hitZ[5]?"See its numbers":"See "+hitZ[1]+"'s numbers"); go.href="#zips";
  go.addEventListener("click",function(e){ e.preventDefault(); setPick(hitZ[0]); var s=$("zips"); if(s) s.scrollIntoView({behavior:"smooth",block:"start"}); var c=document.querySelector('.zc[data-z="'+hitZ[0]+'"]'); if(c) c.focus({preventScroll:true}); });
  sp.appendChild(go);
  var x=el("button","x","×"); x.type="button"; x.setAttribute("aria-label","Dismiss"); x.addEventListener("click",function(){ note.hidden=true; });
  note.appendChild(sp); note.appendChild(x); note.hidden=false;
}
function saveInc(){ try{ var cur=stored()||{}; if(income>=20000){ cur.inc=income; localStorage.setItem("njinv_binp",JSON.stringify(cur)); } }catch(e){} }
if(box){ render(); if(inc) inc.addEventListener("input",function(){ var v=inc.value.replace(/[^0-9]/g,""); income=+v||0; inc.value=income?income.toLocaleString("en-US"):""; render(); saveInc(); }); }
})();
