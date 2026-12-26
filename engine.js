// Первые 48 идентификаторов сохранены для переноса истории версии 1.
const idFor = (i, j) => (j < 8 ? 10 * i + j : 1000 * (i + 1) + j);
const all = data.flatMap((rows, i) => rows.map((_, j) => idFor(i, j))),
  valid = new Set(all);
const skill = (id) =>
  id < 100 ? Math.floor(id / 10) : Math.floor(id / 1000) - 1;
const idx = (id) => (id < 100 ? id % 10 : id % 1000);
const task = (id) => data[skill(id)][idx(id)],
  topic = (id) => topics[skill(id)][idx(id)];
const scene = (id) => situations[skill(id)][idx(id)];
const depth = (id) => difficulty[skill(id)][idx(id)];
// Older versions reused these identifiers for different stories.
const newEdition = (a) => a.t >= Date.parse("2026-12-24T23:59:00Z");
function targetLevel(i, answers) {
  const recent = answers.filter((a) => skill(a.id) === i).slice(-8);
  const wins = recent.filter((a) => a.ok).length;
  if (recent.length < 4 || wins < recent.length * 0.65) return 1;
  return recent.length === 8 &&
    wins >= 7 &&
    recent.filter((a) => a.ok && depth(a.id) >= 2).length >= 4
    ? 3
    : 2;
}
const intervals = [
  600000,
  86400000,
  3 * 86400000,
  7 * 86400000,
  14 * 86400000,
  30 * 86400000,
  60 * 86400000,
];
function analyze(answers, now = Date.now()) {
  let cards = new Map(),
    groups = new Map();
  for (let a of answers) {
    if (!valid.has(a.id)) continue;
    let c = cards.get(a.id) || { level: 0, due: 0, won: false };
    let missed = !a.ok || a.self === 3 || a.mark?.score <= 5,
      unsure = a.self === 2 || a.mark?.score <= 7;
    let advance = missed || unsure || a.t >= c.due || !c.level;
    if (missed) c.level = 0;
    else if (unsure) c.level = 1;
    else if (a.t >= c.due || !c.level) c.level = Math.min(6, c.level + 1);
    c.won ||= a.ok;
    c.last = a;
    if (advance) c.due = a.t + intervals[c.level];
    cards.set(a.id, c);
    let key = skill(a.id) + "/" + topic(a.id);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(!missed && !unsure);
  }
  let rates = [...groups].map(([key, v]) => {
    let b = v.slice(-10);
    return {
      i: +key[0],
      name: key.slice(2),
      n: b.length,
      good: b.filter(Boolean).length,
      rate: b.filter(Boolean).length / b.length,
    };
  });
  let due = [...cards.keys()]
    .filter((id) => cards.get(id).due <= now)
    .sort((a, b) => cards.get(a).due - cards.get(b).due);
  return {
    cards,
    rates,
    due,
    stable: [...cards.values()].filter((c) => c.level >= 3).length,
  };
}
function plan(mode, answers, now = Date.now()) {
  const { cards, rates, due } = analyze(answers, now);
  if (mode === -2)
    return [...cards.keys()].filter((id) => !cards.get(id).last.ok).slice(0, 8);
  if (mode === -3) return due.slice(0, 8);
  let selected = [],
    recent = answers.slice(-12).map((a) => scene(a.id)),
    last = answers.slice(-4).map((a) => topic(a.id)),
    used = new Set();
  let rank = (i) => {
    let b = answers.filter((a) => skill(a.id) === i).slice(-12);
    return (b.filter((a) => a.ok).length + 2) / (b.length + 4);
  };
  let focus = names.map((_, i) => i).sort((a, b) => rank(a) - rank(b));
  let slots =
    mode >= 0
      ? Array(4).fill(mode)
      : mode === -4
        ? [...focus, focus[0], focus[1], focus[0], focus[1]]
        : focus;
  let pending = due.slice(),
    reviews = 0;
  for (let i of slots) {
    let level = targetLevel(i, answers);
    let id =
      reviews < Math.floor(slots.length / 2)
        ? pending.find(
            (x) => skill(x) === i && depth(x) <= level && !used.has(scene(x)),
          )
        : undefined;
    if (id !== undefined) reviews++;
    if (id === undefined) {
      let pool = all.filter(
        (x) => skill(x) === i && !selected.includes(x) && !cards.has(x),
      );
      if (!pool.length)
        pool = all
          .filter((x) => skill(x) === i && !selected.includes(x))
          .sort((a, b) => cards.get(a).due - cards.get(b).due)
          .slice(0, 8);
      let best = -Infinity;
      for (let x of pool) {
        let t = topic(x),
          v = rates.find((r) => r.i === i && r.name === t);
        let weight =
          (idx(x) === data[i].length - 1 && !cards.has(x) && level === 1
            ? 6
            : 0) +
          Math.random() * 2 -
          14 * Math.abs(depth(x) - level) +
          (v ? (1 - v.rate) * 2 : 1.2) -
          (recent.includes(scene(x)) ? 6 : 0) -
          (used.has(scene(x)) ? 50 : 0) -
          (last.includes(t) ? 4 : 0) -
          (cards.has(x) ? pool.indexOf(x) * 0.8 : 0);
        if (weight > best) {
          id = x;
          best = weight;
        }
      }
    }
    selected.push(id);
    used.add(scene(id));
    last.push(topic(id));
  }
  return selected;
}
function insight(answers) {
  const { rates, due, stable } = analyze(answers);
  const strong = rates
    .filter((x) => x.n >= 3 && x.rate >= 0.8)
    .sort((a, b) => b.n - a.n)[0];
  const weak = rates
    .filter((x) => x.rate < 0.8)
    .sort((a, b) => b.n - b.good - (a.n - a.good) || a.rate - b.rate)[0];
  const line = (x) =>
    names[x.i] + " · " + x.name + " (" + x.good + " из " + x.n + ")";
  return `<section class="card insight"><h3>Что получается</h3><p>${strong ? line(strong) : "Для вывода нужны хотя бы три ответа по одной теме."}</p><h3>Что закрепить</h3><p>${weak ? line(weak) : answers.length ? "Ошибок в последних ответах по темам мало. Продолжай по плану." : "Начни с короткой тренировки по шести навыкам."}</p><small>Учитываем до 10 последних ответов по теме. Пора повторить · ${due.length} &nbsp; Закреплено · ${stable}</small></section>`;
}
function clean(s) {
  const time = (t) =>
    Number.isSafeInteger(t) && t > 0 && t <= Date.now() + 86400000;
  if (
    ![s.visits, s.sessions, s.answers].every(Array.isArray) ||
    !s.visits.every(time) ||
    !s.sessions.every(time) ||
    !s.answers.every(
      (x) => valid.has(x.id) && time(x.t) && typeof x.ok === "boolean",
    )
  )
    throw Error();
  let seen = new Set();
  return {
    visits: s.visits,
    sessions: s.sessions,
    answers: s.answers.map(
      ({ id, t, ok, written, choice, self, mark, privateNote }) => {
        const code = id + "/" + newEdition({ t });
        let first = !seen.has(code);
        seen.add(code);
        let a = { id, t, ok, first };
        if (
          typeof written === "string" &&
          written.trim() &&
          typeof choice === "string" &&
          /^[0-5]{1,6}$/.test(choice) &&
          choice.length === (skill(id) === 1 ? task(id).length - 2 : 1) &&
          new Set(choice).size === choice.length &&
          [...choice].every((x) => +x < task(id).length - 2)
        ) {
          a.privateNote = !!privateNote;
          a.written = written.slice(0, 1200);
          a.choice = choice;
          a.self = [1, 2, 3].includes(self) ? self : 0;
          applyMarks([a], { [answerKey(a)]: mark });
        }
        return a;
      },
    ),
  };
}
const answerKey = (a) => a.id + ":" + a.t;
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const levels = [
  "",
  "Я передала всё главное",
  "Я упустила одну деталь",
  "Я поняла смысл иначе",
];
function comparison(a, admin = false) {
  let q = task(a.id),
    right = q.slice(1, skill(a.id) === 1 ? -1 : 2).join(" "),
    selected = [...a.choice].map((i) => q[+i + 1]).join(" ");
  return `<div class="card"><small>${admin ? "Её ответ" : "Твой ответ"}</small><p class="written">${esc(a.written)}</p><hr><b class="${a.ok ? "green" : "rust"}">${admin ? "Она" : "Ты"} выбрала ${a.ok ? "верно" : "другой вариант"}</b><p>${esc(selected)}</p>${a.ok ? "" : "<hr><b>Правильный ответ</b><p>" + esc(right) + "</p>"}</div>${a.self ? '<div class="card lilac"><b>Самооценка</b><p>' + levels[a.self] + "</p></div>" : ""}`;
}
function gradeView(m) {
  return `<div class="card gold banner">${hero(3, m.score >= 8 ? 0 : 3)}<div><b>Оценка Саши</b><h2>${m.score} из 10</h2><p class="written">${esc(m.comment)}</p></div></div>`;
}
function applyMarks(answers, marks) {
  for (const a of answers) {
    let m = marks?.[answerKey(a)];
    if (
      a.written &&
      Number.isInteger(m?.score) &&
      m.score >= 1 &&
      m.score <= 10
    )
      a.mark = {
        score: m.score,
        comment: String(m.comment || "").slice(0, 500),
        at: Number(m.at) || 0,
      };
  }
}
