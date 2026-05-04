class Model {
  constructor() {
    this.processes = [];
    this.nextId = 1;
  }

  addProcess(arrivalTime, burstTime) {
    const id = `P${this.nextId++}`;
    this.processes.push({ id, arrivalTime, burstTime });
  }

  removeProcess(index) {
    this.processes.splice(index, 1);
  }

  clearAll() {
    this.processes = [];
    this.nextId = 1;
  }

  getProcesses() {
    return this.processes.map(p => ({ ...p }));
  }
}
