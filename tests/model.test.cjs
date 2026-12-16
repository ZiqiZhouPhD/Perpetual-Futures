const {test} = require('node:test');
const assert = require('node:assert/strict');
const m = require('../web/model.js');
function close(a, b, tol = 1e-9) {
  assert.ok(Math.abs(a - b) < tol, a + ' differs from ' + b);
}

test('runoff is memoryless and a single future expires at the boundary', () => {
  const H = x => m.survival(60, x).remaining;
  close(H(80) / H(30), H(50));
  close(H(60), 1 / Math.E);
  assert.equal(m.survival(60, 60).single, 0);
});

test('zero, kink, negative payments and saturation', () => {
  assert.deepEqual(m.funding(60, 0, .2), {average:60, marginal:60, rate:0});
  assert.equal(m.funding(60, -12, .2).marginal, null);
  assert.deepEqual(m.funding(60, -18, .2), {rate:-.2, average:90, marginal:Infinity});
  close(m.funding(60, 12, .5).rate, .2);
});

test('the ledger charges positive basis and credits negative basis', () => {
  close(m.ledger(60, 12, 12, 0, 1).gain, -.2);
  close(m.ledger(60, -12, -12, 0, 1).gain, .2);
  close(m.ledger(60, 12, 4, 10, 3).gain, 1.6);
});

test('constant carry matches independent midpoint integration on both sides of zero', () => {
  for (const c of [-.04, 0, .07]) {
    let p = 0;
    const D = .5, du = .0001;
    for (let k = 0; k < 200000; ++k) {
      const u = (k + .5) * du;
      p += du * 100 * Math.exp(c * u) * Math.exp(-u / D) / D;
    }
    const {dated, perpetual} = m.price(100, c, D);
    close(p, perpetual, 1e-6);
    assert.ok(perpetual >= dated);
  }
  assert.equal(m.price(100, .5, 2).perpetual, Infinity);
  assert.equal(m.price(100, .6, 2).perpetual, Infinity);
});

test('a fair fixed coupon repriced at each mark recovers the reset strip', () => {
  const S = 5000, lambda = 365/60, q = .02;
  close(m.resetDays(60, 0), 60);
  close(m.resetDays(60, .05), 59.5108695652);
  for (const r of [-.03, 0, .05]) {
    const c = r-q, A = m.resetDays(60, r)/365;
    const coupon = -c*S*(lambda+r)/(lambda+q);
    close(c*S/(lambda+q) + coupon/(lambda+r), 0);
    close(S - A*coupon, m.price(S,c,A).perpetual);
  }
});

test('geometric strip: age calendar contracts before replenishment', () => {
  const alpha = .25;
  const old = k => 101 + .5 * k;
  const next = k => 100 + 2 * Math.sqrt(k);
  let change = 0, actual = 0, basis = 0, mean = 0;
  for (let k = 1; k <= 200; k++) {
    const w = alpha * (1 - alpha) ** (k - 1);
    actual += w * (next(k-1) - old(k));
    change += w * (next(k) - old(k));
    basis += w * (next(k) - next(0));
    mean += w * k;
  }
  close(mean, 1/alpha);
  close(actual, change - alpha * basis);
});

test('accrual respects partial entry and converges under mesh refinement', () => {
  const day = m.settlement(60, 1, 0, 0);
  close(day.exact, 7.5/60);
  close(day.left, 12/60);
  const half = m.settlement(60, 3, 0, .5);
  close(half.exact, (7.5+3)/4/60);
  close(half.intervals[0].start, .5);
  const fine = m.settlement(60, 10000, 8, .25);
  close(fine.left, fine.exact, .00002);
});

test('truncation and spacing have separate errors', () => {
  const flat = m.grid(60, 90, 4, 0, 5000);
  close(flat.approx, 5000);
  close(flat.buckets.reduce((a,b) => a + b.weight, 0), 1);
  const finer = m.grid(60, 90, 3000, .03, 5000);
  close(finer.approx, finer.truncated, 1e-6);
  assert.ok(finer.full > finer.truncated);
  close(m.grid(60, 2400, 10, .03, 5000).truncated, finer.full);
});

test('both quote conventions reproduce the actual gain on aged contracts', () => {
  for (const [h,D] of [[1,3],[1,60],[5,5],[7,3]]) {
    const a = D/(D+h);
    for (const [slope,move] of [[1.5,4],[-.7,-3],[0,0]]) {
      const F = k => 100 + slope*Math.log1p(k);
      const next = k => 100 + move - slope*Math.sqrt(k);
      let oldQuote = 0, newQuote = 0, actual = 0;
      for (let k = 1; k <= 3000; k++) {
        const weight = (1-a)*a**(k-1);
        oldQuote += weight*F(k);
        newQuote += weight*next(k);
        actual += weight*(next(k-1)-F(k));
      }
      const result = m.timing(D,h,oldQuote-F(0),newQuote-next(0),move);
      close(result.start.gain, actual);
      close(result.end.gain, actual);
      close(result.heldMean, h/result.alpha);
      close(result.heldMean-h, h/result.beta);
    }
  }
  const example = m.timing(3,1,1,2,0);
  close(example.start.payment,.25);
  close(example.end.payment,.5);
  close(example.end.gain,.5);
});

test('a finite curve window survives failure of infinite convergence', () => {
  for (const carry of [.9999999999,1,1.02]) {
    const r=m.grid(365,365,5000,carry,100);
    close(r.approx, r.truncated, 1e-6);
    if(carry>=1) assert.equal(r.full, Infinity);
    if(carry===1) close(r.truncated,100/(1-Math.exp(-1)));
  }
});

test('fixed-expiry drift reconciles with the moving window boundary term', () => {
  for (const carry of [-.04,0,.03]) {
    const r=m.grid(60,180,6,carry,5000);
    // With spot frozen, each dated quote loses c times its mark per year.
    close(carry*r.truncated/365,(r.truncated-5000)/60+r.boundary);
    if(carry===.03) close(r.boundary,.0650776433);
  }
});
