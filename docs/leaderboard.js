"use strict";

window.installEgoLeaderboard = function (results, ui) {
  const { byId, el, control, choice, choose, option, format } = ui;
  const { models, metricDetails } = results;
  const groups = ["Semantic", "Spatial", "Temporal"];
  const overall = { id: "overall", name: "Overall score", group: "Overall" };
  const metrics = [overall, ...metricDetails];
  const indexes = new Map(metricDetails.map((m, i) => [m.id, i]));
  const marks = {
    OpenAI: "gpt",
    Anthropic: "claude",
    MiniMax: "minimax",
    "Z.ai": "glm",
    DeepSeek: "deepseek",
    "Google DeepMind": "gemini",
  };
  const tabs = byId("board-tabs");
  const views = byId("board-views");
  const search = byId("model-search");
  const metricPicks = byId("board-metrics");
  const area = byId("board-content");
  let group = "Overall";
  let mode = "Table";
  let metric = overall;
  let ascending = false;

  function score(model, id) {
    return id === "overall" ? model.overall : model.scores[indexes.get(id)];
  }
  const highest = new Map(
    metrics.map((m) => [
      m.id,
      Math.max(...models.map((model) => score(model, m.id))),
    ]),
  );
  const compact = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
  function columns() {
    if (group === "Overall") return [overall];
    if (group === "All tasks") return metrics;
    return metricDetails.filter((m) => m.group === group);
  }
  function logo(model) {
    const img = el("img", "model-logo");
    img.src = "media/models/" + marks[model.group] + ".png";
    img.alt = "";
    img.width = img.height = 23;
    return img;
  }
  function modelName(model) {
    const item = control("", "board-model", () => openComparison(model.name));
    item.setAttribute(
      "aria-label",
      "Compare " + model.name + " with another model",
    );
    const name = el("span", "model-identity");
    name.append(
      el("span", "model-title", model.name),
      el("small", null, model.group),
    );
    item.append(logo(model), name);
    return item;
  }
  function fillBar(value, className) {
    const track = el("span", className);
    track.setAttribute("aria-hidden", "true");
    const fill = el("span");
    fill.style.width = value + "%";
    track.append(fill);
    return track;
  }
  function taskProfile(model) {
    const cell = el("td", "profile-col");
    const profile = el("div", "task-profile");
    for (const category of groups) {
      const section = control(
        "",
        "profile-section " + category.toLowerCase(),
        () => {
          selectGroup(category);
          tabs
            .querySelector('[aria-pressed="true"]')
            .focus({ preventScroll: true });
        },
      );
      section.setAttribute(
        "aria-label",
        "Explore " + category.toLowerCase() + " scores",
      );
      for (const task of metricDetails.filter((m) => m.group === category)) {
        const value = score(model, task.id);
        const tick = el("span", "profile-tick");
        tick.title = task.name + " · " + format(value);
        const fill = el("span");
        fill.style.height = value + "%";
        tick.append(fill);
        section.append(tick);
      }
      profile.append(section);
    }
    cell.append(profile);
    return cell;
  }
  function sortBy(next, flip) {
    ascending = flip && metric.id === next.id ? !ascending : false;
    metric = next;
    render();
  }
  function scoreHeading(next) {
    const cell = el("th", "numeric-head");
    cell.scope = "col";
    if (next.id === metric.id)
      cell.setAttribute("aria-sort", ascending ? "ascending" : "descending");
    const button = control(
      next.id === "overall" ? "Overall" : next.id,
      "sort-column",
      () => {
        sortBy(next, true);
        area
          .querySelector('button[data-sort="' + next.id + '"]')
          .focus({ preventScroll: true });
      },
    );
    button.dataset.sort = next.id;
    button.title = next.name;
    button.setAttribute(
      "aria-label",
      "Sort by " +
        next.name +
        (next.id === metric.id && !ascending
          ? ", lowest first"
          : ", highest first"),
    );
    const direction = el("i", "sort-icon");
    direction.setAttribute("aria-hidden", "true");
    button.append(direction);
    cell.append(button);
    return cell;
  }
  function tableView(rows, rank, visible, oldScroll) {
    const scroller = el("div", "board-scroll");
    scroller.tabIndex = 0;
    scroller.setAttribute("role", "region");
    scroller.setAttribute(
      "aria-label",
      "Rankings table. Scroll horizontally to see all columns.",
    );
    const table = el(
      "table",
      "board-table " +
        (group === "Overall"
          ? "board-overall"
          : group === "All tasks"
            ? "board-all"
            : "board-group"),
    );
    table.append(
      el(
        "caption",
        "sr-only",
        group +
          " leaderboard, ranked by " +
          metric.name +
          " on the full EgoChemBench benchmark",
      ),
    );
    const header = table.createTHead().insertRow();
    for (const [label, cls] of [
      ["Rank", "rank-col"],
      ["Model", "name-col"],
    ]) {
      const th = el("th", cls, label);
      th.scope = "col";
      header.append(th);
    }
    visible.forEach((m) => header.append(scoreHeading(m)));
    if (group === "Overall") {
      const th = el("th", "profile-col");
      th.scope = "col";
      th.append(el("span", null, "Task profile"));
      const key = el("span", "profile-key");
      for (const category of groups)
        key.append(el("span", category.toLowerCase(), category));
      th.append(key);
      header.append(th);
    }
    const body = table.createTBody();
    for (const model of rows) {
      const row = body.insertRow();
      row.dataset.model = model.name;
      row.dataset.org = model.group;
      const n = rank.get(score(model, metric.id));
      const position = el(
        "td",
        "rank-col" + (n === 1 ? " first" : ""),
        String(n),
      );
      const name = el("th", "name-col");
      name.scope = "row";
      name.append(modelName(model));
      row.append(position, name);
      for (const m of visible) {
        const value = score(model, m.id);
        const td = row.insertCell();
        td.className =
          "board-number" + (value === highest.get(m.id) ? " top-score" : "");
        td.dataset.metric = m.id;
        if (group === "Overall") {
          const display = el("span", "inline-score");
          display.append(
            fillBar(value, "score-track"),
            el("span", "score-value", format(value)),
          );
          td.append(display);
        } else {
          td.textContent = format(value);
        }
      }
      if (group === "Overall") row.append(taskProfile(model));
    }
    scroller.append(table);
    area.replaceChildren(scroller);
    scroller.scrollLeft = oldScroll;
  }
  function barView(rows, rank) {
    const plot = el("div", "board-bars");
    const axis = el("div", "board-bar-axis");
    const ticks = el("div", "board-ticks");
    for (const tick of [0, 25, 50, 75, 100])
      ticks.append(el("span", null, String(tick)));
    axis.append(el("span", null, "Model"), ticks, el("span", null, "Score"));
    plot.append(axis);
    const list = el("ol", "bar-list");
    for (const model of rows) {
      const value = score(model, metric.id);
      const n = rank.get(value);
      const row = control("", "bar-row" + (n === 1 ? " first" : ""), () =>
        openComparison(model.name),
      );
      row.dataset.model = model.name;
      row.dataset.org = model.group;
      row.setAttribute(
        "aria-label",
        "Rank " +
          n +
          ", " +
          model.name +
          ", " +
          format(value) +
          ". Compare models.",
      );
      const label = el("span", "bar-name");
      label.append(
        el("span", "bar-rank", String(n)),
        logo(model),
        el("span", null, model.name),
      );
      row.append(
        label,
        fillBar(value, "bar-measure"),
        el("span", "bar-value", format(value)),
      );
      const item = el("li");
      item.append(row);
      list.append(item);
    }
    plot.append(list);
    area.replaceChildren(plot);
  }
  function render() {
    const visible = columns();
    const scroll = area.querySelector(".board-scroll")?.scrollLeft || 0;
    const tokens = search.value
      .trim()
      .split(/\s+/)
      .map(compact)
      .filter(Boolean);
    const ordered = [...models].sort(
      (a, b) => score(b, metric.id) - score(a, metric.id),
    );
    const rank = new Map();
    ordered.forEach((m, i) => {
      const v = score(m, metric.id);
      if (!rank.has(v)) rank.set(v, i + 1);
    });
    const rows = ordered.filter((m) =>
      tokens.every((word) => compact(m.name + " " + m.group).includes(word)),
    );
    if (ascending)
      rows.sort((a, b) => score(a, metric.id) - score(b, metric.id));
    byId("board-status").textContent =
      (rows.length === models.length
        ? String(models.length)
        : rows.length + " of " + models.length) +
      " models · " +
      metric.name +
      " · " +
      (ascending ? "lowest first" : "highest first");
    metricPicks.hidden = mode === "Table" || visible.length < 2;
    choose(metricPicks, metric.id);
    if (!rows.length) {
      const empty = el("div", "board-empty");
      empty.append(
        el("p", null, "No matching models"),
        control("Clear search", "text-control", () => {
          search.value = "";
          render();
          search.focus();
        }),
      );
      area.replaceChildren(empty);
      return;
    }
    if (mode === "Table") tableView(rows, rank, visible, scroll);
    else barView(rows, rank);
  }
  function selectGroup(value) {
    group = value;
    const visible = columns();
    if (!visible.some((m) => m.id === metric.id)) metric = visible[0];
    ascending = false;
    choose(tabs, value);
    metricPicks.replaceChildren();
    for (const m of visible) {
      const button = choice(
        metricPicks,
        m.id,
        m.id === "overall" ? "Overall" : m.id,
        null,
        () => sortBy(m, false),
      );
      button.title = m.name;
      button.setAttribute("aria-label", "Rank by " + m.name);
    }
    area.replaceChildren();
    render();
  }

  const dialog = byId("compare-dialog");
  const selectA = byId("compare-a");
  const selectB = byId("compare-b");
  for (const model of models) {
    selectA.append(option(model.name, model.name));
    selectB.append(option(model.name, model.name));
  }
  selectA.value = models[0].name;
  selectB.value = models[1].name;
  function renderComparison() {
    const a = models.find((m) => m.name === selectA.value);
    const b = models.find((m) => m.name === selectB.value);
    for (const o of selectA.options) o.disabled = o.value === b.name;
    for (const o of selectB.options) o.disabled = o.value === a.name;
    const table = el("table", "compare-table");
    table.append(
      el(
        "caption",
        "sr-only",
        a.name + " compared with " + b.name + " across 14 tasks and overall",
      ),
    );
    const header = table.createTHead().insertRow();
    for (const [label, detail] of [
      ["Task", "Score on a 0 to 100 scale"],
      ["A", a.name],
      ["B", b.name],
      ["A − B", "Difference in score points"],
    ]) {
      const cell = el("th", null, label);
      cell.scope = "col";
      cell.title = detail;
      cell.setAttribute("aria-label", detail);
      header.append(cell);
    }
    for (const groupName of ["Overall", ...groups]) {
      const body = table.createTBody();
      if (groupName !== "Overall") {
        const header = el("th", "compare-group", groupName);
        header.colSpan = 4;
        header.scope = "rowgroup";
        body.insertRow().append(header);
      }
      for (const m of metrics.filter((m) => m.group === groupName)) {
        const row = body.insertRow();
        row.dataset.metric = m.id;
        const title = el("th", "compare-metric");
        title.scope = "row";
        if (m.id !== "overall") title.append(el("span", "metric-code", m.id));
        title.append(document.createTextNode(m.name));
        const first = score(a, m.id),
          second = score(b, m.id);
        const delta =
          (Math.round(first * 100) - Math.round(second * 100)) / 100;
        const diff = el(
          "td",
          "gap-value " + (delta > 0 ? "a-leads" : delta < 0 ? "b-leads" : ""),
          (delta > 0 ? "+" : delta < 0 ? "−" : "") + format(Math.abs(delta)),
        );
        row.append(
          title,
          el("td", first > second ? "ahead" : null, format(first)),
          el("td", second > first ? "ahead" : null, format(second)),
          diff,
        );
      }
    }
    byId("comparison-body").replaceChildren(table);
    byId("comparison-status").textContent =
      "Showing " + a.name + " compared with " + b.name;
  }
  function openComparison(first) {
    if (first) {
      if (first === selectB.value) selectB.value = selectA.value;
      selectA.value = first;
    }
    renderComparison();
    dialog.showModal();
    document.body.classList.add("dialog-open");
    byId("close-compare").focus({ preventScroll: true });
  }
  byId("compare-models").addEventListener("click", () => openComparison());
  byId("close-compare").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () =>
    document.body.classList.remove("dialog-open"),
  );
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
  selectA.addEventListener("change", renderComparison);
  selectB.addEventListener("change", renderComparison);

  ["Overall", ...groups, "All tasks"].forEach((name) =>
    choice(tabs, name, name, null, selectGroup),
  );
  for (const name of ["Table", "Bars"])
    choice(views, name, name, null, (value) => {
      mode = value;
      choose(views, value);
      render();
    });
  choose(views, mode);
  search.addEventListener("input", render);
  selectGroup(group);
};
