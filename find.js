"use strict";
// Search the public seminar data locally, including the printed section numbers.
(()=>{
  const trigger=document.querySelector(".find-open");
  const fold=s=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase();
  function records() {
    const rows=[];
    function add(type,label,url,category,terms=""){
      rows.push({type,label,url,category,terms:fold([label,category,terms].join(" "))});
    }
    for(const x of orderedMeetings()){
      const f=handoutFor(x.id);
      add("calendar",x.title,href("meeting",x.id),"场次",speakersOf(x)+" "+when(x)+" "+(x.abstract||""));
      if(f) add("file",f.shortTitle+" · "+f.title.replaceAll("$",""),resourceURL(f.url),"PDF",speakersOf(x));
    }
    for(const p of programme){
      add("book",p.title,href("topic",p.id),p.range,p.authors+" "+p.book);
      p.blocks.forEach((b,i)=>{
        add("book",b.title,href("topic",p.id)+"/"+(b.anchor||"part-"+(i+1)),b.locator||p.range,[b.ref,b.prepare,b.discuss,b.stop].join(" "));
      });
    }
    for(const [id,figure] of Object.entries(plates))
      add("figure",figure.label+" · "+figure.title,href("atlas",id),"图版",figure.source+" "+figure.note);
    for(const f of materials){
      if(!resourceURL(f.url)) continue;
      for(const section of f.sections||[])
        add("file",section.title.replace("　"," "),resourceURL(f.url)+"#page="+Number(section.page),"PDF · "+section.range+" 页",f.shortTitle);
    }
    add("person","成员与联系","#library/people","名录",people.map(x=>x.name).join(" "));
    add("book","参考书目","#library","资料","Petri Benedetti Petronio Taniguchi Imayoshi");
    add("list","讲义与板书","#library/materials","资料","PDF");
    add("list","讨论指南","#guide","指南","报告 准备");
    return rows;
  }
  function openFind(){
    if(document.querySelector("dialog[open]")) return;
    setMenu(false);
    const dialog=document.createElement("dialog");
    dialog.className="finder";
    dialog.setAttribute("aria-label","站内搜索");
    dialog.innerHTML=`<div class="query">${trigger.innerHTML}<input type="search" placeholder="搜索场次、章节、图版或成员" aria-label="搜索关键词" autofocus autocomplete="off">
      <button type="button" class="icon-btn" aria-label="关闭搜索">${icon("close")}</button></div>
      <p role="status"></p><div class="results"></div>`;
    document.body.append(dialog);
    const input=dialog.querySelector("input"), results=dialog.querySelector(".results");
    const rows=records();
    const latest=href("meeting",orderedMeetings()[0]?.id);
    function show(){
      const query=fold(input.value.trim());
      const data=query?rows.filter(r=>query.split(/\s+/).every(token=>r.terms.includes(token)))
        .sort((a,b)=>Number(fold(b.label).includes(query))-Number(fold(a.label).includes(query)))
        :rows.filter(r=>r.url===latest||r.category==="PDF"||r.category==="名录"||r.url==="#library/materials");
      dialog.querySelector("[role=status]").textContent=query?(data.length?`${data.length} 条结果`:"没有匹配内容，试试章节号或主讲人姓名"):"常用入口";
      results.innerHTML=data.map(r=>`<a href="${r.url}">${icon(r.type)}<span>${esc(r.label)}</span><small>${esc(r.category)}</small>${r.type==="file"?icon("open"):arrow}</a>`).join("");
      results.scrollTop=0;
    }
    show();
    input.addEventListener("input",show);
    dialog.addEventListener("keydown",e=>{
      if(e.isComposing) return;
      const links=[...results.querySelectorAll("a")];
      if(e.key==="Escape") {e.preventDefault();dialog.close();return;}
      if(e.key==="Enter"&&e.target===input){e.preventDefault();links[0]?.click();}
      if(["ArrowDown","ArrowUp"].includes(e.key)){
        e.preventDefault();
        const items=[input,...links], n=items.length;
        items[(items.indexOf(e.target)+n+(e.key==="ArrowDown"?1:-1))%n].focus();
      }
    });
    dialog.addEventListener("click",e=>{
      const box=dialog.getBoundingClientRect();
      if(e.target.closest("button,a") || (e.target===dialog &&
          (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom))) dialog.close();
    });
    const leave=()=>dialog.close();
    window.addEventListener("hashchange",leave);
    dialog.addEventListener("close",()=>{
      window.removeEventListener("hashchange",leave);
      dialog.remove();
    },{once:true});
    dialog.showModal();
    enter(dialog,0,-8);
  }
  trigger.addEventListener("click",openFind);
  document.addEventListener("keydown",e=>{
    if(e.isComposing||e.repeat||e.altKey||e.target.closest("input,textarea,[contenteditable]")) return;
    if((e.key==="/"&&!e.metaKey&&!e.ctrlKey)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k")){
      e.preventDefault(); openFind();
    }
  });
})();
