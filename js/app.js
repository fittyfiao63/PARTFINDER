(function () {
  const form = document.getElementById("search-form");
  const input = document.getElementById("model-input");
  const categorySelect = document.getElementById("category-select");
  const modeSelect = document.getElementById("mode-select");
  const resultsSection = document.getElementById("results-section");
  const resultsList = document.getElementById("results-list");
  const resultsCaption = document.getElementById("results-caption");
  const resultCount = document.getElementById("result-count");
  const sourceSummary = document.getElementById("source-summary");

  const labels = {
    network: "Сетевое оборудование", storage: "SSD / HDD", memory: "Оперативная память",
    server: "Серверы", cpu: "Процессоры", computer: "ПК и ноутбуки",
    peripheral: "Периферия", ups: "ИБП и питание", other: "Другое IT-оборудование"
  };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  function findSource(query, category) {
    const catalog = window.PARTFINDER_CATALOG || [];
    const normalized = query.toLowerCase();
    return catalog.find(item =>
      (category === "auto" || item.category === category) &&
      (item.partNumber.toLowerCase() === normalized || item.model.toLowerCase() === normalized)
    );
  }

  function renderCandidate(candidate, result) {
    const specs = Object.entries(candidate.specs).slice(0, 6).map(([key, value]) =>
      `<div class="spec"><span>${escapeHtml(key.replaceAll("_", " "))}</span><strong>${escapeHtml(value)}</strong></div>`
    ).join("");
    const details = result.details.map(item =>
      `<li class="${item.type === "good" ? "good" : ""}">${escapeHtml(item.text)}</li>`
    ).join("");
    return `
      <article class="candidate">
        <div class="candidate-top">
          <div>
            <h3>${escapeHtml(candidate.brand)} · ${escapeHtml(candidate.model)}</h3>
            <div class="part-number">Парт-номер: ${escapeHtml(candidate.partNumber)}</div>
            <div class="verdict ${result.verdict}">${escapeHtml(result.verdictText)}</div>
          </div>
          <div class="score">${result.score}%<small>оценка совпадения</small></div>
        </div>
        <p class="muted">${escapeHtml(candidate.description)}</p>
        <div class="spec-grid">${specs}</div>
        <ul class="diff-list">${details}</ul>
      </article>`;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const query = input.value.trim();
    const selectedCategory = categorySelect.value;
    const mode = modeSelect.value;
    if (!query) return;

    const source = findSource(query, selectedCategory);
    resultsSection.hidden = false;
    resultsList.innerHTML = "";

    if (!source) {
      resultsCaption.textContent = `Запрос: ${query}`;
      resultCount.textContent = "0 результатов";
      sourceSummary.textContent = "В тестовом каталоге такой модели нет. Реальный поиск по внешним источникам пока не подключён. Следующий этап — добавить проверенные каталоги и API.";
      resultsList.innerHTML = `<article class="candidate"><h3>Модель не найдена в тестовом каталоге</h3><p class="muted">Это не означает, что модели не существует. Сейчас поиск выполняется только по небольшому демонстрационному набору данных.</p></article>`;
      resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    const candidates = (window.PARTFINDER_CATALOG || [])
      .filter(item => item.id !== source.id && item.category === source.category)
      .map(item => ({ item, result: window.PARTFINDER_COMPARE.compare(source, item, mode) }))
      .sort((a, b) => b.result.score - a.result.score);

    resultsCaption.textContent = `${source.brand} ${source.model} · ${labels[source.category] || source.category}`;
    resultCount.textContent = `${candidates.length} кандидата`;
    sourceSummary.textContent = `Тестовый режим: сравнение выполнено по демонстрационным данным. Оценка не является подтверждением взаимозаменяемости. Исходный парт-номер: ${source.partNumber}.`;
    resultsList.innerHTML = candidates.length
      ? candidates.map(({ item, result }) => renderCandidate(item, result)).join("")
      : `<article class="candidate"><h3>Нет кандидатов</h3><p class="muted">В демонстрационном каталоге пока нет других моделей этой категории.</p></article>`;
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();
