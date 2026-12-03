"use strict";
// FOR SHORT STUDENT LINKS: paste your Google web app URL (ends in /exec) between the quotes.
const SITE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby-9qXnjalJZBMSd3OD5N6-VMyDD-odWpOMdHb_O1x0t-auWftilLOr54U-Ui6m9sKn/exec";

const app = document.getElementById("app");
const KEY = "quizmaison.v1";
let timer = null, keyHandler = null;

/* ---------- helpers ---------- */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el) el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return el;
}
function screen(...nodes) {
  document.body.className = "";
  clearInterval(timer);
  keyHandler = null;
  app.replaceChildren(...nodes.filter(Boolean));
  window.scrollTo(0, 0);
}
document.addEventListener("keydown", e => keyHandler && keyHandler(e));
const gameScreen = (...nodes) => { screen(...nodes); document.body.className = "game"; };
const btn = (text, onclick, cls = "") => h("button", { type: "button", className: cls, onclick }, text);
const uid = () => Math.random().toString(36).slice(2, 10);
const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* ---------- sounds (generated here, so there are no audio files) ---------- */
const SOUND_KEY = "quizmaison.sound";
let soundOn = true, audio = null;
try { soundOn = localStorage.getItem(SOUND_KEY) !== "off"; } catch {}
// Browsers only allow audio after a click or key press, so this is first called from "Start".
function audioContext() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!soundOn || !Context) return null;
  audio = audio || new Context();
  if (audio.state === "suspended") audio.resume();
  return audio;
}
function tone(freq, delay, length, wave, volume) {
  const ctx = audioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length);
}
function playSound(right) {
  if (right) [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.35, "triangle", 0.25));
  else [220, 164.81].forEach((f, i) => tone(f, i * 0.18, 0.3, "sawtooth", 0.14));
}
function soundButton() {
  const label = () => soundOn ? "🔔 Sound on" : "🔕 Sound off";
  const b = btn(label(), () => {
    soundOn = !soundOn;
    try { localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off"); } catch {}
    b.textContent = label();
    audioContext();
  });
  return b;
}

const stored = key => { try { return localStorage.getItem(key) || ""; } catch { return ""; } };

/* ---------- light and dark ---------- */
const THEME_KEY = "quizziee.theme";
const themeToggle = document.getElementById("theme-toggle");
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === "dark";
  themeToggle.textContent = dark ? "☀️" : "🌙";
  themeToggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
  themeToggle.setAttribute("aria-label", themeToggle.title);
}
// Follows the device setting until the person chooses.
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
setTheme(stored(THEME_KEY) || (prefersDark.matches ? "dark" : "light"));
prefersDark.addEventListener("change", e => { if (!stored(THEME_KEY)) setTheme(e.matches ? "dark" : "light"); });
themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem(THEME_KEY, theme); } catch {}
  setTheme(theme);
});

/* ---------- decoration ---------- */
const COVERS = [["#7c3aed", "#db2777"], ["#0369a1", "#0f766e"], ["#c2410c", "#be185d"], ["#4338ca", "#0284c7"], ["#047857", "#4d7c0f"], ["#9333ea", "#4338ca"]];
// The same title always gets the same colours.
const coverStyle = title => {
  const [a, b] = COVERS[[...title].reduce((sum, c) => sum + c.codePointAt(0), 0) % COVERS.length];
  return `background: radial-gradient(circle at 80% 15%, #ffffff55, transparent 45%), linear-gradient(135deg, ${a}, ${b})`;
};
function confetti(count) {
  const colours = ["#ffd23f", "#ff5d8f", "#4cc9f0", "#80ed99", "#c77dff"];
  for (let i = 0; i < count; i++) {
    const bit = h("div", { className: "confetti", "aria-hidden": "true" });
    bit.style.cssText = `left:${Math.random() * 100}%; background:${colours[i % colours.length]}; animation-duration:${1.4 + Math.random() * 1.6}s; animation-delay:${Math.random() * .3}s; --x:${Math.random() * 160 - 80}px`;
    bit.addEventListener("animationend", () => bit.remove());
    document.body.append(bit);
  }
}

