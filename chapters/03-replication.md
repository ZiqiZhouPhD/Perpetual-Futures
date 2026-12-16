# The gain on a rolling strip

Fix a calendar expiry $T$ and denote its continuously marked futures quote by $F_t(T)$ for $t\le T$. A **strip** is a collection of contracts across expiries. Suppose $F_T(T)=S_T$. All contracts use the same settlement currency, index definition and point multiplier.

At time $t$, hold $w_D(T-t)\,dT$ units for expiries in $[T,T+dT]$. Define the displayed quote of this moving strip as

$$
P_t=\int_t^\infty w_D(T-t)F_t(T)\,dT.
$$

The strip always sums to one unit. Its trading gain comes from price changes on the contracts actually held. As time passes, the weights used to calculate the next displayed quote also change.

Isolate the change in the average caused by replacing expiring contracts. A tiny slice of size $dt/D$ leaves at spot. To restore the mix we add the same quantity at the current average quote. That replacement raises the displayed average by approximately $(P_t-S_t)dt/D$ when the strip trades above spot. A fresh contract at its current mark generates no trading profit at entry. We must remove that increase from the displayed change to recover the gain.

## From holdings to funding

**Proposition 2.** In a frictionless continuum of maturities with costless rebalancing at current marks, the gain of the maintained strip is

$$
\boxed{dG_t=dP_t-\frac{P_t-S_t}{D}\,dt.}
$$

The identity is about trading gains before interest on the margin account. It does not require a flat carry curve.

<!-- proof:2 -->

**Regularity.** One sufficient setting is a jointly measurable continuous field on $0\le t\le T$, with fixed-expiry dynamics $d_tF_t(T)=a_t(T)\,dt+b_t(T)\cdot dW_t$ driven by a common finite-dimensional Brownian motion. The coefficients are predictable. On each finite observation window $[0,L]$, define

$$
\begin{aligned}
A_t(T)&=\mathbb E[|F_t(T)|+|a_t(T)|],\\
C_L(T)&=\left(\mathbb E\int_0^{L\wedge T}
\|b_t(T)\|^2dt\right)^{1/2}.
\end{aligned}
$$

Assume

$$
\begin{aligned}
\int_0^L\int_t^\infty w_D(T-t) A_t(T)\,dT\,dt&<\infty,\\
\int_0^\infty w_D(T) C_L(T)\,dT&<\infty.
\end{aligned}
$$

Also assume absolute integrability in expectation of weighted quotes at each fixed time, with $\mathbb E\int_0^L|S_t|dt<\infty$. The first bound covers ordinary Fubini. Since $w_D(T-t)\le e^{L/D}w_D(T)$ on the window, the integral over maturities of the weighted diffusion's space-time $L^2$ norm is finite by the second bound. This justifies stochastic Fubini. Taking the norm before integrating over maturities allows a volatility growing like $e^{cT}$ when $c<1/D$.

**Proof.** For each fixed $T$, differentiate the product $w_D(T-t)F_t(T)$ up to expiry. Its deterministic weight has finite variation and time derivative $w_D(T-t)/D$. Integrate these product identities over $T$, stopping each contract at $T$. Between dates $s$ and $t$ the contracts with $s<T\le t$ leave the quote at $w_D(0)F_T(T)$ per unit of expiry. Thus

$$
\begin{aligned}
P_t-P_s &= G_t-G_s\\
&\quad+\int_s^t\frac{P_u-S_u}{D}\,du .
\end{aligned}
$$

Here the first line on the right collects the gains on fixed calendar expiries, explicitly

$$
G_t-G_s=\int_s^t\bar a_u\,du+\int_s^t\bar b_u\cdot dW_u,
$$

where $\bar a_u=\int_u^\infty w_D(T-u)a_u(T)\,dT$ and likewise for $\bar b_u$. The second line records the increase in weights on survivors and the removal of the expired slice. Rearrangement proves the result. $\square$

<!-- /proof -->

**A one-day example.** Start at a 12-point basis. Let spot rise 5 points while the basis falls linearly to 8. The quote rises by 1 point. With a 10-day duration, the average basis of 10 costs 1 point in funding. The net gain is zero. The illustration interpolates both spot and basis linearly and holds one unit throughout. This is cash-flow accounting for a hypothetical path. It makes no assumption that the path is an equilibrium price forecast.

<!-- lab:ledger -->

A useful check is a positive basis with a flat displayed quote. The long loses money. The portfolio continually replaces maturing contracts that converge to spot. Reading the change in the displayed average alone would miss that loss.

## Why the rest of the curve drops out

For a differentiable, normalized density $w$ satisfying analogous integrability conditions, write $dP_t-dG_t=R_t\,dt$. The same calculation gives

$$
R_t=-w(0)S_t-\int_0^\infty w'(u)F_t(t+u)\,du.
$$

Generally this adjustment depends on the whole curve. If we require it to equal $(P_t-S_t)/D$ **for every test curve**, subtract the identities for curves differing by any smooth bump away from zero. The integral of $w'+w/D$ against each such bump must vanish. For continuously differentiable $w$, this implies $w'=-w/D$ everywhere in the interior. Normalization gives $w(0)=1/D$.

The qualification about test curves matters. Observing a single flat curve could never establish uniqueness. This argument characterizes a rule that works across curves.

## A change of quotation

Let $f_t=(S_t-P_t)/D$ denote the signed funding **received** by the long. For constant $D$, the very same gain reads

$$
\begin{aligned}
P_t&=S_t-Df_t,\\
dG_t&=dS_t+f_t\,dt-D\,df_t.
\end{aligned}
$$

The last term re-marks the funding quote. A contract promising a fixed $f_0$ for life has different cash flows. The next chapter prices both contracts and explains why that distinction matters.
