# From a curve to listed contracts

A continuum of expiries is a useful benchmark. A hedge desk has a finite set of futures and a choice about the missing tail. We can quantify two sources of approximation error before introducing bid–ask spreads or market impact.

## Truncation

Keep maturities up to $H>0$. With $p=e^{-H/D}$, the retained mass is $1-p$. Normalize the remaining weights to one and denote the resulting quote by $P_H$. Let $P_{\rm tail}$ be the conditional mean quote beyond $H$. The law of total expectation gives

$$
P_H-P=p(P_H-P_{\rm tail}).
$$

A small omitted mass is reassuring only if the tail quotes are controlled. For $F_t(t+u)=S_te^{cu}$, $cD<1$, the omitted **share of the quote** is $e^{-(1/D-c)H}$, which can be much larger than $p$ at positive carry. Direct integration gives

$$
P_H=P\,\frac{1-e^{-(1/D-c)H}}{1-e^{-H/D}}.
$$

At zero carry all the quotes are equal. Normalizing the truncated mix then eliminates quote error, despite the missing maturities. For a finite horizon the integral exists even if the infinite strip diverges. At $c=1/D$ its unnormalized integrand is the constant $S_t/D$, so $P_H=S_tH/[D(1-e^{-H/D})]$. A finite price in a truncated model does not by itself justify an infinite extension.

## Assigning contracts to buckets

Divide $[0,H]$ into buckets with boundaries $0=b_0<\cdots<b_N=H$. Choose one representative listed maturity $u_i$ within each bucket. Its normalized quantity is

$$
\begin{aligned}
a_i&=\frac{e^{-b_{i-1}/D}-e^{-b_i/D}}{1-e^{-H/D}},\\
\widehat P&=\sum_{i=1}^N a_iF_t(t+u_i).
\end{aligned}
$$

These weights are nonnegative and telescope to one. If the curve is Lipschitz with constant $K$ on the retained interval, then

$$
|\widehat P-P_H|\le K\max_i\max_{u\in[b_{i-1},b_i]}|u-u_i|.
$$

This follows by bounding the pointwise approximation in each bucket and summing its probability mass. Midpoint representatives cut the maximum distance to half a bucket width. The illustration uses a synthetic, evenly spaced grid with those midpoints. An exchange calendar rarely offers exactly those dates.

Take an index of 5,000, a 60-day duration, 3% annual net carry and a 365-day year. With six equal buckets out to day 180 the strip omits 4.98% of the original mass. The tail error $P_H-P$ is about $-3.924$ points and the grid error $\widehat P-P_H$ is about $+0.512$ points.

<!-- lab:grid -->

The two signed errors add to about $-3.412$ points. Increase the bucket count while fixing the horizon. The grid error tends to zero while the truncation error survives. Now increase the horizon while fixing the count. Tail coverage improves, but wider buckets can make the grid error larger. Opposing signed errors can accidentally cancel.

## A boundary term that a price fit misses

Consider a **moving** continuous window of length $H$ with normalized density $w_H(u)=w_D(u)/(1-p)$ inside it. Under the regularity of Proposition 2, differentiating the window adds a new term at its far end. Each instant the window admits weight $w_H(H)dt$ at $F_t(t+H)$ and loses $w_H(0)dt$ at spot. Interior weights grow at rate $1/D$. Since $w_H(0)-w_H(H)=1/D$, the gain satisfies

$$
\begin{aligned}
&dP_H-dG_H=\frac{P_H-S_t}{D}\,dt\\
&\qquad+w_H(H)[F_t(t+H)-S_t]\,dt.
\end{aligned}
$$

The second line is the extra adjustment for a moving cutoff. With the six-bucket example's horizon and carry, the **continuous** window contributes about 0.065 additional points per day to this adjustment. A discrete listed hedge has its own roll dates and needs a separate ledger. Matching today's quote to several decimal places cannot establish a match in daily gains.

## What would count as evidence?

A quote fit is only the first check. To assess an implementable hedge, retain each **calendar expiry identifier** across consecutive marks. With holdings $a_{n,i}$ chosen before the next move, compare

$$
\sum_i a_{n,i}\,[F_{t_{n+1}}(T_i)-F_{t_n}(T_i)]
$$

against the perpetual's actual net gain over the same period. Use official expiry settlements for contracts that mature. With irregular expiries, split the calculation at each roll or settlement. Recalculate holdings only after attributing gains to the old positions.

A useful empirical study would report the mean and dispersion of daily differences, worst gap loss, turnover, bid–ask costs and margin requirements. Compare a single front contract, a conventional rolling hedge and a finite exponential strip at the same initial index exposure. Test sensitivity to dividend surprises, holiday closures and sparse long-dated liquidity.

These are proposals for measurement. The examples here contain no trading data. The frictionless construction alone cannot establish lower transaction costs, greater order-book depth, legal classification or lower realized hedge risk.

## The result in one sentence

With linear funding and continuous marking, a constant duration can be read both as the time for a frozen basis to pay for itself and as the mean remaining maturity of a continuously replenished exponential strip. The equality relies on the contract's cash-flow convention. Changing the timing, the weighting rule or the available expiries changes what has to be proved.
