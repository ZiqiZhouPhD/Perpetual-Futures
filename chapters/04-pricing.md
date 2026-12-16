# Pricing and carry

The preceding argument starts from a futures curve. Now start from a contract promising the long $dP_t-(P_t-S_t)dt/D$. Can its quote be recovered from spot dynamics alone?

## A boundary condition at infinity

Fix a pricing measure $\mathbb Q$ for a frictionless, continuously settled market, with a strictly positive cash account $A_t$ as numeraire. Assume variation margin can be reinvested or financed at its rate. The discounted gains process $\int_0^t A_s^{-1}\,dG_s$ of a zero-value contract is a local martingale under $\mathbb Q$. Since $A$ is continuous and locally bounded, integrating back against $A$ makes $G$ a local martingale as well. With $\lambda=1/D$ this implies

$$
dP_t=\lambda(P_t-S_t)\,dt+dM_t,
$$

where $M$ is a local martingale. Here discounting applies to the **cash flows**. Applying the usual present-value formula directly to the futures quote would add an erroneous interest term.

**Proposition 3.** Suppose $\mathbb E^\mathbb Q\int_0^\infty e^{-\lambda u}|S_u|du<\infty$, quotes are integrable at fixed dates, and the stochastic integral of $e^{-\lambda u}$ against $M$ is a true martingale on each finite horizon. Require the terminal term $e^{-\lambda (T-t)}\mathbb E_t^\mathbb Q[P_T]$ to tend to zero in $L^1$ for each fixed $t$. Then the unique quote in this class is

$$
P_t=\int_0^\infty \lambda e^{-\lambda u}
\,\mathbb E_t^\mathbb Q[S_{t+u}]\,du.
$$

<!-- proof:3 -->

**Proof.** Multiply the dynamics by $e^{-\lambda t}$ and apply the product rule. The terms in $\lambda P_t$ cancel. Integration to $T$ and conditional expectation give

$$
\begin{aligned}
P_t&=e^{-\lambda(T-t)}\mathbb E_t^\mathbb Q[P_T]\\
&\quad+\mathbb E_t^\mathbb Q\int_t^T
\lambda e^{-\lambda(s-t)}S_s\,ds.
\end{aligned}
$$

The first term vanishes by hypothesis. Absolute integrability permits conditional Fubini and convergence of the second term. For existence, define $P$ by the proposed formula. Then

$$
\begin{aligned}
&e^{-\lambda t}P_t+\int_0^t \lambda e^{-\lambda s} S_s\,ds\\
&\quad=\mathbb E_t^\mathbb Q\int_0^\infty \lambda e^{-\lambda s} S_s\,ds
\end{aligned}
$$

is a true martingale. The omitted tail of an absolutely integrable integral vanishes in $L^1$, giving the boundary condition. The product rule recovers the required dynamics. $\square$

<!-- /proof -->

Without the terminal restriction one could add $Ce^{\lambda t}$ to a solution for any constant $C$. The cash-flow equation would still hold. This is why a contract with no final settlement needs an explicit pricing condition at infinity. Uniqueness here is for the specified measure and contract class. If a market admits multiple pricing measures, choosing one can itself require more information.

