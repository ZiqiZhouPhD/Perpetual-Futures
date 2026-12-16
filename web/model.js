// All time arguments in a formula share a unit. Prices and payments are points.
const Strip = (() => {
  function survival(D, age) {
    return {remaining: Math.exp(-age / D), single: age < D ? 1 : 0, residualMean: D};
  }

  function funding(D, basis, cap) {
    const rate = Math.max(-cap, Math.min(basis / D, cap));
    const average = basis === 0 ? D : basis / rate;
    const gap = Math.abs(basis) - cap * D;
    const marginal = Math.abs(gap) < 1e-10 ? null : gap > 0 ? Infinity : D;
    return {rate, average, marginal};
  }

  // Linear interpolation of the basis makes the trapezoid exact.
  function ledger(D, openingBasis, closingBasis, spotMove, elapsed) {
    const change = spotMove + closingBasis - openingBasis;
    const paid = elapsed * (openingBasis + closingBasis) / (2 * D);
    return {change, paid, gain: change - paid};
  }

  function price(spot, carry, years) {
    const x = carry * years;
    return {
      dated: spot * Math.exp(x),
      perpetual: x < 1 ? spot / (1 - x) : Infinity
    };
  }

  function resetDays(runoffDays, annualRate) {
    const intensity = 365 / runoffDays + annualRate;
    return intensity > 0 ? 365 / intensity : Infinity;
  }

  // One unit of geometrically weighted dated futures. Its opening-basis
  // quote includes spot, but the actual holdings are unchanged.
  function timing(duration, step, openingBasis, closingBasis, spotMove) {
    const beta = step / duration, alpha = step / (duration + step);
    const a = duration / (duration + step);
    const evaluate = (basisScale, payment) => {
      const change = spotMove + basisScale * (closingBasis - openingBasis);
      return {change, payment, gain: change - payment};
    };
    return {
      alpha, beta, heldMean: duration + step,
      end: evaluate(1, alpha * closingBasis),
      start: evaluate(a, beta * a * openingBasis)
    };
  }

  // x is the fraction of a calendar day since the start of the example.
  function settlement(D, steps, amplitude, entry) {
    const basis = x => 12 - 9 * x + amplitude * Math.sin(Math.PI * x);
    const area = x => 12 * x - 4.5 * x * x - amplitude * Math.cos(Math.PI * x) / Math.PI;
    const exact = (area(1) - area(entry)) / D;
    let left = 0;
    const intervals = [];
    for (let i = 0; i < steps; i++) {
      const start = Math.max(entry, i / steps), end = (i + 1) / steps;
      if (start >= end) continue;
      const value = basis(start);
      left += value * (end - start) / D;
      intervals.push({start, end, value});
    }
    return {basis, exact, left, intervals};
  }

  // D and horizon in days. Annualized continuously compounded carry, ACT/365.
  function grid(D, horizon, count, carry, spot) {
    const mass = -Math.expm1(-horizon / D);
    const full = price(spot, carry, D / 365).perpetual;
    // Integrate on the finite window directly. Its value remains finite
    // when the infinite benchmark diverges, even at the removable singularity.
    const z = (carry / 365 - 1 / D) * horizon;
    const truncated = spot * (horizon / D) * (z === 0 ? 1 : Math.expm1(z) / z) / mass;
    const boundary = spot * Math.expm1(carry * horizon / 365) / (D * Math.expm1(horizon / D));
    const width = horizon / count;
    const buckets = Array.from({length: count}, (_, i) => {
      const maturity = width * (i + 0.5);
      const weight = Math.exp(-i * width / D) * -Math.expm1(-width / D) / mass;
      return {maturity, weight, quote: spot * Math.exp(carry * maturity / 365)};
    });
    const approx = buckets.reduce((p, b) => p + b.weight * b.quote, 0);
    return {buckets, full, truncated, approx, mass, boundary};
  }
  return {survival, funding, ledger, price, resetDays, timing, settlement, grid};
})();
if (typeof module !== 'undefined') module.exports = Strip;
