/* PARTFINDER 0.12: общая логика «запрос -> результат», без DOM. Используется сайтом и (дальше) Telegram-ботом.
   run()  — поиск и подбор аналогов по строке запроса.
   pick() — подбор аналогов для модели, выбранной из списка. */
(function () {
  const LABELS = { network: "Сетевое оборудование", storage: "SSD / HDD", memory: "Оперативная память", monitor: "Мониторы", laptop: "Ноутбуки", camera: "IP-камеры", charger: "Блоки питания" };
  function plural(n) {
    const m10 = n % 10, m100 = n % 100;
    return n + (m10 === 1 && m100 !== 11 ? " кандидат" : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? " кандидата" : " кандидатов"));
  }
  function summaryFor(source, extra) {
    let t;
    if (source.demo) t = "Тестовый режим: используются только демонстрационные данные. Оценка не подтверждает фактическую совместимость.";
    else if (source.draft) t = "Черновик из введённого названия (модели нет в каталоге). Сравнение ориентировочное: проверьте распознанные параметры.";
    else t = "Реальные записи из открытых источников. Тип источника указан в каждой карточке: данные продавца не подтверждены производителем.";
    t += " Исходный парт-номер: " + source.partNumber + (source.demo || source.draft ? "." : ". Проверено: " + (source.verified || "дата не указана") + ".");
    if (source.variant && source.variant.applied.length) t += " Вариант комплектации «_" + source.variant.suffix + "» учтён: " + source.variant.applied.join("; ") + ".";
    else if (source.variant) t += " Суффикс «_" + source.variant.suffix + "» не распознан, сравнение выполнено по базовой модели.";
    if (extra) t += " " + extra;
    return t;
  }
  function forSource(source, mode, catalog, extra) {
    const C = window.PARTFINDER_COMPARE;
    if (!C.supported(source.category)) {
      return { kind: "result", unsupported: true, source, caption: source.model, countText: "0 результатов", candidates: [],
        summary: "Для этой категории алгоритм пока не подключён. Система не будет выдавать фиктивные аналоги." };
    }
    const candidates = catalog.filter(x => x.id !== source.id && x.category === source.category && !!x.demo === !!source.demo && (!source.subtype || x.subtype === source.subtype))
      .map(item => ({ item, result: C.compare(source, item, mode) }))
      .sort((a, b) => (C.verdictRank[a.result.verdict] - C.verdictRank[b.result.verdict]) || (b.result.score - a.result.score));
    return { kind: "result", source, candidates, caption: (source.brand || "") + " " + source.model + " · " + (LABELS[source.category] || source.category),
      countText: plural(candidates.length), summary: summaryFor(source, extra) };
  }
  function run(query, category, mode, catalog) {
    const q = String(query || "").trim();
    const S = window.PARTFINDER_SEARCH, res = S.search(q, category, catalog);
    if (res.kind === "exact") {
      const v = S.applyVariant(res.record, res.suffix);
      return forSource(v.record, mode, catalog, res.notes.length ? "Найдено: " + res.notes.join(", ") + "." : "");
    }
    if (res.kind === "choose") {
      const n = res.matches.length;
      return { kind: "choose", caption: "Запрос: " + q, countText: n + (n === 1 ? " вариант" : " вариантов"), choices: res.matches,
        summary: "Точного совпадения нет или найдено несколько. Выберите нужную модель: система не угадывает за вас." };
    }
    if (res.kind === "draft") {
      const a = forSource(res.draft, mode, catalog, "Распознано: " + res.recognized.join("; ") + "." + (res.assumed.length ? " Допущено: " + res.assumed.join("; ") + "." : ""));
      a.kind = "draft"; a.recognized = res.recognized; a.assumed = res.assumed; a.alternatives = res.matches; return a;
    }
    return { kind: "none", caption: "Запрос: " + q, countText: "0 результатов", tokens: res.tokens,
      summary: "Модель не найдена в каталоге. Внешний поиск и реальные источники ещё не подключены." };
  }
  function pick(id, suffix, mode, catalog) {
    const r = catalog.find(x => x.id === id); if (!r) return null;
    const v = window.PARTFINDER_SEARCH.applyVariant(r, suffix || "");
    return forSource(v.record, mode, catalog, "");
  }
  window.PARTFINDER_ANALYZE = { run, pick, LABELS, plural };
})();
