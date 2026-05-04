class SchedulerService {
  runFCFS(processes) {
    const sorted = processes
      .map((p, i) => ({ ...p, _idx: i }))
      .sort((a, b) => a.arrivalTime - b.arrivalTime || a._idx - b._idx);

    const results = [];
    let currentTime = 0;

    for (const p of sorted) {
      const startTime = Math.max(currentTime, p.arrivalTime);
      const finishTime = startTime + p.burstTime;
      const waitingTime = startTime - p.arrivalTime;
      const turnaroundTime = finishTime - p.arrivalTime;

      results.push({
        processId: p.id,
        arrivalTime: p.arrivalTime,
        burstTime: p.burstTime,
        startTime,
        finishTime,
        waitingTime,
        turnaroundTime,
      });

      currentTime = finishTime;
    }

    return results;
  }

  runSJF(processes) {
    const remaining = processes.map((p, i) => ({ ...p, _idx: i }));
    const results = [];
    let currentTime = 0;

    while (remaining.length > 0) {
      const available = remaining.filter((p) => p.arrivalTime <= currentTime);

      if (available.length === 0) {
        const nextArrival = Math.min(...remaining.map((p) => p.arrivalTime));
        currentTime = nextArrival;
        continue;
      }

      available.sort(
        (a, b) =>
          a.burstTime - b.burstTime ||
          a.arrivalTime - b.arrivalTime ||
          a._idx - b._idx,
      );

      const chosen = available[0];
      const startTime = currentTime;
      const finishTime = startTime + chosen.burstTime;
      const waitingTime = startTime - chosen.arrivalTime;
      const turnaroundTime = finishTime - chosen.arrivalTime;

      results.push({
        processId: chosen.id,
        arrivalTime: chosen.arrivalTime,
        burstTime: chosen.burstTime,
        startTime,
        finishTime,
        waitingTime,
        turnaroundTime,
      });

      currentTime = finishTime;

      const idx = remaining.indexOf(chosen);
      remaining.splice(idx, 1);
    }

    return results;
  }
}
