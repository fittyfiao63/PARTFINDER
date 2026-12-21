/* PARTFINDER 0.2: comparison semantics for network subtypes. */
(function () {
  const schema = window.PARTFINDER_NETWORK_SCHEMA || {};
  function normalize(value) {
    return String(value).trim().toLowerCase();
  }
  function compareField(a, b, direction, mode) {
    if (direction === "higher" && typeof a === "number" && typeof b === "number") {
      if (b >= a) return { ratio: 1, match: true, improved: b > a };
      const ratio = a === 0 ? 0 : Math.max(0, b / a);
      return { ratio, match: ratio >= (mode === "strict" ? 0.98 : 0.85), improved: false };
    }
    if (direction === "set") {
      const aa = Array.isArray(a) ? a.map(normalize) : [normalize(a)];
      const bb = Array.isArray(b) ? b.map(normalize) : [normalize(b)];
      const missing = aa.filter(x => !bb.includes(x));
      const extra = bb.filter(x => !aa.includes(x));
      return { ratio: aa.length ? (aa.length - missing.length) / aa.length : 1, match: missing.length === 0, improved: missing.length === 0 && extra.length > 0, missing, extra };
    }
    const match = normalize(a) === normalize(b);
    return { ratio: match ? 1 : 0, match, improved: false };
  }
  function compare(source, candidate, mode) {
    const subtype = source.subtype || candidate.subtype;
    const def = schema[subtype];
    if (!def || candidate.subtype !== subtype) {
      return { score: 0, verdict: "no", verdictText: "Несовместимый тип оборудования", details: [{type:"bad", text:"Нельзя сравнить разные или неподдерживаемые подтипы сетевого оборудования."}] };
    }
    let earned = 0, possible = 0, known = 0, criticalMismatch = false, criticalUnknown = false;
    const details = [];
    def.fields.forEach(([key, label, direction, importance]) => {
      const a = source.specs && source.specs[key], b = candidate.specs && candidate.specs[key];
      if (a === undefined || a === null || b === undefined || b === null || a === "" || b === "") {
        if (importance === "critical") criticalUnknown = true;
        details.push({type:"unknown", text: label + ": недостаточно данных; параметр не учтён в оценке."});
        return;
      }
      const weight = importance === "critical" ? 4 : 1;
      possible += weight; known += 1;
      const r = compareField(a, b, direction, mode);
      earned += weight * r.ratio;
      if (!r.match && importance === "critical") criticalMismatch = true;
      if (r.match) {
        details.push({type:"good", text: label + ": " + (r.improved ? "не хуже / лучше" : "совпадает") + " (" + String(b) + ")."});
      } else {
        details.push({type: importance === "critical" ? "bad" : "warn", text: label + ": исходная модель — " + String(a) + "; кандидат — " + String(b) + "."});
      }
    });
    const score = possible ? Math.round(earned / possible * 100) : 0;
    let verdict = "conditional", verdictText = "Условный аналог";
    if (criticalMismatch) {
      verdict = "no"; verdictText = "Не подходит: критическое несовпадение";
      if (mode === "flexible") { verdict = "conditional"; verdictText = "Условный аналог: критическое отличие"; }
    } else if (criticalUnknown) {
      verdict = "conditional"; verdictText = "Условный аналог: не все критические данные известны";
    } else if (score >= 95) {
      verdict = "full"; verdictText = "Полный аналог по проверенным параметрам";
    } else if (score >= 80) {
      verdict = "improved"; verdictText = "Улучшенный / близкий аналог";
    }
    if (!known) { verdict = "conditional"; verdictText = "Недостаточно данных для вывода"; }
    return { score, verdict, verdictText, details };
  }
  window.PARTFINDER_NETWORK_RULES = { compare };
})();