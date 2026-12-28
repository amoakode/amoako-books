/* Seneroy Books: remembers reading place, text size and paper colour in this browser only. */
(function(){
  var KEY='seneroy-books',root=document.documentElement,s={};
  try{s=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  s.at=s.at||{};s.done=s.done||{};
  function keep(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  function $(q){return document.querySelector(q)}
  if(s.paper)root.dataset.paper=s.paper;
  var body=document.body,id=body.dataset.chapter;

  if(id){
    var line=$('.bar i'),size=s.size||0,busy=false;
    function setSize(){body.style.setProperty('--size',size?size+'px':'');if(!size)body.style.removeProperty('--size')}
    function far(){var h=root.scrollHeight-innerHeight;return h>0?Math.min(1,scrollY/h):1}
    setSize();
    function bump(d){var f=far();size=Math.max(16,Math.min(32,(size||parseFloat(getComputedStyle($('.read')).fontSize))+d));s.size=size;setSize();keep();scrollTo({top:f*(root.scrollHeight-innerHeight),behavior:'instant'})}
    $('#less').onclick=function(){bump(-2)};$('#more').onclick=function(){bump(2)};
    var paper=$('#paper');paper.value=s.paper||'day';
    paper.onchange=function(){s.paper=paper.value;root.dataset.paper=s.paper;keep()};
    s.last={href:body.dataset.here,label:body.dataset.label};keep();
    function mark(){busy=false;var f=far();line.style.transform='scaleX('+f+')';s.at[id]=+f.toFixed(4);if(f>.93)s.done[id]=1;keep()}
    var start=s.at[id];
    addEventListener('load',function(){
      if(start>.01&&start<.93&&!location.hash)scrollTo({top:start*(root.scrollHeight-innerHeight),behavior:'instant'});
      mark();addEventListener('scroll',function(){if(!busy){busy=true;requestAnimationFrame(mark)}},{passive:true});
    });
    addEventListener('keydown',function(e){
      if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|SELECT/.test(e.target.tagName))return;
      var a=e.key==='ArrowRight'?$('.onward .next'):e.key==='ArrowLeft'?$('.onward .prev'):null;if(a)a.click();
    });
  }

  document.querySelectorAll('[data-ch]').forEach(function(a){if(s.done[a.dataset.ch])a.classList.add('read')});
  var c=$('#continue');
  if(c&&s.last&&/^read\/[\w\/.-]+\.html$/.test(s.last.href)){c.href=s.last.href;c.textContent='Continue: '+s.last.label}

  var box=$('#q');
  if(box){
    var given=new URLSearchParams(location.search).get('q');if(given)box.value=given;
    var data=window.SENEROY_TEXT||[],out=$('#hits'),n=$('#n'),t;
    function el(tag,txt){var e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e}
    function run(){
      var q=box.value.trim().toLowerCase().replace(/'/g,'\u2019');out.textContent='';
      if(q.length<2){n.textContent='Type a word, a name or a chapter title.';return}
      var hits=[];
      data.forEach(function(d){
        var inTitle=d[1].toLowerCase().indexOf(q)>=0,low=d[3].toLowerCase(),i=low.indexOf(q),k=0,j=i;
        while(j>=0&&k<999){k++;j=low.indexOf(q,j+q.length)}
        if(inTitle||k)hits.push([d,i,k,inTitle?1:0]);
      });
      hits.sort(function(a,b){return b[3]-a[3]||b[2]-a[2]});
      n.textContent=hits.length?(hits.length===1?'Found in 1 chapter.':'Found in '+hits.length+' chapters'+(hits.length>40?'. Showing the 40 with the most matches.':'.')):'Nothing found. Try a shorter word, or check the spelling.';
      hits.slice(0,40).forEach(function(h){
        var d=h[0],a=el('a');a.href=d[0];a.append(el('strong',d[1]),el('span',d[2]));
        if(h[1]>=0){var p=el('p'),from=Math.max(0,h[1]-70);if(from)from=d[3].indexOf(' ',from)+1;
          p.append((from?'\u2026':'')+d[3].slice(from,h[1]),el('mark',d[3].slice(h[1],h[1]+q.length)),d[3].slice(h[1]+q.length,h[1]+q.length+90).replace(/\s+\S*$/,'')+'\u2026');a.append(p)}
        var li=el('li');li.append(a);out.append(li);
      });
    }
    box.oninput=function(){clearTimeout(t);t=setTimeout(run,120)};run();box.focus();
  }
})();
