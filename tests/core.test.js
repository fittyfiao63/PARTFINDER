// Запуск: node tests/core.test.js  (проверяет загрузчик ядра для Node и общий модуль analyze)
const { loadCore, FILES } = require("../core");
let fails = 0, total = 0;
function t(name, got, want) { total++; const ok = got === want; if (!ok) fails++; console.log((ok ? "OK   " : "FAIL ") + name + (ok ? "" : "  ожидали=" + want + " получили=" + got)); }

const core = loadCore();
t("ядро загружено: каталог не пуст", core.catalog.length > 20, true);
t("глобальное окружение не засорено", typeof global.window === "undefined" && typeof global.PARTFINDER_CATALOG === "undefined", true);
t("файлы ядра перечислены", FILES.length, 7);

let a = core.run("SNR-S2989G-48TX-POE");
t("run: точный парт -> result", a.kind, "result");
t("run: 3 кандидата", a.candidates.length, 3);
t("run: первый — условный аналог 24TX-POE", a.candidates[0].item.model + ":" + a.candidates[0].result.verdict, "SNR-S2989G-24TX-POE:conditional");
t("run: подпись и счётчик", a.caption + "|" + a.countText, "SNR SNR-S2989G-48TX-POE · Сетевое оборудование|3 кандидата");
t("run: доверие производителя", a.candidates[0].result.trust, "verified");

a = core.run("21SK");
t("run: неполный ввод -> choose", a.kind + ":" + a.choices.length, "choose:1");
const ch = a.choices[0];
a = core.pick(ch.record.id, ch.suffix);
t("pick: выбранная модель -> result", a.kind + ":" + a.source.partNumber, "result:21SK0027GQ");

a = core.run("21SJ002AGQ_WIN11pro");
t("run: суффикс применён к источнику", a.source.specs.os + "|" + a.source.variant.suffix, "Windows 11 Pro|WIN11pro");

a = core.run('Lenovo ThinkBook 16 G8 IAL [21SKS05C00] (КЛАВ.РУС.ГРАВ.) Grey 16" {WUXGA IPS 300nits Ultra 7 255H/16GB(16x1)/512GB SSD/DOS/45Wh}');
t("run: длинное название -> draft с аналогами", a.kind === "draft" && a.candidates.length > 0 && a.recognized.length >= 8, true);
a = core.run("21SKS05C00_RU"); t("run: нет в базе -> none", a.kind, "none");
a = core.run("21SJ002AGQ", { category: "monitor" }); t("run: фильтр категории", a.kind, "none");
a = core.run("ST8000VX009", { mode: "strict" }); t("run: строгий режим работает", a.candidates.every(c => c.result.verdict !== "full"), true);
t("pick: неизвестный id -> null", core.pick("нет-такого", ""), null);

const core2 = loadCore(); core2.catalog.push({ id: "x" });
t("экземпляры изолированы друг от друга", loadCore().catalog.length === core.catalog.length, true);
t("run возвращает чистые данные (JSON-сериализуемо)", (function () { try { JSON.stringify(core.run("SNR-S2989G-48TX-POE")); return true; } catch (e) { return false; } })(), true);

console.log("\n" + (total - fails) + " / " + total + " тестов ядра пройдено");
process.exit(fails ? 1 : 0);
