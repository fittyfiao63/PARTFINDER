/* PARTFINDER 0.3: сетевое оборудование — выбор схемы подтипа для единого движка сравнения. */
(function () {
  const schema = window.PARTFINDER_NETWORK_SCHEMA || {};
  function resolve(source, candidate) {
    const subtype = source.subtype;
    const def = schema[subtype];
    if (!def) return { error: "Подтип сетевого оборудования не поддерживается: " + (subtype || "не указан") + "." };
    if (candidate.subtype !== subtype) return { error: "Нельзя сравнивать разные подтипы: " + subtype + " и " + (candidate.subtype || "не указан") + "." };
    return { def, subtype };
  }
  window.PARTFINDER_NETWORK_RULES = { resolve };
})();
