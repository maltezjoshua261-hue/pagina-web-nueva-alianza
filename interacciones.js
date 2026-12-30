/* Carruseles y tarjetas interactivas del portal NER Nueva Alianza.
   Los enlaces de noticias principales se conservan como enlaces completos. */
(function(){
  "use strict";
  const gridSelectors=[".news-grid",".gallery-grid",".news-photo-grid",".school-grid",".training-grid"];
  const cardSelectors=[
    ".news-grid article.news-card",
    ".gallery-grid .gallery-card",
    ".school-grid .school",
    ".training-grid .training-card"
  ];

  function createCarousel(grid){
    /* Noticias se presenta como portada editorial en cuadrícula vertical, no como carrusel. */
    if(grid.closest("#noticias"))return;
    if(grid.dataset.nerCarousel==="ready"||grid.children.length<2)return;
    grid.dataset.nerCarousel="ready";
    grid.classList.add("ner-carousel-track");
    const shell=document.createElement("div");
    shell.className="ner-carousel-shell";
    grid.parentNode.insertBefore(shell,grid);
    const controls=document.createElement("div");
    controls.className="ner-carousel-controls";
    const previous=document.createElement("button");
    previous.type="button";previous.className="ner-carousel-button";
    previous.setAttribute("aria-label","Deslizar elementos hacia la izquierda");
    previous.textContent="‹";
    const next=document.createElement("button");
    next.type="button";next.className="ner-carousel-button";
    next.setAttribute("aria-label","Deslizar elementos hacia la derecha");
    next.textContent="›";
    controls.append(previous,next);shell.append(controls,grid);
    const step=()=>Math.max(260,Math.round(grid.clientWidth*.78));
    previous.addEventListener("click",()=>grid.scrollBy({left:-step(),behavior:"smooth"}));
    next.addEventListener("click",()=>grid.scrollBy({left:step(),behavior:"smooth"}));
    const update=()=>{
      const max=Math.max(0,grid.scrollWidth-grid.clientWidth);
      previous.disabled=grid.clientWidth===0||grid.scrollLeft<=3;
      next.disabled=grid.clientWidth===0||grid.scrollLeft>=max-3;
    };
    grid.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",update);
    requestAnimationFrame(update);

    /* Solo Noticias avanza automáticamente, una tarjeta por vez, hacia la izquierda. */
    if(grid.matches(".news-grid")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      let paused=false;
      const advance=()=>{
        if(paused||document.hidden||!grid.clientWidth)return;
        const max=Math.max(0,grid.scrollWidth-grid.clientWidth);
        if(max<=3)return;
        const first=grid.firstElementChild;
        const gap=parseFloat(getComputedStyle(grid).columnGap)||18;
        if(grid.scrollLeft>=max-8)grid.scrollTo({left:0,behavior:"smooth"});
        else grid.scrollBy({left:(first?first.getBoundingClientRect().width:step())+gap,behavior:"smooth"});
      };
      grid.addEventListener("mouseenter",()=>{paused=true;});
      grid.addEventListener("mouseleave",()=>{paused=false;});
      grid.addEventListener("focusin",()=>{paused=true;});
      grid.addEventListener("focusout",event=>{if(!grid.contains(event.relatedTarget))paused=false;});
      window.setInterval(advance,3800);
    }
  }

  function cardText(card){
    const title=card.querySelector(".news-content h3,.news-expand summary h3,figcaption h3,.school h3,.training-card h3,h3");
    const category=card.querySelector(".news-content small,.news-content>small");
    const detail=card.querySelector(".news-expand p,.school-more p,figcaption p,.news-content p,.training-card>p,.school>p");
    const fallback=card.querySelector(".news-content,figcaption");
    return {
      title:title?title.textContent.trim():"Información institucional",
      category:category?category.textContent.trim():"",
      detail:detail?detail.textContent.trim():(fallback?fallback.textContent.trim():"Consulta esta publicación del NER Nueva Alianza.")
    };
  }

  function createFlip(card){
    /* Las tarjetas con enlaces internos deben conservar la navegación del portal. */
    if(card.dataset.nerFlip==="ready"||!card.querySelector("img")||card.matches("a[href]"))return;
    if(card.matches(".training-card-link"))return;
    if(card.matches(".training-card")&&card.querySelector('a[href^="#"]'))return;
    card.dataset.nerFlip="ready";
    card.classList.add("ner-flip");
    const inner=document.createElement("div");inner.className="ner-flip-inner";
    const front=document.createElement("div");front.className="ner-flip-front";
    const back=document.createElement("div");back.className="ner-flip-back";
    while(card.firstChild)front.appendChild(card.firstChild);
    inner.append(front,back);card.appendChild(inner);

    const info=cardText(front);
    const image=front.querySelector("img");
    const imageUrl=image?(image.currentSrc||image.getAttribute("src")||image.src):"";
    if(imageUrl)back.style.backgroundImage='linear-gradient(180deg,rgba(4,20,33,.48),rgba(4,20,33,.9)),url("'+imageUrl.replace(/"/g,"%22")+'")';

    const eyebrow=document.createElement("small");eyebrow.textContent=info.category||"NER NUEVA ALIANZA";
    const heading=document.createElement("h3");heading.textContent=info.title;
    const paragraph=document.createElement("p");paragraph.textContent=info.detail;
    const returnButton=document.createElement("button");returnButton.type="button";
    returnButton.className="ner-flip-return";returnButton.textContent="← VOLVER";
    back.append(eyebrow,heading,paragraph,returnButton);

    const viewButton=document.createElement("button");viewButton.type="button";
    viewButton.className="ner-flip-view";viewButton.textContent="VER DETALLES";
    viewButton.setAttribute("aria-label","Ver detalles de: "+info.title);
    front.appendChild(viewButton);

    const flipOn=()=>{card.classList.add("is-flipped");viewButton.setAttribute("aria-expanded","true");};
    const flipOff=()=>{card.classList.remove("is-flipped");viewButton.setAttribute("aria-expanded","false");};
    viewButton.setAttribute("aria-expanded","false");
    viewButton.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();flipOn();});
    returnButton.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();flipOff();});
    card.addEventListener("pointerleave",event=>{if(event.pointerType==="mouse")flipOff();});
    card.addEventListener("keydown",event=>{if(event.key==="Escape")flipOff();});
  }

  function enhance(){
    document.querySelectorAll(gridSelectors.join(",")).forEach(createCarousel);
    document.querySelectorAll(cardSelectors.join(",")).forEach(createFlip);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",enhance,{once:true});
  else enhance();

  /* Retira el CTA antiguo si algún script o caché lo vuelve a insertar en la tarjeta de bachilleres. */
  function cleanBachilleresCard(){
    const card=document.querySelector('#noticias .news-grid a.news-card-link[href="#bachilleres-2026"]');
    if(!card)return;
    card.querySelectorAll("button,a,span,div").forEach(node=>{
      if(node===card)return;
      const label=(node.textContent||"").replace(/[↗→➜›»]/g,"").trim().toLocaleLowerCase("es");
      if(/^leer noticia(?: completa)?$/.test(label))node.remove();
    });
  }
  cleanBachilleresCard();
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",cleanBachilleresCard,{once:true});
  const bachilleresObserver=new MutationObserver(cleanBachilleresCard);
  const watchBachilleres=()=>{const card=document.querySelector('#noticias .news-grid a.news-card-link[href="#bachilleres-2026"]');if(card)bachilleresObserver.observe(card,{childList:true,subtree:true,characterData:true});};
  watchBachilleres();
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watchBachilleres,{once:true});

  window.addEventListener("hashchange",()=>requestAnimationFrame(()=>{
    enhance();
    document.querySelectorAll(".ner-carousel-track").forEach(grid=>grid.dispatchEvent(new Event("scroll")));
  }));
})();


