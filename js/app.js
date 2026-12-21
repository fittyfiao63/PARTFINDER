(function () {
  const form=document.getElementById("search-form"), input=document.getElementById("model-input");
  const categorySelect=document.getElementById("category-select"), modeSelect=document.getElementById("mode-select");
  const resultsSection=document.getElementById("results-section"), resultsList=document.getElementById("results-list");
  const resultsCaption=document.getElementById("results-caption"), resultCount=document.getElementById("result-count");
  const sourceSummary=document.getElementById("source-summary");
  const labels={network:"Сетевое оборудование",storage:"SSD / HDD",memory:"Оперативная память"};
  function esc(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function findSource(q,cat){
    const n=q.trim().toLowerCase();
    return (window.PARTFINDER_CATALOG||[]).find(x=>(cat==="auto"||x.category===cat)&&
      [x.partNumber,x.model].some(v=>String(v||"").toLowerCase()===n));
  }
  function render(item,result){
    const specs=Object.entries(item.specs||{}).slice(0,8).map(([k,v])=>`<div class="spec"><span>${esc(k.replaceAll("_"," "))}</span><strong>${esc(Array.isArray(v)?v.join(", "):v)}</strong></div>`).join("");
    const why=(result.summary||[]).map(d=>`<li class="${d.type}">${esc(d.text)}</li>`).join("");
    const cov=result.coverage&&result.coverage.total?` · проверено ${result.coverage.known} из ${result.coverage.total}`:"";
    const details=(result.details||[]).map(d=>`<li class="${d.type==="good"?"good":d.type==="bad"?"bad":d.type==="warn"?"warn":""}">${esc(d.text)}</li>`).join("");
    return `<article class="candidate"><div class="candidate-top"><div><h3>${esc(item.brand)} · ${esc(item.model)}</h3><div class="part-number">Парт-номер: ${esc(item.partNumber)}</div><div class="verdict ${esc(result.verdict)}">${esc(result.verdictText)}</div></div><div class="score">${result.score}%<small>совпадение параметров${cov}. Не равно пригодности</small></div></div><p class="muted">${esc(item.description||"")}</p><div class="spec-grid">${specs}</div>${why?`<div class="why"><strong>Почему такой статус</strong><ul>${why}</ul></div>`:""}<ul class="diff-list">${details}</ul></article>`;
  }
  form.addEventListener("submit",e=>{
    e.preventDefault(); const q=input.value.trim(), cat=categorySelect.value, mode=modeSelect.value;
    if(!q)return;
    const source=findSource(q,cat); resultsSection.hidden=false; resultsList.innerHTML="";
    if(!source){
      resultsCaption.textContent="Запрос: "+q; resultCount.textContent="0 результатов";
      sourceSummary.textContent="Модель не найдена в демонстрационном каталоге. Внешний поиск и реальные источники ещё не подключены.";
      resultsList.innerHTML='<article class="candidate"><h3>Нет записи в тестовом каталоге</h3><p class="muted">Это не означает, что модель не существует.</p></article>';
    } else if(!["network","storage","memory"].includes(source.category)){
      resultsCaption.textContent=source.model; resultCount.textContent="0 результатов";
      sourceSummary.textContent="Для этой категории алгоритм пока не подключён. Система не будет выдавать фиктивные аналоги.";
      resultsList.innerHTML='<article class="candidate"><h3>Категория пока не поддерживается алгоритмом 0.3</h3></article>';
    } else {
      const candidates=(window.PARTFINDER_CATALOG||[]).filter(x=>x.id!==source.id&&x.category===source.category)
        .map(item=>({item,result:window.PARTFINDER_COMPARE.compare(source,item,mode)}))
        .sort((a,b)=>{const R=window.PARTFINDER_COMPARE.verdictRank;return (R[a.result.verdict]-R[b.result.verdict])||(b.result.score-a.result.score);});
      resultsCaption.textContent=(source.brand||"")+" "+source.model+" · "+(labels[source.category]||source.category);
      const n=candidates.length,m10=n%10,m100=n%100;resultCount.textContent=n+(m10===1&&m100!==11?" кандидат":(m10>=2&&m10<=4&&(m100<10||m100>=20)?" кандидата":" кандидатов"));
      sourceSummary.textContent="Тестовый режим: используются только демонстрационные данные. Оценка не подтверждает фактическую совместимость. Исходный парт-номер: "+source.partNumber+".";
      resultsList.innerHTML=candidates.length?candidates.map(x=>render(x.item,x.result)).join(""):'<article class="candidate"><h3>Нет кандидатов</h3></article>';
    }
    resultsSection.scrollIntoView({behavior:"smooth",block:"start"});
  });
})();