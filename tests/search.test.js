// Запуск: node tests/search.test.js
global.window = {};
["catalog", "catalog-real", "network-schema", "network-rules", "compare", "search"].forEach(f => require("../js/" + f + ".js"));
const S = window.PARTFINDER_SEARCH, C = window.PARTFINDER_COMPARE, cat = window.PARTFINDER_CATALOG;
let fails = 0, total = 0;
function t(name, got, want) { total++; const ok = got === want; if (!ok) fails++; console.log((ok ? "OK   " : "FAIL ") + name + (ok ? "" : "  ожидали=" + want + " получили=" + got)); }
const find = (q, c) => S.search(q, c || "auto", cat);
const LONG = 'Lenovo ThinkBook 16 G8 IAL [21SKS05C00] (КЛАВ.РУС.ГРАВ.) Grey 16" {WUXGA IPS 300nits Ultra 7 255H/16GB(16x1)/512GB SSD/DOS/45Wh/PL-Bottom}';

let r = find("21SJ002AGQ"); t("парт целиком -> exact", r.kind + ":" + r.record.partNumber, "exact:21SJ002AGQ");
r = find("21sj002agq"); t("парт в нижнем регистре -> exact", r.kind, "exact");
r = find(" 21 SJ-002 AGQ "); t("парт с пробелами и дефисами -> exact", r.kind + ":" + r.record.partNumber, "exact:21SJ002AGQ");
r = find("21SJ002AGQ_RU"); t("суффикс _RU -> exact + вариант", r.kind === "exact" && r.suffix === "RU", true);
let v = S.applyVariant(r.record, r.suffix); t("_RU -> раскладка РУС", v.record.specs.keyboard, "РУС");
r = find("21SJ002AGQ_WIN11pro"); v = S.applyVariant(r.record, r.suffix); t("_WIN11pro -> ОС Windows 11 Pro", v.record.specs.os, "Windows 11 Pro");
t("вариант не портит исходную запись", cat.find(x => x.partNumber === "21SJ002AGQ").specs.os, "Без ОС");
v = S.applyVariant(cat.find(x => x.partNumber === "21SJ002AGQ"), "XYZ"); t("неизвестный суффикс -> ничего не применено", v.applied.length, 0);
r = find('Lenovo ThinkBook 14 G8 IAL [21SJ002AGQ] (КЛАВ.РУС.ГРАВ.) Arctic Grey 14" {WUXGA IPS Ultra 5 225U/16GB/512GB SSD/DOS}');
t("длинное название с парт-номером в скобках -> exact", r.kind + ":" + r.record.partNumber, "exact:21SJ002AGQ");
r = find("21SK"); t("неполный парт 21SK -> choose с TB16", r.kind === "choose" && r.matches.some(m => m.record.partNumber === "21SK0027GQ"), true);
r = find("21SK0028GQ"); t("похожий парт (1 символ) -> choose", r.kind === "choose" && r.matches[0].record.partNumber === "21SK0027GQ", true);
r = find("snr-s2989g-48tx"); t("точное имя важнее префикса -> exact 48TX", r.kind + ":" + r.record.model, "exact:SNR-S2989G-48TX");
r = find("SNR S2989G 48TX POE"); t("название с пробелами -> exact 48TX-POE", r.kind + ":" + r.record.model, "exact:SNR-S2989G-48TX-POE");
r = find("S2989G"); t("общая часть серии -> choose нескольких", r.kind === "choose" && r.matches.length >= 3, true);
r = find("Seagate SkyHawk ST8000VX009"); t("название + парт -> exact", r.kind + ":" + r.record.partNumber, "exact:ST8000VX009");
r = find("MNF82Z/A"); t("парт со слешем -> exact", r.kind, "exact");
r = find("DS-I250M(B)"); t("модель в скобках -> exact (не путает (C))", r.kind + ":" + r.record.model, "exact:DS-I250M(B)");
r = find("21SJ002AGQ", "monitor"); t("фильтр категории учитывается -> none", r.kind, "none");
r = find("21SKS05C00"); t("парта нет в базе -> none", r.kind, "none");
r = find("21SKS05C00_RU"); t("парта с суффиксом нет в базе -> none", r.kind, "none");
r = find(""); t("пустой запрос -> none", r.kind, "none");
// Черновик ноутбука (пример пользователя)
r = find(LONG); t("полное название из магазина -> draft", r.kind, "draft");
const d = r.draft.specs;
t("draft: парт-номер из скобок", r.draft.partNumber, "21SKS05C00");
t("draft: бренд и семейство", r.draft.brand + "|" + r.draft.model, "Lenovo|ThinkBook 16 G8 IAL");
t("draft: диагональ 16", d.diagonal_in, 16); t("draft: класс процессора 7", d.cpu_tier, 7); t("draft: вендор Intel", d.cpu_vendor, "Intel");
t("draft: ОЗУ 16", d.ram_gb, 16); t("draft: SSD 512", d.ssd_gb, 512); t("draft: батарея 45", d.battery_wh, 45);
t("draft: разрешение WUXGA", d.resolution, "1920x1200"); t("draft: матрица IPS", d.panel_type, "IPS");
t("draft: ОС без ОС (DOS)", d.os, "Без ОС"); t("draft: раскладка РУС", d.keyboard, "РУС"); t("draft: сенсор допущен как Нет", d.touch + "/" + r.assumed.length, "Нет/1");
const cmp = C.compare(r.draft, cat.find(x => x.partNumber === "21SK0027GQ"));
t("draft -> TB16 (Ultra 5 вместо Ultra 7): условный, ориентировочный", cmp.verdict + ":" + cmp.trust, "conditional:unverified");
t("draft -> TB14 (другая диагональ): не подходит", C.compare(r.draft, cat.find(x => x.partNumber === "21SJ002AGQ")).verdict, "no");
r = find("Lenovo ThinkBook 16 G8 IAL Ultra 7 255H/16GB/512GB"); t("краткое название без парта -> draft", r.kind + ":" + r.draft.partNumber + ":" + r.draft.model, "draft:—:ThinkBook 16 G8 IAL");
t("краткое название: в списке «похожих» есть TB16", r.matches.some(m => m.record.partNumber === "21SK0027GQ"), true);
r = find("Seagate SkyHawk 8 ТБ"); t("название без парта (HDD) -> choose или exact с SkyHawk", (r.kind === "choose" || r.kind === "exact") && (r.matches.length ? r.matches : [{ record: r.record }]).some(m => m.record.partNumber === "ST8000VX009"), true);
t("мусорный запрос -> none", find("qwerty asdfgh").kind, "none");
console.log("\n" + (total - fails) + " / " + total + " тестов поиска пройдено");
process.exit(fails ? 1 : 0);