/* Accesibilidad: controles de texto y contraste, independientes de la navegación. */
(function(){
  "use strict";
  const root=document.documentElement;
  const key="ner-a11y-preferences";
  const buttons=()=>document.querySelectorAll("[data-a11y]");
  let state={scale:1,contrast:false};
  try{
    const saved=JSON.parse(localStorage.getItem(key)||"null");
    if(saved&&[0.9,1,1.1,1.2].includes(saved.scale))state.scale=saved.scale;
    if(saved&&typeof saved.contrast==="boolean")state.contrast=saved.contrast;
  }catch(_){}
  function apply(){
    root.dataset.textScale=String(state.scale);
    root.classList.toggle("ner-high-contrast",state.contrast);
    document.querySelectorAll('[data-a11y="contrast"]').forEach(button=>{
      button.setAttribute("aria-pressed",String(state.contrast));
      button.setAttribute("aria-label",state.contrast?"Desactivar alto contraste":"Activar alto contraste");
    });
    try{localStorage.setItem(key,JSON.stringify(state));}catch(_){}
  }
  document.addEventListener("click",event=>{
    const button=event.target.closest("[data-a11y]");
    if(!button)return;
    switch(button.dataset.a11y){
      case "increase": state.scale=Math.min(1.2,Math.round((state.scale+0.1)*10)/10);break;
      case "decrease": state.scale=Math.max(0.9,Math.round((state.scale-0.1)*10)/10);break;
      case "contrast": state.contrast=!state.contrast;break;
      case "reset": state={scale:1,contrast:false};break;
      default:return;
    }
    apply();
  });
  apply();
})();