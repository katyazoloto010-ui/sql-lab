export const skillMatrix = [
  { skill: "Полная выборка SELECT", theory: 8, prerequisites: [3, 7, 8] },
  { skill: "Выбор выходных столбцов", theory: 8, prerequisites: [8] },
  { skill: "Отбор строк WHERE", theory: 9, prerequisites: [8, 9] },
  { skill: "Устойчивая сортировка", theory: 11, prerequisites: [8, 11] },
  { skill: "AND, OR и скобки", theory: 10, prerequisites: [9, 10] },
  { skill: "DISTINCT, NULL и LIMIT", theory: 12, prerequisites: [9, 11, 12] },
  { skill: "COUNT и AVG", theory: 13, prerequisites: [13] },
  { skill: "Группировка и количество", theory: 14, prerequisites: [13, 14] },
  { skill: "INNER JOIN по ключам", theory: 16, prerequisites: [5, 6, 16] },
  { skill: "HAVING по сумме группы", theory: 15, prerequisites: [13, 14, 15] },
  {
    skill: "LEFT JOIN и нулевые связи",
    theory: 16,
    prerequisites: [13, 14, 16],
  },
  {
    skill: "Сводный отчёт по трём таблицам",
    theory: 19,
    prerequisites: [13, 14, 16, 19],
  },
];
