// v40: nút đủ lớn cho ngón tay, chữ dễ đọc, thẻ không bị kéo giãn
(() => {
  const s = document.createElement('style'), P = 'body :is(#main-content,.bx-panel,.h5-p,#modal-overlay)';
  s.textContent = `${P} button{min-height:40px;min-width:40px;font-size:12px}
${P} :is(select,input:not([type=checkbox]):not([type=range])){min-height:40px;font-size:14px}
${P} .text-\\[9px\\]{font-size:11px}
${P} .text-\\[10px\\]{font-size:12px}
${P} .text-\\[11px\\]{font-size:13px}
body.ng.ng-open #main-content{align-items:start}
body.ng.ng-open #main-content>.jade-card.items-center{grid-column:1/-1}
#main-content .jade-card div.flex.justify-between{flex-wrap:wrap;row-gap:6px}
#main-content .jade-card div.flex.justify-between>div:first-child{flex:1 1 150px;min-width:0}
:focus-visible{outline:2px solid #fde047;outline-offset:2px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
  document.head.appendChild(s);
})();
