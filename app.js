const trial = document.documentElement.hasAttribute("data-trial");
const main = document.querySelector("main"),
  key = "yasno-v1:" + location.pathname.replace(/index\.html$/, "");
let state = { visits: [], answers: [], sessions: [], run: null },
  temporary = false;
if (!trial)
  try {
    state = JSON.parse(localStorage.getItem(key)) || state;
  } catch {
    temporary = true;
  }
if (state.edition !== 4) {
  state.run = null;
  state.edition = 4;
}
var lastSignature;
function save() {
  if (trial) return;
  try {
    localStorage.setItem(key, JSON.stringify(state));
    let signature = [
      state.visits.length,
      state.answers.length,
      state.sessions.length,
      state.answers.at(-1)?.t,
    ].join("-");
    if (signature !== lastSignature) {
      lastSignature = signature;
      scheduleShare();
    }
  } catch {
    temporary = true;
  }
}
function day(t = Date.now()) {
  let d = new Date(t);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
function ago(i) {
  let d = new Date();
  d.setDate(d.getDate() - i);
  return d;
}
function visit() {
  if (Date.now() - (state.last || 0) >= 1800000) state.visits.push(Date.now());
  state.last = Date.now();
  save();
}
visit();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) visit();
});
document.addEventListener("click", visit, true);
const icons = [
  "M3 10 12 3l9 7v10H15v-7H9v7H3Z",
  "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  "M4 20v-7h3v7zM11 20V4h3v16zM18 20V9h3v11z",
  "M5 12h14m-6-6 6 6-6 6",
  "M5 5l14 14M5 19 19 5",
  "M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z",
];
function icon(i) {
  return (
    '<svg viewBox="0 0 24 24" fill="' +
    (i === 5 || i === 2 ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    icons[i] +
    '"/></svg>'
  );
}
const colors = [
    "#ff8b57",
    "#6499ff",
    "#37c7a6",
    "#a37af6",
    "#ff79ab",
    "#e9ae27",
  ],
  light = ["#ffebdc", "#e3efff", "#dbfaf1", "#efe6ff", "#ffe4f2", "#fff3cc"];
const pic = (i) => '<img alt="" src="' + i + '.png">',
  fox = '<img alt="Лисёнок со звездой" src="fox.webp" class="fox">';
const bar = (n, c = "var(--p)") =>
  '<div class="track"><div style="width:' +
  100 * n +
  "%;background:" +
  c +
  '"></div></div>';
let cache, cacheAnswers, cacheSize;
function historyOf(id) {
  if (state.answers !== cacheAnswers || cacheSize !== state.answers.length) {
    cacheAnswers = state.answers;
    cacheSize = cacheAnswers.length;
    cache = new Map();
    for (let a of cacheAnswers) {
      if (!newEdition(a)) continue;
      if (!cache.has(a.id)) cache.set(a.id, []);
      cache.get(a.id).push(a);
    }
  }
  return cache.get(id) || [];
}
const solved = (id) => historyOf(id).some((a) => a.ok),
  count = (i) => data[i].filter((_, j) => solved(idFor(i, j))).length;
const errors = () => all.filter((id) => historyOf(id).at(-1)?.ok === false);
function shuffle(list) {
  let a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function streak() {
  let days = new Set(state.answers.map((a) => day(a.t))),
    i = days.has(day()) ? 0 : 1,
    n = 0;
  while (days.has(day(ago(i++)))) n++;
  return n;
}
let tab = 0;
function show(html, nav = true) {
  main.innerHTML =
    (temporary
      ? "<p>Память браузера недоступна. Данные сохранятся только до закрытия страницы.</p>"
      : "") +
    "<article>" +
    html +
    "</article>" +
    (nav
      ? "<nav>" +
        ["Главная", "Повторение", "Прогресс"]
          .map(
            (s, i) =>
              '<button class="' +
              (tab === i ? "active" : "") +
              '" onclick="page(' +
              i +
              ')"><span>' +
              icon(i) +
              "</span>" +
              s +
              "</button>",
          )
          .join("") +
        "</nav>"
      : "");
  window.scrollTo(0, 0);
}
function page(i = 0) {
  tab = i;
  let total = all.filter(solved).length;
  const top = `<header><div class="brand">${icon(5)}Ясно</div><button class="pill" aria-label="Дни подряд" onclick="page(2)">${pic(6)}${streak()}</button><button class="pill" aria-label="Звёзды за уникальные задания" onclick="page(2)">${pic(7)}${total}</button></header>`;
  if (i === 0)
    show(
      top +
        `<section class="hero"><div class="sky">${[
          [51, 15, 20],
          [94, 20, 19],
          [46, 61, 14],
          [87, 78, 23],
          [70, 6, 12],
          [55, 84, 12],
        ]
          .map(
            ([x, y, z]) =>
              '<i style="left:' +
              x +
              "%;top:" +
              y +
              "%;font-size:" +
              z +
              "px;animation-delay:-" +
              x / 30 +
              's">✦</i>',
          )
          .join(
            "",
          )}</div>${fox}<div class="label">НА СЕГОДНЯ</div><h1>${state.run ? "Продолжим?" : "Тренировка <br>дня"}</h1><p>${state.run ? state.run.name + " · " + (state.run.pos + 1) + " из " + state.run.ids.length : "6 заданий из жизни · 5 минут"}</p><button class="go" onclick="begin(-1)">${state.run ? "Продолжить" : "Начать"} ${icon(3)}</button></section>
<div class="row section"><h2>Мои навыки</h2><small>${total} из ${all.length}</small></div><div class="grid">${names.map((n, j) => `<button class="tile" onclick="begin(${j})" style="--c:${colors[j]};--light:${light[j]}">${pic(j)}<small>${count(j)} / ${data[j].length}</small><b>${n}</b>${bar(count(j) / data[j].length, colors[j])}</button>`).join("")}</div><button class="primary" onclick="begin(-4)">Марафон · 10 заданий</button>${trial ? "" : '<p class="muted center" id="offlineStatus"></p>'}${insight(state.answers.filter(newEdition))}`,
    );
  else if (i === 1)
    show(
      top +
        `<h1>Повторение</h1>${review()}<div class="card"><h2>Работа над ошибками</h2><p>${errors().length ? "Осталось разобрать заданий: " + errors().length : "Ошибок для повтора пока нет. Здесь появятся задания, которые вызвали трудности."}</p>${errors().length ? '<button onclick="begin(-2)">Разобрать ошибки →</button>' : ""}</div><h2 class="section">Подсказки по навыкам</h2>${names.map((n, j) => `<div class="card"><div class="label">${pic(j)}<h3>${n}</h3></div><p>${tips[j]}</p><button onclick="begin(${j})">Тренироваться →</button></div>`).join("")}`,
    );
  else {
    show(top + stats(total));
    if (trial) return;
    updateStatus();
    let dest = document.getElementById("destination");
    if (dest) dest.textContent = serverURL || "определится по коду";
  }
  if (!trial) showOffline();
}
function accuracy(a) {
  let first = a.filter((x) => x.first);
  return first.length
    ? Math.round((first.filter((x) => x.ok).length / first.length) * 100) + "%"
    : "—";
}
function stats(total) {
  let a = state.answers,
    week = Array.from({ length: 7 }, (_, i) => ago(6 - i)),
    values = week.map((d) => a.filter((x) => day(x.t) === day(d)).length);
  return `<h1>Мой прогресс</h1>${insight(a.filter(newEdition))}<p class="muted">За всё время</p><div class="stats">${[
    [total + " / " + all.length, "Звёзды за новые задания"],
    [streak(), "Дней подряд"],
    [state.visits.length, "Заходы"],
    [state.sessions.length, "Завершено тренировок"],
    [a.length, "Попытки"],
    [accuracy(a), "С первого раза"],
  ]
    .map(
      ([v, n]) =>
        '<div class="card"><strong>' +
        v +
        "</strong><small>" +
        n +
        "</small></div>",
    )
    .join("")}</div>
<div class="card"><h3>Попытки за 7 дней</h3><div class="chart">${week.map((d, i) => "<div>" + values[i] + '<i style="height:' + (78 * values[i]) / Math.max(...values, 1) + 'px"></i>' + d.toLocaleDateString("ru", { weekday: "short" }) + "</div>").join("")}</div></div>
<h2 class="section">По навыкам</h2>${names
    .map((n, i) => {
      let b = a.filter((x) => skill(x.id) === i);
      return `<button class="card wide" onclick="begin(${i})"><div class="row"><span class="label">${pic(i)}${n}</span>${count(i)} / ${data[i].length}</div>${bar(count(i) / data[i].length, colors[i])}<p class="muted">Попытки · ${b.length} &nbsp; С первого раза · ${accuracy(b)}</p></button>`;
    })
    .join("")}
<details class="card"><summary>Журнал занятий</summary>${[
    ...new Set(
      [...state.visits, ...a.map((x) => x.t)].sort((x, y) => y - x).map(day),
    ),
  ]
    .map((d) => {
      let b = a.filter((x) => day(x.t) === d);
      return (
        "<p>" +
        d.split("-").reverse().join(".") +
        "</p><small>Заходы · " +
        state.visits.filter((t) => day(t) === d).length +
        " &nbsp; Попытки · " +
        b.length +
        " &nbsp; Верно · " +
        b.filter((x) => x.ok).length +
        "</small>"
      );
    })
    .join("")}</details>
<details class="card"><summary>Как считаются результаты</summary><p>Новый заход — после 30 минут без действий. Каждая проверка ответа считается попыткой. «С первого раза» — доля верных первых ответов на разные задания. Звезда даётся один раз за каждое решённое задание. Для серии дней достаточно одной попытки в день.</p></details>
${trial ? '<div class="card"><h3>Тестовая статистика</h3><p>Все результаты исчезнут при выходе из теста.</p></div>' : `${sharePanel()}<div class="card"><h3>Мои данные</h3><p class="muted">Хранятся в этом браузере. Перед сменой устройства сохрани копию.</p><div class="row"><button onclick="backup()">Скачать копию</button><button onclick="document.querySelector('input[type=file]').click()">Загрузить копию</button></div><input hidden type="file" accept=".json" onchange="restore(this)"></div>`}`;
}
function backup() {
  if (trial) return;
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ ...state, run: null })], {
      type: "application/json",
    }),
  );
  a.download = "yasno-" + day() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function restore(input) {
  if (trial) return;
  if (!input.files[0]) return;
  try {
    let s = JSON.parse(await input.files[0].text()),
      time = (t) =>
        Number.isSafeInteger(t) && t > 0 && t <= Date.now() + 86400000;
    if (
      ![s.visits, s.sessions, s.answers].every(Array.isArray) ||
      !s.visits.every(time) ||
      !s.sessions.every(time) ||
      !s.answers.every(
        (x) =>
          all.includes(x.id) &&
          time(x.t) &&
          typeof x.ok === "boolean" &&
          typeof x.first === "boolean",
      )
    )
      throw Error();
    if (
      confirm(
        "Заменить текущий прогресс данными из копии?" +
          (pair.writer
            ? " Эта история также заменит результаты на сервере."
            : ""),
      )
    ) {
      lastSignature = "";
      state = { ...clean(s), run: null };
      visit();
      page(2);
    }
  } catch {
    alert("Не удалось прочитать копию Ясно.");
  }
  input.value = "";
}
function begin(mode) {
  if (state.run) {
    if (mode === -1 || mode === state.run.mode) return lesson();
    if (
      !confirm(
        "Начать другую тренировку? Уже проверенные ответы сохранятся, текущая тренировка завершится досрочно.",
      )
    )
      return;
  }
  let ids = plan(mode, state.answers.filter(newEdition));
  if (!ids.length) return page(1);
  state.run = {
    mode,
    ids,
    name:
      names[mode] ||
      (mode === -1 ? "Микс" : mode === -4 ? "Марафон" : "Повторение"),
    pos: 0,
    correct: 0,
  };
  prepare();
}
function prepare() {
  let r = state.run,
    opts = task(r.ids[r.pos])
      .slice(1, -1)
      .map((_, i) => i);
  do {
    r.order = shuffle(opts);
  } while (skill(r.ids[r.pos]) === 1 && r.order.every((x, j) => x === j));
  r.pick = [];
  r.note = "";
  r.done = false;
  save();
  lesson();
}
function pick(i) {
  let r = state.run;
  if (r.done) return;
  if (skill(r.ids[r.pos]) === 1) {
    if (r.pick.includes(i)) r.pick.splice(r.pick.indexOf(i), 1);
    else r.pick.push(i);
  } else r.pick = [i];
  save();
  paint();
}
function paint() {
  let r = state.run,
    seq = skill(r.ids[r.pos]) === 1;
  document.querySelectorAll(".opt").forEach((el, j) => {
    let i = r.order[j],
      idx = r.pick.indexOf(i);
    el.classList.toggle("selected", idx !== -1);
    el.setAttribute("aria-pressed", idx !== -1);
    el.firstChild.textContent = seq ? (idx < 0 ? "" : idx + 1) : "АБВГ"[j];
  });
  document.querySelector(".primary").disabled =
    !r.done && r.pick.length !== (seq ? r.order.length : 1);
}
function lesson() {
  let r = state.run,
    id = r.ids[r.pos],
    i = skill(id),
    q = task(id),
    seq = i === 1;
  const [story, question] = q[0].split("\n");
  show(
    `<div class="lesson"><header><button aria-label="Сохранить и выйти" onclick="page()">${icon(4)}</button>${bar((r.pos + Number(r.done)) / r.ids.length)}<small>${r.pos + 1} / ${r.ids.length}</small></header><div class="label">${pic(i)}${names[i]}</div><small>${historyOf(id).length ? "Повторение" : "Новое задание"}</small><p class="story">${story.replace(/«([^»]+)»[.]?$/, '<span class="speech">«$1»</span>')}</p><h2>${question || ""}</h2>${seq ? '<p class="muted">Нажимай на фразы по порядку. Второе нажатие отменяет выбор.</p>' : ""}
${r.done ? '<p class="note"></p>' : '<details><summary>Отвечу своими словами</summary><textarea rows="4" placeholder="Запиши свою мысль или ответь вслух…" maxlength="1200" aria-label="Свой ответ"></textarea><small>Открой варианты и выбери ответ для проверки.</small></details>'}
${r.order.map((j) => `<button class="opt ${r.done ? (seq ? (r.pick.indexOf(j) === j ? "ok" : "bad") : j === 0 ? "ok" : r.pick.includes(j) ? "bad" : "") : ""}" onclick="pick(${j})" ${r.done ? "disabled" : ""}><span></span>${q[j + 1]}</button>`).join("")}
${r.done ? `<div role="status" class="feedback ${r.ok ? "ok" : "bad"}"><h3>${r.ok ? "Верно!" : "Давай разберём"}</h3>${r.ok ? "" : "<p><b>" + q.slice(1, seq ? -1 : 2).join(" ") + "</b></p>"}<p>${q.at(-1)}</p></div>` : ""}
<div class="${r.done ? "continueRow" : "foot"}"><button class="primary" onclick="${r.done ? "next()" : "check()"}">${r.done ? (r.pos === r.ids.length - 1 ? "К результатам" : "Дальше") : "Проверить"}</button></div></div>`,
    false,
  );
  let field = main.querySelector("textarea");
  if (field) {
    field.value = r.note || "";
    field.oninput = () => {
      r.note = field.value;
      save();
    };
  } else if (r.note)
    main.querySelector(".note").textContent = "Твой ответ — " + r.note;
  paint();
  if (r.done)
    document.querySelector(".feedback").scrollIntoView({ block: "center" });
}
function check() {
  let r = state.run,
    id = r.ids[r.pos];
  if (r.done || r.pick.length !== (skill(id) === 1 ? r.order.length : 1))
    return;
  r.done = true;
  r.ok = r.pick.every((x, j) => x === j);
  r.correct += Number(r.ok);
  state.answers.push({
    id,
    t: Date.now(),
    ok: r.ok,
    first: !historyOf(id).length,
  });
  save();
  lesson();
}
function next() {
  let r = state.run;
  if (++r.pos < r.ids.length) return prepare();
  state.sessions.push(Date.now());
  state.run = null;
  save();
  show(
    `<div class="lesson center"><img class="win" src="fox.webp" alt=""><h1>Готово!</h1><p>Верных ответов — ${r.correct} из ${r.ids.length}</p><div class="card"><h3>Попробуй сегодня</h3><p>${["Перескажи одну новость в одном предложении. Что важно знать собеседнику?", "Ответь на вопрос вслух. Начни с сути, объясни причину, назови следующий шаг.", "Выбери одно дело. Что ты сделаешь сначала? Как поймёшь, что всё получилось?", "Вспомни, где и когда вы договорились встретиться. Сверься с перепиской.", "Вспомни недавний разговор. Что человек сказал прямо? Что ты додумала сама?", "Вспомни одну просьбу. Сформулируй своими словами, чего ты пока не знаешь и как это можно уточнить."][skill(r.ids.find((id) => !historyOf(id).at(-1).ok) ?? r.ids[state.sessions.length % r.ids.length])]}</p></div>${errors().length ? '<button class="primary" onclick="begin(-2)">Повторить ошибки</button>' : ""}<button class="primary" onclick="begin(-4)">Ещё 10 заданий</button><button class="link" style="margin-right:20px" onclick="page()">На главную</button><button class="link" onclick="page(2)">Посмотреть прогресс</button></div>`,
    false,
  );
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    for (let i = 0; i < 36; i++) {
      let e = document.createElement("em");
      e.style.cssText =
        "left:" +
        Math.random() * 98 +
        "%;background:" +
        colors[i % 6] +
        ";animation-delay:" +
        Math.random() +
        "s";
      main.append(e);
      setTimeout(() => e.remove(), 3000);
    }
}
function review() {
  let a = analyze(state.answers.filter(newEdition)),
    next = [...a.cards.values()].sort((a, b) => a.due - b.due)[0];
  return `<div class="card"><h3>По расписанию · ${a.due.length}</h3><p>${a.due.length ? "Пришло время освежить в памяти знакомые ситуации." : next ? "Ближайшее повторение — " + new Date(next.due).toLocaleString("ru", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "После первого ответа здесь появится план."}</p>${a.due.length ? '<button onclick="begin(-3)">Начать повторение →</button>' : ""}<details><summary>Как устроен план</summary><p>После ошибки — через 10 минут. После успеха — через 1, 3, 7, 14, 30 и 60 дней. После трёх успешных проверок с интервалами задание считается закреплённым. Марафон добавляет задания по двум навыкам с наименьшей недавней точностью.</p></details></div>`;
}
page();
if (!trial) initShare();
