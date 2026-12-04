# Quizziee

A small quiz app made of plain HTML, CSS and JavaScript. No accounts, database or build step.

| File | What it holds |
|---|---|
| `index.html` | Page and search/preview tags |
| `style.css` | Design, including the five themes |
| `app.js` | How the app works |
| `bg/` | One background picture for each theme. Upload this folder too |
| `sheet-script.js` | The Google script shown in Results setup |
| `favicon.svg`, `og-image.png` | Tab icon and link preview picture |
| `robots.txt`, `sitemap.xml` | For search engines |

## Put it online

### GitHub Pages
1. On github.com, create a new **public** repository, for example `Quizziee`.
2. Choose **Add file > Upload files**, add all the files, and commit.
3. Open **Settings > Pages**. Under "Build and deployment" pick **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
4. After a minute or two the site is at `https://YOUR-USERNAME.github.io/Quizziee/`.

### Vercel
1. Sign in at vercel.com with GitHub.
2. **Add New > Project**, import the repository.
3. Framework preset **Other**, leave the build settings empty, **Deploy**.

## Collect scores (once)
Open your online site, click **Results setup** and follow the steps there. Scores are saved to your own Google Sheet.
If you edit the script later, publish it with **Deploy > Manage deployments > edit > New version**.

## Short student links (optional)
1. Finish the score setup above (if you set it up earlier, paste the new script over the old one and publish a **New version**).
2. In `app.js`, paste your Web app URL into `SITE_SCRIPT_URL` near the top of the script, then push.
3. On the online site, open **Results setup**, check the teacher key matches the one in your script, and click **Save**.

Links then look like `https://YOUR-SITE/#abc234`. Quizzes are stored in the **Quizzes** tab of your sheet; deleting a row switches that link off.

## Add a quiz from Excel
**Import > Download Excel template**, fill one question per row (question, options A-D, correct letter), rename the file to the quiz name and upload it.

## Teacher and students
- **Teacher:** uses the site itself to make quizzes and share links, and reads scores in the Google Sheet.
- **Students:** open a shared link, enter their name and play. No account needed.

## Good to know
- Quizzes are saved in the browser you made them in, separately for each address. Use **Export all** to back up or move them.
- Editing a quiz, or changing the results address, does not change links already sent. Share a new one.
- There is no login. Someone who visits the site without a link sees an empty library of their own, never yours.
- The answers and the results address are inside the link. A determined student could read the answers or send a made-up score, so use this for practice, not graded exams.
- Excel import and the template need an internet connection.

## Scoring
Each right answer earns 10 points, with a bonus for answers in a row. A wrong answer or time-out scores 0 and restarts the streak. Answering faster earns nothing extra.

| Right answers in a row | Points each |
|---|---|
| 1 to 5 | 10 |
| 6 to 10 | 12 |
| 11 to 15 | 15 |
| 16 to 20 | 18 |
| 21 onwards | 20 |

## Power-ups
After every 4th question a mystery box appears; opening it gives one random power-up, shown as a round badge below the question. Students start with none and tap a badge before answering. Quizzes of 4 questions or fewer have no boxes, and neither does "Retry missed".

| Power-up | Effect |
|---|---|
| Double XP | Double points if this question is right |
| Immunity | Stays on until the next wrong answer, which then keeps the streak and costs nothing |
| +10 seconds | Extra time on this question |
| Double jeopardy | Right: double points. Wrong: lose what the question was worth (score never goes below 0) |
| 50-50 | Removes two wrong choices out of four (one out of three) |

Double XP and Double jeopardy cannot be used on the same question.

## Search engines
- The tags assume the site is at https://disha802.github.io/Quizziee/. If you use Vercel, another repository name or your own domain, replace that address in `index.html`, `robots.txt` and `sitemap.xml`.
- Add the site in Google Search Console (**URL prefix**), verify it, and submit `sitemap.xml`.
- On GitHub Pages project sites, search engines do not read `robots.txt` from a subfolder, so submit the sitemap by hand.