/* ---------- data ---------- */
const SAMPLE = {
  id: "sample", title: "Le français : les bases", time: 30, questions: [
    { type: "choice", q: "Comment dit-on « apple » en français ?", answers: ["la pomme", "la poire", "la pêche", "la prune"] },
    { type: "choice", q: "Nous ___ au cinéma.", answers: ["allons", "allez", "vont", "vais"] },
    { type: "choice", q: "« Maison » est un nom féminin.", answers: ["Vrai", "Faux"] },
    { type: "type", q: "Conjuguez « être » : tu ___", answers: ["es"] },
    { type: "type", q: "Translate into French: school", answers: ["l'école", "une école", "école"] }
  ]
};

// Student names and scores are only ever sent to a Google Apps Script web app.
const RESULTS_URL = /^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/;
const RESULTS_KEY = "quizziee.results";
const resultsUrl = () => SITE_SCRIPT_URL || stored(RESULTS_KEY);
// Only someone who knows this key can save quizzes into the teacher's sheet.
const TEACHER_KEY = "quizziee.teacherKey";

/* In a "choice" question the first answer is the correct one (options are shuffled during play).
   In a "type" question every answer is accepted. */
function clean(raw) {
  if (!raw || !Array.isArray(raw.questions)) throw new Error("Not a quiz");
  const questions = raw.questions.map(x => ({
    type: x.type === "type" ? "type" : "choice",
    q: String(x.q || "").trim(),
    answers: (Array.isArray(x.answers) ? x.answers : []).map(a => String(a).trim()).filter(Boolean).slice(0, x.type === "type" ? 10 : 4)
  })).filter(x => x.q && x.answers.length >= (x.type === "type" ? 1 : 2));
  return {
    ...(RESULTS_URL.test(raw.results || "") ? { results: raw.results } : {}),
    id: String(raw.id || uid()),
    title: String(raw.title || "Untitled quiz").slice(0, 120),
    time: [0, 15, 30, 60, 90].includes(Number(raw.time)) ? Number(raw.time) : 30,
    questions
  };
}
function load() {
  try {
    const stored = localStorage.getItem(KEY);
    return stored ? JSON.parse(stored).map(clean) : [clean(SAMPLE)];
  } catch { return [clean(SAMPLE)]; }
}
function save(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); }
  catch { alert("Your browser would not save. Use Export to keep a copy."); }
}
let quizzes = load();

