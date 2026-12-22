(function () {
  const form=document.getElementById("search-form"), input=document.getElementById("model-input");
  const categorySelect=document.getElementById("category-select"), modeSelect=document.getElementById("mode-select");
  const resultsSection=document.getElementById("results-section"), resultsList=document.getElementById("results-list");
  const resultsCaption=document.getElementById("results-caption"), resultCount=document.getElementById("result-count");
  const sourceSummary=document.getElementById("source-summary");
  const labels={network:"Сетевое оборудование",storage:"SSD / HDD",memory:"Оперативная память",monitor:"Мониторы",laptop:"Ноутбуки",camera:"IP-камеры",charger:"Блоки питания"};
  function esc(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function findSource(q,cat){
    const n=q.trim().toLowerCase();
    return (window.PARTFINDER_CATALOG||[]).find(x=>(cat==="auto"||x.category===cat)&&
      [x.partNumber,x.model].some(v=>String(v||"").toLowerCase()===n));
  }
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
  form.addEventListener("submit",e=>{
    e.preventDefault(); const q=input.value.trim(), cat=categorySelect.value, mode=modeSelect.value;
    if(!q)return;
    const source=findSource(q,cat); resultsSection.hidden=false; resultsList.innerHTML="";
    if(!source){
      resultsCaption.textContent="Запрос: "+q; resultCount.textContent="0 результатов";
      sourceSummary.textContent="Модель не найдена в каталоге. Внешний поиск и реальные источники ещё не подключены.";
      resultsList.innerHTML='<article class="candidate"><h3>Нет записи в каталоге</h3><p class="muted">Это не означает, что модель не существует.</p></article>';
    } else if(!window.PARTFINDER_COMPARE.supported(source.category)){
      resultsCaption.textContent=source.model; resultCount.textContent="0 результатов";
      sourceSummary.textContent="Для этой категории алгоритм пока не подключён. Система не будет выдавать фиктивные аналоги.";
      resultsList.innerHTML='<article class="candidate"><h3>Категория пока не поддерживается алгоритмом сравнения</h3></article>';
    } else {
      const candidates=(window.PARTFINDER_CATALOG||[]).filter(x=>x.id!==source.id&&x.category===source.category&&!!x.demo===!!source.demo&&(!source.subtype||x.subtype===source.subtype))
        .map(item=>({item,result:window.PARTFINDER_COMPARE.compare(source,item,mode)}))
        .sort((a,b)=>{const R=window.PARTFINDER_COMPARE.verdictRank;return (R[a.result.verdict]-R[b.result.verdict])||(b.result.score-a.result.score);});
      resultsCaption.textContent=(source.brand||"")+" "+source.model+" · "+(labels[source.category]||source.category);
      const n=candidates.length,m10=n%10,m100=n%100;resultCount.textContent=n+(m10===1&&m100!==11?" кандидат":(m10>=2&&m10<=4&&(m100<10||m100>=20)?" кандидата":" кандидатов"));
      sourceSummary.textContent=(source.demo?"Тестовый режим: используются только демонстрационные данные. Оценка не подтверждает фактическую совместимость.":"Реальные записи из открытых источников. Тип источника указан в каждой карточке: данные продавца не подтверждены производителем.")+" Исходный парт-номер: "+source.partNumber+(source.demo?"":". Проверено: "+(source.verified||"дата не указана")+".");
      resultsList.innerHTML=candidates.length?candidates.map(x=>render(x.item,x.result)).join(""):'<article class="candidate"><h3>Нет кандидатов</h3><p class="muted">В каталоге пока нет других моделей этой категории с проверенными данными.</p></article>';
    }
    resultsSection.scrollIntoView({behavior:"smooth",block:"start"});
  });
})();