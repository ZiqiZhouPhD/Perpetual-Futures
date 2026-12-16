# Sources and scope

These are research notes by Ziqi Zhou. The aim is to connect a duration convention to the gains on ordinary dated futures, then examine how the connection changes under implementable settlement rules. All examples use synthetic inputs. No venue specification or market estimate is implied.

## Related work

- **Robert J. Shiller (1993).** [Measuring Asset Values for Cash Settlement in Derivative Markets: Hedonic Repeated Measures Indices and Perpetual Futures](https://doi.org/10.1111/j.1540-6261.1993.tb04024.x), *Journal of Finance*. An early treatment of perpetual claims and the choice of recurring settlement cash flows.
- **Dave White and Sam Bankman-Fried (2021).** [Everlasting Options](https://www.paradigm.xyz/writing/everlasting-options). The sections on pricing and replication relate recurring funding to collections of expiring claims. Payment timing matters when comparing their construction with the geometric strip here.
- **Damien Ackerer, Julien Hugonnier and Urban Jermann (2024).** [Perpetual Futures Pricing](https://www.nber.org/papers/w32936), NBER Working Paper 32936. The [discrete payment in equation 6](https://arxiv.org/pdf/2310.11771#page=8) uses the opening basis. The [continuous-time linear case, Theorem 3 and Proposition 3](https://arxiv.org/pdf/2310.11771#page=18) uses a premium intensity $\kappa$ corresponding to $1/D$ here when the extra interest adjustment is zero. The exponential random-time pricing identity is an established result.
- **CME Group.** [Calculating Fair Value](https://www.cmegroup.com/trading/equity-index/fairvalue.html). A practical illustration of financing and index dividends for a dated future. The continuous proportional-yield assumption here simplifies actual dividend schedules.

## How to read the claims

The funding durations are definitions. The characterization uses the memoryless property of exponential lifetimes. The strip calculation is a conditional replication argument, and the pricing result adds assumptions about the pricing measure and the terminal term. The fixed-coupon comparison and the discrete ledger spell out which object each calculation prices. The discussion of actual trading is a research agenda.

When referring to the notes, please credit **Ziqi Zhou, *Perpetual Futures: Duration and Exponential Replication*, research notes (2026)**. For a reproducible reference, include the revision or date you consulted.