/* ---------- share links: the whole quiz lives after the # ---------- */
const toB64 = bytes => btoa(Array.from(bytes, b => String.fromCharCode(b)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
async function encodeQuiz(quiz) {
  const bytes = new TextEncoder().encode(JSON.stringify({ title: quiz.title, time: quiz.time, questions: quiz.questions, results: resultsUrl() || undefined }));
  return window.CompressionStream ? "z" + toB64(await pipe(bytes, new CompressionStream("deflate-raw"))) : "j" + toB64(bytes);
}
async function decodeQuiz(code) {
  let bytes = fromB64(code.slice(1));
  if (code[0] === "z") bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
  return clean(JSON.parse(new TextDecoder().decode(bytes)));
}

/* ---------- teacher: library ---------- */
function home() {
  screen(
    h("header", { className: "row spread topbar" },
      h("h1", { className: "brand" }, "Quizziee"),
      h("div", { className: "row" },
        btn("+ New quiz", () => edit({ id: uid(), title: "", time: 30, questions: [] }), "primary"),
        btn("Import", importPage),
        btn("Results setup", resultsPage),
        btn("Export all (backup)", exportAll))),
    h("h2", {}, "My library"),
    quizzes.length ? h("div", { className: "grid" }, quizzes.map(quizCard)) : h("p", {}, "No quizzes yet. Make your first one."),
    h("p", { className: "muted" }, "Quizzes are saved in this browser only. Export a backup now and then.")
  );
}
function quizCard(quiz) {
  return h("div", { className: "card" },
    h("div", { className: "cover", "aria-hidden": "true", style: coverStyle(quiz.title) }, [...quiz.title][0].toUpperCase()),
    h("h3", { style: "margin:0 0 4px" }, quiz.title),
    h("p", { className: "muted", style: "margin:0 0 12px" }, `${quiz.questions.length} questions · ${quiz.time ? quiz.time + " s each" : "no timer"}`),
    h("div", { className: "row" },
      btn("Play", () => lobby(quiz, false), "primary"),
      btn("Share with students", () => share(quiz)),
      btn("Edit", () => edit(structuredClone(quiz))),
      btn("Delete", () => {
        if (!confirm(`Delete "${quiz.title}"?`)) return;
        quizzes = quizzes.filter(q => q.id !== quiz.id); save(quizzes); home();
      }, "danger")));
}
function exportAll() {
  const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(quizzes, null, 2)], { type: "application/json" })), download: "quizziee-backup.json" });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function importFile(e) {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    const added = [].concat(data).map(clean).map(q => ({ ...q, id: uid() }));
    quizzes = quizzes.concat(added); save(quizzes); home();
  } catch { alert("That file is not a Quizziee backup."); }
}
async function shortLink(quiz, base) {
  const response = await fetch(SITE_SCRIPT_URL, { method: "POST", body: JSON.stringify({
    action: "share", key: stored(TEACHER_KEY), title: quiz.title,
    quiz: JSON.stringify({ title: quiz.title, time: quiz.time, questions: quiz.questions })
  }) });
  const reply = await response.json();
  if (reply.error) throw new Error(reply.error);
  if (!reply.code) throw new Error("Your Google script is an old version. Update it from Results setup.");
  return base + "#" + reply.code;
}
async function share(quiz) {
  const base = location.href.split("#")[0];
  let link = "", note = "";
  screen(h("h1", {}, "Share: " + quiz.title), h("p", { role: "status" }, "Creating your link…"));
  if (!SITE_SCRIPT_URL) note = "This is a long link. For short links, see “Short links” in Results setup.";
  else if (!stored(TEACHER_KEY)) note = "This is a long link. Open Results setup and save your teacher key to get short links.";
  else {
    try { link = await shortLink(quiz, base); }
    catch (e) { note = "Could not make a short link, so here is the long one. " + (e instanceof TypeError || e instanceof SyntaxError ? "Google did not answer." : e.message); }
  }
  link = link || base + "#q=" + await encodeQuiz(quiz);
  const box = h("textarea", { rows: link.length < 120 ? 2 : 5, readOnly: true, value: link, onfocus: e => e.target.select() });
  const status = h("span", { role: "status" });
  const local = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  screen(
    h("h1", {}, "Share: " + quiz.title),
    h("div", { className: "card" },
      local ? h("p", { className: "no" }, "This link only works on your computer. Open your GitHub Pages or Vercel site and share from there.") : null,
      resultsUrl()
        ? h("p", { className: "ok" }, "Scores from this link will be added to your Google Sheet.")
        : h("p", { className: "no" }, "Scores will NOT be collected. Open Results setup first, then share again."),
      note ? h("p", { className: "muted" }, note) : null,
      h("p", {}, "Send this link to your students:"),
      box,
      h("div", { className: "row" },
        btn("Copy link", async () => {
          try { await navigator.clipboard.writeText(link); status.textContent = "Copied."; }
          catch { box.select(); status.textContent = "Press Ctrl+C to copy."; }
        }, "primary"),
        btn("Results setup", resultsPage), btn("Back", home), status),
      h("p", { className: "muted" }, "If you edit the quiz, share it again and send the new link."))
  );
}

