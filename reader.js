/* Seneroy Books reader: turns a chapter into pages, two at a time on a wide screen.
   Everything it remembers (place, bookmarks, text size, paper) stays in this browser. */
(function(){
  var KEY='seneroy-books',root=document.documentElement,body=document.body,s={},B=window.BOOK;
  try{s=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  ['at','done','marks','books','pages'].forEach(function(k){s[k]=s[k]||{}});
  function keep(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  function $(q,r){return (r||document).querySelector(q)}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  var still=matchMedia('(prefers-reduced-motion:reduce)');
  var main=$('.read'),onward=$('.onward'),bar=$('.bar'),file=body.dataset.file,ix,L={},n=1,p=0,own=false,ready=false,cache={};
  var CH=B.chapters; // [file, title, number label, group, letters, leaves]
  function idx(f){for(var i=0;i<CH.length;i++)if(CH[i][0]===f)return i;return 0}
  ix=idx(file);

  /* furniture */
  var stage=el('div','stage'),sheet=el('div','sheet'),scroll=el('div','scroll'),end=el('b'),
      rl=el('div','rh'),rr=el('div','rh'),fl=el('div','fo'),fr=el('div','fo');
  main.before(stage);stage.append(sheet);sheet.append(rl,rr,scroll,fl,fr);scroll.append(main,end);
  [rl,rr,fl,fr].forEach(function(e){e.setAttribute('aria-hidden','true')});
  function arrow(c,label,d){var b=el('button','turn '+c);b.setAttribute('aria-label',label);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';stage.append(b);return b}
  var bp=arrow('p','Previous page','m15 4-8 8 8 8'),bn=arrow('n','Next page','m9 4 8 8-8 8');
  bp.onclick=function(){turn(-1)};bn.onclick=function(){turn(1)};
  var under=el('div','under'),range=el('input'),where=el('span'),left=el('span'),tip=el('div','tip');
  range.type='range';range.min=1;range.setAttribute('aria-label','Place in the book');under.append(range,where,left);stage.after(under);tip.hidden=true;body.append(tip);
  function tool(id,label,html,cls){var b=el('button',cls);b.id=id;b.type='button';b.setAttribute('aria-label',label);b.title=label;b.innerHTML=html;bar.append(b);return b}
  var bc=tool('open-contents','Contents and bookmarks','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>'),
      ba=tool('open-type','Text size, letters and paper','<span><small>A</small>A</span>','aa'),
      bm=tool('mark','Bookmark this page','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12V21l-6-4.6L6 21Z"/></svg>');

  /* settings */
  function phone(){return innerWidth<700}
  function size(){return s.size2||20}
  function dress(){
    if(s.paper&&s.paper!=='day')root.dataset.paper=s.paper;else delete root.dataset.paper;
    if(s.face)root.dataset.face=s.face;else delete root.dataset.face;
    var z=size();root.style.setProperty('--size',z+'px');root.style.setProperty('--lh',Math.round(z*1.44)+'px');
    var m=$('meta[name=theme-color]');if(m)m.content=getComputedStyle(root).getPropertyValue('--paper').trim();
  }
  function paged(){return s.mode!=='scroll'}

  /* laying out the pages */
  function layout(){
    dress();
    var on=paged(),W=innerWidth,H=innerHeight-52-58,lh=Math.round(size()*1.44);
    root.classList.toggle('paged',on);
    var two=on&&W>=960&&H>=430;root.classList.toggle('two',two);
    [stage,sheet,scroll,main].forEach(function(e){e.removeAttribute('style')});
    if(!on)return;
    var pw,ph,side,top,foot;
    if(two){ph=Math.min(H-28,920);pw=Math.floor(Math.min((W-150)/2,ph*.8,size()*28));side=Math.round(Math.max(38,pw*.105));top=58;foot=52}
    else{ph=H;pw=Math.min(W,Math.max(size()*30,560));if(W<700)pw=W;side=W<700?24:56;top=W<700?10:30;foot=6}
    var ch=Math.floor((ph-top-foot)/lh)*lh,col=pw-2*side,sw=two?2*pw:pw;
    stage.style.height=H+'px';sheet.style.cssText='width:'+sw+'px;height:'+ph+'px';
    scroll.style.cssText='top:'+top+'px;height:'+ch+'px';
    main.style.cssText='--ph:'+ch+'px;margin-left:'+side+'px;width:'+(sw-2*side)+'px;height:'+ch+'px;column-width:'+col+'px;column-gap:'+2*side+'px';
    [[rl,0,'top'],[rr,1,'top'],[fl,0,'bottom'],[fr,1,'bottom']].forEach(function(a){a[0].style.cssText='left:'+(a[1]*pw+side)+'px;width:'+col+'px;'+a[2]+':'+(a[2]==='top'?24:18)+'px'});
    L={two:two,pw:pw,sw:sw,per:two?2:1,key:[col,ch,size(),s.face||''].join()};
    var a=scroll.getBoundingClientRect().left-scroll.scrollLeft,last=main.lastElementChild,r=last?last.getClientRects():[],x=0;
    for(var i=0;i<r.length;i++)x=Math.max(x,r[i].left-a);
    L.at=function(e){var q=e.getClientRects()[0];return q?Math.floor((q.left-scroll.getBoundingClientRect().left+scroll.scrollLeft)/pw):0};
    n=Math.floor(x/pw)+1;end.style.left=Math.ceil(n/L.per)*sw-1+'px';
    L.bare={};main.querySelectorAll('.leaf').forEach(function(e){L.bare[L.at(e)]=2});
    main.querySelectorAll('.head,.toc').forEach(function(e){var k=L.at(e);L.bare[k]=L.bare[k]||1});
    var c=s.pages[B.id];if(!c||c.key!==L.key)c=s.pages[B.id]={key:L.key,n:{}};
    c.n[file]=n;if(!c.cpp&&CH[ix][4]>4000)c.cpp=CH[ix][4]/Math.max(1,n-CH[ix][5]);
    c.guess=(col/(size()*.4))*(ch/lh)*.75;
  }
  function pagesOf(i){var c=s.pages[B.id];return c.n[CH[i][0]]||CH[i][5]+Math.max(CH[i][4]?1:0,Math.ceil(CH[i][4]/(c.cpp||c.guess)+.35))}
  function before(i){for(var t=0,k=0;k<i;k++)t+=pagesOf(k);return t}

  /* showing a page */
  function show(q,glide){
    q=Math.max(0,Math.min(n-1,q));p=q-q%L.per;
    var to=p/L.per*L.sw,from=scroll.scrollLeft;own=true;
    cancelAnimationFrame(show.f);
    if(glide&&!still.matches&&Math.abs(to-from)>2){
      var t0=performance.now();
      (function step(t){var k=Math.min(1,Math.max(0,(t-t0)/240));k=1-Math.pow(1-k,3);scroll.scrollLeft=from+(to-from)*k;if(k<1)show.f=requestAnimationFrame(step);else setTimeout(function(){own=false},60)})(t0);
    }else{scroll.scrollLeft=to;setTimeout(function(){own=false},60)}
    tell();
  }
  function tell(){
    var off=before(ix),total=before(CH.length),a=off+p+1,b=L.two&&p+1<n?a+1:0,c=CH[ix];
    var name=(c[2]&&c[2]!==c[1]?c[2]+': ':'')+c[1];
    rl.textContent=L.bare[p]?'':B.title;rr.textContent=!b||L.bare[p+1]?'':ix?c[1]:'Contents';
    fl.textContent=L.bare[p]===2?'':a;fr.textContent=!b||L.bare[p+1]===2?'':a+1;
    where.textContent=(b?'Pages '+a+' and '+b:'Page '+a)+' of '+total;
    var more=n-p-(b?2:1);left.textContent=ix===0?'':more>0?more+(more===1?' page':' pages')+' left in chapter':'Last page of chapter';
    range.max=total;range.value=a;range.setAttribute('aria-valuetext','Page '+a+' of '+total+', '+name);range.style.setProperty('--f',(total>1?(a-1)/(total-1)*100:0)+'%');
    bp.disabled=ix===0&&p===0;bp.style.visibility=bp.disabled?'hidden':'';
    note((p+.5)/n,p+L.per>=n);
    $('.back span').textContent=phone()&&ix?c[1]:B.title;
  }
  function note(f,fin){
    s.at[body.dataset.chapter]=+f.toFixed(4);if(fin)s.done[body.dataset.chapter]=1;
    s.last={href:body.dataset.here,label:body.dataset.label};s.books[B.id]=s.last;keep();
    bm.setAttribute('aria-pressed',marked()>=0);
  }
  function here(){return paged()?(p+.5)/n:Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight))}
  function turn(d){
    var q=p+d*L.per;
    if(q>=0&&q<n)return show(q,true);
    var t=ix+d;if(t<0)return;
    if(t>=CH.length){location.href=$('.back').href;return}
    go(CH[t][0],d<0?1:0,'replace');
  }

  /* moving between chapters without leaving the book */
  function get(f){
    return cache[f]=cache[f]||fetch(f).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){return new DOMParser().parseFromString(t,'text/html')}).catch(function(e){delete cache[f];throw e});
  }
  function go(f,at,how){
    if(f===file&&ready){place(at);return}
    get(f).then(function(d){
      var m=document.importNode($('.read',d),true),o=document.importNode($('.onward',d),true);
      main.replaceWith(m);main=m;onward.replaceWith(o);onward=o;
      ['chapter','here','label','file'].forEach(function(k){body.dataset[k]=d.body.dataset[k]});
      document.title=d.title;file=f;ix=idx(f);
      if(how)history[how+'State'](null,'',f);
      scroll.scrollLeft=0;start(at);
    },function(){location.href=f+(at===1?'#end':'')});
  }
  function place(at){
    if(paged())show(Math.min(n-1,Math.floor(at*n)));
    else scrollTo({top:at*(root.scrollHeight-innerHeight),behavior:'instant'});
  }
  function numbers(){main.querySelectorAll('.toc a[data-f]').forEach(function(a){var e=$('em',a);if(e)e.textContent=paged()?before(idx(a.dataset.f))+1:''})}
  function start(at){
    layout();if(paged())numbers();place(at);ready=true;
    if(!paged())note(here(),false);
    [].forEach.call(main.querySelectorAll('img'),function(i){if(!i.complete)i.onload=again});
    if(ix+1<CH.length)setTimeout(function(){get(CH[ix+1][0]).catch(function(){})},700);
  }
  function again(){if(!ready)return;var h=here();layout();if(paged())numbers();place(h)}

  /* bookmarks */
  function marks(){return s.marks[B.id]=s.marks[B.id]||[]}
  function marked(){var h=here(),m=marks();for(var i=0;i<m.length;i++)if(m[i].f===file&&(paged()?Math.floor(Math.floor(m[i].at*n)/L.per)===Math.floor(p/L.per):Math.abs(m[i].at-h)<.02))return i;return -1}
  function words(){
    var c=main.querySelectorAll('p,li'),r,box=(paged()?scroll:stage).getBoundingClientRect();
    for(var i=0;i<c.length;i++){r=c[i].getClientRects()[0];if(r&&(paged()?r.left>=box.left-1&&r.left<box.right:r.top>50))return c[i].textContent.trim().slice(0,80)}
    return '';
  }
  bm.onclick=function(){var i=marked(),m=marks();if(i>=0)m.splice(i,1);else m.push({f:file,at:+here().toFixed(4),q:words()});keep();bm.setAttribute('aria-pressed',i<0)};

  /* contents */
  var dc=el('dialog'),dt=el('dialog');dc.id='contents';dt.id='type';dc.setAttribute('aria-label','Contents and bookmarks');dt.setAttribute('aria-label','Text size, letters and paper');body.append(dc,dt);
  [dc,dt].forEach(function(d){d.addEventListener('click',function(e){if(e.target===d){var r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
  function link(f,at,cls){var a=el('a',cls);a.href=f;a.onclick=function(e){if(e.metaKey||e.ctrlKey)return;e.preventDefault();dc.close();go(f,at,'push')};return a}
  bc.onclick=function(){
    dc.textContent='';
    var h=el('header'),i=new Image(),t=el('div'),x=el('button','x','\u00d7');i.src='../../covers/'+B.id+'.webp?v=5';i.alt='';t.append(el('strong','',B.title),B.by);x.setAttribute('aria-label','Close');x.onclick=function(){dc.close()};h.append(i,t,x);dc.append(h);
    dc.append(el('h2','','Bookmarks'));
    var m=marks().slice().sort(function(a,b){return idx(a.f)-idx(b.f)||a.at-b.at});
    if(m.length){var o=el('ol','marks');m.forEach(function(k){var a=link(k.f,k.at),c=CH[idx(k.f)];a.append(el('span','',c[1]),el('small','',k.q?k.q+'\u2026':''));var li=el('li');li.append(a);o.append(li)});dc.append(o)}
    else dc.append(el('p','','Press the ribbon at the top of a page to keep your place there.'));
    var g=null,ol,cur;
    CH.forEach(function(c,k){
      if(c[3]!==g||!ol){g=c[3];if(k===0||g)dc.append(el('h2','',g||'Contents'));ol=el('ol');dc.append(ol)}
      var a=link(c[0],0),num=/(\d+)$/.exec(c[2]||'');a.append(el('span','',(num?num[1]+'. ':'')+c[1]),el('span','',paged()?before(k)+1:''));
      if(k===ix){a.setAttribute('aria-current','page');cur=a}var li=el('li');li.append(a);ol.append(li);
    });
    dc.showModal();if(cur){dc.scrollTop=Math.max(0,cur.offsetTop-dc.clientHeight/2);cur.focus({preventScroll:true})}
  };

  /* text and paper */
  function choice(name,legend,list,get,set){
    var f=el('fieldset'),d=el('div');f.append(el('legend','',legend),d);
    list.forEach(function(o){var l=el('label'),i=el('input'),t=el('span','',o[1]);i.type='radio';i.name=name;i.value=o[0];i.checked=get()===o[0];if(o[2])t.style.cssText=o[2];i.onchange=function(){var h=here();set(o[0]);keep();layout();if(paged())numbers();place(h)};l.append(i,t);d.append(l)});return f;
  }
  (function(){
    var f=el('fieldset'),d=el('div'),a=el('button','','A'),b=el('button','','A');a.style.fontSize='16px';b.style.fontSize='26px';a.setAttribute('aria-label','Smaller text');b.setAttribute('aria-label','Larger text');
    function bump(k){var h=here();s.size2=Math.max(16,Math.min(38,size()+k));keep();layout();if(paged())numbers();place(h)}
    a.onclick=function(){bump(-2)};b.onclick=function(){bump(2)};d.append(a,b);f.append(el('legend','','Text size'),d);
    dt.append(f,
      choice('face','Letters',[['','Crimson','font-family:"Crimson Text",serif;font-size:20px'],['literata','Literata','font-family:Literata,serif'],['carlito','Carlito','font-family:Carlito,sans-serif;font-size:18px']],function(){return s.face||''},function(v){s.face=v}),
      choice('paper','Paper',[['day','White','background:#fff;color:#1a1a1a'],['sand','Sand','background:#f6e9cc;color:#35240f'],['night','Night','background:#14161c;color:#d6d8de']],function(){return s.paper||'day'},function(v){s.paper=v}),
      choice('mode','Reading',[['pages','Turn pages'],['scroll','Scroll']],function(){return s.mode||'pages'},function(v){s.mode=v}));
  })();
  ba.onclick=function(){dt.showModal()};

  /* slider */
  function spot(v){var t=0,i=0,k;for(;i<CH.length;i++){k=pagesOf(i);if(v<=t+k)break;t+=k}i=Math.min(i,CH.length-1);return[i,(v-t-.5)/pagesOf(i)]}
  range.oninput=function(){var c=CH[spot(+range.value)[0]];tip.hidden=false;tip.textContent='Page '+range.value+(c[1]?', '+c[1]:'');range.style.setProperty('--f',(range.value-1)/(range.max-1)*100+'%')};
  range.onchange=function(){tip.hidden=true;var a=spot(+range.value);go(CH[a[0]][0],a[1],'push')};

  /* touch, mouse and keys */
  var d0=null;
  stage.addEventListener('pointerdown',function(e){if(!paged()||e.button||e.target.closest('button'))return;d0={x:e.clientX,y:e.clientY,l:scroll.scrollLeft,t:e.timeStamp,touch:e.pointerType!=='mouse',move:0}});
  stage.addEventListener('pointermove',function(e){
    if(!d0||!d0.touch||String(getSelection()))return;var dx=e.clientX-d0.x;
    if(!d0.move&&Math.abs(dx)>8){d0.move=1;try{stage.setPointerCapture(e.pointerId)}catch(x){}}
    if(d0.move){own=true;cancelAnimationFrame(show.f);scroll.scrollLeft=d0.l-dx}
  });
  stage.addEventListener('pointercancel',function(){if(d0&&d0.move)show(p,true);d0=null});
  stage.addEventListener('pointerup',function(e){
    var d=d0;d0=null;if(!d)return;var dx=e.clientX-d.x;
    if(d.move){if(Math.abs(dx)>45||(Math.abs(dx)>16&&e.timeStamp-d.t<250))turn(dx<0?1:-1);else show(p,true);return}
    if(Math.abs(dx)>6||Math.abs(e.clientY-d.y)>6||e.timeStamp-d.t>500||String(getSelection())||e.target.closest('a'))return;
    if(e.clientX>innerWidth*.62)turn(1);else if(e.clientX<innerWidth*.38)turn(-1);
  });
  var wheel=0;stage.addEventListener('wheel',function(e){
    if(!paged()||e.ctrlKey)return;e.preventDefault();var v=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY,t=Date.now();
    if(Math.abs(v)<12){return}if(t-wheel<420){if(Math.abs(v)>30)wheel=Math.max(wheel,t-250);return}wheel=t;turn(v>0?1:-1);
  },{passive:false});
  scroll.addEventListener('scroll',function(){ // find-in-page and screen readers move the page themselves
    if(own||!paged()||d0)return;clearTimeout(scroll.t);scroll.t=setTimeout(function(){show(Math.floor((scroll.scrollLeft+L.pw/2)/L.pw))},80)});
  addEventListener('scroll',function(){if(paged()||!ready)return;clearTimeout(note.t);note.t=setTimeout(function(){var h=here();note(h,h>.93)},150)},{passive:true});
  addEventListener('keydown',function(e){
    if(e.altKey||e.ctrlKey||e.metaKey||dc.open||dt.open||/INPUT|SELECT/.test(e.target.tagName))return;
    var k=e.key;
    if(!paged()){if(k==='ArrowRight'&&ix+1<CH.length)go(CH[ix+1][0],0,'push');if(k==='ArrowLeft'&&ix)go(CH[ix-1][0],0,'push');return}
    if(k===' '&&/BUTTON|A/.test(e.target.tagName))return;
    if(k==='ArrowRight'||k==='PageDown'||(k===' '&&!e.shiftKey))turn(1);else if(k==='ArrowLeft'||k==='PageUp'||k===' ')turn(-1);else if(k==='Home')show(0,true);else if(k==='End')show(n-1,true);else return;
    e.preventDefault();
  });
  document.addEventListener('click',function(e){
    var a=e.target.closest('.read a,.onward a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
    var f=a.pathname.split('/').pop();if(a.origin===location.origin&&a.pathname.replace(/[^\/]*$/,'')===location.pathname.replace(/[^\/]*$/,'')&&CH.some(function(c){return c[0]===f})){e.preventDefault();go(f,0,'push')}
  });
  addEventListener('popstate',function(){var f=location.pathname.split('/').pop();if(f!==file)get(f).then(function(d){go(f,s.at[d.body.dataset.chapter]||0)},function(){location.reload()})});
  var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(again,120)});

  var at=s.at[body.dataset.chapter]||0;if(location.hash==='#end')at=1;else if(at>.985||(s.done[body.dataset.chapter]&&at>.93))at=0;
  dress();start(at);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(again);
})();
