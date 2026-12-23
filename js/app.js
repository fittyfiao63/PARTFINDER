(function () {
  const form=document.getElementById("search-form"), input=document.getElementById("model-input");
  const categorySelect=document.getElementById("category-select"), modeSelect=document.getElementById("mode-select");
  const resultsSection=document.getElementById("results-section"), resultsList=document.getElementById("results-list");
  const resultsCaption=document.getElementById("results-caption"), resultCount=document.getElementById("result-count");
  const sourceSummary=document.getElementById("source-summary");
  function esc(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  const TRUST={verified:["Данные производителя","ok"],unverified:["Данные продавцов — требует проверки","warn"],conflict:["Источники расходятся — вердикт ориентировочный","bad"]};
  const KIND={manufacturer:["Данные производителя","ok"],retailer:["Данные продавца — не подтверждено производителем","warn"],community:["Данные сообщества — не подтверждено","warn"]};
  function render(item,result){
    const fl=window.PARTFINDER_COMPARE.fieldLabels(item);
    const specs=Object.entries(item.specs||{}).filter(([k,v])=>v!==null&&v!==undefined&&v!=="").slice(0,12).map(([k,v])=>`<div class="spec"><span>${esc(fl[k]||k.replaceAll("_"," "))}</span><strong>${esc(Array.isArray(v)?v.join(", "):v)}</strong></div>`).join("");
    const why=(result.summary||[]).map(d=>`<li class="${d.type}${d.main?" main":""}">${esc(d.text)}</li>`).join("");
    const cov=result.coverage&&result.coverage.total?` · проверено ${result.coverage.known} из ${result.coverage.total}`:"";
    const cls=t=>({good:"good",bad:"bad",warn:"warn"}[t]||"");
    const details=(result.details||[]).map(d=>`<li class="${cls(d.type)}${d.main?" main":""}${d.conflict?" conflict":""}">${esc(d.text)}${d.conflict?" (источники расходятся)":""}</li>`).join("");
    const confl=(result.conflicts||[]).length?`<div class="conflicts"><strong>Расхождение источников</strong><ul>${result.conflicts.map(c=>`<li>${esc(c.label)} (${esc(c.model)}): ${esc(c.note)}</li>`).join("")}</ul></div>`:"";
    const srcs=(item.sources||[]).map(x=>{const k=KIND[x.kind]||["Источник","warn"];return `<li><span class="badge ${k[1]}">${esc(k[0])}</span> <a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a></li>`;}).join("");
    const srcBlock=srcs?`<div class="sources"><strong>Источники${item.verified?" · проверено "+esc(item.verified):""}</strong><ul>${srcs}</ul></div>`:"";
    return `<article class="candidate"><div class="candidate-top"><div><h3>${esc(item.brand)} · ${esc(item.model)}</h3><div class="part-number">Парт-номер: ${esc(item.partNumber)}</div><div class="verdict ${esc(result.verdict)}">${esc(result.verdictText)}</div>${result.trust?`<div class="trust"><span class="badge ${TRUST[result.trust][1]}">${TRUST[result.trust][0]}</span></div>`:""}</div><div class="score">${result.score}%<small>совпадение параметров${cov}. Не равно пригодности</small></div></div><p class="muted">${esc(item.description||"")}</p><div class="spec-grid">${specs}</div>${confl}${why?`<div class="why"><strong>Почему такой статус</strong><ul>${why}</ul></div>`:""}<ul class="diff-list">${details}</ul>${srcBlock}</article>`;
  }
  const cat=()=>window.PARTFINDER_CATALOG||[];
  function pickCard(m){
    const r=m.record;
    return `<article class="candidate"><div class="candidate-top"><div><h3>${esc(r.brand||"")} · ${esc(r.model)}</h3><div class="part-number">Парт-номер: ${esc(r.partNumber)}</div></div></div><p class="muted">${esc(m.reason)}${r.description?" · "+esc(r.description):""}</p><button type="button" class="pick" data-pick="${esc(r.id)}${m.suffix?"|"+esc(m.suffix):""}">Подобрать аналоги</button></article>`;
  }
  function renderAnalysis(a){
    resultsSection.hidden=false;
    resultsCaption.textContent=a.caption; resultCount.textContent=a.countText; sourceSummary.textContent=a.summary;
    let html="";
    if(a.kind==="choose") html=a.choices.map(pickCard).join("");
    else if(a.kind==="none") html='<article class="candidate"><h3>Нет записи в каталоге</h3><p class="muted">Это не означает, что модель не существует. Для ноутбуков можно вставить полное название из магазина (с процессором, памятью и SSD): по нему будет создан черновик и подобраны аналоги.'+(a.tokens.length?" Распознанные парт-номера в запросе: "+esc(a.tokens.join(", "))+".":"")+'</p></article>';
    else if(a.unsupported) html='<article class="candidate"><h3>Категория пока не поддерживается алгоритмом сравнения</h3></article>';
    else {
      html=a.candidates.length?a.candidates.map(x=>render(x.item,x.result)).join(""):'<article class="candidate"><h3>Нет кандидатов</h3><p class="muted">В каталоге пока нет других моделей этой категории с проверенными данными.</p></article>';
      if(a.kind==="draft"&&a.alternatives.length) html+='<article class="candidate"><h3>Возможно, вы искали модель из каталога</h3><p class="muted">Похожие записи в базе:</p></article>'+a.alternatives.map(pickCard).join("");
    }
    resultsList.innerHTML=html;
    resultsSection.scrollIntoView({behavior:"smooth",block:"start"});
  }
  form.addEventListener("submit",e=>{
    e.preventDefault(); const q=input.value.trim(); if(!q)return;
    renderAnalysis(window.PARTFINDER_ANALYZE.run(q,categorySelect.value,modeSelect.value,cat()));
  });
  resultsList.addEventListener("click",e=>{
    const b=e.target.closest("[data-pick]"); if(!b) return;
    const [id,suf]=b.getAttribute("data-pick").split("|");
    const a=window.PARTFINDER_ANALYZE.pick(id,suf||"",modeSelect.value,cat()); if(a) renderAnalysis(a);
  });
})();
