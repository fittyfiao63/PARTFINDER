(function () {
  const form=document.getElementById("search-form"), input=document.getElementById("model-input");
  const categorySelect=document.getElementById("category-select"), modeSelect=document.getElementById("mode-select");
  const resultsSection=document.getElementById("results-section"), resultsList=document.getElementById("results-list");
  const resultsCaption=document.getElementById("results-caption"), resultCount=document.getElementById("result-count");
  const sourceSummary=document.getElementById("source-summary");
  const labels={network:"Сетевое оборудование",storage:"SSD / HDD",memory:"Оперативная память",monitor:"Мониторы",laptop:"Ноутбуки",camera:"IP-камеры",charger:"Блоки питания"};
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
  const plural=n=>{const m10=n%10,m100=n%100;return n+(m10===1&&m100!==11?" кандидат":(m10>=2&&m10<=4&&(m100<10||m100>=20)?" кандидата":" кандидатов"));};
  function setSummary(t){sourceSummary.textContent=t;}
  function showSource(source,mode,extra){
    resultsSection.hidden=false;
    if(!window.PARTFINDER_COMPARE.supported(source.category)){
      resultsCaption.textContent=source.model; resultCount.textContent="0 результатов";
      setSummary("Для этой категории алгоритм пока не подключён. Система не будет выдавать фиктивные аналоги.");
      resultsList.innerHTML='<article class="candidate"><h3>Категория пока не поддерживается алгоритмом сравнения</h3></article>'; return;
    }
    const candidates=cat().filter(x=>x.id!==source.id&&x.category===source.category&&!!x.demo===!!source.demo&&(!source.subtype||x.subtype===source.subtype))
      .map(item=>({item,result:window.PARTFINDER_COMPARE.compare(source,item,mode)}))
      .sort((a,b)=>{const R=window.PARTFINDER_COMPARE.verdictRank;return (R[a.result.verdict]-R[b.result.verdict])||(b.result.score-a.result.score);});
    resultsCaption.textContent=(source.brand||"")+" "+source.model+" · "+(labels[source.category]||source.category);
    resultCount.textContent=plural(candidates.length);
    let t;
    if(source.demo) t="Тестовый режим: используются только демонстрационные данные. Оценка не подтверждает фактическую совместимость.";
    else if(source.draft) t="Черновик из введённого названия (модели нет в каталоге). Сравнение ориентировочное: проверьте распознанные параметры.";
    else t="Реальные записи из открытых источников. Тип источника указан в каждой карточке: данные продавца не подтверждены производителем.";
    t+=" Исходный парт-номер: "+source.partNumber+(source.demo||source.draft?".":". Проверено: "+(source.verified||"дата не указана")+".");
    if(source.variant&&source.variant.applied.length) t+=" Вариант комплектации «_"+source.variant.suffix+"» учтён: "+source.variant.applied.join("; ")+".";
    else if(source.variant) t+=" Суффикс «_"+source.variant.suffix+"» не распознан, сравнение выполнено по базовой модели.";
    if(extra) t+=" "+extra;
    setSummary(t);
    let html="";
    html+=candidates.length?candidates.map(x=>render(x.item,x.result)).join(""):'<article class="candidate"><h3>Нет кандидатов</h3><p class="muted">В каталоге пока нет других моделей этой категории с проверенными данными.</p></article>';
    resultsList.innerHTML=html;
  }
  function pickCard(m){
    const r=m.record;
    return `<article class="candidate"><div class="candidate-top"><div><h3>${esc(r.brand||"")} · ${esc(r.model)}</h3><div class="part-number">Парт-номер: ${esc(r.partNumber)}</div></div></div><p class="muted">${esc(m.reason)}${r.description?" · "+esc(r.description):""}</p><button type="button" class="pick" data-pick="${esc(r.id)}${m.suffix?"|"+esc(m.suffix):""}">Подобрать аналоги</button></article>`;
  }
  function showChoices(res,q){
    resultsSection.hidden=false; resultsCaption.textContent="Запрос: "+q; resultCount.textContent=res.matches.length+(res.matches.length===1?" вариант":" вариантов");
    setSummary("Точного совпадения нет или найдено несколько. Выберите нужную модель: система не угадывает за вас.");
    resultsList.innerHTML=res.matches.map(pickCard).join("");
  }
  function showDraft(res,mode,q){
    showSource(res.draft,mode,"Распознано: "+res.recognized.join("; ")+"."+(res.assumed.length?" Допущено: "+res.assumed.join("; ")+".":""));
    if(res.matches.length) resultsList.innerHTML+='<article class="candidate"><h3>Возможно, вы искали модель из каталога</h3><p class="muted">Похожие записи в базе:</p></article>'+res.matches.map(pickCard).join("");
  }
  function showNone(q,res){
    resultsSection.hidden=false; resultsCaption.textContent="Запрос: "+q; resultCount.textContent="0 результатов";
    setSummary("Модель не найдена в каталоге. Внешний поиск и реальные источники ещё не подключены.");
    resultsList.innerHTML='<article class="candidate"><h3>Нет записи в каталоге</h3><p class="muted">Это не означает, что модель не существует. Для ноутбуков можно вставить полное название из магазина (с процессором, памятью и SSD): по нему будет создан черновик и подобраны аналоги.'+(res.tokens.length?" Распознанные парт-номера в запросе: "+esc(res.tokens.join(", "))+".":"")+'</p></article>';
  }
  form.addEventListener("submit",e=>{
    e.preventDefault(); const q=input.value.trim(), mode=modeSelect.value; if(!q)return;
    const res=window.PARTFINDER_SEARCH.search(q,categorySelect.value,cat());
    if(res.kind==="exact"){ const v=window.PARTFINDER_SEARCH.applyVariant(res.record,res.suffix); showSource(v.record,mode,res.notes.length?"Найдено: "+res.notes.join(", ")+".":""); }
    else if(res.kind==="choose") showChoices(res,q);
    else if(res.kind==="draft") showDraft(res,mode,q);
    else showNone(q,res);
    resultsSection.scrollIntoView({behavior:"smooth",block:"start"});
  });
  resultsList.addEventListener("click",e=>{
    const b=e.target.closest("[data-pick]"); if(!b) return;
    const [id,suf]=b.getAttribute("data-pick").split("|"); const r=cat().find(x=>x.id===id); if(!r) return;
    const v=window.PARTFINDER_SEARCH.applyVariant(r,suf||""); showSource(v.record,modeSelect.value,"");
    resultsSection.scrollIntoView({behavior:"smooth",block:"start"});
  });
})();
