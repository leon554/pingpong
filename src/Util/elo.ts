export function updateElo(winnerElo: number, loserElo: number) {
  const K = 40;

  // Expected scores
  const expectedA = 1 / (1 + Math.pow(10, (loserElo - winnerElo) / 400));
  const expectedB = 1 - expectedA;

  // Actual scores
  const scoreA = 1
  const scoreB = 1 - scoreA;

  // New ratings
  const winnerDelta = K * (scoreA - expectedA)
  const loserDelta = K * (scoreB - expectedB)
  const winner = Math.round(winnerElo + winnerDelta);
  const loser = Math.round(loserElo + loserDelta);

  return { winner, loser, winnerDelta, loserDelta};
}

export function winProbability(rA: number, rB: number) {
  const exponent = (rB - rA) / 400
  const pA = 1 / (1 + Math.pow(10, exponent))
  const pB = 1 - pA
  return { pA, pB }
}