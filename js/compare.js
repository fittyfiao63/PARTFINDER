/* PARTFINDER 0.3: единый движок сравнения для всех категорий.
   Принципы:
   1) Статус пригодности и процент совпадения — независимые оценки.
   2) «Не подходит» — только при отсутствии функции или физической/протокольной несовместимости.
   3) «Хуже исходного» — это условный аналог с предупреждением, а не отказ.
   4) Неизвестные данные никогда не считаются совпадением. */
(function () {
  const DEFINITIONS = {
    storage: { label: "SSD / HDD", fields: [
      ["capacity_gb", "Ёмкость, ГБ", "higher", "critical"],
      ["interface", "Интерфейс", "enum", "critical"],
      ["form_factor", "Форм-фактор", "enum", "critical"],
      ["read_mbps", "Чтение, МБ/с", "higher", "important"],
      ["write_mbps", "Запись, МБ/с", "higher", "important"],
      ["nand", "Тип NAND", "enum", "important"],
      ["tbw", "Ресурс TBW", "higher", "important"]
    ]},
    memory: { label: "Оперативная память", fields: [
      ["generation", "Поколение DDR", "enum", "critical"],
      ["capacity_gb", "Ёмкость, ГБ", "higher", "important"],
      ["speed_mts", "Скорость, MT/s", "higher", "important"],
      ["ecc", "ECC", "enum", "critical"],
      ["registered", "Тип модуля", "enum", "critical"],
      ["form_factor", "Форм-фактор", "enum", "critical"]
    ]}
  };
  const WEIGHT = { critical: 3, important: 1 };
  const VERDICT_RANK = { full: 0, improved: 1, conditional: 2, no: 3 };
  const NONE_WORDS = ["нет", "none", "no", "-"];

  const norm = v => String(v).trim().toLowerCase();
  const empty = v => v === undefined || v === null || v === "";
  const fmt = v => Array.isArray(v) ? v.join(", ") : String(v);
  const toArr = v => (Array.isArray(v) ? v : [v]).map(norm);
  const round2 = n => Math.round(n * 100) / 100;

  /* Результат поля: state = same | better | worse | absent | mismatch, ratio 0..1 */
  function compareField(a, b, direction) {
    if (direction === "higher" && typeof a === "number" && typeof b === "number") {
      if (a === b) return { state: "same", ratio: 1 };
      if (b > a) return { state: "better", ratio: 1 };
      if (b === 0 && a > 0) return { state: "absent", ratio: 0 };
      return { state: "worse", ratio: a === 0 ? 1 : b / a, delta: round2(a - b) };
    }
    if (Array.isArray(direction)) {            // порядковая шкала, напр. ["Нет","PoE","PoE+","PoE++"]
      const order = direction.map(norm), ia = order.indexOf(norm(a)), ib = order.indexOf(norm(b));
      if (ia >= 0 && ib >= 0) {
        if (ia === ib) return { state: "same", ratio: 1 };
        if (ib > ia) return { state: "better", ratio: 1 };
        if (ib === 0 && NONE_WORDS.includes(order[0])) return { state: "absent", ratio: 0 };
        return { state: "worse", ratio: ib / ia };
      }
    }
    if (direction === "set") {                 // кандидат должен покрывать всё из исходного
      const A = toArr(a), B = toArr(b);
      const missing = A.filter(x => !B.includes(x)), extra = B.filter(x => !A.includes(x));
      if (!missing.length) return { state: extra.length ? "better" : "same", ratio: 1 };
      return { state: "mismatch", ratio: (A.length - missing.length) / A.length, missing };
    }
    const same = norm(a) === norm(b);
    return { state: same ? "same" : "mismatch", ratio: same ? 1 : 0 };
  }

  function fail(text) {
    return { score: 0, coverage: { known: 0, total: 0 }, verdict: "no", verdictText: "Не подходит: " + text,
      summary: [{ type: "bad", text: text }], details: [{ type: "bad", text: text }] };
  }

  function compare(source, candidate, mode) {
    mode = mode || "balanced";
    if (!source || !candidate || source.category !== candidate.category) return fail("категории не совпадают, сравнение возможно только внутри одной категории.");
    let def;
    if (source.category === "network") {
      const r = window.PARTFINDER_NETWORK_RULES.resolve(source, candidate);
      if (r.error) return fail(r.error);
      def = r.def;
    } else def = DEFINITIONS[source.category];
    if (!def) return { score: 0, coverage: { known: 0, total: 0 }, verdict: "conditional", verdictText: "Алгоритм для этой категории ещё не подключён",
      summary: [], details: [{ type: "unknown", text: "Результаты для этой категории пока не рассчитываются." }] };

    const details = [], blocks = [], warns = [], unknownCritical = [], betters = [];
    let earned = 0, possible = 0, known = 0;

    def.fields.forEach(([key, label, direction, importance]) => {
      const a = source.specs && source.specs[key], b = candidate.specs && candidate.specs[key];
      if (empty(a) || empty(b)) {
        details.push({ type: "unknown", text: label + ": нет данных — не засчитано как совпадение." });
        if (importance === "critical") unknownCritical.push(label + " — нет данных");
        return;
      }
      const r = compareField(a, b, direction);
      const w = WEIGHT[importance] || 1;
      possible += w; known += 1; earned += w * r.ratio;
      const critical = importance === "critical";
      if (r.state === "same") { details.push({ type: "good", text: label + ": совпадает (" + fmt(b) + ")." }); return; }
      if (r.state === "better") { details.push({ type: "good", text: label + ": лучше исходного — " + fmt(b) + " вместо " + fmt(a) + "." }); betters.push(label); return; }
      let text, reason;
      if (r.state === "absent") { text = label + ": отсутствует у кандидата (у исходной — " + fmt(a) + ")."; reason = label + " — отсутствует"; }
      else if (r.state === "worse") {
        text = label + ": хуже исходного — " + fmt(b) + " вместо " + fmt(a) + (r.delta ? " (−" + r.delta + ")" : "") + ".";
        reason = label + " — ниже исходного";
      } else {
        text = label + ": не совпадает — исходная " + fmt(a) + ", кандидат " + fmt(b) + (r.missing ? " (нет: " + r.missing.join(", ") + ")" : "") + ".";
        reason = label + " — не совпадает";
      }
      const isBlock = critical && (r.state === "absent" || r.state === "mismatch" || (r.state === "worse" && mode === "strict"));
      details.push({ type: isBlock ? "bad" : "warn", text });
      (isBlock ? blocks : warns).push(reason);
    });

    const score = possible ? Math.round(earned / possible * 100) : 0;
    let verdict, verdictText, summary = [];
    if (!known) {
      verdict = "conditional"; verdictText = "Недостаточно данных для вывода";
    } else if (blocks.length) {
      if (mode === "flexible") { verdict = "conditional"; verdictText = "Условный аналог: критическое отличие — " + blocks[0]; }
      else { verdict = "no"; verdictText = "Не подходит: " + blocks[0]; }
    } else if (warns.length || unknownCritical.length) {
      verdict = "conditional"; verdictText = "Условный аналог: " + (warns[0] || unknownCritical[0]);
    } else if (betters.length) {
      verdict = "improved"; verdictText = "Улучшенный аналог (улучшено параметров: " + betters.length + ")";
    } else {
      verdict = "full"; verdictText = "Полный аналог по проверенным параметрам";
    }
    blocks.forEach(t => summary.push({ type: "bad", text: t }));
    warns.forEach(t => summary.push({ type: "warn", text: t }));
    unknownCritical.forEach(t => summary.push({ type: "unknown", text: t }));
    if (betters.length) summary.push({ type: "good", text: "Лучше исходного: " + betters.join(", ") });
    return { score, coverage: { known, total: def.fields.length }, verdict, verdictText, summary, details };
  }

  window.PARTFINDER_COMPARE = { compare, definitions: DEFINITIONS, verdictRank: VERDICT_RANK };
})();
