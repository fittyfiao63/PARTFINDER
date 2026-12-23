/* Загрузчик ядра PARTFINDER для Node.js (бот, скрипты, тесты).
   Файлы из js/ написаны для браузера (используют window). Здесь они выполняются в изолированном контексте,
   поэтому глобальное окружение не засоряется, и можно создать несколько независимых экземпляров. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const FILES = ["catalog", "catalog-real", "network-schema", "network-rules", "compare", "search", "analyze"];

function loadCore(jsDir) {
  const dir = jsDir || path.join(__dirname, "..", "js");
  const ctx = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  FILES.forEach(name => {
    const file = path.join(dir, name + ".js");
    vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: file });
  });
  return {
    catalog: ctx.PARTFINDER_CATALOG,
    compare: ctx.PARTFINDER_COMPARE,
    search: ctx.PARTFINDER_SEARCH,
    analyze: ctx.PARTFINDER_ANALYZE,
    /** Запрос -> структурированный результат (без DOM). */
    run(query, opts) {
      const o = opts || {};
      return ctx.PARTFINDER_ANALYZE.run(query, o.category || "auto", o.mode || "balanced", ctx.PARTFINDER_CATALOG);
    },
    /** Выбор модели из списка. */
    pick(id, suffix, opts) {
      const o = opts || {};
      return ctx.PARTFINDER_ANALYZE.pick(id, suffix || "", o.mode || "balanced", ctx.PARTFINDER_CATALOG);
    }
  };
}

module.exports = { loadCore, FILES };
