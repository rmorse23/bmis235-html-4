# HTML-4: Curve Coach

**By:** Tre Morse (rmorse)
**Live site:** https://bmis235-html-4-67y.pages.dev

## My path
Path 2, Full build. I picked it because I wanted to see how much stronger AI is compared to what I know that I can do.

## The problem (my words, written without AI)
- **The problem:** Macroeconomics
- **How I know it's real:** F on my test
- **What "fixed" looks like:** Pass a test with an 80 or higher

## What's on the site
- `index.html`: home page with the problem, my tools, and "Did it work?"
- `curve-lab.html`: interactive AD / SRAS / LRAS graph with sliders and a long-run adjustment button
- `shift-drill.html`: event practice (which curve, which direction, why, then the effect on P and Y). Missed events come back, and scores are saved in the browser.
- `shifters-sheet.html`: study sheet listing every shifter, short-run vs long-run results, and the common trick questions
- `graph.js`: the graph code that the Curve Lab and Shift Drill share
- `styles.css`: styles for the whole site

## What I decided vs what AI built
- **I decided:** the problem, the topic to focus on (AD, SRAS and LRAS: shifting the curves and why they shift), and the kinds of tools.
- **AI built:** the code, the first draft of the drill questions and study sheet, and the "why it should help" line under each tool on the home page.
- **I checked it by:** [how you checked the content against your notes or textbook, and what you fixed]

## Deploying
Plain HTML, so there's no build step. In Cloudflare, go to Workers & Pages, create an application, choose Pages, connect to Git, and pick `bmis235-html-4`. Leave the build command empty and set the output directory to `/`.
