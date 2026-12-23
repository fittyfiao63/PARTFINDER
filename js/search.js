/* PARTFINDER 0.11: умный поиск. Слои: парт-номер (в т.ч. с суффиксом и внутри длинного названия)
   -> точное имя -> черновик ноутбука из названия -> неполный ввод / похожий номер / поиск по словам. */
(function () {
  const STOP = new Set(["и", "в", "на", "для", "с", "the", "a", "of", "купить", "цена", "ноутбук"]);
  const BRANDS = ["Lenovo", "HP", "Dell", "ASUS", "Acer", "MSI", "Apple", "Huawei", "Honor", "Samsung", "Gigabyte", "Irbis"];
  const norm = s => String(s || "").toLowerCase().replace(/ё/g, "е");
  const compact = s => norm(s).replace(/[^a-z0-9а-я]/g, "");
  const words = s => norm(s).split(/[^a-z0-9а-я]+/).filter(Boolean);

  function nameKeys(r) {
    const k = new Set();
    [r.partNumber, r.model].concat(r.aliases || []).forEach(v => { if (v) { k.add(compact(v)); k.add(compact(String(v).split("_")[0])); } });
    if (r.brand && r.model) k.add(compact(r.brand + " " + r.model));
    return k;
  }
  function partKeys(r) {
    const k = new Set();
    [r.partNumber, r.model].forEach(v => { if (v) { k.add(compact(v)); k.add(compact(String(v).split("_")[0])); } });
    return k;
  }
  function partTokens(q) {
    const out = [], seen = new Set();
    const add = raw => {
      const t = raw.trim(); if (!t) return;
      const i = t.indexOf("_"), base = compact(i >= 0 ? t.slice(0, i) : t), suffix = i >= 0 ? t.slice(i + 1) : "";
      if (base.length < 5 || !/[0-9]/.test(base) || !/[a-zа-я]/.test(base)) return;
      const key = base + "|" + suffix; if (seen.has(key)) return; seen.add(key);
      out.push({ raw: t, base, suffix });
    };
    (q.match(/\[([^\]]+)\]/g) || []).forEach(m => add(m.slice(1, -1)));
    q.split(/[\s,;]+/).forEach(add);
    q.split(/[\s,;\/]+/).forEach(add);
    return out;
  }
  function hamming(a, b) { if (a.length !== b.length) return 99; let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; }

  /* Вариант комплектации по суффиксу: _RU, _WIN11pro ... */
  function applyVariant(record, suffix) {
    if (!suffix) return { record, applied: [] };
    const c = JSON.parse(JSON.stringify(record)); c.specs = c.specs || {}; const applied = [], s = norm(suffix);
    if (record.category === "laptop") {
      if (/win(dows)?\s*11\s*pro|w11p/.test(s)) { c.specs.os = "Windows 11 Pro"; applied.push("ОС: Windows 11 Pro"); }
      else if (/win(dows)?\s*11\s*h(ome)?/.test(s)) { c.specs.os = "Windows 11 Home"; applied.push("ОС: Windows 11 Home"); }
      if (s.split(/[^a-z]+/).includes("ru")) { c.specs.keyboard = "РУС"; applied.push("Раскладка: РУС"); }
    }
    c.partNumber = record.partNumber + "_" + suffix; c.variant = { suffix, applied };
    return { record: c, applied };
  }

  /* Черновик ноутбука из длинного названия */
  function parseLaptop(q) {
    const t = q.replace(/\s+/g, " ");
    const cpuM = t.match(/Ultra\s*([3579])\s*(\d{3}[A-Z]{0,2})|Ryzen\s*(?:AI\s*)?([3579])\s*(?:PRO\s*)?(\d{3,5}[A-Z]{0,2})|Core\s*i([3579])[-\s]?(\d{4,5}[A-Z]{0,2})|\bi([3579])-(\d{4,5}[A-Z]{0,2})/i);
    if (!cpuM) return null;
    const tier = +(cpuM[1] || cpuM[3] || cpuM[5] || cpuM[7]), vendor = /ryzen/i.test(cpuM[0]) ? "AMD" : "Intel";
    const specs = { cpu_tier: tier, cpu_vendor: vendor }, recognized = ["Процессор: " + vendor + " класса " + tier + " (" + cpuM[0] + ")"], assumed = [];
    const toGb = (n, u) => /t/i.test(u) ? n * 1024 : n;
    const ssdM = t.match(/(\d{1,4})\s*(GB|ГБ|TB|ТБ)\s*(?:SSD|NVMe|M\.2)/i);
    if (ssdM) { specs.ssd_gb = toGb(+ssdM[1], ssdM[2]); recognized.push("SSD: " + specs.ssd_gb + " ГБ"); }
    const ramM = [...t.matchAll(/(\d{1,3})\s*(?:GB|ГБ)\b(?!\s*(?:SSD|NVMe|M\.2|HDD))/ig)].find(m => +m[1] <= 128);
    if (ramM) { specs.ram_gb = +ramM[1]; recognized.push("ОЗУ: " + specs.ram_gb + " ГБ"); }
    if (!ramM && !ssdM) return null;
    const dM = t.match(/(\d{2}(?:[.,]\d)?)\s*(?:"|”|″|''|дюйм|inch)/i) || t.match(/(?:ThinkBook|ThinkPad|IdeaPad|ProBook|Vivobook|ExpertBook|Latitude|Aspire|Swift)\s*[A-Z]?\s*(1[3-7])\b/i);
    if (dM) { specs.diagonal_in = parseFloat(dM[1].replace(",", ".")); recognized.push("Диагональ: " + specs.diagonal_in + "\""); }
    const rM = t.match(/(\d{3,4})\s*[x×х]\s*(\d{3,4})/i);
    const resMap = [[/WUXGA/i, "1920x1200"], [/WQXGA/i, "2560x1600"], [/2\.8K/i, "2880x1800"], [/\bQHD\b|2\.5K/i, "2560x1440"], [/\bFHD\b|Full\s*HD/i, "1920x1080"], [/\bUHD\b|\b4K\b/i, "3840x2160"]];
    if (rM) specs.resolution = rM[1] + "x" + rM[2]; else { const m = resMap.find(x => x[0].test(t)); if (m) specs.resolution = m[1]; }
    if (specs.resolution) recognized.push("Разрешение: " + specs.resolution);
    const pM = t.match(/\b(IPS|OLED|VA|TN)\b/i); if (pM) { specs.panel_type = pM[1].toUpperCase(); recognized.push("Матрица: " + specs.panel_type); }
    const bM = t.match(/(\d{2,3})\s*Wh/i); if (bM) { specs.battery_wh = +bM[1]; recognized.push("Аккумулятор: " + bM[1] + " Вт·ч"); }
    if (/\b(DOS|FreeDOS|No\s*OS)\b|без\s*ОС/i.test(t)) { specs.os = "Без ОС"; recognized.push("ОС: без ОС"); }
    else { const oM = t.match(/Win(?:dows)?\s*11\s*(Pro|Home)/i); if (oM) { specs.os = "Windows 11 " + oM[1][0].toUpperCase() + oM[1].slice(1).toLowerCase(); recognized.push("ОС: " + specs.os); } }
    if (/КЛАВ\.?\s*РУС|РУС\.?\s*ГРАВ|RU\s*KB/i.test(t)) { specs.keyboard = "РУС"; recognized.push("Раскладка: РУС"); }
    else if (/КЛАВ\.?\s*(АНГЛ|ENG|US)|ENG\s*KB/i.test(t)) { specs.keyboard = "ENG"; recognized.push("Раскладка: ENG"); }
    if (/touch|сенсор/i.test(t)) { specs.touch = "Да"; recognized.push("Сенсорный экран: да"); }
    else { specs.touch = "Нет"; assumed.push("Сенсорный экран: нет (в названии не указан)"); }
    const brand = BRANDS.find(b => new RegExp("^\\s*" + b + "\\b", "i").test(t)) || "";
    let end = t.length;
    [t.indexOf("["), t.indexOf("{"), t.indexOf("("), cpuM.index].forEach(i => { if (i > 0 && i < end) end = i; });
    const family = t.slice(brand ? brand.length : 0, end).replace(/\s+/g, " ").trim();
    const br = (t.match(/\[([^\]]+)\]/) || [])[1];
    const part = br ? br.split("_")[0].trim() : "";
    return { draft: { id: "draft", category: "laptop", draft: true, brand: brand || "—", model: family || "Ноутбук", partNumber: part || "—",
      description: "Черновик: характеристики распознаны из введённого названия, в каталоге модели нет.", specs, sources: [] }, recognized, assumed };
  }

  function search(query, category, catalog) {
    const q = String(query || "").trim();
    const pool = (catalog || []).filter(r => !category || category === "auto" || r.category === category);
    const res = { kind: "none", record: null, suffix: "", matches: [], draft: null, notes: [], tokens: [] };
    if (!q) return res;
    const whole = compact(q);
    // 1) парт-номера: целиком, с суффиксом, внутри длинного названия
    const hits = new Map();
    pool.forEach(r => { if (whole.length >= 4 && partKeys(r).has(whole)) hits.set(r.id, { record: r, suffix: "", how: "точное совпадение" }); });
    const tokens = partTokens(q); res.tokens = tokens.map(x => x.raw);
    tokens.forEach(tok => pool.forEach(r => {
      if (partKeys(r).has(tok.base) && (!hits.has(r.id) || (tok.suffix && !hits.get(r.id).suffix)))
        hits.set(r.id, { record: r, suffix: tok.suffix, how: tok.suffix ? "парт-номер с суффиксом _" + tok.suffix : (q.length > tok.raw.length + 3 ? "парт-номер найден в названии" : "точное совпадение") });
    }));
    if (hits.size === 1) { const h = [...hits.values()][0]; res.kind = "exact"; res.record = h.record; res.suffix = h.suffix; res.notes.push(h.how); return res; }
    if (hits.size > 1) { res.kind = "choose"; res.matches = [...hits.values()].map(h => ({ record: h.record, reason: "совпал парт-номер", suffix: h.suffix })); return res; }
    // 2) точное имя / алиас
    const byName = pool.filter(r => whole.length >= 5 && nameKeys(r).has(whole));
    if (byName.length === 1) { res.kind = "exact"; res.record = byName[0]; res.notes.push("точное совпадение названия"); return res; }
    if (byName.length > 1) { res.kind = "choose"; res.matches = byName.map(r => ({ record: r, reason: "совпало название" })); return res; }
    // 3) похожие / неполные / по словам (для списка выбора и подсказок)
    const matches = [], seen = new Set();
    const addM = (r, reason, w) => { if (!seen.has(r.id)) { seen.add(r.id); matches.push({ record: r, reason, w }); } };
    if (whole.length >= 4) pool.forEach(r => { if ([...partKeys(r)].some(k => k.startsWith(whole))) addM(r, "начало парт-номера или модели", 3); });
    if (whole.length >= 6) pool.forEach(r => { if ([...partKeys(r)].some(k => k.includes(whole))) addM(r, "часть парт-номера", 2.5); });
    tokens.forEach(tok => pool.forEach(r => { [...partKeys(r)].forEach(k => { if (tok.base.length >= 8 && hamming(tok.base, k) <= 2 && tok.base !== k) addM(r, "похожий парт-номер (отличается " + hamming(tok.base, k) + " зн.)", 2 - 0.1 * hamming(tok.base, k)); }); }));
    const qw = words(q).filter(w => w.length > 1 && !STOP.has(w));
    if (qw.length >= 2) pool.forEach(r => {
      const text = new Set(words([r.brand, r.model, r.partNumber, r.description].concat(r.aliases || []).join(" ")));
      const m = qw.filter(w => text.has(w) || [...text].some(x => x.length > 3 && w.length > 3 && (x.startsWith(w) || w.startsWith(x)))).length;
      const cov = m / qw.length;
      if (m >= 2 && cov >= 0.5) addM(r, "совпадение по названию: " + Math.round(cov * 100) + "%", cov);
      if (cov === 1 && m >= 2) r._full = true;
    });
    // 4) черновик ноутбука из названия (приоритет над нечётким поиском)
    if (!category || category === "auto" || category === "laptop") {
      const p = parseLaptop(q);
      if (p) { res.kind = "draft"; res.draft = p.draft; res.recognized = p.recognized; res.assumed = p.assumed; res.matches = matches.sort((a, b) => b.w - a.w).slice(0, 6); return res; }
    }
    matches.sort((a, b) => b.w - a.w);
    if (matches.length === 1 && matches[0].record._full) { res.kind = "exact"; res.record = matches[0].record; res.notes.push("единственное совпадение по названию"); return res; }
    if (matches.length) { res.kind = "choose"; res.matches = matches.slice(0, 10); return res; }
    return res;
  }
  window.PARTFINDER_SEARCH = { search, applyVariant, parseLaptop, compact };
})();
