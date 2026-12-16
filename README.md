# Perpetual Futures: Duration and Exponential Replication

**Ziqi Zhou · Research notes · 2026**

**[Explore the interactive website →](https://ziqizhouphd.github.io/Perpetual-Futures/)**

Follow the derivations, adjust the model parameters, and explore eight interactive examples.

How can a contract that never expires have a 60-day duration?

Start with a futures quote 12 points above spot. If the long pays 0.20 points per day, a frozen basis takes 60 days to cover. Now build a portfolio of ordinary futures that has a mean remaining maturity of 60 days. Under what conditions do those two descriptions represent the same trade?

For a continuously maintained strip with exponential maturity weights, a unit multiplier, frictionless continuous marking and convergence to spot at each expiry, the two calculations meet in the long's gain equation:

$$
dG_t=dP_t-\frac{P_t-S_t}{D}\,dt.
$$

Here $P$ is the perpetual quote, $S$ the spot index and $D$ the mean maturity. The distinction between changes in a quote and gains on the holdings is the key step in the derivation.

## Read the notes

| Chapter | Question |
|---|---|
| [01 · What duration measures](chapters/01-duration.md) | How does a funding cap change average and marginal duration? |
| [02 · Why exponential weights?](chapters/02-weights.md) | Which maturity mix looks the same after it ages? |
| [03 · The gain on a rolling strip](chapters/03-replication.md) | Where does the basis payment come from? |
| [04 · Pricing and carry](chapters/04-pricing.md) | What fixes the quote without a terminal date? |
| [05 · Settlement on a clock](chapters/05-settlement.md) | How can opening and closing funding give the same gain? |
| [06 · From a curve to listed contracts](chapters/06-implementation.md) | How does a moving cutoff change the gain on a finite hedge? |
| [07 · Sources and scope](chapters/07-reading.md) | What is established and what remains to test? |

The HTML edition uses these same chapters. Its eight interactive examples explore runoff, capped funding, a long's daily ledger, carry, coupon resets, payment timing, sampling error and finite replication. The examples use synthetic data. The [related work](chapters/07-reading.md) includes the existing random-maturity pricing result of Ackerer, Hugonnier and Jermann.

### Three ways to explore the argument

1. **Start with 60 days.** On the opening chart, move elapsed time to day 60. Only 36.8% of the original strip remains. Its mean life is still 60 days.
2. **Follow a payment.** Choose **Figures → Two settlement conventions** and try **Sign reversal**. Compare the two quote changes and signed payments. Both rows give the same gain on the dated holdings.
3. **Inspect the hedge.** Choose **Figures → Finite strip** and open **Inspect each expiry**. Compare a longer horizon with finer spacing. A small total quote error can hide offsetting errors.

Select a proof to expand it or use **Show all proofs** for the full derivation. Printing includes every proof and the current figure settings.

## Local reading and editing

Open `_site/index.html` in a browser after building. The file includes its equations, fonts and charts and works offline. The Markdown chapters can be read independently on GitHub.

To rebuild, install [Quarto CLI](https://quarto.org/docs/get-started/) and Node.js 24. The workflow uses Quarto 1.11.9. With Quarto on your path, run these commands from the repository root.

```sh
npm ci --ignore-scripts
npm test
npm run build
```

Set `QUARTO_BIN` to the executable's full path if needed. For a local portable Windows installation the build also checks `work/quarto-local/bin/quarto.exe`. Edit the Markdown in `chapters/`. The `<!-- lab:... -->` comments place experiments in the HTML edition. The `<!-- proof:N -->` and `<!-- /proof -->` comments mark expandable proofs. The numerical functions live in [web/model.js](web/model.js) and their checks in [tests/model.test.cjs](tests/model.test.cjs).

Run `npm run test:site` after building to [exercise the offline reader](tests/reader.cjs). On Windows the tests use installed Edge. On Linux and macOS, run `npx playwright install chromium` once. The tests check links and layout at six widths, sliders and presets, the settlement ledger, keyboard and pointer controls, and print behavior. The browser test dependency stays out of the HTML file.

## Publication boundary

- **Repository.** The root [ignore file](.gitignore) lists the source files intended for sharing. Review `git status --short --untracked-files=all` and `git ls-files` before first publication. Ignore rules cannot remove files already in history.
- **Local only.** Keep unedited drafts, downloaded articles and exchange materials out of the public source list. Use `_research/` for local reference copies and `work/` for experiments. Keep confidential materials outside the checkout.
- **Website.** The [builder](scripts/build.cjs) reads an explicit chapter list, template, styles, scripts, license notices and KaTeX assets. Its only output is `_site/index.html`. To add a chapter, update the source list in `.gitignore`, the builder's chapter list and the reading table above.

For [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), set **Settings → Pages → Build and deployment → Source → GitHub Actions** in the intended repository. Pushes to `main` test and deploy the generated site. Pull requests only test and build. If the first push predates Pages setup, run **Research notes** manually from Actions on `main`. The deployment reports the site URL.

## Credit and reuse

Ziqi Zhou, *Perpetual Futures: Duration and Exponential Replication*, research notes, 2026. Please include the revision or access date if useful.

Original text and illustrations use [CC BY 4.0](LICENSE-CONTENT). Original code uses the [MIT License](LICENSE-CODE). See [LICENSE](LICENSE) for the boundary between the two. Third-party rights remain with their respective owners.
