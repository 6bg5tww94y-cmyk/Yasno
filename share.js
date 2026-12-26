const pairKey = "yasno-pair-v3:" + scopePath;
let pair = {},
  timer,
  busy = false,
  pending = false,
  message = "";
try {
  pair = JSON.parse(localStorage.getItem(pairKey)) || {};
  if (pair.writer) configure(pair.url, pair.pk);
} catch {
  pair = {};
}
function remember() {
  localStorage.setItem(pairKey, JSON.stringify(pair));
}
function statusText() {
  return (
    message ||
    (pair.stop
      ? "Передача остановлена. Удаление на сервере ожидает подключения."
      : pair.updated
        ? "Отправлено " + new Date(pair.updated).toLocaleString("ru")
        : "Ожидание отправки")
  );
}
function updateStatus() {
  let el = document.getElementById("shareStatus");
  if (el) el.textContent = statusText();
}
function scheduleShare() {
  if (!pair.writer) return;
  message = navigator.onLine
    ? "Ожидает отправки"
    : "Без сети · результаты сохранены на телефоне";
  updateStatus();
  clearTimeout(timer);
  timer = setTimeout(send, 700);
}
async function send() {
  if (!pair.writer || !navigator.onLine) return;
  if (busy) {
    pending = true;
    return;
  }
  busy = true;
  let stop = pair.stop,
    writer = pair.writer;
  try {
    let out = await api(
      stop ? "leave" : "push",
      writer,
      stop ? {} : uploadState(),
    );
    if (stop) {
      pair = {};
      message = "";
      remember();
      if (document.getElementById("shareStatus")) page(2);
    } else {
      pair.updated = out.updated;
      receive(out);
      message = "";
      remember();
    }
  } catch (e) {
    if (e.message === "403") {
      pair = {};
      remember();
      message = "Связь отключена. Для повторного подключения нужен новый код.";
      if (document.getElementById("shareStatus")) page(2);
    } else
      message = pair.stop
        ? "Передача остановлена. Для удаления серверной копии вернись с интернетом."
        : "Сервер недоступен. Повторим отправку автоматически.";
  } finally {
    busy = false;
    updateStatus();
    if (pending) {
      pending = false;
      scheduleShare();
    }
  }
}
function sharePanel() {
  return `<section class="card"><h3>Доступ к результатам</h3>${pair.writer ? `<p>${pair.stop ? "Передача приостановлена" : "Результаты доступны администратору"}</p>${pair.texts ? "<p>Саша видит новые письменные ответы, выбранные варианты и самооценки.</p>" : "<button onclick=allowTexts()>Разрешить Саше оценивать новые письменные ответы</button>"}<small id="shareStatus"></small><div><button onclick="disconnect()">Отключить и удалить серверную копию</button></div>` : `<p class="muted">Сейчас результаты только на этом устройстве. Можно поделиться с владельцем сервера. Он увидит всю историю заходов, время, номера заданий и правильность ответов. Для передачи письменных ответов нужно отдельное разрешение.</p><details><summary>Подключить по приглашению</summary><p>Сервер: <span id="destination"></span></p><input id="code" placeholder="Одноразовый код из админки" autocapitalize="off"><button onclick="connectPair()">Разрешить передачу истории и новых результатов</button></details><p id="shareStatus"></p>`}</section>`;
}
async function connectPair() {
  let code = document.getElementById("code").value.trim();
  if (pair.writer || busy) return;
  try {
    code = unpackInvite(code);
  } catch {
    alert("Проверь код приглашения.");
    return;
  }
  try {
    if (
      !confirm(
        "Передать историю и будущие результаты владельцу проекта " +
          serverURL +
          "? Продолжай, только если код получен от знакомого человека.",
      )
    )
      return;
    remember();
    busy = true;
    pair = { ...(await api("join", code)), url: serverURL, pk: publishable };
    busy = false;
    remember();
    message = "";
    page(2);
    allowTexts();
    send();
  } catch {
    busy = false;
    alert("Проверь сервер, доступ к памяти и срок действия кода.");
  }
}
function disconnect() {
  if (
    confirm(
      "Остановить передачу и удалить результаты с сервера? История на телефоне останется.",
    )
  ) {
    pair.stop = true;
    message = "";
    remember();
    page(2);
    send();
  }
}
function initShare() {
  window.addEventListener("online", send);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && pair.writer && (message || pair.stop)) send();
  });
  setInterval(() => {
    if (pair.writer && (message || pair.stop)) send();
    else if (!document.hidden && document.getElementById("marks")) pullMarks();
  }, 30000);
  scheduleShare();
}
function allowTexts() {
  if (!pair.writer || pair.stop || pair.texts) return;
  if (
    !confirm(
      "Саша сможет читать новые письменные ответы, видеть выбранные варианты и самооценки, ставить оценки и писать комментарии. Передавать новые ответы?",
    )
  )
    return;
  pair.texts = Date.now();
  remember();
  if (document.querySelector(".lesson")) lesson();
  else page(2);
}
function uploadState() {
  const copy = clean(state);
  copy.answers = copy.answers.map(
    ({ id, t, ok, choice, written, self, privateNote }) =>
      pair.texts && t >= pair.texts && !privateNote && written
        ? { id, t, ok, choice, written, self }
        : { id, t, ok },
  );
  return copy;
}
function receive(out) {
  if (!out.marks || !pair.writer || pair.stop) return;
  applyMarks(state.answers, out.marks);
  save();
  const box = document.getElementById("marks");
  if (box) {
    box.innerHTML = marksList();
    animateActors();
  }
}
async function pullMarks() {
  if (!pair.writer || pair.stop || !pair.texts || busy || !navigator.onLine)
    return;
  let token = pair.writer;
  try {
    let out = await api("marks", token);
    if (token === pair.writer) receive(out);
  } catch {}
}
