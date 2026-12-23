/* PARTFINDER 0.11: единый движок сравнения для всех категорий.
   Принципы:
   1) Статус пригодности и процент совпадения — независимые оценки.
   2) «Не подходит» — только при отсутствии функции или физической/протокольной несовместимости.
   3) «Хуже исходного» — это условный аналог с предупреждением, а не отказ.
   4) Неизвестные данные никогда не считаются совпадением. */
(function () {
  const DEFINITIONS = {
    "storage:ssd": { label: "SSD", fields: [
      ["capacity_gb", "Ёмкость, ГБ", "higher", "critical"],
      ["interface", "Интерфейс", "enum", "critical"],
      ["form_factor", "Форм-фактор", "enum", "critical"],
      ["read_mbps", "Чтение, МБ/с", "higher", "important"],
      ["write_mbps", "Запись, МБ/с", "higher", "important"],
      ["nand", "Тип NAND", "enum", "important"],
      ["tbw", "Ресурс TBW", "higher", "important"]
    ]},
    "storage:hdd": { label: "HDD", fields: [
      ["capacity_gb", "Ёмкость, ГБ", "higher", "critical"],
      ["interface", "Интерфейс", "enum", "critical"],
      ["form_factor", "Форм-фактор", "enum", "critical"],
      ["recording", "Технология записи (CMR/SMR)", "enum", "critical"],
      ["purpose", "Назначение", "enum", "important"],
      ["rpm", "Скорость вращения, об/мин", "higher", "important"],
      ["cache_mb", "Кэш, МБ", "higher", "important"],
      ["sustained_mbps", "Макс. скорость передачи, МБ/с", "higher", "important"],
      ["workload_tb_year", "Рабочая нагрузка, ТБ/год", "higher", "important"]
    ]},
    monitor: { label: "Монитор", fields: [
      ["diagonal_in", "Диагональ, дюймы", "enum", "critical"],
      ["touch", "Сенсорный экран", ["Нет", "Да"], "critical"],
      ["video_inputs", "Видеовходы", "set", "critical"],
      ["resolution", "Разрешение", ["1280x1024", "1920x1080", "2560x1440", "3840x2160"], "important"],
      ["panel_type", "Тип матрицы", "enum", "important"],
      ["refresh_hz", "Частота обновления, Гц", "higher", "important"],
      ["usbc_pd_w", "USB-C: мощность зарядки, Вт", "higher", "important"],
      ["webcam", "Веб-камера", ["Нет", "Да"], "important"],
      ["lan", "LAN (RJ-45)", ["Нет", "Да"], "important"],
      ["speakers", "Встроенные колонки", ["Нет", "Да"], "important"],
      ["ergonomics", "Регулировки подставки", "set", "important"]
    ]},
    laptop: { label: "Ноутбук", fields: [
      ["diagonal_in", "Диагональ экрана, дюймы", "enum", "critical"],
      ["touch", "Сенсорный экран", ["Нет", "Да"], "critical"],
      ["cpu_tier", "Класс процессора (3/5/7/9)", "higher", "critical"],
      ["cpu_vendor", "Производитель процессора", "enum", "important"],
      ["ram_gb", "Оперативная память, ГБ", "higher", "important"],
      ["ram_type", "Тип памяти", "enum", "important"],
      ["ssd_gb", "SSD, ГБ", "higher", "important"],
      ["resolution", "Разрешение экрана", ["1366x768", "1920x1080", "1920x1200", "2560x1440", "2560x1600", "2880x1800", "3840x2160"], "important"],
      ["panel_type", "Тип матрицы", "enum", "important"],
      ["weight_kg", "Вес, кг", "lower", "important"],
      ["battery_wh", "Аккумулятор, Вт·ч", "higher", "important"],
      ["charger_w", "Блок питания, Вт", "higher", "important"],
      ["ports", "Порты", "set", "important"],
      ["wifi", "Wi-Fi", ["Wi-Fi 5", "Wi-Fi 6", "Wi-Fi 6E", "Wi-Fi 7"], "important"],
      ["camera", "Веб-камера", ["Нет", "HD 720p", "FHD 1080p"], "important"],
      ["fingerprint", "Сканер отпечатка", ["Нет", "Да"], "important"],
      ["keyboard", "Раскладка клавиатуры", "enum", "important"],
      ["os", "Операционная система", "enum", "important"]
    ]},
    camera: { label: "IP-камера", fields: [
      ["form_factor", "Тип корпуса", "enum", "critical"],
      ["placement", "Исполнение (уличная/внутренняя)", "enum", "critical"],
      ["resolution_mp", "Разрешение, Мп", "higher", "critical"],
      ["focal_mm", "Фокусное расстояние, мм", "enum", "critical"],
      ["poe", "Питание по PoE", ["Нет", "Да"], "critical"],
      ["ip_rating", "Степень защиты IP", ["IP54", "IP65", "IP66", "IP67", "IP68"], "important"],
      ["ir_range_m", "Дальность ИК-подсветки, м", "higher", "important"],
      ["mic", "Встроенный микрофон", ["Нет", "Да"], "important"],
      ["microsd", "Слот microSD", ["Нет", "Да"], "important"],
      ["illumination", "Подсветка", "set", "important"],
      ["codecs", "Кодеки видео", "set", "important"],
      ["dc12", "Питание DC 12 В", ["Нет", "Да"], "important"]
    ]},
    charger: { label: "Блок питания (USB-C)", fields: [
      ["output_connector", "Выходной разъём", "enum", "critical"],
      ["power_w", "Мощность, Вт", "higher", "critical"],
      ["usb_ports", "Количество USB-C портов", "higher", "important"],
      ["max_voltage_v", "Макс. выходное напряжение, В", "higher", "important"],
      ["pd_standard", "Стандарт USB PD", ["USB PD 2.0", "USB PD 3.0", "USB PD 3.1"], "important"]
    ]},
    memory: { label: "Оперативная память", fields: [
      ["generation", "Поколение DDR", "enum", "critical"],
      ["capacity_gb", "Ёмкость, ГБ", "higher", "important"],
      ["speed_mts", "Скорость, MT/s", "higher", "important"],
      ["ecc", "ECC", "enum", "critical"],
      ["registered", "Тип модуля", "enum", "critical"],
      ["form_factor", "Форм-фактор", "enum", "critical"],
      ["rank_org", "Ранги и организация (напр. 2Rx4)", "enum", "important"],
      ["voltage_v", "Напряжение, В", "enum", "important"]
    ]}
  };
  DEFINITIONS.storage = DEFINITIONS["storage:ssd"];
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
    if (direction === "lower" && typeof a === "number" && typeof b === "number") {   // меньше = лучше (напр. вес)
      if (a === b) return { state: "same", ratio: 1 };
      if (b < a) return { state: "better", ratio: 1 };
      return { state: "worse", ratio: b === 0 ? 1 : a / b, delta: round2(b - a), up: true };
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

  function recordTrust(rec) {
    if (rec.draft) return "unverified";
    const src = rec.sources || [];
    if (!src.length) return null;
    return src.some(x => x.kind === "manufacturer") ? "verified" : "unverified";
  }
  function recordsTrust(a, b) {
    const t = [recordTrust(a), recordTrust(b)].filter(Boolean);
    if (!t.length) return null;
    return t.includes("unverified") ? "unverified" : "verified";
  }

  function fail(text) {
    return { score: 0, coverage: { known: 0, total: 0 }, verdict: "no", verdictText: "Не подходит: " + text,
      summary: [{ type: "bad", text: text }], details: [{ type: "bad", text: text }] };
  }

  function compare(source, candidate, mode) {
    mode = mode || "balanced";
    if (!source || !candidate || source.category !== candidate.category) return fail("категории не совпадают, сравнение возможно только внутри одной категории.");
    if (source.category !== "network" && source.subtype && candidate.subtype !== source.subtype) return fail("разные подтипы (" + source.subtype + " и " + (candidate.subtype || "не указан") + ").");
    let def;
    if (source.category === "network") {
      const r = window.PARTFINDER_NETWORK_RULES.resolve(source, candidate);
      if (r.error) return fail(r.error);
      def = r.def;
    } else def = DEFINITIONS[source.category + (source.subtype ? ":" + source.subtype : "")] || DEFINITIONS[source.category];
    if (!def) return { score: 0, coverage: { known: 0, total: 0 }, verdict: "conditional", verdictText: "Алгоритм для этой категории ещё не подключён",
      summary: [], details: [{ type: "unknown", text: "Результаты для этой категории пока не рассчитываются." }] };

    const details = [], blocks = [], warns = [], unknownCritical = [], unknownImportant = [], betters = [];
    const blockKeys = [], warnKeys = [], unkKeys = [];
    let earned = 0, possible = 0, known = 0, curKey = null;
    const push = o => details.push(Object.assign({ key: curKey }, o));

    def.fields.forEach(([key, label, direction, importance]) => {
      curKey = key;
      const a = source.specs && source.specs[key], b = candidate.specs && candidate.specs[key];
      if (empty(a) || empty(b)) {
        push({ type: "unknown", text: label + ": нет данных — не засчитано как совпадение." });
        if (importance === "critical") { unknownCritical.push(label + " — нет данных"); unkKeys.push(key); } else unknownImportant.push(label);
        return;
      }
      const r = compareField(a, b, direction);
      const w = WEIGHT[importance] || 1;
      possible += w; known += 1; earned += w * r.ratio;
      const critical = importance === "critical";
      if (r.state === "same") { push({ type: "good", text: label + ": совпадает (" + fmt(b) + ")." }); return; }
      if (r.state === "better") { push({ type: "good", text: label + ": лучше исходного — " + fmt(b) + " вместо " + fmt(a) + "." }); betters.push(label); return; }
      let text, reason;
      if (r.state === "absent") { text = label + ": отсутствует у кандидата (у исходной — " + fmt(a) + ")."; reason = label + " — отсутствует"; }
      else if (r.state === "worse") {
        text = label + ": хуже исходного — " + fmt(b) + " вместо " + fmt(a) + (r.delta ? " (" + (r.up ? "+" : "−") + Math.abs(r.delta) + ")" : "") + ".";
        reason = label + (r.up ? " — выше исходного (хуже)" : " — ниже исходного");
      } else {
        text = label + ": не совпадает — исходная " + fmt(a) + ", кандидат " + fmt(b) + (r.missing ? " (нет: " + r.missing.join(", ") + ")" : "") + ".";
        reason = label + " — не совпадает";
      }
      const isBlock = critical && (r.state === "absent" || r.state === "mismatch" || (r.state === "worse" && mode === "strict"));
      push({ type: isBlock ? "bad" : "warn", text });
      (isBlock ? blocks : warns).push(reason); (isBlock ? blockKeys : warnKeys).push(key);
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
    const mainKey = verdict === "no" ? blockKeys[0] : verdict === "conditional" ? (blockKeys[0] || warnKeys[0] || unkKeys[0] || null) : null;
    blocks.forEach((t, i) => summary.push({ type: "bad", text: t, main: blockKeys[i] === mainKey }));
    warns.forEach((t, i) => summary.push({ type: "warn", text: t, main: warnKeys[i] === mainKey && !blockKeys.length }));
    unknownCritical.forEach((t, i) => summary.push({ type: "unknown", text: t, main: unkKeys[i] === mainKey && !blockKeys.length && !warnKeys.length }));
    if (mainKey) { const d = details.find(x => x.key === mainKey); if (d) d.main = true; }
    if (betters.length) summary.push({ type: "good", text: "Лучше исходного: " + betters.join("; ") });
    if (unknownImportant.length) summary.push({ type: "unknown", text: "Нет данных: " + unknownImportant.join("; ") });
    if (unknownImportant.length && (verdict === "full" || verdict === "improved")) verdictText += " · не все параметры известны";
    // доверие к данным и расхождения источников
    const conflicts = [];
    [source, candidate].forEach(rec => (rec.conflicts || []).forEach(c => {
      const f = def.fields.find(x => x[0] === c.key);
      if (f) { conflicts.push({ key: c.key, label: f[1], note: c.note, model: rec.model }); details.filter(d => d.key === c.key).forEach(d => { d.conflict = true; }); }
    }));
    const trust = conflicts.length ? "conflict" : recordsTrust(source, candidate);
    if (conflicts.length) verdictText += " · источники расходятся";
    return { score, coverage: { known, total: def.fields.length }, verdict, verdictText, summary, details, trust, conflicts };
  }

  function fieldLabels(item) {
    const def = item.category === "network" ? (window.PARTFINDER_NETWORK_SCHEMA || {})[item.subtype]
      : (DEFINITIONS[item.category + (item.subtype ? ":" + item.subtype : "")] || DEFINITIONS[item.category]);
    const m = {}; (def ? def.fields : []).forEach(f => { m[f[0]] = f[1]; }); return m;
  }
  function supported(category) { return category === "network" || !!DEFINITIONS[category] || Object.keys(DEFINITIONS).some(k => k.indexOf(category + ":") === 0); }
  window.PARTFINDER_COMPARE = { compare, fieldLabels, supported, definitions: DEFINITIONS, verdictRank: VERDICT_RANK };
})();
