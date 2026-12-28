const PARA = {
  1: "§ 1. Пространственные фигуры",
  2: "§ 2. Прямые и плоскости",
  3: "§ 3. Построение сечений",
  4: "§ 4. Прямые в пространстве"
};

const setup = document.getElementById("setup");
const session = document.getElementById("session");
const result = document.getElementById("result");
const card = document.getElementById("card");
const hint = document.getElementById("setup-hint");

let deck = [];
let index = 0;
let mode = "oral";
let known = 0;
let missed = [];
let answered = false;

updateHint();

document.querySelectorAll("input").forEach((input) => {
  input.addEventListener("change", updateHint);
});

document.getElementById("start").addEventListener("click", start);
document.getElementById("back").addEventListener("click", showSetup);
document.getElementById("again").addEventListener("click", showSetup);
document.getElementById("retry-missed").addEventListener("click", retryMissed);

function selected(name) {
  return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map((el) => el.value);
}

function filtered() {
  const paras = new Set(selected("para").map(Number));
  const kinds = new Set(selected("kind"));
  return window.QUIZ.filter((item) => paras.has(item.para) && kinds.has(item.kind));
}

function updateHint() {
  const n = filtered().length;
  document.getElementById("total-count").textContent = n + " " + plural(n);
  hint.textContent = n ? "В этой подборке " + n + " " + plural(n) + "." : "Выберите хотя бы один параграф и один тип вопросов.";
  document.getElementById("start").disabled = n === 0;
}

function plural(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "вопрос";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "вопроса";
  return "вопросов";
}

function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function start() {
  mode = document.querySelector('input[name="mode"]:checked').value;
  deck = filtered();
  if (document.getElementById("shuffle").checked && mode !== "list") deck = shuffle(deck);
  index = 0;
  known = 0;
  missed = [];
  setup.classList.add("hidden");
  result.classList.add("hidden");
  session.classList.remove("hidden");
  if (mode === "list") renderList();
  else renderCard();
}

function showSetup() {
  session.classList.add("hidden");
  result.classList.add("hidden");
  setup.classList.remove("hidden");
  updateHint();
}

function renderCard() {
  answered = false;
  const item = deck[index];
  document.getElementById("progress").textContent = (index + 1) + " из " + deck.length + " · верно " + known;
  document.getElementById("meter").style.width = ((index) / deck.length) * 100 + "%";

  const meta = document.createElement("div");
  meta.className = "meta";
  meta.append(chip(PARA[item.para]), chip(item.kind));

  const question = document.createElement("p");
  question.className = "question";
  question.textContent = item.q;

  card.replaceChildren(meta, question);

  if (mode === "oral") renderOral(item);
  else renderTest(item);
}

function chip(text) {
  const el = document.createElement("span");
  el.className = "chip";
  el.textContent = text;
  return el;
}

function renderOral(item) {
  const show = document.createElement("button");
  show.type = "button";
  show.className = "primary";
  show.textContent = "Показать ответ";
  show.addEventListener("click", () => {
    show.remove();
    card.append(answerBlock(item.a), oralGrade(item));
  });
  card.append(show);
}

function oralGrade(item) {
  const box = document.createElement("div");
  box.className = "grade";
  const yes = document.createElement("button");
  yes.type = "button";
  yes.className = "primary";
  yes.textContent = "Знаю";
  const no = document.createElement("button");
  no.type = "button";
  no.textContent = "Нужно повторить";
  yes.addEventListener("click", () => next(true, item));
  no.addEventListener("click", () => next(false, item));
  box.append(yes, no);
  return box;
}

function renderTest(item) {
  const options = shuffle(item.options);
  const box = document.createElement("div");
  box.className = "options";
  options.forEach((text) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.textContent = text;
    button.addEventListener("click", () => choose(item, text, box));
    box.append(button);
  });
  card.append(box);
}

function choose(item, text, box) {
  if (answered) return;
  answered = true;
  const ok = text === item.options[0];
  [...box.children].forEach((button) => {
    button.disabled = true;
    if (button.textContent === item.options[0]) button.classList.add("correct");
    if (button.textContent === text && !ok) button.classList.add("wrong");
  });
  card.append(answerBlock(item.a));
  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "primary";
  nextBtn.textContent = index + 1 === deck.length ? "Показать итог" : "Следующий вопрос";
  nextBtn.addEventListener("click", () => next(ok, item));
  card.append(nextBtn);
}

function answerBlock(text) {
  const box = document.createElement("div");
  box.className = "answer";
  const label = document.createElement("p");
  label.className = "answer-label";
  label.textContent = "Ответ по учебнику";
  const body = document.createElement("p");
  body.textContent = text;
  box.append(label, body);
  return box;
}

function next(ok, item) {
  if (ok) known += 1;
  else missed.push(item);
  index += 1;
  if (index >= deck.length) showResult();
  else renderCard();
}

function renderList() {
  document.getElementById("progress").textContent = deck.length + " " + plural(deck.length);
  document.getElementById("meter").style.width = "100%";
  const tools = document.createElement("div");
  tools.className = "actions";
  const openAll = document.createElement("button");
  openAll.type = "button";
  openAll.textContent = "Показать все ответы";
  const list = document.createElement("div");
  list.className = "list";

  deck.forEach((item, i) => {
    const article = document.createElement("article");
    article.className = "item";
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.append(chip(PARA[item.para]), chip(item.kind));
    const title = document.createElement("h3");
    title.textContent = (i + 1) + ". " + item.q;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.textContent = "Показать ответ";
    toggle.addEventListener("click", () => {
      article.classList.toggle("open");
      toggle.textContent = article.classList.contains("open") ? "Скрыть ответ" : "Показать ответ";
    });
    article.append(meta, title, toggle, answerBlock(item.a));
    list.append(article);
  });

  openAll.addEventListener("click", () => {
    const open = openAll.textContent === "Показать все ответы";
    list.querySelectorAll(".item").forEach((article) => {
      article.classList.toggle("open", open);
      article.querySelector("button").textContent = open ? "Скрыть ответ" : "Показать ответ";
    });
    openAll.textContent = open ? "Скрыть все ответы" : "Показать все ответы";
  });

  tools.append(openAll);
  card.replaceChildren(tools, list);
}

function showResult() {
  session.classList.add("hidden");
  result.classList.remove("hidden");
  const total = deck.length;
  document.getElementById("result-text").textContent =
    mode === "oral"
      ? "Вы отметили как известные " + known + " из " + total + "."
      : "Верных ответов: " + known + " из " + total + ".";
  const box = document.getElementById("mistakes");
  box.replaceChildren();
  if (!missed.length) {
    const p = document.createElement("p");
    p.textContent = "Все вопросы этой подборки закрыты.";
    box.append(p);
  } else {
    const h = document.createElement("h2");
    h.textContent = "Что повторить";
    box.append(h);
    missed.forEach((item) => {
      const article = document.createElement("article");
      article.className = "miss";
      const title = document.createElement("h3");
      title.textContent = item.q;
      const answer = document.createElement("p");
      answer.textContent = item.a;
      article.append(title, answer);
      box.append(article);
    });
  }
  document.getElementById("retry-missed").disabled = missed.length === 0;
}

function retryMissed() {
  deck = missed.slice();
  missed = [];
  index = 0;
  known = 0;
  result.classList.add("hidden");
  session.classList.remove("hidden");
  renderCard();
}
