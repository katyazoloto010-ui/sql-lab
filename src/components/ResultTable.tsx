import type { Result } from "../types";
export function ResultTable({ result }: { result: Result }) {
  return (
    <div className="table-wrap">
      <table>
        <caption>
          Строк в результате: {result.values.length}
          {result.truncated ? " (вывод ограничен)" : ""}
        </caption>
        <thead>
          <tr>
            {result.columns.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.values.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>
                  {v === null ? (
                    <span className="null">NULL</span>
                  ) : v instanceof Uint8Array ? (
                    `BLOB (${v.length} байт)`
                  ) : (
                    String(v)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!result.values.length && (
        <p className="empty">Запрос выполнен: результат пуст, 0 строк.</p>
      )}
      {result.truncated && (
        <p className="notice">
          Показаны первые {result.values.length} строк. Уточните фильтр для
          полного результата.
        </p>
      )}
    </div>
  );
}