/* ---------- teacher: import ---------- */
const XLSX_SRC = "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";
const TEMPLATE_NAME = "quiz-template";
const HEADER = ["Question", "Option A", "Option B", "Option C", "Option D", "Correct answer (A, B, C or D)"];
let xlsxLoading = null;
// The Excel reader is only downloaded when a teacher needs it, so students never load it.
function loadXLSX() {
  if (window.XLSX) return Promise.resolve();
  xlsxLoading = xlsxLoading || new Promise((resolve, reject) => {
    const tag = h("script", { src: XLSX_SRC, onload: resolve, onerror: () => { xlsxLoading = null; tag.remove(); reject(new Error("offline")); } });
    document.head.append(tag);
  });
  return xlsxLoading;
}
async function downloadTemplate() {
  try { await loadXLSX(); } catch { return alert("Could not load the Excel tool. Check your internet connection."); }
  const sheet = XLSX.utils.aoa_to_sheet([HEADER,
    ["Comment dit-on « dog » ?", "le chat", "le chien", "le cheval", "le cochon", "B"],
    ["Paris est la capitale de la France.", "Vrai", "Faux", "", "", "A"]]);
  sheet["!cols"] = [{ wch: 50 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 30 }];
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Questions");
  XLSX.writeFile(book, TEMPLATE_NAME + ".xlsx");
}
// rows: the sheet as a list of lists of text. Returns the questions and a message for each bad row.
function rowsToQuestions(rows) {
  const questions = [], problems = [];
  rows.forEach((row, i) => {
    const cells = [0, 1, 2, 3, 4, 5].map(n => String(row[n] ?? "").trim());
    if (cells.every(c => !c)) return;
    if (i === 0 && /^question/i.test(cells[0])) return;
    const [q, a, b, c, d, letter] = cells;
    const options = [a, b, c, d];
    const at = ["A", "B", "C", "D"].indexOf(letter.toUpperCase());
    const filled = options.filter(Boolean);
    const problem = !q ? "the question is empty"
      : filled.length < 2 ? "fill in at least two options"
      : at < 0 ? "the last column must be A, B, C or D"
      : !options[at] ? `option ${letter.toUpperCase()} is marked correct but is empty`
      : new Set(filled).size < filled.length ? "two options are the same"
      : "";
    if (problem) problems.push(`Row ${i + 1}: ${problem}.`);
    else questions.push({ type: "choice", q, answers: [options[at], ...options.filter((o, n) => o && n !== at)] });
  });
  return { questions, problems };
}
function importPage() {
  const status = h("div", { role: "status" });
  const excel = h("input", { type: "file", id: "excel", accept: ".xlsx,.xls,.csv", onchange: e => importExcel(e.target, status) });
  const backup = h("input", { type: "file", id: "backup", accept: ".json,application/json", onchange: importFile });
  screen(
    h("h1", {}, "Import a quiz"),
    h("div", { className: "card" },
      h("h3", {}, "1. Download the template"),
      btn("Download Excel template", downloadTemplate, "primary"),
      h("h3", {}, "2. Fill it in"),
      h("p", {}, "One question per row: the question, options A to D, then the letter of the right answer. Replace the two example rows. C and D can be left empty."),
      h("h3", {}, "3. Rename the file to the quiz name"),
      h("p", {}, "For example, “Les animaux.xlsx” becomes a quiz called “Les animaux”."),
      h("h3", {}, h("label", { htmlFor: "excel" }, "4. Upload it")),
      excel, status),
    h("div", { className: "card" },
      h("label", { htmlFor: "backup" }, "Restore a Quizziee backup (.json)"), h("p", {}, backup)),
    btn("Back", home)
  );
}
async function importExcel(input, status) {
  const file = input.files[0];
  if (!file) return;
  input.value = "";
  const fail = (...lines) => status.replaceChildren(...lines.map(l => h("p", { className: "no" }, l)));
  const title = file.name.replace(/\.[^.]+$/, "").trim();
  if (title.toLowerCase().startsWith(TEMPLATE_NAME)) return fail("Rename the file to your quiz name first, then upload it again.");
  try { await loadXLSX(); } catch { return fail("Could not load the Excel tool. Check your internet connection."); }
  let rows;
  try {
    const data = await file.arrayBuffer();
    // CSV files are decoded here so that French accents survive.
    const book = /\.csv$/i.test(file.name) ? XLSX.read(new TextDecoder().decode(data), { type: "string", raw: true }) : XLSX.read(data);
    rows = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], { header: 1, raw: false, defval: "", blankrows: true });
  } catch { return fail("That file could not be read. Use the template."); }
  const { questions, problems } = rowsToQuestions(rows);
  if (problems.length) return fail("Nothing was imported. Fix these rows and upload again:", ...problems);
  if (!questions.length) return fail("No questions found in the first sheet.");
  const at = quizzes.findIndex(q => q.title === title);
  const replace = at >= 0 && confirm(`You already have "${title}". Replace it? (Cancel keeps both.)`);
  const quiz = clean({ id: replace ? quizzes[at].id : uid(), title, time: 30, questions });
  if (replace) quizzes[at] = quiz; else quizzes.push(quiz);
  save(quizzes);
  status.replaceChildren(
    h("p", { className: "ok" }, `Imported “${quiz.title}” with ${quiz.questions.length} question(s).`),
    h("div", { className: "row" },
      btn("Get share link", () => share(quiz), "primary"),
      btn("Preview", () => lobby(quiz, false)),
      btn("Change timer or questions", () => edit(structuredClone(quiz)))));
}

