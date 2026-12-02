"use strict";

// Table 3. The same eight rows appear in both the held-out and transfer results.
window.mountTrainingComparison = function (host, models) {
  const groups = [
    {
      title: "EgoChemBench",
      subtitle: "303 held-out questions",
      metrics: [
        ["semantic", "Semantic"],
        ["spatial", "Spatial"],
        ["temporal", "Temporal"],
        ["overall", "Overall"],
      ],
    },
    {
      title: "External benchmarks",
      subtitle: "Zero-shot transfer",
      metrics: [
        ["beaker", "BEAKER"],
        ["chemeq", "ChemEq25"],
        ["etbench", "E.T. Bench"],
      ],
    },
  ];
  const svgNS = "http://www.w3.org/2000/svg";
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function graphic(tag, attrs, text) {
    const node = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attrs))
      node.setAttribute(name, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const isEgo = (m) => m.name.startsWith("EgoChem-VL-");
  function legend() {
    const key = element("div", "transfer-key");
    for (const [series, name] of [
      ["baseline", "Baselines"],
      ["egochem", "EgoChem-VL"],
    ]) {
      const entry = element("span", "series-" + series);
      entry.append(element("i"), document.createTextNode(name));
      key.append(entry);
    }
    return key;
  }
  // Expose row / column navigation to screen readers, including every value.
  function scoreTable(group) {
    const table = element("table");
    table.createCaption().textContent = group.title + " · " + group.subtitle;
    const header = table.createTHead().insertRow();
    for (const label of ["Model", ...group.metrics.map((m) => m[1])]) {
      const cell = element("th", null, label);
      cell.scope = "col";
      header.append(cell);
    }
    const body = table.createTBody();
    for (const model of models) {
      const tr = body.insertRow();
      const rowHead = element("th", null, model.name);
      rowHead.scope = "row";
      tr.append(rowHead);
      for (const [metric] of group.metrics)
        tr.insertCell().textContent = model[metric].toFixed(2);
    }
    const accessible = element("div", "sr-only");
    accessible.append(table);
    return accessible;
  }

  function plot(metrics, width, labelWidth) {
    const compact = width < 640;
    const rowHeight = compact ? 24 : 28;
    const barHeight = compact ? 13 : 16;
    const startY = 29;
    const axisY = startY + models.length * rowHeight;
    const height = axisY + 22;
    const panelWidth = (width - labelWidth) / metrics.length;
    // Leave space after the 100 tick for a two-decimal score at the right edge.
    const plotWidth = panelWidth - (compact ? 44 : 51);
    const svg = graphic("svg", {
      viewBox: "0 0 " + width + " " + height,
      "aria-hidden": "true",
      class: "transfer-plot",
    });
    const rowCenter = (i) => startY + (i + 0.5) * rowHeight;
    svg.append(
      graphic(
        "text",
        { x: 0, y: 16, class: "transfer-model-heading" },
        "Model",
      ),
    );
    models.forEach((model, i) => {
      svg.append(
        graphic(
          "text",
          {
            x: 0,
            y: rowCenter(i),
            "dominant-baseline": "central",
            class:
              "transfer-model-name" + (isEgo(model) ? " transfer-trained" : ""),
          },
          model.name,
        ),
      );
    });

    for (const [index, [key, name]] of metrics.entries()) {
      const startX = labelWidth + index * panelWidth + 3;
      const maximum = Math.max(...models.map((m) => m[key]));
      const panel = graphic("g", { "data-train-metric": key });
      panel.append(
        graphic("text", { x: startX, y: 16, class: "transfer-heading" }, name),
      );
      for (const tick of [0, 50, 100]) {
        const x = startX + (plotWidth * tick) / 100;
        panel.append(
          graphic("line", {
            x1: x,
            x2: x,
            y1: startY,
            y2: axisY,
            class: tick === 0 ? "transfer-origin" : "transfer-grid",
          }),
          graphic(
            "text",
            {
              x,
              y: axisY + 15,
              "text-anchor": "middle",
              class: "transfer-tick",
            },
            tick,
          ),
        );
      }
      for (const [i, model] of models.entries()) {
        const score = model[key];
        const value = score.toFixed(2);
        const bar = (plotWidth * score) / 100;
        const y = rowCenter(i);
        const mark = graphic("g", {
          class: isEgo(model) ? "series-egochem" : "series-baseline",
          "data-train-model": model.name,
          "data-score": value,
        });
        mark.append(
          graphic("title", {}, model.name + " · " + name + " " + value),
          graphic("rect", {
            x: startX,
            y: y - barHeight / 2,
            width: bar,
            height: barHeight,
            class: "transfer-bar",
          }),
          graphic(
            "text",
            {
              x: startX + bar + 4,
              y,
              "dominant-baseline": "central",
              class:
                score === maximum
                  ? "transfer-value transfer-best"
                  : "transfer-value",
            },
            value,
          ),
        );
        panel.append(mark);
      }
      svg.append(panel);
    }
    return svg;
  }

  const sections = groups.map((group, index) => {
    const section = element("article", "transfer-study");
    const head = element("div", "transfer-study-head");
    const title = element("h3", null, group.title);
    title.append(element("small", null, group.subtitle));
    head.append(title);
    if (index === 0) head.append(legend());
    const charts = element("div", "transfer-plots");
    section.append(head, charts, scoreTable(group));
    host.append(section);
    return { group, charts };
  });

  function render(width) {
    const labelWidth = width < 460 ? 146 : width < 740 ? 165 : 182;
    const available = width - labelWidth;
    for (const { group, charts } of sections) {
      const cols = group.metrics.length;
      const perRow =
        available >= cols * 136 ? cols : cols === 4 && available >= 300 ? 2 : 1;
      const panels = [];
      for (let i = 0; i < cols; i += perRow)
        panels.push(
          plot(group.metrics.slice(i, i + perRow), width, labelWidth),
        );
      charts.replaceChildren(...panels);
    }
  }
  let lastWidth = 0;
  function resize() {
    const width = Math.round(host.getBoundingClientRect().width);
    if (width > 0 && width !== lastWidth) {
      lastWidth = width;
      render(width);
    }
  }
  resize();
  new ResizeObserver(resize).observe(host);
};
