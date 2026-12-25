const names = [
  "Главная мысль",
  "По порядку",
  "Связи и причины",
  "Внимательность",
  "Эмоции",
  "Что уточнить?",
];
const tips = [
  "Подумай, что изменится для того, кому ты пишешь.",
  "Попробуй рассказать эту историю вслух. Что случилось сначала?",
  "Вспомни, чего ты хотела и что помогло тебе этого добиться.",
  "Проверь, что изменилось, а что осталось как было.",
  "Что человек сказал о своих чувствах? Если сомневаешься, переспроси.",
  "Представь, что ты уже собираешься выполнить просьбу. На каком месте придётся выбирать наугад?",
];
const sixLists = () => names.map(() => []);
const data = sixLists(),
  topics = sixLists(),
  situations = sixLists(),
  difficulty = sixLists();
function add(i, group, key, level, story, question, ...parts) {
  const punctuate = (text) => text.replaceAll(".»", "».");
  data[i].push([story + "\n" + question, ...parts].map(punctuate));
  topics[i].push(group);
  situations[i].push(key);
  difficulty[i].push(level);
}
