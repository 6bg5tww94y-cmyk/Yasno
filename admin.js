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
    start = days ? Date.now() - days * 86400000 : 0;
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
    `<div class="stats">${metrics.map(([val, name]) => '<div class="card"><strong>' + val + "</strong><small>" + name + "</small></div>").join("")}</div>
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
    updated = r.updated;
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
  if (live && !document.hidden && !trialWindow.open) refresh(false);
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
        ["tasks", "bank", "engine", "app"]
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
