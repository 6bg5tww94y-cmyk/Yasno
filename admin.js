const $ = (s) => document.querySelector(s);
let secret = "",
  snapshot,
  live = false,
  updated = 0;
names.forEach((s, i) => $("#filter").add(new Option(s, i)));
const when = (t) =>
  new Date(t).toLocaleString("ru", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
const rate = (a) =>
  a.length
    ? Math.round((a.filter((x) => x.ok).length / a.length) * 100) + "%"
    : "—";
function render() {
  let s = snapshot,
    days = +$("#period").value,
    i = +$("#filter").value,
    start = days
      ? new Date(new Date().setDate(new Date().getDate() - days + 1)).setHours(
          0,
          0,
          0,
          0,
        )
      : 0;
  let a = s.answers.filter((x) => x.t >= start && (i < 0 || skill(x.id) === i));
  let wrong = [...analyze(a.filter(newEdition)).cards].filter(
    ([id, c]) => !c.last.ok,
  );
  let dates = Array.from({ length: 7 }, (_, k) => {
      let d = new Date();
      d.setDate(d.getDate() + k - 6);
      return d;
    }),
    nums = dates.map(
      (d) =>
        a.filter((x) => new Date(x.t).toDateString() === d.toDateString())
          .length,
    );
  let metrics = [
    [a.length, "Попытки"],
    [rate(a), "Всего верно"],
    [rate(a.filter((x) => x.first)), "С первого раза"],
    [wrong.length, "Остались ошибки"],
    [s.visits.filter((t) => t >= start).length, "Заходы · все навыки"],
    [s.sessions.filter((t) => t >= start).length, "Тренировки · все навыки"],
  ];
  $("#report").innerHTML =
    `${queue(a)}<div class="stats">${metrics.map(([val, name]) => '<div class="card"><strong>' + val + "</strong><small>" + name + "</small></div>").join("")}</div>
 <div class="columns"><div class="card"><h3>Попытки за неделю</h3><div class="chart">${nums.map((n, j) => "<div>" + n + '<i style="height:' + (100 * n) / Math.max(1, ...nums) + 'px"></i>' + dates[j].toLocaleDateString("ru", { weekday: "short" }) + "</div>").join("")}</div></div>${insight(a.filter(newEdition))}</div>
 <h2 class="section">Результаты по навыкам</h2><div class="grid">${names
   .map((name, j) => {
     let b = a.filter((x) => skill(x.id) === j),
       v = b.filter((x) => x.ok).length;
     if (i !== -1 && j !== i) return "";
     return `<button class="card wide" onclick="selectSkill(${j})"><div class="row"><img alt="" src="${j}.png"><strong>${rate(b)}</strong></div><h3>${name}</h3><div class="track"><div style="width:${(100 * v) / (b.length || 1)}%"></div></div><small>Верно ${v} из ${b.length} · Повторы ${rate(b.filter((x) => !x.first))}</small></button>`;
   })
   .join("")}</div>
 <h2 class="section">Ошибки для разбора · ${wrong.length}</h2>${
   wrong.length
     ? wrong
         .slice(-20)
         .reverse()
         .map(
           ([id, c]) =>
             `<details class="card"><summary>${topic(id)} · ${when(c.last.t)}</summary><p>${task(id)[0]}</p><small>${task(id).at(-1)}</small><p>По плану · ${when(c.due)}</p></details>`,
         )
         .join("")
     : "<p>В выбранной истории нет незакрытых ошибок.</p>"
 }
 <h2 class="section">Последние 50 попыток</h2>${
   a
     .slice(-50)
     .reverse()
     .map(
       (x) =>
         `<details class="card"><summary>${x.ok ? "Верно" : "Ошибка"} · ${names[skill(x.id)]} · ${when(x.t)}</summary><p>${newEdition(x) ? task(x.id)[0] : "Задание из прошлой версии."}</p><small>${x.first ? "Впервые" : "Повтор"} · ${newEdition(x) ? topic(x.id) : "Архив"}</small></details>`,
     )
     .join("") || "<p>Нет попыток за этот период.</p>"
 }`;
  animateActors();
}
function selectSkill(i) {
  $("#filter").value = i;
  render();
}
$("#filter").onchange = $("#period").onchange = render;
function openPanel(s, title, online = false) {
  snapshot = clean(s);
  live = online;
  $("#entry").hidden = $("#importBox").hidden = true;
  $("#dashboard").hidden = false;
  $("#remote").hidden = !online;
  $("#mode").textContent = title;
  $("#msg").textContent = "";
  render();
}
$("#example").onclick = () => {
  let times = Array.from(
    { length: 12 },
    (_, i) => Date.now() - (11 - i) * 42000000,
  );
  let answers = times.flatMap((t, i) =>
    names.map((_, j) => ({
      t: t - (6 - j) * 20000,
      id: idFor(j, 8 + (i % 9) * [4, 3, 4, 6, 3, 4][j]),
      ok: (i + j) % 5 !== 0 && !(j === 2 && i % 2),
    })),
  );
  answers.push({
    id: 1136,
    t: Date.now(),
    ok: true,
    written: "Она задержится из-за поломки автобуса и просит её не ждать.",
    choice: "0",
    self: 1,
  });
  openPanel(
    { visits: times, sessions: times, answers },
    "Демо · вымышленные результаты",
  );
};
$("#load").onclick = () => $("[type=file]").click();
$("[type=file]").onchange = async (e) => {
  try {
    openPanel(
      JSON.parse(await e.target.files[0].text()),
      "Из файла · без синхронизации",
    );
  } catch {
    $("#msg").textContent = "Не удалось прочитать файл Ясно.";
  }
};
function fail(e) {
  $("#msg").textContent =
    e.message === "403"
      ? "Ключ не подошёл."
      : "Проверь сеть, Project URL, публичный ключ, выполнение SQL и активность проекта.";
}
async function refresh(force = true) {
  try {
    let r = await api(
      "report",
      secret,
      !force && updated ? { since: updated } : {},
    );
    if (r.unchanged) {
      $("#msg").textContent = "";
      return;
    }
    if (
      !force &&
      r.updated === updated &&
      r.connected === !$("#invite").hidden
    ) {
      $("#msg").textContent = "";
      return;
    }
    if (grading) return;
    updated = r.updated;
    if (r.report) applyMarks(r.report.answers, r.marks);
    openPanel(
      r.report || { visits: [], sessions: [], answers: [] },
      r.connected
        ? r.updated
          ? "Обновлено · " + when(r.updated)
          : "Ждём первую отправку"
        : "Нет подключённого устройства",
      true,
    );
    $("#invite").hidden = r.connected;
    if (r.connected) $("#box").hidden = true;
  } catch (e) {
    fail(e);
  }
}
$("#sqlCopy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(
      "select yasno_private.issue_key() as admin_key;",
    );
    $("#sqlCopy").textContent = "Команда скопирована";
  } catch {
    $("#sqlCopy").textContent = "Выдели и скопируй строку выше";
  }
};
$("form").onsubmit = (e) => {
  e.preventDefault();
  secret = $("[type=password]").value.trim();
  $("[type=password]").value = "";
  if (!/^[a-f0-9]{64}$/.test(secret)) {
    $("#msg").textContent = "Введи admin_key из результата SQL.";
    return;
  }
  refresh();
};
$("#refresh").onclick = () => refresh();
$("#invite").onclick = async () => {
  try {
    let r = await api("invite", secret);
    $("#inviteText").value = packInvite(r.invite);
    $("#box").hidden = false;
  } catch (e) {
    fail(e);
  }
};
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("#inviteText").value);
    $("#msg").textContent = "Код скопирован";
  } catch {
    $("#inviteText").select();
  }
};
$("#reset").onclick = async () => {
  if (
    confirm(
      "Отключить устройство, удалить серверную копию и отменить приглашение?",
    )
  )
    try {
      await api("reset", secret);
      $("#box").hidden = true;
      refresh();
    } catch (e) {
      fail(e);
    }
};
setInterval(() => {
  if (!grading && live && !document.hidden && !trialWindow.open) refresh(false);
}, 15000);

