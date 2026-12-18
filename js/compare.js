(function () {
  const DEFINITIONS = {
    network: {
      label: "Сетевое оборудование",
      fields: [
        ["ports_rj45", "RJ45-порты", "critical"],
        ["ports_sfp", "SFP-порты", "important"],
        ["port_speed", "Скорость портов", "critical"],
        ["poe", "PoE", "critical"],
        ["poe_budget_w", "PoE-бюджет, Вт", "important"],
        ["layer", "Уровень управления", "important"],
        ["switching_capacity_gbps", "Коммутационная ёмкость, Гбит/с", "important"]
      ]
    },
    storage: {
      label: "SSD / HDD",
      fields: [
        ["capacity_gb", "Ёмкость, ГБ", "critical"],
        ["interface", "Интерфейс", "critical"],
        ["form_factor", "Форм-фактор", "critical"],
        ["read_mbps", "Чтение, МБ/с", "important"],
        ["write_mbps", "Запись, МБ/с", "important"],
        ["nand", "Тип памяти NAND", "important"],
        ["tbw", "Ресурс TBW", "important"]
      ]
    },
    memory: {
      label: "Оперативная память",
      fields: [
        ["generation", "Поколение DDR", "critical"],
        ["capacity_gb", "Ёмкость, ГБ", "important"],
        ["speed_mts", "Скорость, MT/s", "important"],
        ["ecc", "ECC", "critical"],
        ["registered", "Тип модуля", "critical"],
        ["form_factor", "Форм-фактор", "critical"]
      ]
    }
  };

  function compare(source, candidate, mode) {
    const definition = DEFINITIONS[source.category];
    if (!definition || candidate.category !== source.category) {
      return { score: 0, verdict: "no", verdictText: "Категории не совпадают", details: ["Сравнение по этой категории ещё не настроено."] };
    }

    let earned = 0;
    let possible = 0;
    let criticalMismatch = false;
    const details = [];

    definition.fields.forEach(([key, label, importance]) => {
      const a = source.specs[key];
      const b = candidate.specs[key];
      if (a === undefined || b === undefined || a === null || b === null) {
        details.push({ type: "unknown", text: `${label}: недостаточно данных для сравнения.` });
        return;
      }

      const weight = importance === "critical" ? 3 : 1;
      possible += weight;
      let ratio = 0;
      let match = false;

      if (typeof a === "number" && typeof b === "number") {
        if (a === b) { ratio = 1; match = true; }
        else {
          const larger = Math.max(Math.abs(a), Math.abs(b), 1);
          const smaller = Math.min(Math.abs(a), Math.abs(b));
          ratio = smaller / larger;
          match = ratio >= (mode === "strict" ? 0.98 : 0.85);
          if (mode === "flexible" && ratio >= 0.7) match = true;
        }
      } else {
        match = String(a).toLowerCase() === String(b).toLowerCase();
        ratio = match ? 1 : 0;
      }

      earned += weight * ratio;
      if (!match) {
        if (importance === "critical") criticalMismatch = true;
        details.push({ type: importance === "critical" ? "bad" : "warn", text: `${label}: исходная модель — ${a}; кандидат — ${b}.` });
      } else {
        details.push({ type: "good", text: `${label}: совпадает (${a}).` });
      }
    });

    const score = possible ? Math.round((earned / possible) * 100) : 0;
    let verdict = "conditional";
    let verdictText = "Условный аналог";
    if (criticalMismatch && mode !== "flexible") {
      verdict = "no";
      verdictText = "Есть критическое отличие";
    } else if (score >= 95 && !criticalMismatch) {
      verdict = "full";
      verdictText = "Высокое соответствие по известным параметрам";
    }
    return { score, verdict, verdictText, details };
  }

  window.PARTFINDER_COMPARE = { compare, definitions: DEFINITIONS };
})();
