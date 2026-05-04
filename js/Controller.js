class Controller {
  constructor(model, service, view) {
    this.model = model;
    this.service = service;
    this.view = view;
  }

  init() {
    this.view.bindAddProcess(() => this.handleAddProcess());
    this.view.bindRemoveProcess(index => this.handleRemoveProcess(index));
    this.view.bindClearAll(() => this.handleClearAll());
    this.view.bindRunAlgorithm(() => this.handleRun());
    this.view.bindAlgoSwitch(null);
    this.view.renderProcessTable(this.model.getProcesses());
  }

  handleAddProcess() {
    this.view.clearError();
    const { arrivalTime, burstTime } = this.view.getInputValues();
    const arrival = Number(arrivalTime);
    const burst = Number(burstTime);

    if (arrivalTime === '' || !Number.isInteger(arrival) || arrival < 0) {
      this.view.showError('Arrival Time must be an integer \u2265 0.');
      return;
    }
    if (burstTime === '' || !Number.isInteger(burst) || burst < 1) {
      this.view.showError('Burst Time must be an integer \u2265 1.');
      return;
    }

    this.model.addProcess(arrival, burst);
    this.view.renderProcessTable(this.model.getProcesses());
    this.view.clearInputs();
  }

  handleRemoveProcess(index) {
    this.model.removeProcess(index);
    this.view.renderProcessTable(this.model.getProcesses());
  }

  handleClearAll() {
    this.model.clearAll();
    this.view.renderProcessTable(this.model.getProcesses());
    this.view.hideResults();
    this.view.clearError();
  }

  handleRun() {
    this.view.clearError();
    const processes = this.model.getProcesses();

    if (processes.length === 0) {
      this.view.showError('Add at least one process before running.');
      return;
    }

    const algo = this.view.getSelectedAlgorithm();
    const schedule = algo === 'SJF'
      ? this.service.runSJF(processes)
      : this.service.runFCFS(processes);

    const totalEnd = Math.max(...schedule.map(s => s.finishTime));
    const avgWait = schedule.reduce((s, r) => s + r.waitingTime, 0) / schedule.length;
    const avgTat = schedule.reduce((s, r) => s + r.turnaroundTime, 0) / schedule.length;

    this.view.renderGanttChart(schedule, totalEnd);
    this.view.renderMetrics(avgWait, avgTat, totalEnd);
    this.view.renderResultTable(schedule);
    this.view.showResults();
  }
}
