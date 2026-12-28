/* Seneroy Books: sliding shelves, sorting, and picking up where you left off. */
(function(){
  var s={};try{s=JSON.parse(localStorage.getItem('seneroy-books'))||{}}catch(e){}
  function $(q,r){return (r||document).querySelector(q)}
  document.querySelectorAll('.slide').forEach(function(d){
    var u=$('ul',d),l=$('.l',d),r=$('.r',d);
    function set(){l.hidden=u.scrollLeft<8;r.hidden=u.scrollLeft+u.clientWidth>u.scrollWidth-8}
    function go(n){u.scrollBy({left:n*u.clientWidth*.85,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
    l.onclick=function(){go(-1)};r.onclick=function(){go(1)};u.addEventListener('scroll',set,{passive:true});addEventListener('resize',set);set();
  });
  var ok=s.last&&/^read\/([\w-]+)\/[\w.-]+\.html$/.exec(s.last.href),box=$('#resume'),go=$('#read');
  if(ok&&box){
    var a=document.createElement('a'),i=new Image(),t=document.createElement('div'),h=document.createElement('strong'),p=document.createElement('span');
    a.href=s.last.href;i.src='covers/'+ok[1]+'.webp?v=5';i.alt='';h.textContent='Continue reading';p.textContent=s.last.label;t.append(h,p);a.append(i,t);box.append(a);box.hidden=false;
  }
  var mine=go&&((s.books||{})[go.dataset.book]||(ok&&ok[1]===go.dataset.book&&s.last));
  if(mine&&/^read\/[\w-]+\/[\w.-]+\.html$/.test(mine.href)&&!/front\.html$/.test(mine.href)){go.href=go.getAttribute('href').replace(/read\/.*/,'')+mine.href;go.textContent='Continue reading'}
  function unfold(){var d=/^#(novel|book)-/.test(location.hash)&&document.querySelector(location.hash);if(!d)return;var o=d.closest('details');if(o){o.open=true;d.scrollIntoView()}}
  addEventListener('hashchange',unfold);unfold();
  var sh=$('#share');
  if(sh)sh.onclick=function(){
    var d={title:document.title,url:location.href.split('#')[0]};
    if(navigator.share)navigator.share(d).catch(function(){});
    else navigator.clipboard.writeText(d.url).then(function(){sh.textContent='Link copied'},function(){sh.textContent=d.url});
  };
  var g=$('#grid');
  if(g&&window.BOOKS){
    var li=[].slice.call(g.children),B=window.BOOKS.map(function(b,n){return{t:b[0].replace(/^(The|A) /,''),m:b[4],r:b[5],j:b[6],n:n,e:li[n]}}),f=$('#filters'),o=$('#sort');
    function show(){
      var v=(f.elements.f.value||''),k=v.split('=')[0],x=v.split('=')[1],c=B.filter(function(b){return !x||(k==='series'?b.r===x:b.j.indexOf(x)>=0)});
      c.sort({title:function(a,b){return a.t.localeCompare(b.t)},short:function(a,b){return a.m-b.m},long:function(a,b){return b.m-a.m}}[o.value]||function(a,b){return a.n-b.n});
      g.replaceChildren.apply(g,c.map(function(b){return b.e}));
      var on=f.querySelector('input:checked');$('#heading').textContent=on?on.parentNode.textContent:'All books';
      $('#count').textContent=c.length+(c.length===1?' book':' books');
    }
    function read(){
      var h=location.hash.slice(1),all=f.elements.f,hit=false;
      if(/^sort=/.test(h)){o.value=h.slice(5);h=''}
      for(var n=0;n<all.length;n++)if(all[n].value===h){all[n].checked=true;hit=true}
      if(!hit)all[0].checked=true;show();
    }
    f.onchange=function(){history.replaceState(null,'','#'+f.elements.f.value);show();scrollTo({top:0})};o.onchange=show;addEventListener('hashchange',read);read();
  }
})();
