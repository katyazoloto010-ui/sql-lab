import { schemaFor } from "../databases";
import type { Variant } from "../types";
export function DatabaseSchema({ variant }: { variant: Variant }) {
  const tables = schemaFor(variant);
  return (
    <div className="database-schema">
      <h3>Связи таблиц (ER)</h3>
      <p className="muted">
        ER — диаграмма «сущность — связь». PK — первичный ключ строки; FK —
        внешний ключ со ссылкой на другую таблицу. 1 → N означает «один ко
        многим».
      </p>
      <div className="relation-diagram">
        <span>
          {tables[0].name}
          <br />
          <small>PK id</small>
        </span>
        <b>1 → N</b>
        <span>
          {tables[1].name}
          <br />
          <small>FK {tables[1].fields.find((f) => f.key === "FK")?.name}</small>
        </span>
        <b>1 → N</b>
        <span>
          {tables[3].name}
          <br />
          <small>
            {tables[3].fields
              .filter((f) => f.key === "FK")
              .map((f) => f.name)
              .join(" · ")}
          </small>
        </span>
        <b>N ← 1</b>
        <span>
          {tables[2].name}
          <br />
          <small>PK id</small>
        </span>
      </div>
      <h3>Словарь данных</h3>
      {tables.map((t) => (
        <details key={t.name} open>
          <summary>
            <strong>{t.name}</strong> — {t.label}
          </summary>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Столбец</th>
                  <th>Тип</th>
                  <th>Назначение и ограничения</th>
                </tr>
              </thead>
              <tbody>
                {t.fields.map((f) => (
                  <tr key={f.name}>
                    <td>
                      <code>{f.name}</code>{" "}
                      {f.key && <span className="tag">{f.key}</span>}
                    </td>
                    <td>{f.type}</td>
                    <td>
                      {f.description}
                      {f.references && (
                        <>
                          {" "}
                          → <code>{f.references}</code>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ))}
    </div>
  );
}
