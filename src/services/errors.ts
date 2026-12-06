export function explainSqlError(error: unknown) {
  const technical = String(error);
  const lower = technical.toLowerCase();
  const explanation = lower.includes("no such table")
    ? "Таблица не найдена. Проверьте выбранную базу и имя таблицы."
    : lower.includes("no such column")
      ? "Столбец не найден. Проверьте дерево базы, имя и псевдоним."
      : lower.includes("ambiguous column")
        ? "Имя столбца неоднозначно. Укажите таблицу или псевдоним перед именем."
        : lower.includes("unique constraint")
          ? "Нарушена уникальность: запись с таким ключом уже существует."
          : lower.includes("foreign key")
            ? "Нарушена внешняя связь. Сначала добавьте родительскую запись или исправьте ключ."
            : lower.includes("not null")
              ? "Обязательный столбец не может содержать NULL."
              : lower.includes("check constraint")
                ? "Значение не прошло CHECK. Проверьте допустимый диапазон."
                : lower.includes("already exists")
                  ? "Объект уже существует. Выберите другое имя или восстановите исходную базу."
                  : lower.includes("misuse of aggregate")
                    ? "Агрегат использован на неверном этапе. Условия по группам обычно относятся к HAVING."
                    : "Проверьте синтаксис: запятые, кавычки, имена таблиц и порядок операторов.";
  return { technical, explanation };
}
