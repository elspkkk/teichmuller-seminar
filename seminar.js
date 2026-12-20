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
  cover: [String.raw`\pi_1(R,p_0)\cong\Gamma`,String.raw`\widetilde R/\Gamma\cong R`],
  translations: [String.raw`T_b(K_T)\cap K_T\ne\varnothing\iff |b|\le T`],
  limits: [String.raw`L(\Gamma)=\partial H`, String.raw`\partial H=\mathbb R\cup\{\infty\}`],
  lastPair: [String.raw`\gamma\alpha_g=\beta_g\alpha_g\beta_g^{-1}`,String.raw`\beta_g(z)=\lambda z,\quad\alpha_g(1)=1`],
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
  return `<div class="plate-art">${diagram}</div>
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
        ${handout ? `<a class="handout-link" href="${resourceURL(handout.url)}">${esc(handout.shortTitle || "最新讲义")} <span>PDF</span>${arrow}</a>` : ""}
      </div>
    </div>
    <figure class="disk">
      <div class="disk-print">
        <canvas tabindex="0" role="group" aria-label="庞加莱圆盘中的模群镶嵌" aria-describedby="disk-instructions"></canvas>
        <span class="probe" hidden aria-hidden="true"></span>
      </div>
      <figcaption>
        <a href="#atlas/domain">模群镶嵌 ${arrow}</a>
        <span id="disk-instructions">拖动探索，点按居中<span class="sr-only">。也可用方向键移动、Home 键复位</span></span>
        <button type="button" aria-label="复位圆盘" title="复位圆盘">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10a7.7 7.7 0 1 1 .75 6M4.5 4.5V10H10"/></svg>
        </button>
      </figcaption>
    </figure>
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
        ${selected==="domain" ? `<p class="disk-note"><a href="#home">首页的圆盘</a>用 Cayley 变换把上半平面映入单位圆盘。图中的一对相邻半域拼成一个模群基本域。拖动时，图形的欧氏大小随位置改变，双曲距离保持不变。</p>` : ""}
      </div>
    </div>`;
}
function folio(page,description) {
  const url="https://archive.org/download/rieflachvolesung00klierich/rieflachvolesung00klierich.pdf#page="+page;
  return `<figure class="folio-art">
    <a href="figures/klein-${page}.jpg" aria-label="打开克莱因《黎曼曲面》影印本第 ${page} 页">
      <img src="figures/klein-${page}.jpg" loading="lazy" alt="${description}">
    </a>
    <figcaption>Felix Klein · <cite>Riemann’sche Flächen</cite>, 1894 <a href="${url}">影印本第 ${page} 页 ${arrow}</a></figcaption>
  </figure>`;
}
function programmePage() {
  return head("Reading programme","寒假前的研读计划")+
    `${programme.map(volumeIndex).join("")}
    <section class="reading-bridge"><div class="prose"><h2>两本书在哪里接上？</h2><p>第一章从标记映射拉回一个共形结构。第二章把同一组标记闭路看成覆盖变换，用它们的矩阵系数定义 Fricke 坐标。到了 §B.4，固定一张亏格至少为二的闭可定向参考曲面，在每个共形类中取曲率为 ${math("-1")} 的度量，再测量裤分解中的闭测地线。标记告诉我们，在两张曲面上应当比较哪两条闭测地线。</p></div>
    ${folio(506,"克莱因讲义中两幅带割线的曲面图")}</section>`;
}
const compactReader=matchMedia("(max-width:45rem)");
compactReader.addEventListener("change",()=>{
  const contents=main.querySelector(".contents");
  if(contents)contents.open=!compactReader.matches;
});
function topic(p, selectedPlate) {
  const others=programme.filter(item=>item.id!==p.id);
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
    <p class="related">${others.map(other=>link("topic",other.id,other.title)).join(" ")} ${link("library",null,"查阅书目")}</p></section></article></div>`;

}
function meetingList(items) {
  return items.map(x=>`<article class="entry"><h3>${link("meeting",x.id,x.title)}</h3><p>${esc(when(x))}${[x.location,byline(x)].filter(Boolean).map(value=>" · "+esc(value)).join("")}</p></article>`).join("");
}
function meetingsPage(tab) {
  const archived=tab==="archive";
  const list=archived ? dated().filter(ended).reverse() : upcoming();
  return head("Meetings","场次")+
    `<div class="tabs">${tabLink("meetings","近期场次",!archived)}${tabLink("meetings/archive","往期归档",archived)}</div>`+
    '<div class="tab-panel">'+(list.length?meetingList(list):`<section class="empty"><h2>${archived?"暂无往期场次":(meetings.length?"下一场日期待定":"首场日期待定")}</h2><p>${archived?"首次讨论结束后，可在这里查阅场次记录。":"可从第一章的无穷小椭圆与等温坐标接续研读。"}</p>${link("topic",programme[0].id,"查看第一章的研读范围")}</section>`)+'</div>';
}
function tabLink(path,title,active) {
  return `<a href="#${path}"${active?' aria-current="page"':''}>${title}${active?'<span class="current-line"></span>':""}</a>`;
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
    `<div class="session-layout"><div class="session-copy"><dl class="facts"><dt>日期</dt><dd>${x.date && !x.start && !ended(x) ? esc(dayFormat.format(timeOf(x)))+'</dd><dt>时间</dt><dd>待定' : esc(when(x,true))}</dd>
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
  return head("Library & people","资料与成员")+ `<div class="tabs">${tabLink("library","参考书目",key==="books")}${tabLink("library/materials","讲义与板书",key==="materials")}${tabLink("library/people","成员与联系",key==="people")}</div><div class="tab-panel">`+body+'</div>';
}
function guide(){
  return '<div class="guide-opening">'+head("Seminar practice","讨论指南","每次围绕一个数学问题准备报告。主讲人说明阅读范围与可引用的结果，参与者带着图和问题来讨论。")+folio(497,"两张曲面上的平行截线与原页手写文字")+'</div>'+
    `<section class="block"><div><span class="kicker">Before</span><h2>会前准备</h2></div><div><p>主讲人先写下本节要回答的一个问题，给出书名、节号或书页，列出准备引用的结果。参与者读指定段落，重画一张图，记下第一个解释不通的步骤。</p></div></section>
    <section class="block"><div><span class="kicker">At the board</span><h2>黑板报告</h2></div><div><p>固定参考曲面、标记方向和等价关系，再陈述命题。画箭头时写出定义域和值域。用到外部定理时说出假设，指出它在当前例子里为何成立。</p><p>讲拟共形映射时，先固定一点，让另一位同学从椭圆的两条轴读出畸变，再说明怎样从拉回度量找回这个系数。讲裤子时，请听众指出两块六边形要沿哪三条边粘合。</p></div></section>
    <section class="block"><div><span class="kicker">After</span><h2>会后记录</h2></div><div><p>在场次页保存实际讲到的范围、用过的图和引用过的命题。暂未解决的地方写成一个具体问题，附上页码或反例尝试，供下次接续。</p></div></section>`;
}
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const settle = "cubic-bezier(.22,.78,.23,1)";
const canAnimate = () => !reduceMotion.matches && typeof main.animate === "function";

