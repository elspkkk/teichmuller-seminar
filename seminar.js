"use strict";
const { programme, meetings, materials, people, contact } = window.seminar;
const main = document.querySelector("main");
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function math(tex, display=false) {
  return katex.renderToString(tex, {displayMode:display, output:"htmlAndMathml", trust:false, strict:"error"});
}
function prose(text) {
  let html = "", end = 0;
  for (const match of text.matchAll(/\$([^$]+)\$([。，、；：！？）]*)/g)) {
    html += esc(text.slice(end,match.index));
    const formula = math(match[1]);
    html += match[2] ? '<span class="math-punct">'+formula+esc(match[2])+'</span>' : formula;
    end = match.index + match[0].length;
  }
  return html + esc(text.slice(end));
}
const formulaGroups = {
  beltrami: [String.raw`\mu_f=\frac{F_{\bar z}}{F_z}`, String.raw`K(z)=\frac{1+|\mu_f(z)|}{1-|\mu_f(z)|}`],
  metric: [String.raw`\mathrm{d}s^2=\lambda\,\bigl|\mathrm{d}z+\mu\,\mathrm{d}\bar z\bigr|^2`, String.raw`w_{\bar z}=\mu\,w_z`]
};
function equations(group) {
  if (!group) return "";
  return '<div class="equations">'+formulaGroups[group].map(tex=>math(tex,true)).join("")+'</div>';
}
function figureURL(id) {
  return "figures/"+id+".svg?v="+figureVersions[id];
}
const href = (page, id) => "#" + page + (id ? "/" + encodeURIComponent(id) : "");
const link = (page, id, title) => `<a href="${href(page,id)}">${esc(title)}</a>`;
function resourceURL(value) {
  if (!value) return "";
  if (/^https?:\/\//i.test(value) || /^mailto:/i.test(value)) return esc(value);
  if (/^files\/[\w./%-]+$/u.test(value) && !value.includes("..")) return esc(value);
  return "";
}
function head(en, zh, desc="") {
  return `<div class="pagehead"><span lang="en" class="kicker">${esc(en)}</span><h1>${esc(zh)}</h1>${desc ? "<p>"+esc(desc)+"</p>" : ""}</div>`;
}
function sign(id) {
  return `<svg class="sign" viewBox="0 0 32 32" aria-hidden="true"><use href="#sign-${id}"/></svg>`;
}
function volumeIndex(p) {
  const rows=p.blocks.map((block,i)=>`<li class="${block.emphasis==="主讲"?"principal":""}">
    <a href="${href("topic",p.id)}/${block.anchor || "part-"+(i+1)}">
      <span class="block-name">${esc(block.title)}</span>
      <span class="locator">${block.emphasis?esc(block.emphasis)+" · ":""}${esc(block.locator || block.ref)}</span>
    </a></li>`).join("");
  return `<section class="volume">
    <div class="volume-head">${sign(p.sign)}<p class="volume-author">${esc(p.authors)} <span>·</span> ${esc(p.range)}</p>
    <h2><a href="${href("topic",p.id)}">${esc(p.title)} ${arrow}</a></h2><p>${esc(p.short)}</p></div>
    <ol class="index-rows">${rows}</ol></section>`;
}
// Keep short figure numbers and page ranges together when Chinese text wraps.
function referenceText(text) {
  return esc(text).replace(/(书页|图|命题|引理|定理|注) ([A-Z]?\.?\d+(?:[.、–]\d+)*)(?![A-Za-z])/g,
    '<span class="citation-unit">$1&nbsp;$2</span>');
}
function plateBody(id) {
  const p=plates[id];
  const diagram=id==="ellipse" ? ellipsePlot(.35)+ellipseControl(.35) : `<img src="${figureURL(id)}" width="600" height="360" alt="${esc(p.alt)}">`;
  return `${diagram}
    <figcaption><div><strong>${esc(p.title)}</strong><span class="plate-source">${referenceText(p.source)} <span class="citation-unit">· 重绘</span></span></div>
    <button class="enlarge" type="button" data-enlarge="${id}" aria-label="放大图版：${esc(p.title)}">放大图版</button></figcaption>`;
}
function atlas(keys, first=keys[0]) {
  return `<div class="atlas"><figure>${plateBody(first)}</figure>
    <div class="atlas-controls" role="group" aria-label="选择教材图版">${keys.map(k=>`<button type="button" data-plate="${k}" aria-pressed="${k===first}">${esc(plates[k].label)}</button>`).join("")}</div>
    <details><summary>读图说明</summary><p>${prose(plates[first].note)}</p></details></div>`;
}
const dateFormat = new Intl.DateTimeFormat("zh-CN",{timeZone:"Asia/Shanghai",year:"numeric",month:"long",day:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const dayFormat = new Intl.DateTimeFormat("zh-CN",{timeZone:"Asia/Shanghai",year:"numeric",month:"long",day:"numeric",weekday:"long"});
const timeOf = x => Date.parse(x.start || (x.date + "T00:00:00+08:00"));
const ended = x => (x.start ? Date.parse(x.end) : timeOf(x) + 86400000) <= Date.now();
function when(x, range=false) {
  if (!x.start && !x.date) return "日期待定";
  if (!x.start) return dayFormat.format(timeOf(x)) + (ended(x) ? "" : " · 具体时刻待定");
  const start = dateFormat.format(timeOf(x));
  return (range ? start + " – " + dateFormat.format(Date.parse(x.end)) : start) + "（北京时间）";
}
const dated = () => [...meetings].filter(x=>Number.isFinite(timeOf(x))).sort((a,b)=>timeOf(a)-timeOf(b));
const person = id => people.find(x=>x.id===id)?.name;
const upcoming = () => [...dated().filter(x=>!ended(x)), ...meetings.filter(x=>!x.start && !x.date)];
const speakerIds = x => x.speakerIds ?? (x.speakerId ? [x.speakerId] : []);
function byline(x) {
  const names=speakerIds(x).map(person).filter(Boolean);
  if (!names.length) return "";
  const role=names.length>1?"共同主讲":"主讲";
  return (x.provisional?"拟由":"由")+names.join("、")+role;
}
const arrow = '<svg class="arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';

function home() {
  const future = upcoming();
  const recent = [...future.slice(0,1), ...dated().filter(ended).reverse(), ...future.slice(1)].slice(0,2);
  const handout = [...materials].reverse().find(file => resourceURL(file.url) && file.sections?.length);
  const rows = recent.map(item => {
    const date = item.date || item.start;
    const label = date ? new Intl.DateTimeFormat("zh-CN", {
      timeZone:"Asia/Shanghai", year:"numeric", month:"long", day:"numeric"
    }).format(timeOf(item)) : "日期待定";
    const speakers = speakerIds(item).map(person).filter(Boolean).join("、");
    return `<a class="meeting-row" href="${href("meeting",item.id)}">
      <span class="meeting-date">${esc(label)}</span>
      <span class="meeting-title">${esc(item.title)}</span>
      <span class="meeting-names">${speakers ? esc(speakers) + (item.provisional ? "（拟定）" : "") : "主讲待定"}</span>${arrow}</a>`;
  }).join("");
  return `<section class="masthead">
    <div class="mast-copy">
      <h1><span lang="en">Teichmüller</span> <span>空间讨论班</span></h1>
      <p>从拟共形映射与共形度量出发，<br>研究标记曲面的复结构与双曲几何。</p>
      <div class="mast-actions">
        <a class="primary" href="#programme">研读计划 ${arrow}</a>
        ${handout ? `<a class="handout-link" href="${resourceURL(handout.url)}">${handout.meetingId==="2026-12-09"?"第一讲讲义":"最新讲义"} <span>PDF</span>${arrow}</a>` : ""}
      </div>
    </div>
    <a class="cover" href="#atlas" aria-label="浏览教材图版">
      <img src="surface.svg" width="618" height="472" alt="带有两族网格线的变形环面，赤陶色曲线沿环面绕行" fetchpriority="high">
    </a>
  </section>
  <section class="recent"><div class="section-head"><h2>近期场次</h2>
    <a href="#meetings">全部场次 ${arrow}</a></div>
    ${rows || "<p>首场日期待定</p>"}
  </section>`;
}

function atlasPage(id) {
  const keys = Object.keys(plates);
  const selected = keys.includes(id) ? id : keys[0];
  const options = keys.map(key =>
    `<a href="#atlas/${key}" ${selected===key?'aria-current="page"':""}>${esc(plates[key].label)}${arrow}</a>`
  ).join("");
  return head("Illustrations","教材图版")+
    `<div class="gallery">
      <nav aria-label="选择教材图版">${options}</nav>
      <div class="atlas"><figure>${plateBody(selected)}</figure>
        <p class="plate-note">${prose(plates[selected].note)}</p>
      </div>
    </div>`;
}
function programmePage() {
  return head("Reading programme","寒假前的研读计划")+
    `${programme.map(volumeIndex).join("")}
    <section class="prose"><h2>两本书在哪里接上？</h2><p>第一章从标记映射拉回一个共形结构。到了 §B.4，固定一张亏格至少为二的闭可定向参考曲面，在每个共形类中取曲率为 ${math("-1")} 的度量，再测量裤分解中的闭测地线。标记告诉我们，在两张曲面上应当比较哪两条闭测地线。</p></section>`;
}
const compactReader=matchMedia("(max-width:45rem)");
compactReader.addEventListener("change",()=>{
  const contents=main.querySelector(".contents");
  if(contents)contents.open=!compactReader.matches;
});
function topic(p, selectedPlate) {
  const other=programme.find(item=>item.id!==p.id);
  const sections=p.blocks.map((b,i)=>({title:b.title,anchor:b.anchor || "part-"+(i+1)}));
  const index=[...sections,{title:"教材图版",anchor:"figures"},{title:"对应场次",anchor:"sessions"}];
  const contents=index.map(item=>`<li><a href="${href("topic",p.id)}/${item.anchor}">${esc(item.title)}</a></li>`).join("");
  const blocks=p.blocks.map((b,i)=>`<section class="reading-section">
    <h2 id="${sections[i].anchor}" tabindex="-1">${esc(b.title)}</h2><p class="reference">${referenceText(b.ref)}${b.figure && p.plates.includes(b.figure)?
      ` <a class="figure-ref" href="${href("topic",p.id)}/figures/${b.figure}">图版 · ${esc(plates[b.figure].label)}</a>`:""}</p>
    <dl>${[["会前准备",b.prepare],["黑板讨论",b.discuss],["本段目标",b.stop]].map(([name,value])=>`<dt>${name}</dt><dd>${prose(value)}${name==="黑板讨论"?equations(b.equations):""}</dd>`).join("")}</dl></section>`).join("");
  return `<a class="back" href="#programme">研读计划</a>`+head(p.english,p.title,p.authors+" · "+p.book+" · "+p.range)+
    `<div class="reader"><aside><details class="contents" ${compactReader.matches?"":"open"}><summary>本页目录</summary><nav aria-label="本页目录"><ol>${contents}</ol></nav></details></aside>
    <article><div class="question"><span>研读问题</span><p>${prose(p.question)}</p></div>${blocks}
    <section class="reading-section"><h2 id="figures" tabindex="-1">教材图版</h2>${atlas(p.plates,p.plates.includes(selectedPlate)?selectedPlate:p.plates[0])}</section>
    <section class="reading-section"><h2 id="sessions" tabindex="-1">对应场次</h2>${meetings.some(x=>x.programmeId===p.id)?meetingList(meetings.filter(x=>x.programmeId===p.id)):"<p>日期和主讲人待定。</p>"}
    <p class="related">${other?link("topic",other.id,other.title):""} ${link("library",null,"查阅书目")}</p></section></article></div>`;

}
function meetingList(items) {
  return items.map(x=>`<article class="entry"><h3>${link("meeting",x.id,x.title)}</h3><p>${esc(when(x))}${[x.location,byline(x)].filter(Boolean).map(value=>" · "+esc(value)).join("")}</p></article>`).join("");
}
function meetingsPage(tab) {
  const archived=tab==="archive";
  const list=archived ? dated().filter(ended).reverse() : upcoming();
  return head("Meetings","场次")+
    `<div class="tabs">${tabLink("meetings","近期场次",!archived)}${tabLink("meetings/archive","往期归档",archived)}</div>`+
    (list.length?meetingList(list):`<section class="empty"><h2>${archived?"暂无往期场次":(meetings.length?"下一场日期待定":"首场日期待定")}</h2><p>${archived?"首次讨论结束后，可在这里查阅场次记录。":"可从第一章的无穷小椭圆与等温坐标接续研读。"}</p>${link("topic",programme[0].id,"查看第一章的研读范围")}</section>`);
}
function tabLink(path,title,active) {
  return `<a href="#${path}"${active?' aria-current="page"':''}>${title}</a>`;
}
function fileList(files) {
  return files.map(x=>`<article class="entry"><span class="source">${esc(x.kind||"资料")}</span><h3>${resourceURL(x.url)?`<a href="${resourceURL(x.url)}">${prose(x.title)}</a>`:prose(x.title)}</h3>${meetings.some(m=>m.id===x.meetingId)?"<p>"+link("meeting",x.meetingId,"所属场次")+"</p>":""}</article>`).join("");
}
function meeting(x) {
  const p=programme.find(p=>p.id===x.programmeId);
  const files=materials.filter(f=>f.meetingId===x.id);
  const handouts = files.map(file=>{
    const url=resourceURL(file.url);
    const contents=url && file.sections?.length ? `<nav aria-label="讲义分节页码"><ol class="handout-index">${file.sections.map(section=>
      `<li><a href="${url}#page=${Number(section.page)}"><span>${section.emphasis?`<small class="section-role">${esc(section.emphasis)}</small>`:""}${esc(section.title)}</span><span class="folio">第 ${esc(section.range)} 页</span></a></li>`
    ).join("")}</ol></nav>` : "";
    return `<article class="handout"><p class="source">${esc(file.kind||"资料")}</p><h3>${prose(file.title)}</h3>
      ${url?`<a class="read-file" href="${url}">打开${contents?"完整讲义":"资料"}</a>`:""}${contents}</article>`;
  }).join("");
  const heading = x.title.split(" · ");
  const label = heading.length>1 ? heading.shift() : "Seminar meeting";
  const pdf = files.find(file=>file.sections?.length && resourceURL(file.url));
  return `<a class="back" href="${ended(x)?"#meetings/archive":"#meetings"}">返回场次</a>`+head(label,heading.join(" · "))+
    `<div class="session-layout"><div class="session-copy"><dl class="facts"><dt>日期</dt><dd>${esc(when(x,true))}</dd>
    ${x.location?`<dt>地点</dt><dd>${esc(x.location)}</dd>`:""}${speakerIds(x).length?`<dt>${x.provisional?"拟定主讲":"主讲"}</dt><dd>${esc(speakerIds(x).map(person).filter(Boolean).join("、"))}</dd>`:""}</dl>
    ${pdf?`<a class="mobile-pdf" href="${resourceURL(pdf.url)}">打开讲义 PDF ${arrow}</a>`:""}
    <section class="prose">${x.abstract?`<h2>报告摘要</h2><p>${prose(x.abstract)}</p>`:"<h2>报告题目</h2><p>待定。</p>"}
    ${(x.focus||[]).map(item=>`<section class="talk-focus"><h3><span>${esc(item.section)}</span>${esc(item.title)}</h3><p>${prose(item.text)}</p>${equations(item.equations)}</section>`).join("")}
    ${p?`<h2>会前阅读</h2>${x.reading?`<p>${esc(x.reading)}</p>`:""}<p>${link("topic",p.id,p.title+" · 研读计划")}</p>`:""}
    ${x.questions?.length?"<h2>遗留问题</h2><ul>"+x.questions.map(q=>"<li>"+esc(q)+"</li>").join("")+"</ul>":""}</section></div>
    <section class="session-files"><h2>场次资料</h2>${handouts||"<p>本场资料待补充。</p>"}</section></div>`;
}
function library(tab) {
  const key=["materials","people"].includes(tab)?tab:"books";
  let body;
  if(key==="books") {
    const readings=[
      ...programme.map(p=>({title:p.book, ...p.citation, role:"共同阅读", to:p.id})),
      {title:"Introduction to Moduli Spaces of Riemann Surfaces",author:"Bram Petri",year:"2026",role:"对读参考",
       range:"§9.2 · 命题 9.2.2 · 书页 66",note:"对照三条边长确定裤子的证明。Lectures 4–5 可查标记，Lectures 10–11 可查长度与扭转。"}
    ];
    body='<div class="bibliography">'+readings.map(b=>`<article class="bib-record"><div><p class="bib-author">${esc(b.author)} · ${esc(b.year)}</p>
      <h2 lang="en"><cite>${esc(b.title)}</cite></h2></div><div><span class="kicker">${b.role}</span><strong>${esc(b.range)}</strong><p>${esc(b.note)}</p>
      ${b.to?link("topic",b.to,"进入研读目录"):""}</div></article>`).join("")+'</div>';
  }
  if(key==="materials")body=materials.length?fileList(materials):'<section class="empty"><h2>讲义与板书待收录</h2><p>每份资料按标题、类型和所属场次编目，可从这里或相应的场次页打开。</p></section>';
  if(key==="people")body=(people.length?('<table class="roster"><caption>讨论班成员</caption><thead><tr><th scope="col">姓名</th><th scope="col">主讲安排</th></tr></thead><tbody>'+
    people.map(member=>{
      const talks=meetings.filter(m=>speakerIds(m).includes(member.id));
      const assignments=talks.map(m=>link("meeting",m.id,m.title)+(m.provisional?"（拟定）":"")).join("、");
      return `<tr><th scope="row">${esc(member.name)}</th><td>${assignments||"—"}</td></tr>`;
    }).join("")+"</tbody></table>"):'<section class="empty"><h2>成员名录待公布</h2><p>组织者与主讲人确定后在此列出。主讲人的条目会关联到相应场次。</p></section>')+(contact && resourceURL(contact.url)?`<p><a href="${resourceURL(contact.url)}">${esc(contact.label)}</a></p>`:"");
  return head("Library & people","资料与成员")+ `<div class="tabs">${tabLink("library","参考书目",key==="books")}${tabLink("library/materials","讲义与板书",key==="materials")}${tabLink("library/people","成员与联系",key==="people")}</div>`+body;
}
function guide(){
  return head("Seminar practice","讨论指南","每次围绕一个数学问题准备报告。主讲人说明阅读范围与可引用的结果，参与者带着图和问题来讨论。")+
    `<section class="block"><div><span class="kicker">Before</span><h2>会前准备</h2></div><div><p>主讲人先写下本节要回答的一个问题，给出书名、节号或书页，列出准备引用的结果。参与者读指定段落，重画一张图，记下第一个解释不通的步骤。</p></div></section>
    <section class="block"><div><span class="kicker">At the board</span><h2>黑板报告</h2></div><div><p>固定参考曲面、标记方向和等价关系，再陈述命题。画箭头时写出定义域和值域。用到外部定理时说出假设，指出它在当前例子里为何成立。</p><p>讲拟共形映射时，先固定一点，让另一位同学从椭圆的两条轴读出畸变，再说明怎样从拉回度量找回这个系数。讲裤子时，请听众指出两块六边形要沿哪三条边粘合。</p></div></section>
    <section class="block"><div><span class="kicker">After</span><h2>会后记录</h2></div><div><p>在场次页保存实际讲到的范围、用过的图和引用过的命题。暂未解决的地方写成一个具体问题，附上页码或反例尝试，供下次接续。</p></div></section>`;
}
function route(moveFocus=false){
  const [page="home",raw="",anchor="",plate=""]=(location.hash.slice(1)||"home").split("/");
  let id; try{id=decodeURIComponent(raw)}catch{id=""}
  let html,active=page;
  if(page==="home")html=home();
  if(page==="atlas")html=atlasPage(id);
  if(page==="programme")html=programmePage();
  if(page==="topic"){const p=programme.find(x=>x.id===id);if(p)html=topic(p,plate);active="programme"}
  if(page==="meetings")html=meetingsPage(id);
  if(page==="meeting"){const x=meetings.find(x=>x.id===id);if(x)html=meeting(x);active="meetings"}
  if(page==="library")html=library(id);
  if(page==="guide")html=guide();
  main.dataset.page=page;
  main.innerHTML=html||head("Page not found","未找到此条目")+'<p><a href="#home">返回概览</a></p>';
  document.querySelectorAll("header nav a").forEach(a=>{if(a.hash==="#"+active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  document.title=page==="home"?"Teichmüller 空间讨论班":main.querySelector("h1").textContent+" · Teichmüller Seminar";
  const target=page==="topic" && anchor ? document.getElementById(anchor) : null;
  if(target && main.contains(target) && target.matches(".reading-section h2")) {
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"start"});
    main.querySelector('.contents a[href="'+href(page,id)+"/"+anchor+'"]')?.setAttribute("aria-current","location");
  } else if(page==="atlas" && moveFocus && id) {
    const selected = main.querySelector(".gallery [aria-current]");
    selected?.focus({preventScroll:true});
    selected?.scrollIntoView({block:"nearest"});
  } else if(moveFocus){main.focus({preventScroll:true});window.scrollTo(0,0)}
}
main.addEventListener("click",event=>{
  const enlarge=event.target.closest("[data-enlarge]");
  if(enlarge){
    const id=enlarge.dataset.enlarge, plate=plates[id];
    const dialog=document.querySelector("#plate-dialog");
    dialog.querySelector("h2").textContent=plate.title;
    const plot=dialog.querySelector(".large-plot");
    const original=enlarge.closest("figure").querySelector("img, svg");
    plot.replaceChildren(original.cloneNode(true));
    const slider=enlarge.closest("figure").querySelector("input[type=range]");
    dialog.querySelector(".reference").innerHTML=referenceText(plate.source)+" · 重绘"+(slider?" · "+ellipseValues(slider.valueAsNumber):"");
    dialog.showModal();
    plot.scrollLeft=0;
    zoomFrom(original,plot.firstElementChild);
    return;
  }
  const button=event.target.closest("[data-plate]");
  if(!button)return;
  const parent=button.closest(".atlas"), id=button.dataset.plate;
  if (button.getAttribute("aria-pressed")==="true") return;
  const figure=parent.querySelector("figure");
  figure.innerHTML=plateBody(id);
  reveal(figure.querySelector("svg,img"));
  parent.querySelector("details p").innerHTML=prose(plates[id].note);
  parent.querySelectorAll("[data-plate]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
});

const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
const easeOut="cubic-bezier(.2,.72,.24,1)";
function reveal(element) {
  if (!reduceMotion.matches && element.animate) {
    element.animate([{opacity:.5,transform:"translateY(3px)"},{opacity:1,transform:"none"}],{duration:180,easing:easeOut});
  }
}
const plateDialog=document.querySelector("#plate-dialog");
let zoom=null;
function zoomFrom(source,target) {
  zoom=null;
  if (reduceMotion.matches || !target.animate) return;
  const a=source.getBoundingClientRect(), b=target.getBoundingClientRect();
  const panel=plateDialog.getBoundingClientRect();
  if (!b.width || !b.height) return;
  const sx=a.width/b.width, sy=a.height/b.height;
  const dx=a.left-panel.left-(b.left-panel.left)*sx;
  const dy=a.top-panel.top-(b.top-panel.top)*sy;
  zoom=plateDialog.animate([
    {transformOrigin:"0 0",transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,opacity:.6},
    {transformOrigin:"0 0",transform:"none",opacity:1}
  ],{duration:240,easing:easeOut});
}
function closePlate(event) {
  event.preventDefault();
  if (!zoom || reduceMotion.matches) { plateDialog.close(); return; }
  if (zoom.playbackRate<0) return;
  zoom.onfinish=()=>plateDialog.close();
  zoom.reverse();
}
plateDialog.querySelector("form").addEventListener("submit",closePlate);
plateDialog.addEventListener("cancel",closePlate);
plateDialog.addEventListener("close",()=>{zoom?.cancel();zoom=null});
main.addEventListener("input",event=>{
  if (event.target.matches(".ellipse-control input")) updateEllipse(event.target);
});

const menu = document.querySelector(".menu-toggle");
function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
}
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (!event.target.closest("header")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key==="Escape" && menu.getAttribute("aria-expanded")==="true") {
    setMenu(false);
    menu.focus();
  }
});
matchMedia("(max-width: 60rem)").addEventListener("change", () => setMenu(false));

let transition;
let shownPath=location.hash.split("/").slice(0,2).join("/");
window.addEventListener("hashchange",()=>{
  setMenu(false);
  const hash=location.hash;
  const path=hash.split("/").slice(0,2).join("/");
  const changePage=path!==shownPath;
  shownPath=path;
  transition?.skipTransition();
  if (plateDialog.open) plateDialog.close();
  const render=()=>{if (location.hash===hash) route(true)};
  if (!changePage || reduceMotion.matches || !document.startViewTransition) {render();return;}
  const active=document.startViewTransition(render);
  // A superseded transition rejects ready even when its DOM update succeeded.
  active.ready.catch(error=>{if (error.name!=="AbortError") console.warn(error)});
  transition=active;
  active.finished.finally(()=>{if (transition===active) transition=null});
});
reduceMotion.addEventListener("change",()=>{
  if (!reduceMotion.matches) return;
  transition?.skipTransition();
  if (zoom?.playbackRate<0) plateDialog.close();
  zoom?.cancel();zoom=null;
});
route();
