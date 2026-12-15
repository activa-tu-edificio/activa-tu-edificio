/* Activa tu Edificio · extensión del dashboard
   Agrega: filtro IWG / Venta y renta / Brokers, etiqueta de canal y operación en la tabla,
   y las respuestas del formulario nuevo (columna details) en la ficha del prospecto. */
(function(){
  const css=document.createElement("style");
  css.textContent=`.chan{display:inline-block;margin-top:4px;padding:2px 8px;border-radius:20px;font-size:11px;font-weight:700;white-space:nowrap}
.chan.iwg{background:#ffe600;color:#1a1700}.chan.vr{background:#121212;color:#fff}.chan.bk{background:#2b5cff;color:#fff}
.chan small{font-weight:500;opacity:.85}`;
  document.head.appendChild(css);

  const src=document.getElementById("filtersource");
  if(src&&!document.getElementById("filterchannel")){
    const sel=document.createElement("select");
    sel.id="filterchannel";sel.className=src.className;sel.setAttribute("aria-label","Canal");
    sel.innerHTML='<option value="">Todos los canales</option><option value="IWG">Programa IWG</option><option value="Venta y renta">Venta y renta</option><option value="Brokers">Brokers</option>';
    src.insertAdjacentElement("afterend",sel);
    sel.addEventListener("change",()=>filters());
  }

  const baseRender=render;
  render=function(){
    const ch=(document.getElementById("filterchannel")||{}).value;
    if(ch) filtered=filtered.filter(x=>(x.channel||"IWG")===ch);
    baseRender();
    document.querySelectorAll("#tbody tr").forEach(tr=>{
      const id=tr.querySelector(".status")?.dataset.id;
      const x=leads.find(a=>a.id===id);
      if(!x) return;
      const td=tr.children[2];
      const chan=x.channel||"IWG";
      if(td) td.insertAdjacentHTML("beforeend",`<br><span class="chan ${chan==="IWG"?"iwg":chan==="Brokers"?"bk":"vr"}">${esc(chan)}${x.operation&&x.operation!=="Programa IWG"?` <small>· ${esc(x.operation)}</small>`:""}</span>`);
      if(x.sqm==null&&tr.children[3]) tr.children[3].textContent="—";
    });
  };

  const baseOpen=window.openlead;
  window.openlead=function(id){
    baseOpen(id);
    const x=leads.find(a=>a.id===id);
    if(!x) return;
    const extra=[["Canal",x.channel||"IWG"],["Operación",x.operation||"—"]];
    const det=x.details&&typeof x.details==="object"?Object.entries(x.details).filter(([k])=>!["Tipo","Operación","Relación"].includes(k)):[];
    const html=extra.concat(det).map(r=>`<div class="row"><span>${esc(r[0])}</span><b>${esc(r[1]??"—")}</b></div>`).join("");
    document.getElementById("detail").insertAdjacentHTML("afterbegin",html);
    if(!x.email){const m=document.querySelector('#draweractions a[href^="mailto:"]');if(m)m.remove()}
  };

  if(Array.isArray(leads)&&leads.length) filters();
})();