function enter(element, x=0, y=0) {
  if (!canAnimate()) return;
  element.animate([
    {opacity:.35, transform:`translate(${x}px,${y}px)`},
    {opacity:1, transform:"translate(0,0)"}
  ], {duration:270, easing:settle});
}

// Move the current marker from its on-screen position, including mid-flight.
function selectLink(nav, link) {
  const old = nav.querySelector("[aria-current]");
  if (old===link) return 0;
  const anchors = [...nav.querySelectorAll("a")];
  const from = old?.querySelector(".current-line,.arrow")?.getBoundingClientRect();
  old?.removeAttribute("aria-current");
  old?.querySelector(".current-line")?.remove();
  if (!link) return 0;
  link.setAttribute("aria-current","page");
  let marker=link.querySelector(".arrow");
  if (!marker) {
    marker = document.createElement("span");
    marker.className="current-line";
    link.append(marker);
  }
  const to = marker.getBoundingClientRect();
  if (canAnimate() && from?.width && to.width) {
    const dx=from.left-to.left, dy=from.top-to.top;
    marker.animate([
      {transform:`translate(${dx}px,${dy}px) scaleX(${from.width/to.width})`},
      {transform:"none"}
    ], {duration:310,easing:settle});
  }
  return Math.sign(anchors.indexOf(link)-anchors.indexOf(old));
}

