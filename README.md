# HTML-4: Curve Coach

**By:** Tre Morse (rmorse)
**Live site:** https://bmis235-html-4-67y.pages.dev

## My path
Path 2, Full build. I picked it because I wanted to see how much stronger AI is compared to what I know that I can do.

## The problem (my words, written without AI)
- **The problem:** ECON202, I struggled with the moving of the graphs in the loanable funds market.
- **How I know it's real:** I got a 61% on my test
- **What "fixed" looks like:** Pass a test with an 80 or higher

## What's on the site
- `index.html`: home page with the problem, my tools, and "Did it work?"
- `loanable-funds-lab.html`: interactive loanable funds graph with sliders for saving, investment demand and the government budget, plus event buttons
- `shift-drill.html`: event practice (which curve, which direction, why, then the effect on r and Q, plus private investment for government events). Missed events come back, and scores are saved in the browser.
- `loanable-funds-sheet.html`: study sheet listing what shifts supply and demand, a results table, crowding out, the saving formulas, and the trick questions
- `graph.js`: the graph code and the deficit-style setting that the Lab and Drill share
- `styles.css`: styles for the whole site

## What I decided vs what AI built
- **I decided:** the problem, the topic to focus on (at first AD/AS; I switched it to the loanable funds market because that was the right topic), and the kinds of tools.
- **AI built:** the code, the first draft of the drill questions and study sheet, the "why it should help" line under each tool on the home page, and the wording of the "How I used it" and "Tested by" answers (from my notes).
- **I checked it by:** I compared the drill answers and the study sheet to my chapter 6 notes, and they matched.

## Deploying
Plain HTML, so there's no build step. In Cloudflare, go to Workers & Pages, create an application, choose Pages, connect to Git, and pick `bmis235-html-4`. Leave the build command empty and set the output directory to `/`.
