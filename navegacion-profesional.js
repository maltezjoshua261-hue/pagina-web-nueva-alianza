/* Navegación accesible del portal NER Nueva Alianza */
(function(){
  "use strict";
  function initNavigation(){
    const header=document.querySelector("header");
    const nav=header&&header.querySelector("nav");
    const menu=header&&header.querySelector(".menu");
    if(!header||!nav||!menu||menu.dataset.navReady==="true")return;
    menu.dataset.navReady="true";
    nav.id="navegacion-principal";
    menu.setAttribute("aria-controls",nav.id);
    menu.removeAttribute("onclick");
    const icon=document.createElement("span");
    icon.className="menu-icon";
    icon.setAttribute("aria-hidden","true");
    icon.textContent="☰";
    const label=document.createElement("span");
    label.className="menu-label";
    label.textContent="MENÚ";
    menu.replaceChildren(icon,label);
    function closeMenu(){
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded","false");
      menu.setAttribute("aria-label","Abrir menú");
      icon.textContent="☰";
    }
    function openMenu(){
      nav.classList.add("open");
      menu.setAttribute("aria-expanded","true");
      menu.setAttribute("aria-label","Cerrar menú");
      icon.textContent="✕";
    }
    menu.addEventListener("click",function(){
      if(nav.classList.contains("open"))closeMenu();
      else openMenu();
    });
    nav.addEventListener("click",function(event){
      if(event.target.closest("a"))closeMenu();
    });
    document.addEventListener("click",function(event){
      if(!nav.classList.contains("open"))return;
      if(!header.contains(event.target))closeMenu();
    });
    document.addEventListener("keydown",function(event){
      if(event.key==="Escape"&&nav.classList.contains("open")){
        closeMenu();
        menu.focus();
      }
    });
    window.addEventListener("resize",function(){
      if(window.innerWidth>1100)closeMenu();
    },{passive:true});
    window.addEventListener("hashchange",function(){
      const active=(window.location.hash||"#inicio");
      nav.querySelectorAll("a[href^='#']").forEach(function(link){
        if(link.getAttribute("href")===active)link.setAttribute("aria-current","page");
        else link.removeAttribute("aria-current");
      });
      closeMenu();
    });
    const initial=(window.location.hash||"#inicio");
    nav.querySelectorAll("a[href^='#']").forEach(function(link){
      if(link.getAttribute("href")===initial)link.setAttribute("aria-current","page");
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initNavigation,{once:true});
  else initNavigation();
})();