function changeSection(html, isGallery) {
  const next=document.createElement("template");
  next.innerHTML=html;
  const nav=main.querySelector(isGallery?".gallery nav":".tabs");
  const selected=next.content.querySelector(isGallery?".gallery nav [aria-current]":".tabs [aria-current]");
  const link=[...nav.querySelectorAll("a")].find(a=>a.hash===selected.hash);
  const direction=selectLink(nav, link);
  const panel=nav.nextElementSibling;
  const replacement=next.content.querySelector(isGallery?".gallery .atlas":".tab-panel");
  panel.replaceWith(replacement);
  if (isGallery) switchArt(panel, replacement, direction);
  else enter(replacement, direction*16);
  link.focus({preventScroll:true});
}

function switchArt(previous, current, direction) {
  const old=previous.querySelector(".plate-art:not(.departing)");
  const stage=current.querySelector(".plate-art");
  if (!canAnimate() || !old || !stage) return;
  // Keep the current drawing in place while a cold image decodes.
  old.inert=true;
  old.setAttribute("aria-hidden","true");
  old.classList.add("departing");
  stage.after(old);
  const image=stage.querySelector("img");
  const run=()=>{
    if (!stage.isConnected || !canAnimate()) { old.remove(); return; }
    const offset=direction*18;
    enter(stage,offset);
    old.animate([{opacity:1,transform:"none"},{opacity:0,transform:`translateX(${-offset}px)`}],
      {duration:155,easing:"ease-out"}).finished.then(()=>old.remove(),()=>old.remove());
  };
  if (image && !image.complete) image.decode().then(run,run);
  else run();
}

