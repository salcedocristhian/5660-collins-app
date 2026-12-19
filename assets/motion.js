/* 5660 Collins · shared motion layer. Adds a soft scroll reveal. Nothing is hidden unless this script runs. */
(function(){
  'use strict';
  var mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  if(mq.matches||!('IntersectionObserver' in window))return;
  var SEL='main > section, main > article, main > details, .panel, .card, article.notice, .notice-card, .project-card';
  function start(){
    var vh=window.innerHeight,list=[];
    try{list=Array.prototype.slice.call(document.querySelectorAll(SEL));}catch(e){return;}
    list=list.filter(function(el){
      if(el.closest('.mo-reveal')||el.querySelector('canvas')||el.closest('[data-mo="off"]'))return false;
      var cs=getComputedStyle(el);
      if(cs.position==='fixed'||cs.position==='sticky'||(cs.animationName&&cs.animationName!=='none'))return false;
      var r=el.getBoundingClientRect();
      return !(r.width>0&&r.top<vh*0.92);            /* leave what is already on screen alone */
    }).slice(0,160);
    if(!list.length)return;
    document.documentElement.classList.add('mo-on');
    function done(el){el.classList.remove('mo-reveal','mo-in');}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);el.classList.add('mo-in');setTimeout(function(){done(el);},700);
    });},{rootMargin:'0px 0px -6% 0px',threshold:0});
    list.forEach(function(el){el.classList.add('mo-reveal');io.observe(el);});
    if(mq.addEventListener)mq.addEventListener('change',function(){if(mq.matches)list.forEach(done);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(start,60);});else setTimeout(start,60);
})();
