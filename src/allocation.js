// Allocate one depot's stock of one cargo. Each claim represents a destination.
// Spare shares from absent or undersized trucks stay in their tier until it is full.
export function allocateStock(stock, claims) {
  const shares = new Map(claims.map(c => [c.to, 0]));
  const tiers = [...new Set(claims.map(c => c.tier))].sort((a, b) => a - b);
  for (const tier of tiers) {
    let group = claims.filter(c => c.tier === tier && c.order > 0 && c.capacity > 0);
    while (group.length && stock > 0) {
      const demand = group.reduce((n, c) => n + c.order - shares.get(c.to), 0);
      const pool = Math.min(stock, demand);
      const ranked = group.map(c => {
        const numerator = pool * (c.order - shares.get(c.to));
        return { ...c, amount: Math.floor(numerator / demand), remainder: numerator % demand };
      });
      const extras = pool - ranked.reduce((n, c) => n + c.amount, 0);
      ranked.sort((a, b) => b.remainder - a.remainder || a.to.localeCompare(b.to));
      for (const [index, c] of ranked.entries()) {
        const current = shares.get(c.to);
        const amount = Math.min(c.capacity - current, c.amount + (index < extras ? 1 : 0));
        shares.set(c.to, current + amount);
        stock -= amount;
      }
      group = group.filter(c => shares.get(c.to) < Math.min(c.order, c.capacity));
    }
  }
  return shares;
}

// Keep the original grants for trucks that arrived. Release the rest to other
// return jobs with room, respecting the same tiers as the morning allocation.
export function redistributeReturns(stock, claims) {
  const waiting = claims.map(c => {
    const reserved = Math.min(c.capacity, Math.max(0, c.share - c.primary));
    stock -= c.primary + reserved;
    return { ...c, reserved, order: c.order - c.primary - reserved, capacity: c.capacity - reserved };
  });
  const extras = allocateStock(stock, waiting);
  return new Map(waiting.map(c => [c.to, c.primary + c.reserved + extras.get(c.to)]));
}