/* ---------- teacher: collecting scores ---------- */
function resultsPage() {
  const template = SHEET_SCRIPT.trim();
  const code = h("textarea", { rows: 8, readOnly: true, "aria-label": "Script to copy" });
  const key = h("input", { type: "text", id: "key", autocomplete: "off", value: stored(TEACHER_KEY) || uid() + uid(), oninput: () => fillScript() });
  const fillScript = () => code.value = template.replace('"__TEACHER_KEY__"', () => JSON.stringify(key.value.trim()));
  fillScript();
  // Save straight away, so the key in the copied script is the one this browser sends.
  const saveKey = () => { try { localStorage.setItem(TEACHER_KEY, key.value.trim()); return true; } catch { return false; } };
  const url = h("input", { type: "text", id: "url", value: resultsUrl(), placeholder: "https://script.google.com/macros/s/…/exec" });
  const status = h("p", { role: "status" });
  screen(
    h("h1", {}, "Results setup"),
    h("div", { className: "card" },
      h("p", {}, "Do this once. Student scores will appear in a Google Sheet that only you can open."),
      h("ol", {},
        h("li", {}, "Create a new Google Sheet and name it, for example, “Quizziee results”."),
        h("li", {}, "In the sheet, open Extensions > Apps Script."),
        h("li", {}, "Delete what is there, paste the script below and click Save."),
        h("li", {}, "Click Deploy > New deployment, and choose the type “Web app”."),
        h("li", {}, "Set “Execute as” to Me and “Who has access” to Anyone. Click Deploy and allow access."),
        h("li", {}, "Copy the Web app URL (it ends in /exec) and paste it below.")),
      h("label", { htmlFor: "key" }, "Teacher key (keep it private)"), key,
      h("p", { className: "muted" }, "The script below already contains this key. On another computer, type the same key here."),
      code,
      h("p", {}, btn("Copy script", async () => {
        saveKey();
        try { await navigator.clipboard.writeText(code.value); status.textContent = "Script copied."; }
        catch { code.select(); status.textContent = "Press Ctrl+C to copy."; }
      })),
      h("label", { htmlFor: "url" }, "Web app URL"), url,
      h("div", { className: "row", style: "margin-top:10px" },
        btn("Save", () => {
          const value = url.value.trim();
          if (value && !RESULTS_URL.test(value)) return status.textContent = "That is not a Web app URL. It starts with https://script.google.com/ and ends in /exec.";
          try { saveKey(); localStorage.setItem(RESULTS_KEY, value); status.textContent = "Saved."; }
          catch { status.textContent = "Your browser would not save this."; }
        }, "primary"),
        btn("Back", home)),
      status),
    h("div", { className: "card" },
      h("h3", {}, "Short links"),
      SITE_SCRIPT_URL
        ? h("p", { className: "ok" }, "Short links are switched on. Save your teacher key above, then share a quiz.")
        : h("p", {}, "Open app.js, find SITE_SCRIPT_URL near the top, paste your Web app URL between the quotes, then upload the file to your site again."),
      h("p", { className: "muted" }, "If you set up the script before, paste the new one over it, then use Deploy > Manage deployments > Edit > New version."))
  );
}
async function sendResult(url, data, status) {
  status.replaceChildren("Sending your score to your teacher…");
  try {
    const response = await fetch(url, { method: "POST", body: JSON.stringify(data) });
    if (!(await response.json()).ok) throw new Error("rejected");
    status.replaceChildren(h("strong", { className: "ok" }, "✓ Your teacher received your score."));
  } catch {
    status.replaceChildren(h("span", { className: "no" }, "Your score may not have been sent. "), btn("Send again", () => sendResult(url, data, status)));
  }
}

