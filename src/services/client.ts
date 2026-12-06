export function createSqlClient() {
  let worker: Worker | undefined;
  let seq = 0;
  let active: ((v: any) => void) | undefined;
  function cancel() {
    worker?.terminate();
    worker = undefined;
    active?.({
      status: "cancelled",
      message: "Запрос прерван. Рабочая база восстановлена.",
    });
    active = undefined;
  }
  function request(payload: Record<string, unknown>): Promise<any> {
    return new Promise((resolve) => {
      if (active) {
        resolve({
          status: "error",
          message: "Дождитесь завершения предыдущего запроса.",
        });
        return;
      }
      worker ??= new Worker(
        new URL("../workers/sql.worker.ts", import.meta.url),
        { type: "module" },
      );
      const id = ++seq;
      const finish = (v: any) => {
        clearTimeout(timer);
        active = undefined;
        resolve(v);
      };
      active = finish;
      const timer = setTimeout(() => {
        worker?.terminate();
        worker = undefined;
        finish({
          status: "timeout",
          message:
            "Превышено время выполнения (5 секунд). Рабочая база восстановлена.",
        });
      }, 5000);
      worker.onmessage = (e) => {
        if (e.data.id === id) finish(e.data);
      };
      worker.onerror = () => {
        worker?.terminate();
        worker = undefined;
        finish({
          status: "error",
          message:
            "Не удалось запустить SQLite. Проверьте загрузку WebAssembly.",
        });
      };
      worker.postMessage({ id, ...payload });
    });
  }

  return { request, cancel, isBusy: () => !!active };
}
const shared = createSqlClient();
export const request = shared.request;
export const cancel = shared.cancel;

export const sqlClients = {
  practice: createSqlClient(),
  sandbox: createSqlClient(),
};
