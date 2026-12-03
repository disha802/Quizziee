# Quizziee

A small quiz app in one file, `index.html`. No accounts, database or build step.

## Put it online

### GitHub Pages
1. On github.com, create a new **public** repository, for example `Quizziee`.
2. Choose **Add file > Upload files**, add `index.html`, and commit.
3. Open **Settings > Pages**. Under "Build and deployment" pick **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
4. After a minute or two the site is at `https://YOUR-USERNAME.github.io/Quizziee/`.

### Vercel
1. Sign in at vercel.com with GitHub.
2. **Add New > Project**, import the repository.
3. Framework preset **Other**, leave the build settings empty, **Deploy**.

## Collect scores (once)
Open your online site, click **Results setup** and follow the steps there. Scores are saved to your own Google Sheet.
If you edit the script later, publish it with **Deploy > Manage deployments > edit > New version**.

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
