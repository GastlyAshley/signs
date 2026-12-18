(function(){
  var root=document.getElementById('gatv-root');if(!root)return;
  window.__gatvVer='2026-12-18-hosted';
  // Hosted mode (GitHub): the page loader sets __gatvSource (fetches the board files) and __gatvKey (cache name per board).
  window.__gatvList=function(){return updatedList();};
  // Hot-swap support: when a newer copy of this script is published, the running board stops itself
  // (timers + listeners) and the new copy takes over without a page reload.
  if(window.__gatvDispose){try{window.__gatvDispose();}catch(e){}}
  var dead=false,disp=[];
  function on(tg,ev,fn,o){tg.addEventListener(ev,fn,o);disp.push(function(){tg.removeEventListener(ev,fn,o);});}
  window.__gatvDispose=function(){dead=true;disp.forEach(function(d){try{d();}catch(e){}});clearTimeout(posTimer);clearTimeout(t);};
  // Search engines: noindex (this block sits in <div>, so also set the <head> tag).
  var m=document.querySelector('meta[name="robots"]');if(!m){m=document.createElement('meta');m.name='robots';document.head.appendChild(m);}
  m.content='noindex, nofollow, noarchive, nosnippet';
  document.documentElement.classList.add('gatv-on');
  if(root.parentNode!==document.body)document.body.appendChild(root);
  var COLORS=['red','green','darkgreen','navy','blue'];
  function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;}
  // ---- read the price list ----
  function parse(text){var secs=[],sec=null,col=null,bg='';
    text.split(/\r?\n/).forEach(function(line){
      line=line.trim();if(!line||/^\/\//.test(line))return;
      if(/^background\s*:/i.test(line)){bg=line.replace(/^background\s*:/i,'').trim();return;}
      if(line[0]==='#'){var p=line.slice(1).split('|').map(function(s){return s.trim();});
        sec={title:p[0],spacing:4,columns:[[]]};col=sec.columns[0];
        p.slice(1).forEach(function(o){var k=o.split(/\s+/);if(k[0]==='spacing')sec.spacing=+k[1];if(k[0]==='image')sec.image=k[1];if(k[0]==='right')sec.right=+k[1];});
        secs.push(sec);return;}
      if(!sec)return;
      if(/^-{3,}$/.test(line)){col=[];sec.columns.push(col);return;}
      var q=line.split('|').map(function(s){return s.trim();}),r={item:q[0].replace(/^backup\s*:\s*/i,''),price:q[1]||'',backup:/^backup\s*:/i.test(q[0])};
      q.slice(2).forEach(function(o){var k=o.split(/\s+/),w=k[0].toLowerCase();
        if(COLORS.indexOf(w)>=0)r.color=w;else if(w==='was')r.was=k[1];else if(w==='size')r.size=+k[1];
        else if(w==='width')r.width=+k[1];else if(w==='spacer')r.spacer=true;
        else if(w==='pos')r.pos=o.replace(/^pos\s+/i,'').trim();else if(w==='page')r.page=k[1];});
      col.push(r);
    });return {secs:secs,bg:bg};}
  // ---- background (only rebuilt when the link itself changes, so a video keeps playing) ----
  var bgBox=root.querySelector('.gatv-bg'),curBg=null;
  function setBg(bg){if(!bgBox||bg===curBg)return;curBg=bg;if(bgBox.getAttribute('data-bg')===bg&&bgBox.firstChild)return;bgBox.setAttribute('data-bg',bg);bgBox.innerHTML='';if(!bg)return;
    var isVid=/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(bg),media;
    if(isVid){media=document.createElement('video');media.muted=true;media.loop=true;media.autoplay=true;media.playsInline=true;media.setAttribute('playsinline','');}
    else media=document.createElement('img');
    media.className='gatv-abs';media.style.cssText=bgBox.getAttribute('data-fit');media.src=bg;bgBox.appendChild(media);
    if(isVid){var pl=function(){var x=media.play();if(x&&x.catch)x.catch(function(){});};pl();media.addEventListener('canplay',pl);}}
  // ---- sections ----
  var NS='http://www.w3.org/2000/svg',lay=root.querySelector('.gatv-layout');
  // Rows written as "backup: Name | price | pos ..." are never shown; one stands in (in order) for a linked row in the same section whose POS item is sold out (found, but no price).
  function pickBackups(sec){var m=new Map(),all=[];sec.columns.forEach(function(c){c.forEach(function(r){all.push(r);});});
    var bks=all.filter(function(r){var h=r.backup&&r.pos&&POS[key(r.pos)];return h&&h.price!=null;}),u=0;
    all.forEach(function(r){if(r.backup||!r.pos)return;var h=POS[key(r.pos)];if(h&&!h.missing&&h.price!=null&&h.oos&&u<bks.length)m.set(r,bks[u++]);});return m;}
  function build(secs){var frag=document.createDocumentFragment();
    secs.forEach(function(sec){
      var s=el('div','gatv-sec'),h=el('div','gatv-title');
      if(sec.image&&IMAGES[sec.image]){var im=el('img');im.src=IMAGES[sec.image].src;im.alt=sec.title;im.style.cssText=IMAGES[sec.image].style;h.appendChild(im);}
      else{var sv=document.createElementNS(NS,'svg');sv.setAttribute('width','1050');sv.setAttribute('height','63');
        var tx=document.createElementNS(NS,'text');tx.setAttribute('x','0');tx.setAttribute('y','47');
        tx.style.letterSpacing=sec.spacing+'px';tx.textContent=sec.title;sv.appendChild(tx);h.appendChild(sv);}
      s.appendChild(h);var tb=el('div','gatv-table');
      var swap=new Map(); // backups are only suggested in Check prices, never swapped in automatically (Cheeto)
      sec.columns.forEach(function(c,i){
        if(i)tb.appendChild(el('div','gatv-div'));
        var cd=el('div','gatv-col');if(i===sec.columns.length-1&&i>0&&sec.right)cd.style.flex='0 0 '+sec.right+'px';
        c.forEach(function(r0){
          if(r0.backup)return;var r=swap.get(r0)||r0;
          var row=el('div','gatv-row'+(r.color?' c-'+r.color:''));if(r.width)row.style.width=r.width+'px';
          var n=el('span','n',r.item);if(r.size)n.style.fontSize=r.size+'px';row.appendChild(n);
          var hit=r.pos&&POS[key(r.pos)],price=(hit&&hit.price!=null)?fmt(hit.price):whole(r.price);
          row.setAttribute('data-src',hit&&hit.price!=null?'pos':'text');
          var pb=el('span','gatv-pb'),wasW=r.was?whole(r.was):'',showWas=wasW&&parseFloat(wasW)>parseFloat(price);
          if(showWas){var w=el('span','gatv-was'),diff=parseFloat(wasW)-parseFloat(price);
            w.appendChild(el('s',null,wasW));
            if(diff>0)w.appendChild(el('i',null,'SAVE $'+fmt(diff)));pb.appendChild(w);}
          else if(r.spacer){var sp=el('span');sp.style.cssText='width:67px;height:24px';pb.appendChild(sp);}
          pb.appendChild(el('span','p',price));row.appendChild(pb);cd.appendChild(row);
        });tb.appendChild(cd);
      });s.appendChild(tb);frag.appendChild(s);
    });
    lay.replaceChildren(frag);
    // Long names that don't fit shrink a little so they never overlap the price.
    [].forEach.call(lay.querySelectorAll('.gatv-row'),function(row){
      var n=row.querySelector('.n'),pb=row.querySelector('.gatv-pb'),fs=parseFloat(getComputedStyle(n).fontSize),room=row.clientWidth-pb.offsetWidth-8;
      while(n.offsetWidth>room&&fs>20){fs-=1;n.style.fontSize=fs+'px';}
    });}

  // ---- Live shadowPOS prices ----
  // A row with "pos <product name>" shows the price the store's POS/website has for that product.
  // The board asks the store's own search (/api/search) for each linked product, one at a time,
  // and redraws only when a price changed. If a product can't be found, is sold out with no price,
  // or the lookup fails, the row keeps the typed price (or a "backup:" row stands in when sold out).
  var POS={},posBusy=false,posTimer=null,POS_EVERY=15*60*1000,POS_GAP=1500;
  function key(t){return String(t).toLowerCase().replace(/[^a-z0-9]+/g,'');}
  // Prices always show as whole dollars, rounded UP (6.50 -> 7, 99.99 -> 100). Non-numbers are left as typed.
  function fmt(n){return String(Math.ceil(Math.round(n*100)/100));}
  function whole(v){var n=parseFloat(String(v==null?'':v).replace(/[^0-9.]/g,''));return isNaN(n)?(v==null?'':v):fmt(n);}
  var PAGES={};
  function posNames(){var o={};PAGES={};curSecs.forEach(function(sec){sec.columns.forEach(function(c){c.forEach(function(r){if(r.pos){o[key(r.pos)]=r.pos;if(r.page)PAGES[key(r.pos)]=r.page;}});});});return o;}
  // Out-of-stock items are not in the store search, so a row may name its product page id ("page product_..."): price and stock are read from that page.
  function byPage(id,name){var u0=/^\//.test(id)?id:'/products/'+encodeURIComponent(id);return fetch(u0,{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(h){
    if(!h)return null;var d=new DOMParser().parseFromString(h,'text/html'),c=d.querySelector('[data-variants]'),v=null;try{v=JSON.parse(c.getAttribute('data-variants'));}catch(e){}
    if(!v||!v.length)return null;var p=parseFloat(v[0].price),q=0;v.forEach(function(x){q+=+x.inventory_quantity||0;});var t=d.querySelector('h1');
    return {price:(isNaN(p)||p<=0)?null:p,title:t?t.textContent.trim():name,stock:q>0?q+' left':'Out of Stock',oos:q<=0,page:true,url:u0,at:Date.now()};}).catch(function(){return null;});}
  function look(name){var q1=name.replace(/[^A-Za-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim(),q2=name.replace(/[^A-Za-z0-9'. ]+/g,' ').replace(/\s+/g,' ').trim();
    // search is picky about periods ("Vol. 5" vs "Vol 5"), so try without them first, then with them
    function delay(ms){return new Promise(function(ok){setTimeout(ok,ms);});}
    // an empty answer is sometimes just the store's search being busy, so an empty answer is asked once more
    function tryq(q,n){return one(q,name).then(function(r){return (r&&r.missing&&r.empty&&n<2)?delay(2500).then(function(){return tryq(q,n+1);}):r;});}
    return tryq(q1,0).then(function(r){return (r&&r.missing&&q2!==q1)?delay(800).then(function(){return tryq(q2,0);}):r;});}
  function one(q,name){
    return fetch('/api/search?q='+encodeURIComponent(q)+'&inStock=false',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(h){
      if(!h)return null;var d=new DOMParser().parseFromString(h,'text/html'),want=key(name),out=null,cnt=d.querySelectorAll('li a[href*="/products/"]').length;
      [].forEach.call(d.querySelectorAll('li'),function(li){var a=li.querySelector('a[href*="/products/"]');
        if(out||!a||key(a.textContent)!==want)return;var pe=li.querySelector('.searchResultPrice'),
          p=pe?parseFloat(pe.textContent.replace(/[^0-9.]/g,'')):NaN;
        out={url:a.getAttribute('href'),price:isNaN(p)?null:p,title:a.textContent.trim(),stock:(function(sp){return sp.length>2?sp[sp.length-1].textContent:'';})(li.querySelectorAll('span')),at:Date.now()};});
      return out||{missing:true,empty:!cnt,at:Date.now()};}).catch(function(){return null;});}
  // ---- Rate-limit-safe sync ----
  // The last known POS prices are saved in this browser and shown instantly on load (no waiting on the store).
  // Lookups then run one at a time in the background. A failed or empty answer never clears a price.
  // If the store's search stops answering (rate limit), the sync stops early and waits longer each time
  // (30, then 60 min), while the board keeps showing the saved prices.
  var CKEY='gatv-pos:'+(window.__gatvKey||location.pathname),fails=0,firstSync=!window.__gatvSynced;
  try{var cached=JSON.parse(localStorage.getItem(CKEY)||'{}');Object.keys(cached).forEach(function(k){var c=cached[k];if(c&&(c.price!=null||c.url))POS[k]=c;});}catch(e){}
  function saveCache(){try{var o={};Object.keys(POS).forEach(function(k){var p=POS[k];if(p&&!p.missing&&(p.price!=null||p.url))o[k]={price:p.price,url:p.url,stock:p.stock,oos:p.oos,page:p.page,title:p.title,at:p.at,cached:true};});localStorage.setItem(CKEY,JSON.stringify(o));}catch(e){}}
  function posCycle(){if(posBusy||dead)return;posBusy=true;clearTimeout(posTimer);
    var names=posNames(),keys=Object.keys(names),i=0,changed=0,okN=0,run=0;if(firstSync)status('sync');
    function done(ok){posBusy=false;saveCache();
      if(ok){fails=0;if(changed||firstSync)toast();firstSync=false;window.__gatvSynced=true;}else fails++;
      status('');check();posTimer=setTimeout(posCycle,ok?POS_EVERY:Math.min(60*60*1000,POS_EVERY*Math.pow(2,fails)));}
    (function next(){if(dead)return;if(i>=keys.length){done(okN>0);return;}
      var k=keys[i++];look(names[k]).then(function(r0){return (r0&&((r0.missing&&PAGES[k])||(!r0.missing&&r0.price==null&&r0.url)))?byPage(r0.missing?PAGES[k]:r0.url,names[k]).then(function(r2){return r2||r0;}):r0;}).then(function(res){return res||new Promise(function(ok){setTimeout(ok,POS_GAP*2);}).then(function(){return look(names[k]);});}).then(function(res){
        if(!res||(res.missing&&res.empty)){run++;if(run>=3){check();done(false);return;}}
        else{run=0;okN++;var old=POS[k];
          if(res.missing){if(!old){POS[k]={price:null,missing:true,at:res.at};build(curSecs);}else old.missingAt=res.at;}
          else{var ch=!old||old.price!==res.price||!!old.missing||(old.oos!==res.oos);if(old&&old.price!=null&&old.price!==res.price)changed++;
            POS[k]=res;
            if(ch)build(curSecs);}}
        check();setTimeout(next,POS_GAP);});})();}
  // small "Updating prices" / "Live prices" pill at the top of the board (never covers prices for long, never blocks)
  var pillEl=null,toT=null;
  function pill(){var c=document.getElementById('gatv-live-css');if(!c||c.getAttribute('data-v')!==window.__gatvVer){if(!c){c=document.createElement('style');c.id='gatv-live-css';document.head.appendChild(c);}c.setAttribute('data-v',window.__gatvVer||'');c.textContent='.gatv-live{position:absolute;top:10px;right:12%;left:auto;z-index:5;display:flex;align-items:center;gap:10px;padding:7px 18px 7px 9px;border-radius:999px;background:rgba(15,10,30,.82);color:#fff;font:700 21px/1 Poppins,system-ui,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transform:translateY(-6px);transition:opacity .5s,transform .5s}.gatv-live.on{opacity:1;transform:none}.gatv-live .pb{width:30px;height:30px;flex:none;animation:gatvspin .9s linear infinite;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}.gatv-live .tx{transition:opacity .3s}.gatv-live .tx.fade{opacity:0}.gatv-live.done .pb{animation:gatvshake 1.5s ease-in-out 1 both;transform-origin:50% 85%}.gatv-live.done .bt{animation:gatvbtn .6s 1.5s ease-out both}.gatv-live.done .tx b{color:#ffcb05}.gatv-live .spk{position:absolute;left:24px;top:50%;width:0;height:0;pointer-events:none}.gatv-live .spk i{position:absolute;left:-6px;top:-6px;font-style:normal;font-size:12px;color:#ffcb05;opacity:0;text-shadow:0 0 6px #fff}.gatv-live.done .spk i{animation:gatvspk .9s 1.5s ease-out both}@keyframes gatvspin{to{transform:rotate(360deg)}}@keyframes gatvshake{0%,100%{transform:rotate(0)}10%{transform:rotate(-24deg)}20%{transform:rotate(18deg)}28%,40%{transform:rotate(0)}48%{transform:rotate(-20deg)}56%{transform:rotate(14deg)}64%,76%{transform:rotate(0)}82%{transform:rotate(-12deg)}90%{transform:rotate(8deg)}}@keyframes gatvbtn{0%{fill:#fff}40%{fill:#ffcb05}100%{fill:#fff}}@keyframes gatvspk{0%{opacity:0;transform:translate(0,0) scale(.4)}25%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1.2)}}';}
    if(!pillEl||!pillEl.isConnected){[].forEach.call(root.querySelectorAll('.gatv-live'),function(x){x.remove();});pillEl=el('div','gatv-live');(root.querySelector('.gatv-stage')||root).appendChild(pillEl);}return pillEl;}
  var PBALL='<svg class="pb" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.5" fill="#fff"/><path d="M1.5 16a14.5 14.5 0 0 1 29 0z" fill="#e3350d"/><circle cx="16" cy="16" r="14.5" fill="none" stroke="#111" stroke-width="2.5"/><path d="M1.5 16h29" stroke="#111" stroke-width="3"/><circle cx="16" cy="16" r="5.2" fill="#fff" stroke="#111" stroke-width="2.5"/><circle class="bt" cx="16" cy="16" r="2.2" fill="#fff" stroke="#111" stroke-width="1.2"/></svg>',SAYS=['Searching backpack\u2026','Checking the PC box\u2026','Asking the shopkeeper\u2026','Counting Pok\u00e9 Dollars\u2026'],sayT=null;
  function spark(){var a=[[-30,-22],[0,-30],[30,-20],[-26,20],[28,22]],h='<span class="spk">';a.forEach(function(v){h+='<i style="--x:'+v[0]+'px;--y:'+v[1]+'px">\u2726</i>';});return h+'</span>';}
  function status(s){var p=pill();if(s==='sync'){clearTimeout(toT);toT=null;clearInterval(sayT);var n=0;p.classList.remove('done');p.innerHTML=PBALL+'<span class="tx">'+SAYS[0]+'</span>';p.classList.add('on');
      sayT=setInterval(function(){var t=p.querySelector('.tx');if(!t){clearInterval(sayT);return;}t.classList.add('fade');setTimeout(function(){n=(n+1)%SAYS.length;t.textContent=SAYS[n];t.classList.remove('fade');},300);},3500);}
    else if(!toT){clearInterval(sayT);p.classList.remove('on');}}
  function toast(){var p=pill();clearTimeout(toT);clearInterval(sayT);p.classList.remove('done');p.innerHTML=PBALL+spark()+'<span class="tx"><b>Gotcha!</b> Prices are live \u2713</span>';void p.offsetWidth;p.classList.add('on','done');toT=setTimeout(function(){toT=null;p.classList.remove('on');},7000);}
  disp.push(function(){clearTimeout(toT);clearInterval(sayT);if(pillEl)pillEl.remove();});
  // New "pos" names (e.g. just typed into the list) are looked up right away.
  function posKick(){var ks=Object.keys(posNames());if(ks.length&&!posBusy&&ks.some(function(k){return !POS[k];})&&!dead)setTimeout(posCycle,300);}
  // ---- Check prices: a button that shows on mouse move (hides after 3 s idle, like Full screen) ----
  // Opens a side panel next to the board (the board shrinks to fit beside it, nothing is covered).
  var chkOpen=/check/i.test(location.hash)||!!document.getElementById('gatv-check');
  function panelW(){return chkOpen?Math.min(640,Math.round(innerWidth*0.45)):0;}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  // the list text with every linked row's price replaced by its current POS price (for pasting into HQ)
  function updatedList(){return shown.split(/\r?\n/).map(function(line){var t=line.trim();
    if(!t||/^\/\//.test(t)||t[0]==='#'||/^-{3,}$/.test(t)||/^background\s*:/i.test(t))return line;
    var q=line.split('|');if(q.length<3)return line;var pos=null;
    for(var i=2;i<q.length;i++){var o=q[i].trim();if(/^pos\s/i.test(o))pos=o.replace(/^pos\s+/i,'').trim();}
    var h=pos&&POS[key(pos)];if(!h||h.price==null)return line;q[1]=' '+fmt(h.price)+' ';return q.join('|');}).join('\n');}
  function copyList(btn){var txt=updatedList(),ok=function(){btn.textContent='Copied!';setTimeout(function(){btn.textContent='Copy updated list';},1800);};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(ok,function(){fallback();});}else fallback();
    function fallback(){var ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='position:fixed;left:-999px';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');ok();}catch(e){btn.textContent='Copy failed';}ta.remove();}}
  function check(){var box=document.getElementById('gatv-check');
    if(!chkOpen){if(box)box.remove();return;}
    var pw=panelW();
    if(!box){box=el('div');box.id='gatv-check';document.body.appendChild(box);}
    box.style.cssText='position:fixed;z-index:2147483647;right:0;top:0;bottom:0;width:'+pw+'px;overflow:auto;background:#fff;color:#111;font:14px/1.35 system-ui,sans-serif;padding:12px 14px;box-shadow:-4px 0 18px #0005;cursor:auto';
    var rows=[],n=0,linked=0,diff=0;
    curSecs.forEach(function(sec){var swp=pickBackups(sec),inUse=[];swp.forEach(function(b){inUse.push(b);});sec.columns.forEach(function(c){c.forEach(function(r){n++;var hit=r.pos&&POS[key(r.pos)],st,live='';
      if(!r.pos)st='not linked, shows the typed price';else if(!hit)st='looking up\u2026';else if(hit.missing)st='NOT FOUND in POS, shows the typed price';
      else if(hit.price==null)st='NO ONLINE PRICE in POS (webstore shows $0, so stock can\u2019t be read), shows the typed price';else{linked++;live=fmt(hit.price);st=(hit.oos||/out of stock|sold out/i.test(hit.stock||'')?'OUT OF STOCK \u00b7 flagged only, price still shown \u00b7 ':'')+(hit.cached?'saved POS price (refreshing)':'live POS price')+(hit.page?' (product page)':'')+((hit.stock&&!hit.oos)?' \u00b7 '+hit.stock.trim():'');if(live!==whole(r.price))diff++;}
      if(r.backup)st=(inUse.indexOf(r)>=0?'SUGGESTED swap-in (hidden) \u00b7 ':'hidden backup \u00b7 ')+st;else if(swp.get(r))st='OUT OF STOCK \u00b7 backup ready: "'+swp.get(r).item+'" (ask Claude to swap it in)';
      var pid=((hit&&hit.url||'').match(/product_[a-z0-9]+/)||[])[0]||r.page||'',lk=pid?'https://hq.shadowpos.com/product/'+pid+'?storeId=store_01m1esn8vwf22b4wtqfqwm08pd':'',lkt='open in HQ \u2197';
      var shownP=live||whole(r.price);
      rows.push('<tr style="border-top:1px solid #ddd'+(hit&&!live?';background:#fde8e8':(hit&&(hit.oos||/out of stock|sold out/i.test(hit.stock||''))?';background:#ffe9c7':''))+'"><td style="padding:3px 6px;color:#666">'+esc(sec.title)+'</td><td style="padding:3px 6px"><b>'+(r.backup?'backup: ':'')+esc(r.item)+'</b>'+(r.pos?'<br><span style="color:#666;font-size:12px">'+esc(r.pos)+'</span>':'')+(lk?'<br><a href="'+esc(lk)+'" target="_blank" rel="noopener" style="font-size:12px;color:#1a56c4">'+lkt+'</a>':(r.pos&&!hit?'<br><span style="font-size:12px;color:#666">looking up\u2026</span>':'<br><span style="font-size:12px;color:#b00">no POS item matched</span>'))+'</td><td style="padding:3px 6px;text-align:right"><b>'+esc(shownP)+'</b></td><td style="padding:3px 6px;font-size:12px">'+esc(st)+'</td></tr>');});});});
    box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:17px">Check prices</b><span style="font-size:12px;color:#666">'+new Date().toLocaleTimeString()+(posBusy?' \u00b7 updating\u2026':'')+'</span><button data-act="close" style="margin-left:auto;padding:5px 10px;border:1px solid #999;border-radius:6px;background:#f4f4f4;cursor:pointer">Close</button></div><p style="margin:6px 0 10px;color:#444">'+linked+' of '+n+' rows show a POS price. <b>Board</b> is what the TV shows. Orange = out of stock online (flag only). Red = no POS price, the typed price is shown.</p><table style="border-collapse:collapse;width:100%"><tr style="text-align:left;font-size:12px;color:#666"><th>Section</th><th>Row / POS product</th><th style="text-align:right">Board</th><th>Status</th></tr>'+rows.join('')+'</table>';
    [].forEach.call(box.querySelectorAll('button'),function(b){b.onclick=function(){if(b.getAttribute('data-act')==='copy')copyList(b);else setChk(false);};});}
  function setChk(v){chkOpen=!!v;check();fit();updBtn();}
  var chkBtn=el('div','gatv-chk');function updBtn(){chkBtn.textContent=chkOpen?'Hide price check':'Check prices';}updBtn();
  if(!document.getElementById('gatv-chk-css')){var cs=document.createElement('style');cs.id='gatv-chk-css';cs.textContent='#gatv-root .gatv-chk{position:fixed;right:16px;bottom:64px;z-index:2;padding:10px 16px;border-radius:999px;background:rgba(20,10,40,.82);color:#fff;font:600 15px/1 system-ui,sans-serif;cursor:pointer;opacity:1;transition:opacity .4s}#gatv-root.gatv-idle .gatv-chk{opacity:0;pointer-events:none}';document.head.appendChild(cs);}
  [].forEach.call(root.querySelectorAll('.gatv-chk'),function(x){x.remove();});root.appendChild(chkBtn);
  on(chkBtn,'click',function(){setChk(!chkOpen);});
  on(window,'hashchange',function(){setChk(/check/i.test(location.hash));});
  var shown=((document.getElementById('gatv-prices')||{}).textContent||'').trim();
  var curSecs=[];
  function render(text){var d=parse(text);curSecs=d.secs;setBg(d.bg);build(d.secs);posKick();}
  render(shown);
  if(!posBusy){clearTimeout(posTimer);posTimer=setTimeout(posCycle,Object.keys(POS).length?3000+Math.random()*12000:300);}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){build(curSecs);});
  // ---- fit to screen ----
  var st=root.querySelector('.gatv-stage');
  function fit(){var pw=panelW(),w=innerWidth-pw,k=Math.min(w/1080,innerHeight/1920);st.style.left=pw?(w/2)+'px':'';st.style.transform='scale('+k+') translate(-50%,-50%)';var b=document.getElementById('gatv-check');if(b)b.style.width=pw+'px';}
  fit();on(window,'resize',fit);check();
  // ---- cursor + fullscreen button stay hidden until the mouse moves, then hide again after 3 s ----
  var t;function wake(){root.classList.remove('gatv-idle');clearTimeout(t);t=setTimeout(function(){root.classList.add('gatv-idle');},3000);}
  ['mousemove','mousedown','touchstart','keydown'].forEach(function(e){on(window,e,wake,{passive:true});});root.classList.add('gatv-idle');
  var fsb=root.querySelector('.gatv-fs');
  function isFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement);}
  function label(){fsb.lastChild.textContent=isFs()?'Exit full screen':'Full screen';}
  function toggle(){var d=document.documentElement;
    if(isFs()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);}
    else{(d.requestFullscreen||d.webkitRequestFullscreen).call(d);}}
  on(fsb,'click',toggle);
  on(window,'keydown',function(e){if((e.key==='f'||e.key==='F')&&!e.ctrlKey&&!e.metaKey&&!e.altKey)toggle();});
  on(document,'fullscreenchange',label);on(document,'webkitfullscreenchange',label);label();
  // ---- every 6 hours: clear the video slowdown (Cheeto) ----
  // In-page fullscreen (button / F key) would be lost by a reload, so then only the video is rebuilt fresh.
  // Otherwise (normal window, F11 or Chrome kiosk mode, which survive reloads) the page reloads.
  if(!window.__gatvBorn)window.__gatvBorn=Date.now();
  function freshen(){if(Date.now()-window.__gatvBorn<6*3600*1000)return;
    if(isFs()){window.__gatvBorn=Date.now();if(bgBox){var v=bgBox.getAttribute('data-bg')||curBg;curBg=null;bgBox.removeAttribute('data-bg');setBg(v);}}
    else location.reload();}
  every(freshen,60000);
  // ---- Always live: every 30 s (and when the screen wakes) quietly re-read the published page ----
  // price list changed  -> redraw rows in place
  // page title changed  -> update the tab title
  // script/style changed -> hot-swap the new code in place (background/video keeps playing, no reload)
  // markup changed (rare) -> one silent reload, only while the board is idle
  function codeOf(doc){return [].filter.call(doc.querySelectorAll('script'),function(x){return !x.src&&!x.type&&(/gatv-root|var IMAGES/.test(x.textContent));}).map(function(x){return x.textContent.trim();});}
  function styleOf(doc){return [].filter.call(doc.querySelectorAll('style'),function(x){return !/^gatv-(chk|live)-css$/.test(x.id)&&/\.gatv-/.test(x.textContent);}).map(function(x){return x.textContent.trim();}).join('\n');}
  function markupOf(doc){var r=doc.getElementById('gatv-root');if(!r)return '';var c=r.cloneNode(true);var l=c.querySelector('.gatv-layout');if(l)l.innerHTML='';var b=c.querySelector('.gatv-bg');if(b)b.innerHTML='';return c.outerHTML;}
  var curCode=codeOf(document),curStyle=styleOf(document),curMark=null,pend='',pendN=0;
  function applyNew(code,style){
    var ss=[].filter.call(document.querySelectorAll('style'),function(x){return !/^gatv-(chk|live)-css$/.test(x.id)&&/\.gatv-/.test(x.textContent);});
    if(ss.length===1)ss[0].textContent=style;
    var old=[].filter.call(document.querySelectorAll('script'),function(x){return !x.src&&!x.type&&(/gatv-root|var IMAGES/.test(x.textContent));});
    window.__gatvDispose();
    old.forEach(function(x){x.remove();});
    code.forEach(function(txt){var n=document.createElement('script');n.textContent=txt;document.body.appendChild(n);});}
  function poll(){if(dead)return;(window.__gatvSource?window.__gatvSource():fetch(location.pathname+'?gatv='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.text():'';})).then(function(h){
    if(dead||!h)return;var d=new DOMParser().parseFromString(h,'text/html'),pe=d.getElementById('gatv-prices');if(!pe)return;
    var nt=pe.textContent.trim();if(nt!==shown){shown=nt;render(nt);}
    if(d.title&&d.title!==document.title)document.title=d.title;
    var code=codeOf(d),style=styleOf(d),mark=markupOf(d);
    if(!code.length)return;
    if(curMark===null)curMark=mark;
    var cs=JSON.stringify(code),cc=JSON.stringify(curCode),codeCh=cs!==cc||style!==curStyle,markCh=mark!==curMark;
    if(!codeCh&&!markCh){pend='';pendN=0;return;}
    var sig=cs+'\u0001'+style+'\u0001'+mark;
    if(sig===pend)pendN++;else{pend=sig;pendN=1;}
    if(pendN<2)return; // the same new version must be seen twice in a row (guards against a stale cached copy)
    if(markCh){if(root.classList.contains('gatv-idle')&&!root.matches(':hover'))location.reload();return;}
    applyNew(code,style);
  }).catch(function(){});}
  every(poll,30000);
  on(document,'visibilitychange',function(){if(!document.hidden)poll();});
  on(window,'online',poll);
  function every(f,ms){var i=setInterval(f,ms);disp.push(function(){clearInterval(i);});}
})();
