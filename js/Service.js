class SchedulerService {
  runFCFS(processList) {
    const sortedProcesses = processList
      .map((process, index) => ({ ...process, originalIndex: index }))
      .sort(
        (a, b) =>
          a.arrivalTime - b.arrivalTime || a.originalIndex - b.originalIndex,
      );

    const scheduledResults = [];
    let currentTime = 0;

    for (const process of sortedProcesses) {
      const startTime = Math.max(currentTime, process.arrivalTime);
      const finishTime = startTime + process.burstTime;
      const waitingTime = startTime - process.arrivalTime;
      const turnaroundTime = finishTime - process.arrivalTime;

      scheduledResults.push({
        processId: process.id,
        arrivalTime: process.arrivalTime,
        burstTime: process.burstTime,
        startTime,
        finishTime,
        waitingTime,
        turnaroundTime,
      });

      currentTime = finishTime;
    }

    return scheduledResults;
  }

  runSJF(processList) {
    const remainingProcesses = processList.map((process, index) => ({
      ...process,
      originalIndex: index,
    }));

    const scheduledResults = [];
    let currentTime = 0;

    while (remainingProcesses.length > 0) {
      const availableProcesses = remainingProcesses.filter(
        (process) => process.arrivalTime <= currentTime,
      );

      if (availableProcesses.length === 0) {
        const nextArrivalTime = Math.min(
          ...remainingProcesses.map((process) => process.arrivalTime),
        );
        currentTime = nextArrivalTime;
        continue;
      }

      availableProcesses.sort(
        (a, b) =>
          a.burstTime - b.burstTime ||
          a.arrivalTime - b.arrivalTime ||
          a.originalIndex - b.originalIndex,
      );

      const selectedProcess = availableProcesses[0];

      const startTime = currentTime;
      const finishTime = startTime + selectedProcess.burstTime;
      const waitingTime = startTime - selectedProcess.arrivalTime;
      const turnaroundTime = finishTime - selectedProcess.arrivalTime;

      scheduledResults.push({
        processId: selectedProcess.id,
        arrivalTime: selectedProcess.arrivalTime,
        burstTime: selectedProcess.burstTime,
        startTime,
        finishTime,
        waitingTime,
        turnaroundTime,
      });

      currentTime = finishTime;

      const indexToRemove = remainingProcesses.indexOf(selectedProcess);
      remainingProcesses.splice(indexToRemove, 1);
    }

    return scheduledResults;
  }
}
