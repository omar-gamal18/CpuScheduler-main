class View {
  constructor() {
    // DOM references
    this.processTableBody = document.getElementById("process-table-body");
    this.ganttContainer = document.getElementById("gantt-chart");
    this.metricsContainer = document.getElementById("metrics-container");
    this.resultTableBody = document.getElementById("result-table-body");
    this.resultsSection = document.getElementById("results-section");
    this.errorArea = document.getElementById("error-area");
    this.arrivalInput = document.getElementById("arrival-time");
    this.burstInput = document.getElementById("burst-time");
    this.addBtn = document.getElementById("btn-add");
    this.clearBtn = document.getElementById("btn-clear");
    this.runBtn = document.getElementById("btn-run");
    this.algoButtons = document.querySelectorAll(".algo-btn");

    this.palette = [
      "#378ADD",
      "#1D9E75",
      "#BA7517",
      "#993556",
      "#639922",
      "#D85A30",
      "#7F77DD",
    ];
  }

  renderProcessTable(processes) {
    if (processes.length === 0) {
      this.processTableBody.innerHTML =
        '<tr class="empty-row"><td colspan="4">No processes added yet.</td></tr>';
      return;
    }

    this.processTableBody.innerHTML = processes
      .map(
        (p, i) => `
      <tr>
        <td><span class="pid-badge" style="background:${this.palette[i % this.palette.length]}">${p.id}</span></td>
        <td>${p.arrivalTime}</td>
        <td>${p.burstTime}</td>
        <td><button class="btn-delete" data-index="${i}" title="Remove process">✕</button></td>
      </tr>`,
      )
      .join("");
  }

  renderGanttChart(schedule, totalEnd) {
    if (totalEnd === 0) {
      this.ganttContainer.innerHTML = "";
      return;
    }

    const colorMap = {};
    let colorIdx = 0;
    schedule.forEach((s) => {
      if (!(s.processId in colorMap)) {
        colorMap[s.processId] = this.palette[colorIdx % this.palette.length];
        colorIdx++;
      }
    });

    const barsHtml = schedule
      .map((s) => {
        const left = (s.startTime / totalEnd) * 100;
        const width = (s.burstTime / totalEnd) * 100;
        const color = colorMap[s.processId];
        return `<div class="gantt-bar" style="left:${left}%;width:${width}%;background:${color};" title="${s.processId}: ${s.startTime}–${s.finishTime}">${s.processId}</div>`;
      })
      .join("");

    let step;
    if (totalEnd <= 20) step = 2;
    else if (totalEnd <= 40) step = 5;
    else step = 10;

    const ticks = new Set();
    ticks.add(0);
    for (let t = step; t < totalEnd; t += step) ticks.add(t);
    ticks.add(totalEnd);

    const ticksHtml = [...ticks]
      .sort((a, b) => a - b)
      .map((t) => {
        const left = (t / totalEnd) * 100;
        return `<span class="gantt-tick" style="left:${left}%">${t}</span>`;
      })
      .join("");

    this.ganttContainer.innerHTML = `
      <div class="gantt-bars">${barsHtml}</div>
      <div class="gantt-axis">${ticksHtml}</div>`;
  }

  renderMetrics(avgWait, avgTat, totalEnd) {
    this.metricsContainer.innerHTML = `
      <div class="metric-card">
        <span class="metric-value">${avgWait.toFixed(2)}</span>
        <span class="metric-label">Avg Waiting Time</span>
      </div>
      <div class="metric-card">
        <span class="metric-value">${avgTat.toFixed(2)}</span>
        <span class="metric-label">Avg Turnaround Time</span>
      </div>
      <div class="metric-card">
        <span class="metric-value">${totalEnd}</span>
        <span class="metric-label">Total Execution Time</span>
      </div>`;
  }

  renderResultTable(schedule) {
    this.resultTableBody.innerHTML = schedule
      .map(
        (s) => `
      <tr>
        <td>${s.processId}</td>
        <td>${s.arrivalTime}</td>
        <td>${s.burstTime}</td>
        <td>${s.startTime}</td>
        <td>${s.finishTime}</td>
        <td>${s.waitingTime}</td>
        <td>${s.turnaroundTime}</td>
      </tr>`,
      )
      .join("");
  }

  showResults() {
    this.resultsSection.classList.add("visible");
  }

  hideResults() {
    this.resultsSection.classList.remove("visible");
  }

  showError(message) {
    this.errorArea.textContent = message;
    this.errorArea.classList.add("visible");
  }

  clearError() {
    this.errorArea.textContent = "";
    this.errorArea.classList.remove("visible");
  }

  getInputValues() {
    return {
      arrivalTime: this.arrivalInput.value,
      burstTime: this.burstInput.value,
    };
  }

  clearInputs() {
    this.arrivalInput.value = "";
    this.burstInput.value = "";
  }

  getSelectedAlgorithm() {
    const active = document.querySelector(".algo-btn.active");
    return active ? active.dataset.algo : "FCFS";
  }

  bindAddProcess(handler) {
    this.addBtn.addEventListener("click", handler);
  }

  bindRemoveProcess(handler) {
    this.processTableBody.addEventListener("click", (e) => {
      if (e.target.classList.contains("btn-delete")) {
        handler(Number(e.target.dataset.index));
      }
    });
  }

  bindClearAll(handler) {
    this.clearBtn.addEventListener("click", handler);
  }

  bindRunAlgorithm(handler) {
    this.runBtn.addEventListener("click", handler);
  }

  bindAlgoSwitch(handler) {
    this.algoButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.algoButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (handler) handler(btn.dataset.algo);
      });
    });
  }
}
