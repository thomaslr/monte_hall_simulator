self.onmessage = (e: MessageEvent) => {
  const { action, payload } = e.data;
  
  if (action === 'runBatches') {
    const { totalRuns, updateIntervalMs = 5000 } = payload;
    let switchWins = 0;
    let stickWins = 0;
    
    let lastReport = performance.now();
    // Check time periodically to avoid bogging down the inner loop with timestamp queries
    const timeCheckBatchSize = Math.min(100000, totalRuns);
    
    for (let i = 1; i <= totalRuns; i++) {
      const carIndex = Math.floor(Math.random() * 3);
      const playerChoice = Math.floor(Math.random() * 3);
      
      let hostChoice = -1;
      if (playerChoice === carIndex) {
        const goats = [0, 1, 2].filter((d) => d !== playerChoice);
        hostChoice = goats[Math.floor(Math.random() * 2)];
      } else {
        for (let j = 0; j < 3; j++) {
          if (j !== playerChoice && j !== carIndex) {
            hostChoice = j;
            break;
          }
        }
      }

      const switchChoice = [0, 1, 2].find((d) => d !== playerChoice && d !== hostChoice)!;
      
      if (switchChoice === carIndex) switchWins++;
      if (playerChoice === carIndex) stickWins++;

      if (i % timeCheckBatchSize === 0) {
        const now = performance.now();
        if (now - lastReport >= updateIntervalMs) {
          lastReport = now;
          self.postMessage({ type: 'progress', switchWins, stickWins, total: i });
        }
      }
    }
    
    self.postMessage({ type: 'done', switchWins, stickWins, total: totalRuns });
  }
};