/* ---------- teacher: editor ---------- */
function edit(quiz) {
  const list = h("div");
  const title = h("input", { type: "text", id: "title", value: quiz.title, placeholder: "e.g. Les verbes en -er", oninput: e => quiz.title = e.target.value });
  const time = h("select", { id: "time", onchange: e => quiz.time = Number(e.target.value) },
    [0, 15, 30, 60, 90].map(s => h("option", { value: s, selected: s === quiz.time }, s ? s + " seconds" : "No timer")));

  function draw() {
    list.replaceChildren(...quiz.questions.map((item, i) => {
      const isChoice = item.type === "choice";
      const fields = isChoice
        ? [0, 1, 2, 3].map(n => h("input", {
            type: "text", value: item.answers[n] || "",
            placeholder: n === 0 ? "Correct answer" : n === 1 ? "Wrong answer" : "Wrong answer (optional)",
            "aria-label": n === 0 ? "Correct answer" : "Wrong answer " + n,
            style: "margin-bottom:6px;" + (n === 0 ? "border-color:#178a3a" : ""),
            oninput: e => item.answers[n] = e.target.value
          }))
        : [h("input", { type: "text", value: item.answers.join(" / "), placeholder: "Accepted answers, separated by /", "aria-label": "Accepted answers",
            oninput: e => item.answers = e.target.value.split("/") })];
      return h("div", { className: "card" },
        h("div", { className: "row spread" },
          h("label", {}, "Question " + (i + 1)),
          h("div", { className: "row" },
            h("select", { "aria-label": "Question type", onchange: e => { item.type = e.target.value; draw(); } },
              h("option", { value: "choice", selected: isChoice }, "Multiple choice"),
              h("option", { value: "type", selected: !isChoice }, "Type the answer")),
            btn("Remove", () => { quiz.questions.splice(i, 1); draw(); }, "danger"))),
        h("p", {}, h("input", { type: "text", value: item.q, placeholder: "Question", "aria-label": "Question text", oninput: e => item.q = e.target.value })),
        fields);
    }));
  }

  const bulk = h("textarea", { rows: 5, "aria-label": "Questions to paste", placeholder: "One question per line:\nQuestion | correct answer | wrong | wrong | wrong\nQuestion | typed answer" });
  function addBulk() {
    let added = 0;
    for (const line of bulk.value.split("\n")) {
      const [q, ...answers] = line.split(line.includes("\t") ? "\t" : "|").map(s => s.trim());
      const filled = answers.filter(Boolean);
      if (!q || !filled.length) continue;
      quiz.questions.push(filled.length === 1
        ? { type: "type", q, answers: filled[0].split("/").map(s => s.trim()) }
        : { type: "choice", q, answers: filled.slice(0, 4) });
      added++;
    }
    if (added) { bulk.value = ""; draw(); } else alert("No questions found. Separate the parts with |");
  }

  function done() {
    const result = clean(quiz);
    const dropped = quiz.questions.length - result.questions.length;
    if (!quiz.title.trim()) return alert("Give the quiz a title.");
    if (!result.questions.length) return alert("Add at least one complete question.");
    if (dropped && !confirm(`${dropped} incomplete question(s) will be removed. Save anyway?`)) return;
    const at = quizzes.findIndex(q => q.id === result.id);
    if (at >= 0) quizzes[at] = result; else quizzes.push(result);
    save(quizzes); home();
  }

  draw();
  screen(
    h("h1", {}, "Edit quiz"),
    h("div", { className: "card" },
      h("label", { htmlFor: "title" }, "Title"), title,
      h("p", { className: "row" }, h("label", { htmlFor: "time" }, "Time per question"), time)),
    list,
    h("p", {}, btn("+ Add question", () => { quiz.questions.push({ type: "choice", q: "", answers: [] }); draw(); })),
    h("details", { className: "card" },
      h("summary", {}, "Paste many questions at once (also works from Excel or Sheets)"),
      h("p", {}, bulk), btn("Add these", addBulk)),
    h("div", { className: "row" }, btn("Save quiz", done, "primary"), btn("Cancel", home))
  );
}

/* ---------- playing ---------- */
function lobby(quiz, student) {
  if (!quiz.questions.length) return alert("This quiz has no questions.");
  const name = h("input", { type: "text", id: "name", maxLength: 40, autocomplete: "off" });
  gameScreen(
    h("h1", {}, quiz.title),
    h("form", { className: "card narrow", onsubmit: e => { e.preventDefault(); play(quiz, name.value.trim(), student); } },
      h("p", {}, `${quiz.questions.length} questions · ${quiz.time ? quiz.time + " seconds each" : "no timer"}`),
      h("label", { htmlFor: "name" }, "Your name"), name,
      student && quiz.results ? h("p", { className: "muted" }, "Your name and score will be sent to your teacher.") : null,
      h("p", {}, h("button", { type: "submit", className: "go" }, "Start")),
      student ? null : btn("Back", home))
  );
  name.required = student;
  name.focus();
}

