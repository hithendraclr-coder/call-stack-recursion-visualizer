(function () {
  const HISTORY_KEY = "csrv-history-v1";
  const THEME_KEY = "csrv-theme-v1";

  const presetSelect = document.getElementById("presetSelect");
  const paramNGroup = document.getElementById("paramNGroup");
  const paramTargetGroup = document.getElementById("paramTargetGroup");
  const paramN = document.getElementById("paramN");
  const paramTarget = document.getElementById("paramTarget");
  const speedRange = document.getElementById("speedRange");
  const speedLabel = document.getElementById("speedLabel");

  const playBtn = document.getElementById("playBtn");
  const stepBackBtn = document.getElementById("stepBackBtn");
  const stepFwdBtn = document.getElementById("stepFwdBtn");
  const resetBtn = document.getElementById("resetBtn");
  const stepCounter = document.getElementById("stepCounter");
  const stepNarrative = document.getElementById("stepNarrative");

  const treeSvg = document.getElementById("treeSvg");
  const treeEdges = document.getElementById("treeEdges");
  const treeNodes = document.getElementById("treeNodes");
  const treeStats = document.getElementById("treeStats");
  const stackDepthBadge = document.getElementById("stackDepthBadge");
  const callStackList = document.getElementById("callStackList");
  const codeReference = document.getElementById("codeReference");
  const logList = document.getElementById("logList");
  const historyBar = document.getElementById("historyBar");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");
  const exportSvgBtn = document.getElementById("exportSvgBtn");
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const toastEl = document.getElementById("toast");

  let steps = [];
  let stepIndex = 0;
  let playTimer = null;
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
  }

  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveRunHistory(preset, n, totalSteps) {
    const list = loadHistory();
    list.unshift(`${preset}(n=${n}) • ${totalSteps} steps`);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
    renderHistory();
  }

  function renderHistory() {
    const list = loadHistory();
    historyBar.innerHTML = list.length
      ? list.map((item) => `<span class="history-chip">${item}</span>`).join("")
      : `<span class="empty-state">No saved runs yet.</span>`;
  }

  function stopPlayback() {
    clearInterval(playTimer);
    playTimer = null;
    playBtn.textContent = "▶ Play";
  }

  function layoutNodes(nodes) {
    const byDepth = new Map();
    nodes.forEach((n) => {
      if (!byDepth.has(n.depth)) byDepth.set(n.depth, []);
      byDepth.get(n.depth).push(n);
    });
    const maxDepth = Math.max(0, ...byDepth.keys());
    const yGap = Math.min(95, Math.max(64, 380 / (maxDepth + 1)));
    const coords = new Map();

    byDepth.forEach((group, depth) => {
      const count = group.length;
      group.forEach((node, idx) => {
        const x = ((idx + 1) / (count + 1)) * 820;
        const y = 52 + depth * yGap;
        coords.set(node.id, { x, y });
      });
    });
    return coords;
  }

  function renderStep() {
    if (!steps.length) return;
    const s = steps[stepIndex];

    stepCounter.textContent = `Step ${stepIndex + 1} / ${steps.length}`;
    stepNarrative.textContent = s.narrative;
    treeStats.textContent = `${s.nodes.length} nodes`;
    stackDepthBadge.textContent = `Depth: ${s.stack.length}`;

    stepBackBtn.disabled = stepIndex <= 0;
    stepFwdBtn.disabled = stepIndex >= steps.length - 1;

    // Render SVG Tree
    const coords = layoutNodes(s.nodes);
    treeEdges.innerHTML = s.edges
      .map((e) => {
        const a = coords.get(e.from);
        const b = coords.get(e.to);
        if (!a || !b) return "";
        return `<line class="tree-edge" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" />`;
      })
      .join("");

    treeNodes.innerHTML = s.nodes
      .map((n) => {
        const c = coords.get(n.id);
        if (!c) return "";
        return `
        <g transform="translate(${c.x}, ${c.y})">
          <circle class="tree-node-circle ${n.status}" r="22"></circle>
          <text class="tree-node-text">${n.label}</text>
          ${n.sub ? `<text class="tree-node-sub" y="34">${n.sub}</text>` : ""}
        </g>`;
      })
      .join("");

    // Render Call Stack
    callStackList.innerHTML = s.stack.length
      ? s.stack
          .map(
            (f, i) => `
          <div class="stack-frame ${f.status}">
            <span>${f.label}</span>
            <span>${i === s.stack.length - 1 ? "TOP" : `#${i + 1}`}</span>
          </div>`
          )
          .join("")
      : `<p class="empty-state">Stack is empty.</p>`;

    // Render Execution Log up to current step
    const recentLogs = steps.slice(0, stepIndex + 1).map((x) => x.logMsg).filter(Boolean);
    logList.innerHTML = recentLogs
      .slice(-18)
      .reverse()
      .map((line, i) => `<div>[${recentLogs.length - i}] ${line}</div>`)
      .join("");
  }

  function rebuildTrace() {
    stopPlayback();
    const preset = presetSelect.value;
    paramTargetGroup.classList.toggle("hidden", preset !== "binarySearch");
    codeReference.textContent = window.RecursionTracer.CODE_SNIPPETS[preset] || "";

    steps = window.RecursionTracer.buildTrace(preset, paramN.value, paramTarget.value);
    stepIndex = 0;
    renderStep();
    saveRunHistory(preset, paramN.value, steps.length);
  }

  playBtn.addEventListener("click", () => {
    if (playTimer) {
      stopPlayback();
      return;
    }
    if (stepIndex >= steps.length - 1) stepIndex = 0;
    playBtn.textContent = "⏸ Pause";
    playTimer = setInterval(() => {
      if (stepIndex < steps.length - 1) {
        stepIndex += 1;
        renderStep();
      } else {
        stopPlayback();
      }
    }, Number(speedRange.value));
  });

  stepFwdBtn.addEventListener("click", () => {
    stopPlayback();
    if (stepIndex < steps.length - 1) {
      stepIndex += 1;
      renderStep();
    }
  });

  stepBackBtn.addEventListener("click", () => {
    stopPlayback();
    if (stepIndex > 0) {
      stepIndex -= 1;
      renderStep();
    }
  });

  resetBtn.addEventListener("click", () => {
    stopPlayback();
    stepIndex = 0;
    renderStep();
  });

  speedRange.addEventListener("input", () => {
    speedLabel.textContent = `${speedRange.value}ms`;
  });

  presetSelect.addEventListener("change", rebuildTrace);
  paramN.addEventListener("change", rebuildTrace);
  paramTarget.addEventListener("change", rebuildTrace);

  clearHistoryBtn.addEventListener("click", () => {
    localStorage.removeItem(HISTORY_KEY);
    renderHistory();
    showToast("Cleared saved runs");
  });

  exportSvgBtn.addEventListener("click", () => {
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(treeSvg);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recursion-tree-${presetSelect.value}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded SVG tree");
  });

  const savedTheme = localStorage.getItem(THEME_KEY) || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  themeIcon.textContent = savedTheme === "dark" ? "☀️" : "🌙";
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    themeIcon.textContent = next === "dark" ? "☀️" : "🌙";
    themeToggle.querySelector(".btn-label").textContent = next === "dark" ? "Light" : "Dark";
  });

  renderHistory();
  rebuildTrace();
})();
