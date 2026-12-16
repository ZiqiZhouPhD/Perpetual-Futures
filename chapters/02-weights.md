# Why exponential weights?

Imagine opening one unit of exposure spread over many expiry dates. Count units of like-sized contracts. Let $U$ have the distribution of their initial times to expiry. Selecting a contract at random, in proportion to its size, is a convenient way to describe the weights. The exchange does not draw a random expiry.

Write $H(u)=\Pr(U>u)$ for the fraction still alive after $u$ units of time. For a single future expiring at $D$, $H(u)$ is one until $D$, then zero. For any nonnegative $U$, integrating the indicator of survival and exchanging nonnegative integrals gives

$$
\mathbb E[U]=\int_0^\infty H(u)\,du.
$$

Thus two portfolios can have equal areas under their survival curves and very different expiry schedules. The equality concerns the area out to infinity. A plot ending at day 180 leaves some exponential weight off the page.

## A design requirement

Suppose a trader wants to combine positions opened on different dates in one order book. An attractive property is that, after scaling by the quantity that remains, an older position has exactly the same maturity profile as a new one. Quantities can then be added without tracking the age of each trade to reconstruct its maturity mix.

**Proposition 1.** For a strictly positive, almost surely finite lifetime with finite mean $D$, invariance of the entire residual maturity distribution at every age with survivors is equivalent to

$$
\begin{aligned}
H(u)&=e^{-u/D},\\
w_D(u)&=-H'(u)=D^{-1}e^{-u/D}.
\end{aligned}
$$

<!-- proof:1 -->

**Proof.** Conditional survival for an additional $v$ at age $u$ is $H(u+v)/H(u)$. Invariance gives $H(u+v)=H(u)H(v)$. If $H(u)=0$ the same identity follows by monotonicity. A zero at any finite $u$ would imply zeros at $u/2^n$ for every $n$, contradicting right continuity and $H(0)=1$.

Consequently $-\log H$ is nondecreasing and additive on the nonnegative reals. Additivity gives linearity on the nonnegative rationals, and monotonicity extends it to all real arguments in the domain. The slope $\lambda$ must be positive because $U$ is finite almost surely. The area under $e^{-\lambda u}$ is $1/\lambda=D$. Substitution proves the converse. $\square$

<!-- /proof -->

A constant mean **at inception** alone does not characterize the distribution. For example, equal weights at 30 and 90 days also average 60. At age 40 only the second maturity survives, with 50 days to go.

## Runoff and replenishment

The density $w_D$ describes how much expires per unit of maturity. The survival function $H$ describes quantity left. Confusing them loses a factor of $1/D$ and changes the units.

For an original unit left alone, after time $h$ the surviving quantity is $e^{-h/D}$. Its half-life is $D\log 2$. At age $D$, about 36.79% remains. In the 60-day example, after 30 days about 60.65% remains and its conditional mean time to expiry is still 60 days.

To restore one unit, add $1-e^{-h/D}$ units of the current mix. To first order this is $h/D$, since

$$
e^{-h/D}=1-\frac{h}{D}+O((h/D)^2).
$$

For a 60-day strip left alone for 30 days, a single top-up therefore buys 39.35% of a fresh unit. Replenishing continuously over the same period buys more. Each instant the maintained portfolio replaces $dt/D$ units, for a total of $30/60=0.50$ units. Some of the replacement contracts have themselves expired by the end of the month.

Replenishment is measured in **contract units**. Market risk per unit can change as the futures curve moves. Under the idealized marking convention, new futures are entered at zero initial value. There may still be liquidity, margin and execution costs in an actual market.

This argument determines quantities. Computing the gain on those quantities requires keeping track of which expiry was held during the price change.