const normal = s => s.normalize("NFC").toLocaleLowerCase("fr").replace(/[’‘]/g, "'").replace(/\s+/g, " ").replace(/\s*[.!?]+$/, "").trim();
const noAccents = s => normal(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe");

function speak(text) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/_+/g, " ... "));
  u.lang = "fr-FR";
  speechSynthesis.speak(u);
}

/* Every right answer is worth 10. The streak bonus starts on the question after each milestone:
   in a row 1-5: 10 | 6-10: 12 | 11-15: 15 | 16-20: 18 | 21 and beyond: 20 (the most). */
const STREAK_BONUS = [0, 2, 5, 8, 10];
const pointsFor = streak => 10 + STREAK_BONUS[Math.min(Math.floor((streak - 1) / 5), STREAK_BONUS.length - 1)];

function play(quiz, name, student, only) {
  audioContext();
  const order = shuffle(only || quiz.questions);
  const results = [];
  let index = 0, score = 0, streak = 0;

  function ask() {
    const item = order[index];
    const started = Date.now();
    let answered = false;
    const fill = h("div");
    const feedback = h("div", { className: "feedback", role: "status" });
    const next = h("div", { className: "row center" });
    let controls, buttons = [], input;

    if (item.type === "choice") {
      const options = item.answers.length > 2 ? shuffle(item.answers) : item.answers.slice().sort().reverse();
      buttons = options.map((text, n) => {
        const b = btn(text, () => submit(text), "opt c" + n);
        b.dataset.key = n + 1;
        b.dataset.value = text;
        return b;
      });
      controls = h("div", { className: "opts" }, buttons);
    } else {
      input = h("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: false, "aria-label": "Your answer" });
      const accents = h("div", { className: "row", style: "margin:8px 0" }, [..."éèêàâçîïôùûœ"].map(c =>
        btn(c, () => { input.setRangeText(c, input.selectionStart, input.selectionEnd, "end"); input.focus(); })));
      const send = h("button", { type: "submit", className: "primary" }, "Answer");
      buttons = [...accents.children, send];
      controls = h("form", { className: "card typed", onsubmit: e => { e.preventDefault(); if (input.value.trim()) submit(input.value); } }, input, accents, send);
    }

    function submit(given) {
      if (answered) return;
      answered = true;
      clearInterval(timer);
      const right = item.type === "choice" ? given === item.answers[0]
        : given !== null && item.answers.some(a => normal(a) === normal(given));
      const accentSlip = !right && item.type === "type" && given !== null && item.answers.some(a => noAccents(a) === noAccents(given));
      streak = right ? streak + 1 : 0;
      const points = right ? pointsFor(streak) : 0;
      score += points;
      results.push({ item, given, right });

      buttons.forEach(b => {
        b.disabled = true;
        if (item.type !== "choice") return;
        if (b.dataset.value === item.answers[0]) b.classList.add("right");
        else b.classList.add(b.dataset.value === given ? "wrong" : "dim");
      });
      if (input) input.disabled = true;
      feedback.classList.add(right ? "good" : "bad");
      playSound(right);
      if (right) confetti(30);
      scoreBox.textContent = "Score: " + score;
      feedback.textContent = right ? `Bravo ! +${points}` + (streak > 1 ? ` · ${streak} in a row` : "")
        : (given === null ? "Time's up. " : accentSlip ? "Almost! Check the accents. " : "Not quite. ") + "Answer: " + item.answers[0];
      const go = btn(index + 1 < order.length ? "Next" : "See my score", () => { index++; index < order.length ? ask() : finish(); }, "primary");
      next.append(go);
      go.focus();
    }

    const scoreBox = h("strong", { className: "pill" }, "Score: " + score);
    gameScreen(
      h("div", { className: "row spread" },
        h("span", { className: "pill" }, `${index + 1} / ${order.length}`),
        h("div", { className: "row" }, soundButton(), scoreBox)),
      quiz.time ? h("div", { className: "bar" }, fill) : null,
      h("div", { className: "board" },
        h("div", { className: "question" }, h("div", {}, item.q),
          window.speechSynthesis ? h("button", { type: "button", title: "Read aloud in French", "aria-label": "Read aloud in French", onclick: () => speak(item.q) }, "🔊") : null),
        controls),
      feedback, next
    );
    if (input) input.focus();
    keyHandler = e => {
      if (item.type === "choice" && !answered && buttons[e.key - 1]) buttons[e.key - 1].click();
    };
    if (quiz.time) timer = setInterval(() => {
      const left = 1 - (Date.now() - started) / (quiz.time * 1000);
      fill.style.width = Math.max(0, left * 100) + "%";
      if (left <= 0) submit(null);
    }, 100);
  }

  function finish() {
    const correct = results.filter(r => r.right).length;
    const percent = Math.round(100 * correct / results.length);
    const missed = results.filter(r => !r.right).map(r => r.item);
    const report = `${name || "Student"} – ${quiz.title}${only ? " (retry of missed questions)" : ""}: ${correct}/${results.length} (${percent}%), ${score} points, ${new Date().toLocaleDateString()}`;
    const status = h("p", { role: "status" });
    const sending = h("p", { role: "status", style: "text-align:center" });
    if (student && quiz.results) sendResult(quiz.results, {
      id: uid() + uid(), quiz: quiz.title, name, correct, total: results.length, percent, points: score,
      attempt: only ? "Retry of missed" : "Full quiz", missed: missed.map(m => m.q).join(" | ")
    }, sending);
    const stat = (value, label) => h("div", {}, h("b", {}, String(value)), label);
    gameScreen(
      h("h1", {}, quiz.title),
      h("div", { className: "card narrow" },
        h("div", { className: "ring", style: "--p:" + percent }, h("div", { className: "big" }, percent + "%")),
        h("p", { style: "text-align:center" }, (name ? name + ", your" : "Your") + " accuracy"),
        h("div", { className: "stats" }, stat(correct, "Correct"), stat(results.length - correct, "Incorrect"), stat(score, "Score")),
        h("div", { className: "row center" },
          btn("Copy my result", async () => {
            try { await navigator.clipboard.writeText(report); status.textContent = "Copied. Paste it in a message to your teacher."; }
            catch { status.textContent = report; }
          }, "primary"),
          missed.length ? btn("Retry missed", () => play(quiz, name, student, missed)) : null,
          btn("Play again", () => play(quiz, name, student)),
          student ? null : btn("Back to my quizzes", home)),
        sending,
        status),
      ...results.map(r => h("div", { className: "card narrow" },
        h("strong", {}, r.item.q),
        h("div", { className: r.right ? "ok" : "no" }, (r.right ? "✓ " : "✗ ") + (r.given === null ? "No answer" : r.given)),
        r.right ? null : h("div", {}, "Correct: " + r.item.answers[0])))
    );
    if (percent >= 60) confetti(140);
  }
  ask();
}

/* ---------- start ---------- */
async function fetchQuiz(code) {
  const response = await fetch(SITE_SCRIPT_URL + "?code=" + encodeURIComponent(code));
  const reply = await response.json();
  if (!reply.quiz) throw new Error("not found");
  return clean({ ...JSON.parse(reply.quiz), results: SITE_SCRIPT_URL });
}
function broken(title, advice, retry) {
  gameScreen(h("h1", {}, title), h("p", { style: "text-align:center" }, advice),
    retry ? h("div", { className: "row center" }, btn("Try again", route, "primary")) : null);
}
async function route() {
  const hash = location.hash;
  const short = SITE_SCRIPT_URL && /^#[a-z2-9]{6}$/i.test(hash);
  if (!short && !hash.startsWith("#q=")) return home();
  if (short) gameScreen(h("h1", {}, "Loading your quiz…"));
  try { lobby(short ? await fetchQuiz(hash.slice(1).toLowerCase()) : await decodeQuiz(hash.slice(3)), true); }
  catch {
    broken(short ? "Could not open this quiz" : "This quiz link is broken",
      short ? "Check your internet connection and the link, or ask your teacher to send it again." : "Ask your teacher to send it again. Make sure the whole link was copied.", short);
  }
}
window.addEventListener("hashchange", route);
route();