const trialWindow = document.querySelector("#trialWindow");
function freshTrial() {
  const frame = document.createElement("iframe");
  frame.title = "Ясно · пробная тренировка";
  frame.setAttribute("sandbox", "allow-scripts allow-modals");
  frame.srcdoc =
    '<!doctype html><html lang="ru" data-trial><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; form-action \'none\'">' +
    (document.querySelector("#trialSource").content.textContent.trim() ||
      '<link rel="stylesheet" href="style.css"><main></main>' +
        ["tasks", "bank", "actors", "engine", "app"]
          .map((n) => '<script src="' + n + '.js"><' + "/script>")
          .join("")) +
    "</html>";
  document.querySelector("#testFrame").replaceChildren(frame);
}
$("#testLaunch").onclick = () => {
  trialWindow.showModal();
  freshTrial();
};
$("#restart").onclick = () => {
  if (confirm("Начать тест заново? Пробные ответы исчезнут.")) freshTrial();
};
$("#exitTest").onclick = () => trialWindow.close();
trialWindow.onclose = () => $("#testFrame").replaceChildren();
let grading = null,
  draft = 0,
  note = "",
  posting = false;
function queue(a) {
  const list = a
    .filter((x) => x.written)
    .reverse()
    .sort((x, y) => Number(!!x.mark) - Number(!!y.mark));
  const todo = list.filter((x) => !x.mark).length;
  return `<section class="hero compact">${hero(1, 4)}<h2>${todo ? "На проверке · " + todo : "Проверка ответов"}</h2>${todo ? '<button class="go" onclick="openGrade(' + snapshot.answers.indexOf(list[0]) + ')">Проверить ответ</button>' : "<p>" + (list.length ? "Все ответы проверены" : "Письменных ответов пока нет") + "</p>"}</section>
 <details class="card"><summary>Письменные ответы · ${list.length}</summary>${list.map((a) => '<button class="wide" onclick="openGrade(' + snapshot.answers.indexOf(a) + ')">' + names[skill(a.id)] + " · " + when(a.t) + " · " + (a.mark ? a.mark.score + "/10" : "Оценить") + "</button>").join("") || "<p>На телефоне откройте «Прогресс», затем «Доступ к результатам» и разрешите передачу новых письменных ответов.</p>"}</details>`;
}
function openGrade(j) {
  grading = snapshot.answers[j];
  draft = grading.mark?.score || 0;
  note = grading.mark?.comment || "";
  gradeScreen(false);
}
function gradeScreen(preview) {
  if (posting) return;
  let a = grading;
  $("#reviewer").hidden = false;
  $("#dashboard").hidden = true;
  $("#reviewer").innerHTML =
    `<button class="link" onclick="closeGrade()">‹ В панель</button><h2>${preview ? "Так она увидит оценку" : names[skill(a.id)]}</h2><div class="card lilac written">${esc(task(a.id)[0])}</div>${comparison(a, !preview)}
 ${preview ? gradeView({ score: draft, comment: note }) + '<button class="link" onclick="gradeScreen(false)">Изменить</button>' : '<h3>Как она передала смысл?</h3><div id="scale">' + Array.from({ length: 10 }, (_, i) => '<button onclick="scoreIt(' + (i + 1) + ')">' + (i + 1) + "</button>").join("") + '</div><label>Комментарий<textarea rows="3" maxlength="500" oninput="note=this.value">' + esc(note) + "</textarea></label>"}
 <button id="submitGrade" class="primary" onclick="${preview ? "postGrade()" : "gradeScreen(true)"}">${preview ? (live ? "Отправить оценку" : "Сохранить в примере") : "Посмотреть её экран"}</button><p id="gradeStatus" role="status">${live ? "" : "Оценка останется только в этом окне."}</p>`;
  if (!preview) scoreIt(draft);
  animateActors();
  window.scrollTo(0, 0);
}
function scoreIt(n) {
  draft = n;
  document
    .querySelectorAll("#scale button")
    .forEach((el, j) => el.setAttribute("aria-pressed", j + 1 === n));
  $("#submitGrade").disabled = !n;
}
function closeGrade() {
  if (posting) return;
  grading = null;
  $("#reviewer").hidden = true;
  $("#reviewer").innerHTML = "";
  $("#dashboard").hidden = false;
  render();
}
async function postGrade() {
  if (posting || !draft || !grading) return;
  posting = true;
  $("#submitGrade").disabled = true;
  const mark = { score: draft, comment: note.trim(), at: Date.now() };
  try {
    if (live) {
      let res = await api("grade", secret, {
        ...mark,
        key: answerKey(grading),
        written: grading.written,
      });
      mark.at = res.at;
    }
    grading.mark = mark;
    posting = false;
    closeGrade();
    $("#msg").textContent = live
      ? "Оценка отправлена."
      : "Оценка сохранена в примере.";
  } catch {
    posting = false;
    $("#submitGrade").disabled = false;
    $("#gradeStatus").textContent =
      "Не удалось отправить. Проверь соединение и повтори попытку.";
  }
}