For conventional futures that are true $\mathbb Q$-martingales up to expiry, $F_t(T)=\mathbb E_t^\mathbb Q[S_T]$. Substituting gives exactly the strip of Proposition 2. Ackerer, Hugonnier and Jermann derive the related [random-maturity representation](https://arxiv.org/pdf/2310.11771#page=19) for linear currency perpetuals. Here a draw from the weights is a way to evaluate an integral, while the strip argument describes a trading strategy.

## Equity index with constant carry

Take a tradable, frictionlessly replicated index with constant continuous dividend yield $q$ and constant financing rate $r$. Assume its dividend-reinvested discounted price is a true martingale. With net carry $c=r-q$, this gives $F_t(t+u)=S_t e^{cu}$. For a positive spot index the integral is finite exactly when $cD<1$:

$$
P_t=S_t\int_0^\infty \lambda e^{-(\lambda-c)u}du
=\frac{S_t}{1-cD}.
$$

At the boundary the integrand is constant. Beyond it the integrand grows. This failure belongs to the infinite-horizon constant-carry model. Extrapolating a curve indefinitely is a strong assumption.

A conventional future at the mean maturity quotes $S_te^{cD}$. The convexity of $e^{cu}$ in $u$ makes the strip quote larger for any nonzero $c$ in the convergence region, including negative carry. For small $x=cD$ the difference is $S_t(x^2/2+O(x^3))$. Thus a single future is a good first-order comparison near zero carry.

<!-- lab:carry -->

At $S=5{,}000$, $r=5\%$, $q=2\%$ and $D=60/365$ years the perpetual is approximately 5,024.78 and the 60-day future approximately 5,024.72. The difference of about 0.061 index points comes entirely from dispersing maturity. All numerical inputs in these notes are illustrative.

**Sensitivity.** Holding spot and duration fixed, the log quote sensitivity to a parallel change in constant carry is

$$
\frac{\partial\log P}{\partial c}=\frac{D}{1-cD}.
$$

It equals $D$ at zero carry only. After weighting by contributions to the quote, $w_D(u)F_t(t+u)/P_t$ simplifies to $(\lambda-c)e^{-(\lambda-c)u}$. Its mean is $1/(\lambda-c)$, precisely the sensitivity above. This differs from the mean of the contract quantities.

**A direct hedge check.** For fixed $c,D$ put $k=1/(1-cD)$. The perpetual quote is $kS$. Its long pays $(k-1)S_t/D=kcS_t$ per year, so its gain is $k(dS_t-cS_t\,dt)$. This equals the excess gain on $k$ units of a dividend-paying index financed at $r$, with cash gains swept out at each mark. It explains why one unit of strip quantity need not have a spot delta of one. The hedge relies on constant carry and frictionless access to the index.

## A fixed coupon changes the economics

Write $L$ for the physical runoff time of a declining payment stream and $\delta=1/L$ for its decay rate. We reserve $D$ for the maintained strip's mean time to expiry. A newly struck unit pays its long $e^{-\delta u}(dS_{t+u}+f_0\,du)$ at age $u$, with a **fixed** coupon $f_0$ in points per year. No intermediate reset payment occurs. Assume constant $r,q$, $\delta+r>0$, $\delta+q>0$, and sufficient integrability for the discounted stochastic term to have zero expectation on finite horizons and an $L^1$ limit.

Under $\mathbb Q$ the drift of $S$ is $cS$. The expected discounted gain of this stream is

$$
\begin{aligned}
&V_t(f_0)\\
&=\int_0^\infty e^{-(\delta+r)u}(cS_te^{cu}+f_0)\,du\\
&=\frac{cS_t}{\delta+q}+\frac{f_0}{\delta+r}.
\end{aligned}
$$

The fair fixed coupon at inception $t$ is therefore $f_t^*=-cS_t(\delta+r)/(\delta+q)$. A change of one point per year in that fixed coupon is worth $1/(\delta+r)$ points today per surviving unit. Using the physical runoff time $L$ as its present-value multiplier would silently assume zero discounting.

The continuously marked strip with mean maturity $D=L$ has a current signed receipt rate $f_t=-cS_t/(1-cD)$ when $cL<1$. Why do the two formulas differ? Replacing an old coupon with a new one requires a payment equal to the value of their remaining difference.

## Resetting the coupon and topping up

**Proposition 4.** Under the assumptions on the fixed stream above, with continuous semimartingale spot, continuously closing and restriking the declining stream at fair coupons, with immediate replenishment to one unit, produces the gain of a maintained strip with mean maturity

$$
\boxed{D_*=\frac{1}{\delta+r}=\frac{L}{1+rL}.}
$$

<!-- proof:4 -->

**Proof.** At time $t$ enter one unit at the fair coupon $f_t^*$. After $h$ years its remaining quantity is $e^{-\delta h}$. Close that remainder at fair value. By linearity of $V$ in the coupon and $V_{t+h}(f_{t+h}^*)=0$, the long receives the signed closeout

$$
e^{-\delta h}D_* (f_t^*-f_{t+h}^*).
$$

Open a fresh full unit at zero value. As the mesh goes to zero on a finite horizon, the original payments over each short interval contribute $dS_t+f_t^*dt$ and closeouts contribute $-D_*\,df_t^*$. For continuous semimartingale spot, the within-step decay factors converge uniformly to one and the fair coupon is a constant multiple of spot, giving convergence of the corresponding stochastic sums in probability.

Define the reset quote $P_t^*=S_t-D_*f_t^*$. Then

$$
\begin{aligned}
P_t^*&=S_t\frac{\delta+r}{\delta+q}
=\frac{S_t}{1-cD_*},\\
dG_t^*&=dP_t^*-\frac{P_t^*-S_t}{D_*}\,dt .
\end{aligned}
$$

Since $1-cD_*=(\delta+q)/(\delta+r)>0$, both the quote and the gain match the strip with mean $D_*$. $\square$

<!-- /proof -->

For 60 days of physical runoff and 5% annual interest the reset duration is about 59.51 days. At zero interest the two clocks agree. At positive interest the reset payment puts less weight on distant coupons, so the effective duration is shorter.

<!-- lab:reset -->

**Design implication.** To target funding duration $D_{\rm target}$ through this particular coupon design, choose $\delta=1/D_{\rm target}-r$, provided the decay rate is positive and the integrability conditions hold. A 60-day target at 5% calls for about 60.50 days of physical runoff. A directly specified futures strip needs no such conversion. The adjustment belongs to the discounted coupon closeout. Applying it again to ordinary marked futures would change the contract.
