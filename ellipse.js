"use strict";

// The differential is normalized to L(z) = z + k conjugate(z), 0 <= k < 1.
function ellipsePlot(k) {
  const r = 46, a = r * (1 + k), b = r * (1 - k);
  return `<svg class="ellipse-plot" viewBox="0 0 520 216" role="img" aria-label="圆在实 Beltrami 系数下的像，半轴分别为一加和一减系数">
    <g class="plot-grid" fill="none">
      <path d="M48 47H188 M48 74H188 M48 101H188 M48 128H188 M48 155H188 M64 38V163 M91 38V163 M118 38V163 M145 38V163 M172 38V163"/>
      <path d="M310 47H482 M310 74H482 M310 101H482 M310 128H482 M310 155H482 M337 38V163 M364 38V163 M391 38V163 M418 38V163 M445 38V163"/>
    </g>
    <circle cx="118" cy="101" r="46" class="source-circle"/>
    <circle cx="391" cy="101" r="46" class="reference-circle"/>
    <ellipse data-ellipse cx="391" cy="101" rx="${a}" ry="${b}"/>
    <g class="plot-axis"><path d="M48 101H188 M118 38V164 M300 101H484 M391 38V164"/></g>
    <g class="plot-map"><path d="M211 101H276m-7 -4 7 4 -7 4"/></g>
    <g class="plot-text" text-anchor="middle"><text x="244" y="88" font-style="italic">df</text>
    <text x="118" y="191">|z| = 1</text><text x="391" y="191">w = z + k z̄</text></g>
  </svg>`;
}
function ellipseControl(k) {
  return `<div class="ellipse-control"><label><span>调节 <i>k</i> = |μ|</span>
    <input type="range" min="0" max=".8" step=".05" value="${k}" aria-label="Beltrami 系数的模"></label>
    <output>k = ${k.toFixed(2)}　 轴比 K = ${((1+k)/(1-k)).toFixed(2)}</output></div>`;
}
function updateEllipse(input) {
  const root=input.closest("figure"), k=input.valueAsNumber;
  const shape=root.querySelector("[data-ellipse]");
  shape.setAttribute("rx",46*(1+k));
  shape.setAttribute("ry",46*(1-k));
  root.querySelector("output").textContent="k = "+k.toFixed(2)+"　 轴比 K = "+((1+k)/(1-k)).toFixed(2);
}