const positions = new Map();
history.scrollRestoration="manual";
let entry=history.state?.seminarEntry ?? 0;
history.replaceState({...history.state,seminarEntry:entry},"");
let lastHash=location.hash;
let disposeDisk, diskView;
function route(moveFocus=false, previousPosition=null, backwards=false){
  const [page,raw="",anchor="",plate=""]=(location.hash.slice(1)||"home").split("/");
  let id;
  try { id=decodeURIComponent(raw); } catch { id=""; }
  const samePage=page===main.dataset.page;
  const localSection=samePage && ["library","meetings","atlas"].includes(page);
  const sameTopic=samePage && page==="topic" && raw===lastHash.split("/")[1] && !plate && main.querySelector(".reader");
  let html,active=page;
  if(page==="home")html=home();
  if(page==="atlas")html=atlasPage(id);
  if(page==="programme")html=programmePage();
  if(page==="topic"){const p=programme.find(x=>x.id===id);if(p)html=topic(p,plate);active="programme"}
  if(page==="meetings")html=meetingsPage(id);
  if(page==="meeting"){const x=meetings.find(x=>x.id===id);if(x)html=meeting(x);active="meetings"}
  if(page==="library")html=library(id);
  if(page==="guide")html=guide();
  if (localSection) {
    changeSection(html,page==="atlas");
    if (previousPosition!=null) window.scrollTo(0,previousPosition);
    return;
  }
  if (!sameTopic) {
    if (disposeDisk) diskView=disposeDisk();
    disposeDisk=null;
    main.getAnimations?.().forEach(animation=>animation.cancel());
    main.dataset.page=page;
    main.innerHTML=html||head("Page not found","未找到此条目")+'<p><a href="#home">返回概览</a></p>';
    if(page==="home") disposeDisk=mountDisk(main.querySelector(".disk"),!moveFocus,diskView);
    const nav=document.querySelector("#primary-nav");
    selectLink(nav,[...nav.querySelectorAll("a")].find(a=>a.hash==="#"+active));
    document.title=page==="home"?"Teichmüller 空间讨论班":main.querySelector("h1").textContent+" · Teichmüller Seminar";
  }
  const target=page==="topic" && anchor ? document.getElementById(anchor) : null;
  main.querySelector('.contents [aria-current]')?.removeAttribute("aria-current");
  if(target && main.contains(target) && target.matches(".reading-section h2")) {
    target.focus({preventScroll:true});
    main.querySelector('.contents a[href="'+href(page,id)+"/"+anchor+'"]')?.setAttribute("aria-current","location");
    if (previousPosition==null) {
      const smooth=sameTopic && canAnimate() && Math.abs(target.getBoundingClientRect().top)<innerHeight*1.6;
      target.scrollIntoView({block:"start",behavior:smooth?"smooth":"instant"});
    }
  } else if(moveFocus) {
    main.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  if (previousPosition!=null) window.scrollTo(0,previousPosition);
  if (moveFocus && !sameTopic) {
    const detail=page==="topic" || page==="meeting";
    const leavingDetail=/^#(topic|meeting)\//.test(lastHash) && !detail;
    if (backwards || leavingDetail || detail) enter(main,backwards || leavingDetail ? -18 : 22);
    else enter(main,0,10);
  }
}
main.addEventListener("click",event=>{
  const enlarge=event.target.closest("[data-enlarge]");
  if(enlarge){
    const id=enlarge.dataset.enlarge, plate=plates[id];
    const dialog=document.querySelector("#plate-dialog");
    dialog.querySelector("h2").textContent=plate.title;
    const plot=dialog.querySelector(".large-plot");
    const figure=enlarge.closest("figure");
    const stage=figure.querySelector(".plate-art:not(.departing)");
    const original=stage.querySelector("img, svg");
    figure.querySelector(".departing")?.remove();
    stage.getAnimations?.().forEach(animation=>animation.finish());
    plot.replaceChildren(original.cloneNode(true));
    const slider=stage.querySelector("input[type=range]");
    dialog.querySelector(".reference").innerHTML=referenceText(plate.source)+" · 重绘"+(slider?" · "+ellipseValues(slider.valueAsNumber):"");
    dialog.showModal();
    plot.scrollLeft=0;
    zoomFrom(original);
    return;
  }
  const button=event.target.closest("[data-plate]");
  if(!button)return;
  const parent=button.closest(".atlas"), id=button.dataset.plate;
  if (button.getAttribute("aria-pressed")==="true") return;
  const figure=parent.querySelector("figure");
  const previous=document.createElement("div");
  previous.append(...figure.childNodes);
  figure.innerHTML=plateBody(id);
  const buttons=[...parent.querySelectorAll("[data-plate]")];
  switchArt(previous,figure,Math.sign(buttons.indexOf(button)-buttons.findIndex(b=>b.getAttribute("aria-pressed")==="true")));
  parent.querySelector("details p").innerHTML=prose(plates[id].note);
  parent.querySelectorAll("[data-plate]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
});

const plateDialog=document.querySelector("#plate-dialog");
const dragHandle=plateDialog.querySelector(".dialog-head");
let zoom, drawingZoom, zoomSource, grab;
function sourceFrame() {
  const source=zoomSource.getBoundingClientRect();
  const target=plateDialog.querySelector(".large-plot").firstElementChild;
  const plot=target.parentElement;
  const scale=source.width/plot.clientWidth;
  const x=source.left-plateDialog.offsetLeft-plot.offsetLeft*scale;
  const y=source.top-plateDialog.offsetTop-(plot.offsetTop-plateDialog.scrollTop)*scale;
  const top=plot.offsetTop-plateDialog.scrollTop;
  const bottom=plateDialog.offsetHeight-top-source.height/scale;
  const inset=Math.max(0,plot.offsetLeft);
  return {
    transform:`translate(${x}px,${y}px) scale(${scale})`,
    clipPath:`inset(${Math.max(0,top)}px ${inset}px ${Math.max(0,bottom)}px ${inset}px round 4px)`
  };
}
// On phones the enlarged plate scrolls horizontally. Fit all of it into
// the thumbnail at the small end, including after panning to the right.
function fitDrawing(opening, timing) {
  const plot=plateDialog.querySelector(".large-plot");
  const target=plot.firstElementChild;
  const fit=plot.clientWidth/parseFloat(getComputedStyle(target).width);
  if (fit>=.999 && !drawingZoom) return;
  const small={transform:`translateX(${plot.scrollLeft}px) scale(${fit})`};
  const current={transform:getComputedStyle(target).transform};
  drawingZoom?.cancel();
  drawingZoom=target.animate(opening?[small,{transform:"none"}]:[current,small],timing);
}
function zoomFrom(source) {
  clearZoom();
  zoomSource=source;
  if (!canAnimate()) return;
  source.classList.add("zoom-origin");
  const timing={duration:360,easing:settle};
  fitDrawing(true,timing);
  zoom=plateDialog.animate([sourceFrame(),{transform:"none",clipPath:"inset(0 round 6px)"}],timing);
}
function closePlate(event) {
  event?.preventDefault();
  if (plateDialog.classList.contains("closing")) return;
  if (!canAnimate() || !zoomSource?.isConnected) { plateDialog.close(); return; }
  const current=getComputedStyle(plateDialog);
  const from={transform:current.transform,clipPath:current.clipPath==="none"?"inset(0 round 6px)":current.clipPath};
  zoom?.cancel();
  plateDialog.classList.add("closing");
  grab=null;
  const timing={duration:245,easing:"cubic-bezier(.28,.65,.3,1)",fill:"forwards"};
  fitDrawing(false,timing);
  zoom=plateDialog.animate([from,sourceFrame()],timing);
  zoom.onfinish=()=>{plateDialog.close();clearZoom()};
}
dragHandle.addEventListener("pointerdown",event=>{
  if (!canAnimate() || event.target.closest("button") || !event.isPrimary || event.button!==0 ||
      plateDialog.classList.contains("closing")) return;
  grab={id:event.pointerId,y:event.clientY,dy:0,transform:getComputedStyle(plateDialog).transform};
  dragHandle.setPointerCapture(event.pointerId);
  plateDialog.style.transform=grab.transform;
  zoom?.cancel();
});
dragHandle.addEventListener("pointermove",event=>{
  if (event.pointerId!==grab?.id) return;
  grab.dy=Math.max(0,event.clientY-grab.y);
  const scale=1-Math.min(.1,grab.dy/1500);
  const base=grab.transform==="none"?"":grab.transform;
  plateDialog.style.transform=`translateY(${grab.dy}px) ${base} scale(${scale})`;
});
function release(event) {
  if (event.pointerId!==grab?.id) return;
  const dismiss=event.type==="pointerup" && grab.dy>Math.min(85,plateDialog.clientHeight*.16);
  grab=null;
  if (dismiss) { closePlate(); return; }
  const transform=plateDialog.style.transform;
  plateDialog.style.transform="";
  if (canAnimate()) zoom=plateDialog.animate([{transform},{transform:"none"}],{duration:280,easing:settle});
}
dragHandle.addEventListener("pointerup",release);
dragHandle.addEventListener("lostpointercapture",release);
plateDialog.querySelector("form").addEventListener("submit",closePlate);
plateDialog.addEventListener("cancel",closePlate);
function clearZoom(){
  zoomSource?.classList.remove("zoom-origin");
  zoomSource=null;
  zoom?.cancel();
  drawingZoom?.cancel();
  drawingZoom=null; zoom=null; grab=null;
  plateDialog.style.transform="";
  plateDialog.classList.remove("closing");
}
plateDialog.addEventListener("close",()=>{if (!plateDialog.open) clearZoom()});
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

window.addEventListener("hashchange",()=>{
  if (lastHash===location.hash) return;
  positions.set(entry,scrollY);
  const visited=history.state?.seminarEntry;
  const next=visited ?? entry+1;
  if (visited==null) history.replaceState({...history.state,seminarEntry:next},"");
  setMenu(false);
  if (plateDialog.open) {plateDialog.close();clearZoom()}
  route(true,visited==null?null:positions.get(next),next<entry);
  entry=next;
  lastHash=location.hash;
});
reduceMotion.addEventListener("change",()=>{
  if (!reduceMotion.matches) return;
  document.getAnimations().forEach(animation=>animation.finish());
});
route();
