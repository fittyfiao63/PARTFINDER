/* PARTFINDER 0.2: category-aware comparison engine. */
(function () {
  const DEFINITIONS = {
    storage: { fields: [
      ["capacity_gb","Ёмкость, ГБ","higher","critical"],
      ["interface","Интерфейс","enum","critical"],
      ["form_factor","Форм-фактор","enum","critical"],
      ["read_mbps","Чтение, МБ/с","higher","important"],
      ["write_mbps","Запись, МБ/с","higher","important"],
      ["nand","Тип NAND","enum","important"],
      ["tbw","Ресурс TBW","higher","important"]
    ]},
    memory: { fields: [
      ["generation","Поколение DDR","enum","critical"],
      ["capacity_gb","Ёмкость, ГБ","higher","important"],
      ["speed_mts","Скорость, MT/s","higher","important"],
      ["ecc","ECC","enum","critical"],
      ["registered","Тип модуля","enum","critical"],
      ["form_factor","Форм-фактор","enum","critical"]
    ]}
  };
  function compareGeneric(source, candidate, mode) {
    const def = DEFINITIONS[source.category];
    let earned=0, possible=0, criticalMismatch=false, criticalUnknown=false;
    const details=[];
    def.fields.forEach(([key,label,direction,importance]) => {
      const a=source.specs && source.specs[key], b=candidate.specs && candidate.specs[key];
      if (a == null || b == null || a === "" || b === "") {
        if (importance==="critical") criticalUnknown=true;
        details.push({type:"unknown",text:label+": недостаточно данных; не учтено в оценке."}); return;
      }
      const weight=importance==="critical"?4:1; possible+=weight;
      let ratio=0, match=false, improved=false;
      if (direction==="higher" && typeof a==="number" && typeof b==="number") {
        if (b>=a) {ratio=1;match=true;improved=b>a;}
        else {ratio=a===0?0:b/a;match=ratio >= (mode==="strict"?0.98:0.85);}
      } else {match=String(a).toLowerCase()===String(b).toLowerCase();ratio=match?1:0;}
      earned+=weight*ratio;
      if (!match && importance==="critical") criticalMismatch=true;
      details.push(match
        ? {type:"good",text:label+": "+(improved?"не хуже / лучше":"совпадает")+" ("+b+")."}
        : {type:importance==="critical"?"bad":"warn",text:label+": исходная модель — "+a+"; кандидат — "+b+"."});
    });
    const score=possible?Math.round(earned/possible*100):0;
    let verdict="conditional", verdictText="Условный аналог";
    if (criticalMismatch) {
      verdict="no"; verdictText="Не подходит: критическое несовпадение";
      if (mode==="flexible") {verdict="conditional";verdictText="Условный аналог: критическое отличие";}
    } else if (criticalUnknown) verdictText="Условный аналог: не все критические данные известны";
    else if (score>=95) {verdict="full";verdictText="Полный аналог по проверенным параметрам";}
    else if (score>=80) {verdict="improved";verdictText="Улучшенный / близкий аналог";}
    return {score,verdict,verdictText,details};
  }
  function compare(source,candidate,mode) {
    if (!source || !candidate || source.category!==candidate.category)
      return {score:0,verdict:"no",verdictText:"Категории не совпадают",details:[{type:"bad",text:"Сравнение возможно только внутри одной категории."}]};
    if (source.category==="network") {
      return window.PARTFINDER_NETWORK_RULES.compare(source,candidate,mode);
    }
    if (DEFINITIONS[source.category]) return compareGeneric(source,candidate,mode);
    return {score:0,verdict:"conditional",verdictText:"Алгоритм для этой категории ещё не подключён",details:[{type:"unknown",text:"Результаты для этой категории пока не рассчитываются."}]};
  }
  window.PARTFINDER_COMPARE={compare,definitions:DEFINITIONS};
})();