/* Carruseles horizontales y tarjetas de doble cara para el portal NER Nueva Alianza */
(function(){
  "use strict";
  const gridSelectors=[".news-grid",".gallery-grid",".news-photo-grid",".school-grid",".training-grid"];
  const cardSelectors=[".news-card",".gallery-card",".school"];

  function createCarousel(grid){
    if(grid.dataset.nerCarousel==="ready"||grid.children.length<2)return;
    grid.dataset.nerCarousel="ready";
    grid.classList.add("ner-carousel-track");
    const shell=document.createElement("div");
    shell.className="ner-carousel-shell";
    grid.parentNode.insertBefore(shell,grid);
    const controls=document.createElement("div");
    controls.className="ner-carousel-controls";
    const previous=document.createElement("button");
    previous.type="button";previous.className="ner-carousel-button";previous.setAttribute("aria-label","Deslizar publicaciones hacia la izquierda");previous.innerHTML="&#8592;";
    const next=document.createElement("button");
    next.type="button";next.className="ner-carousel-button";next.setAttribute("aria-label","Deslizar publicaciones hacia la derecha");next.innerHTML="&#8594;";
    controls.append(previous,next);shell.append(controls,grid);
    const step=()=>Math.max(260,Math.round(grid.clientWidth*.78));
    previous.addEventListener("click",()=>grid.scrollBy({left:-step(),behavior:"smooth"}));
    next.addEventListener("click",()=>grid.scrollBy({left:step(),behavior:"smooth"}));
    const update=()=>{const max=grid.scrollWidth-grid.clientWidth;previous.disabled=grid.scrollLeft<=3;next.disabled=grid.scrollLeft>=max-3;};
    grid.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",update);
    requestAnimationFrame(update);
  }

  function cardText(card){
    const title=card.querySelector(".news-content h3,.news-expand summary h3,figcaption h3,.school h3,h3");
    const category=card.querySelector(".news-content small,.news-content>small");
    const detail=card.querySelector(".news-expand p,.school-more p,figcaption p,.news-content p,.school>p");
    const fallback=card.querySelector(".news-content,figcaption");
    return {
      title:title?title.textContent.trim():"Información institucional",
      category:category?category.textContent.trim():"",
      detail:detail?detail.textContent.trim():(fallback?fallback.textContent.trim():"Consulta esta publicación del NER Nueva Alianza.")
    };
  }

  function createFlip(card){
    if(card.dataset.nerFlip==="ready")return;
    const image=card.querySelector("img");
    if(!image)return;
    card.dataset.nerFlip="ready";
    card.classList.add("ner-flip");
    const content=Array.from(card.childNodes);
    const inner=document.createElement("div");inner.className="ner-flip-inner";
    const front=document.createElement("div");front.className="ner-flip-front";
    const back=document.createElement("div");back.className="ner-flip-back";
    content.forEach(node=>front.appendChild(node));
    inner.append(front,back);card.appendChild(inner);

    const info=cardText(front);
    const sourceImage=front.querySelector("img");
    const imageUrl=sourceImage?(sourceImage.currentSrc||sourceImage.getAttribute("src")||sourceImage.src):"";
    if(imageUrl)back.style.backgroundImage='linear-gradient(180deg,rgba(4,20,33,.45),rgba(4,20,33,.9)),url("'+imageUrl.replace(/"/g,"%22")+'")';

    const eyebrow=document.createElement("small");eyebrow.textContent=info.category||"NER NUEVA ALIANZA";
    const heading=document.createElement("h3");heading.textContent=info.title;
    const paragraph=document.createElement("p");paragraph.textContent=info.detail;
    const returnButton=document.createElement("button");returnButton.type="button";returnButton.className="ner-flip-return";returnButton.textContent="← VOLVER";
    back.append(eyebrow,heading,paragraph,returnButton);

    const viewButton=document.createElement("button");viewButton.type="button";viewButton.className="ner-flip-view";viewButton.textContent="VER DETALLES";
    viewButton.setAttribute("aria-label","Ver detalles de: "+info.title);
    front.appendChild(viewButton);

    const flipOn=()=>{card.classList.add("is-flipped");viewButton.setAttribute("aria-expanded","true");};
    const flipOff=()=>{card.classList.remove("is-flipped");viewButton.setAttribute("aria-expanded","false");};
    viewButton.setAttribute("aria-expanded","false");
    viewButton.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();flipOn();});
    returnButton.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();flipOff();});
    card.addEventListener("pointerleave",event=>{if(event.pointerType==="mouse")flipOff();});
    card.addEventListener("click",event=>{if(card.classList.contains("is-flipped")&&!event.target.closest("button")){event.preventDefault();event.stopPropagation();}});
    card.addEventListener("keydown",event=>{if(event.key==="Escape")flipOff();});
  }

  function enhance(){
    document.querySelectorAll(gridSelectors.join(",")).forEach(createCarousel);
    document.querySelectorAll(cardSelectors.join(",")).forEach(createFlip);
  }

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",enhance,{once:true});
  else enhance();
  window.addEventListener("hashchange",()=>requestAnimationFrame(()=>{enhance();document.querySelectorAll(".ner-carousel-track").forEach(grid=>grid.dispatchEvent(new Event("scroll")));}));
})();
