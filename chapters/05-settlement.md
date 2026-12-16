# Settlement on a clock

A settlement rule needs at least three choices. When is the basis sampled? Which positions accrue funding? When is the transfer paid? Different answers lead to different contracts even if their continuous-time limits agree.

## An exact discrete strip

Let dates be $t_n=nh$ and write $F_n(k)=F_{t_n}(t_{n+k})$, with $F_n(0)=S_n$. At each date hold weights $p_k=(1-a)a^{k-1}$ on expiries $k=1,2,\ldots$, for $0<a<1$. Define $P_n=\sum_{k\ge1}p_k F_n(k)$, $B_n=P_n-S_n$ and $\Delta P_n=P_{n+1}-P_n$. Assume all sums below converge absolutely and that the contracts settle on the same clock.

**Proposition 5.** Writing $\alpha=1-a$, the long's one-step gain on the unit strip is

$$
G_{n+1}-G_n=P_{n+1}-P_n-\alpha B_{n+1}.
$$

<!-- proof:5 -->

**Proof.** Age the contracts by one step before replacing expired quantity. The first expires at $S_{n+1}$ and the rest satisfy $p_{k+1}=a p_k$. Hence the gain is

$$
\begin{aligned}
&\sum_{k\ge1}p_k[F_{n+1}(k-1)-F_n(k)]\\
&=\alpha S_{n+1}+aP_{n+1}-P_n\\
&=\Delta P_n-\alpha B_{n+1}.
\end{aligned}
$$

Adding $\alpha$ units of the current strip at the new marks restores the initial profile without an entry payment. $\square$

<!-- /proof -->

As a small ledger check, let $\alpha=1/4$, $S_{n+1}=100$, $P_n=101$ and $P_{n+1}=102$. The expired slice contributes 25 to the closing weighted marks and the rest contributes 76.5. The gain is 0.5. The one-point quote change less a half-point payment gives the same number.

## Which duration should a time grid preserve?

The geometric series gives mean maturity $h/\alpha$. Matching the survival of the continuous exponential over a step sets $a=e^{-h/D}$. The mean on this grid is

$$
\frac{h}{1-e^{-h/D}}=D+\frac{h}{2}+O(h^2/D).
$$

The extra time comes from moving each maturity up to the next grid date. To match the **mean** instead, set $\alpha=h/D$ for $0<h<D$. With $h=D$ everything expires in one step. With $h>D$ there is no positive mixture on these future grid dates with mean $D$.

## Two quotes for the same holdings

Imagine the exchange wants to announce the payment at the **start** of each period. If we keep both quote and coefficient fixed, switching from closing to opening basis changes the payment by $\alpha(B_n-B_{n+1})$. But the exchange can also change its quotation convention.

**Proposition 6.** Keep the unit portfolio of Proposition 5. Set $\beta=\alpha/a$ and display the adjusted quote $X_n=\alpha S_n+aP_n$. Its opening-basis rule generates exactly the same gain as the closing-basis rule on $P$:

$$
\begin{aligned}
\Delta G_n&=\Delta P_n-\alpha B_{n+1}\\
&=\Delta X_n-\beta(X_n-S_n).
\end{aligned}
$$

<!-- proof:6 -->

**Proof.** Since $X_n-S_n=aB_n$, the opening payment is $\alpha B_n$. Also $X_n=P_n-\alpha B_n$, so the change in displayed quote absorbs exactly the difference between the two payments.

$$
\begin{aligned}
\Delta X_n-\alpha B_n
&=\Delta P_n-\alpha\Delta B_n-\alpha B_n\\
&=\Delta P_n-\alpha B_{n+1}.
\end{aligned}
$$

The equality holds path by path when both transfers are **paid at the end** of the step. Announcing the payment earlier differs from moving its cash date. $\square$

<!-- /proof -->

Spot enters the displayed quote. The trader still holds only the original unit strip of dated futures. In the numerical example above, take $S_n=100$ as well. Then $a=3/4$ and $\beta=1/3$.

| Convention | Initial quote | Final quote | Payment | Gain |
|---|---:|---:|---:|---:|
| Closing basis | 101.00 | 102.00 | 0.50 | 0.50 |
| Opening basis | 100.75 | 101.50 | 0.25 | 0.50 |

<!-- lab:timing -->

**What maturity does each quote imply?** The $P$ weights begin one step ahead. The $X$ weights begin at spot, with mass $\alpha a^k$ at $k=0,1,\ldots$. Their means are $h/\alpha$ and $ha/\alpha=h/\beta$, exactly one step apart. To deliver opening funding duration $D=h/\beta$, use $\alpha=h/(D+h)$. The actual futures held have mean $D+h$. This difference vanishes in the continuous limit.

There is also a pricing check. With a known one-step financing rate and zero conditional expected gain under the pricing measure, the opening rule implies

$$
X_n=\alpha S_n+a\,\mathbb E_n^\mathbb Q[X_{n+1}].
$$

Iterate the recursion. If the geometric sum is absolutely integrable and $a^j\mathbb E_n^\mathbb Q[X_{n+j}]$ vanishes, this yields the same geometric weights beginning at spot, provided dated futures quote conditional expected spot. This is the constant-coefficient, zero-extra-interest case of [Ackerer, Hugonnier and Jermann, equations 4–7](https://arxiv.org/pdf/2310.11771#page=8). The identity in Proposition 6 adds a check on realized gains.

## Accrual over a holding period

For a position held continuously from $s$ to $t$, the benchmark signed funding charged to the long is

$$
A_{s,t}=\frac{1}{D}\int_s^t B_u\,du.
$$

This is nominal accrued funding. Delayed cash settlement may require interest adjustments to preserve present value. A time grid gives a practical approximation by multiplying the observed basis at the start of each interval by its length and dividing by $D$. For a partial first interval, use the trade time and its basis. Stop at exit. A rule charging every position open at a snapshot instead assigns a different exposure to a trader who entered just before that snapshot.

For a reproducible example take $D=60$ days and a one-day basis path $B(x)=12-9x+A\sin(\pi x)$, where $x$ is the fraction of the day elapsed and $A$ is the midday bump in points. A full day's exact funding is $(7.5+2A/\pi)/60$ points. Later entry excludes the earlier part of the path.

<!-- lab:settlement -->

For a differentiable basis with $|B'_u|\le L$, the absolute left-sampling error on an interval of length $h_i$ is bounded by $Lh_i^2/(2D)$, by integrating the pointwise error $Lu$. Over a partition it is at most $L(t-s)\max_i h_i/(2D)$. This deterministic bound needs smoothness. Diffusion paths do not generally satisfy it.

## Overnight gaps

Suppose the last synchronized basis is 12 points and the first reliable reopening basis is 3. For a 16-hour closure and 60-day duration, carrying the close charges 0.1333 points. A linear bridge between those endpoints charges 0.0833. Their difference of 0.05 is a difference between conventions. Neither endpoint reveals an unobserved path.

A specification should state the day count, index fallback, treatment of holidays and allocation to entrants during closure. A calendar clock keeps accruing overnight. A trading clock pauses, changing the meaning of a day of duration. A synthetic spot inferred from the same futures being priced introduces a circular input that needs its own model.
