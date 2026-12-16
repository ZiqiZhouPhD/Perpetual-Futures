# What duration measures

A portfolio manager wants to hedge an equity index for as long as the portfolio exists. A dated future specifies exactly when the hedge ends. A perpetual can be held through successive settlements. What, then, would it mean to ask for a **60-day perpetual**?

Consider a quote of 5,012 against a spot index of 5,000. Suppose a long pays 0.20 index points per day while that spread persists. Sixty days of payments add up to the 12-point spread. This thought experiment holds the market still. Tomorrow's spread could halve, reverse sign or disappear.

**The central result.** A rolling portfolio of ordinary futures can generate exactly this payment rule. Give each expiry an exponentially declining weight, keep the total number of contracts constant, and mark each contract continuously. Then the time needed to cover a frozen basis equals the portfolio's mean remaining maturity. We will derive the payment from the holdings, then run the argument backward from the payment to a price.

## Choose the unit and the sign

Work with a linear contract and a multiplier of one currency unit per index point. Write $S_t$ for the ex-dividend spot index, $P_t$ for the perpetual quote and $B_t=P_t-S_t$ for the basis. The long pays a signed cash flow at rate $\phi_t$ in **points per unit of time**. A negative payment is a receipt. With continuous marking, cumulative trading gain $G$ satisfies

$$
dG_t=dP_t-\phi_t\,dt.
$$

A futures quote is a reference for changes in value. Opening a newly marked contract at 5,012 does not require paying 5,012 points. Margin balances and their interest are separate from the trading gain here.

| Symbol | Meaning | Unit |
|---|---|---|
| $S_t$, $P_t$, $B_t$ | Spot, perpetual quote, quote minus spot | Index points |
| $F_t(T)$ | Quote today for the fixed expiry $T$ | Index points |
| $G_t$ | Cumulative gain to the long, including funding | Index points |
| $\phi_t$, $f_t$ | Funding paid and received by the long, $f_t=-\phi_t$ | Points per unit time |
| $D$, $u$ | Duration and time until expiry | Days or years, used consistently |

Examples with annual rates convert calendar days to years by dividing by 365. The financing rate and dividend yield are continuously compounded.

A quoted percentage needs a conversion. If a contract charges fraction $a$ of a reference notional $N$ over interval $h$, its equivalent average cash rate per contract is $aN/h$. Divide by the multiplier to obtain points per unit of time. The reference notional, sampling rule and currency all matter.

## Two definitions for a funding rule

For a memoryless payment rule $\phi(B)$, define **average funding duration** and **marginal funding duration** by

$$
\begin{aligned}
D_{\rm avg}(B)&=\frac{B}{\phi(B)},\\[4pt]
D_{\rm marg}(B)&=\frac{1}{\phi'(B)}.
\end{aligned}
$$

Use each ratio where its denominator exists and is nonzero. The first measures a positive time to cover a frozen basis when payment and basis have the same sign. The second gives the local change in basis per unit change in the payment rate. Both have units of time. These names are conventions used in these notes.

For $\phi(B)=B/D$ with $D>0$, both equal $D$ wherever the ratios exist. At zero basis the first is $0/0$. Its continuous extension is $D$. More generally, differentiability at zero with $\phi(0)=0$ and $\phi'(0)>0$ gives the limit $1/\phi'(0)$ directly from the definition of a derivative.

**Counterexample.** Cap the absolute daily payment at $m>0$ by setting

$$
\phi(B)=\max(-m,\min(B/D,m)).
$$

Above the cap in absolute value, average duration is $|B|/m$. The slope is zero, so no finite marginal duration exists. At the kink the two one-sided slopes disagree.

For a 60-day rule capped at 0.20 points per day, the cap begins at a 12-point basis. At 18 points the payment still equals 0.20, so covering the basis would take 90 days.

<!-- lab:funding -->

A rule with a fixed interest component can give a negative ratio. In that case payments move in the wrong direction to cover the signed basis. A zero payment at nonzero basis never covers it. If payments use a trailing average, the same current basis can generate different transfers. We would need the history or a sufficient state variable before assigning either duration.

## Which clock?

A funding interval says **when** money changes hands. Duration measures **how much** a given basis costs per unit time. A 60-day rule could settle each minute, each hour or each day. A settlement schedule alone cannot identify duration.

Nor is $D$ a promised convergence date, a statistical half-life of the observed basis, or a bond's interest-rate sensitivity. The next question is constructive. Can a portfolio of dated futures have a mean remaining maturity that exactly matches this funding duration?
