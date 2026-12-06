import { lessons, modules } from "../curriculum";
import { variants } from "../databases";
import React, { useEffect, useState, lazy, Suspense } from "react";

import {
  LayoutDashboard,
  BookOpen,
  Code2,
  Layers,
  Terminal,
  ChartNoAxesCombined,
  GraduationCap,
  Info,
  Moon,
  Sun,
  Menu,
  ChevronRight,
  Database,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Presentation,
} from "lucide-react";
import { useProgress } from "../hooks/useProgress";
import { Home } from "../pages/Home";
import { Theory } from "../pages/Theory";
import { Variants } from "../pages/Variants";
import { Teacher } from "../pages/Teacher";
import { Progress } from "../pages/Progress";
import { About } from "../pages/About";
const Workspace = lazy(() =>
  import("../features/Workspace").then((m) => ({ default: m.Workspace })),
);

const navigation = [
  ["home", "Главная", LayoutDashboard],
  ["theory", "Теория", BookOpen],
  ["practice", "Практикум", Code2],
  ["variants", "Индивидуальные варианты", Layers],
  ["sandbox", "SQL-песочница", Terminal],
  ["progress", "Мой прогресс", ChartNoAxesCombined],
  ["teacher", "Преподавателю", GraduationCap],
  ["about", "О платформе", Info],
] as const;
function route(saved = "home") {
  const r = (location.hash.slice(1) || saved).split("?")[0];
  return navigation.some((n) => n[0] === r) ? r : "home";
}
function App() {
  const { progress, setProgress, storageError } = useProgress();
  const [page, setPage] = useState(() => route(progress.lastPage)),
    [mobile, setMobile] = useState(false),
    [settings, setSettings] = useState(false),
    [demo, setDemo] = useState(false);
  useEffect(() => {
    if (!location.hash && progress.lastPage !== "home")
      location.hash = progress.lastPage;
    const on = () => {
      setPage(route());
      setProgress((p) => ({ ...p, lastPage: location.hash.slice(1) }));
      setMobile(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = progress.dark ? "dark" : "light";
  }, [progress.dark]);
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--lesson-size",
      progress.textSize === "large" ? "21px" : "18px",
    );
  }, [progress.textSize]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDemo(false);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  const navigate = (s: string) => {
    location.hash = s;
  };
  return (
    <div
      className={`app ${progress.collapsed ? "nav-collapsed" : ""} ${demo ? "demo-mode" : ""}`}
    >
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Перейти к содержанию
      </a>
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <a className="brand" href="#home">
          <span className="brand-icon">
            <Database size={23} />
          </span>
          <span>
            SQL<span className="brand-light"> Lab</span>
            <small>УЧЕБНАЯ ЛАБОРАТОРИЯ</small>
          </span>
        </a>
        <div className="nav-caption">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <button
          className="collapse-nav"
          aria-label={
            progress.collapsed ? "Развернуть навигацию" : "Свернуть навигацию"
          }
          aria-expanded={!progress.collapsed}
          onClick={() =>
            setProgress((p) => ({ ...p, collapsed: !p.collapsed }))
          }
        >
          {progress.collapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>
        <nav>
          {navigation.map(([id, label, Icon], i) => (
            <React.Fragment key={id}>
              {i === 6 && <div className="nav-divider" />}
              <a
                href={`#${id}`}
                title={label}
                aria-label={label}
                aria-current={page === id ? "page" : undefined}
                className={page === id ? "active" : ""}
              >
                <Icon size={19} />
                <span>{label}</span>
                {page === id && <span className="nav-dot" />}
              </a>
            </React.Fragment>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sqlite-badge">
            <span />
            SQLite в браузере
          </div>
          <p>Знания, которые работают.</p>
          <button onClick={() => setProgress((p) => ({ ...p, dark: !p.dark }))}>
            {progress.dark ? <Sun size={18} /> : <Moon size={18} />}{" "}
            {progress.dark ? "Светлая тема" : "Тёмная тема"}
          </button>
          <div className="profile">
            <span>С</span>
            <div>
              <strong>Студент</strong>
              <small>Локальный профиль</small>
            </div>
          </div>
        </div>
      </aside>
      {mobile && (
        <button
          className="overlay"
          aria-label="Закрыть меню"
          onClick={() => setMobile(false)}
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            aria-label="Открыть меню"
            aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            <Menu size={22} />
          </button>
          <div className="breadcrumb" aria-label="Хлебные крошки">
            <a href="#home">SQL Lab</a> <ChevronRight size={14} />
            <strong>{navigation.find((n) => n[0] === page)?.[1]}</strong>
            {page === "theory" && (
              <>
                <ChevronRight size={14} />
                <span>
                  {
                    modules.find(
                      (m) =>
                        progress.lastTopic >= m.start &&
                        progress.lastTopic < m.end,
                    )?.title
                  }
                </span>
                <ChevronRight size={14} />
                <span>{lessons[progress.lastTopic].title}</span>
              </>
            )}
            {page === "practice" && (
              <>
                <ChevronRight size={14} />
                <span>{variants[progress.variant - 1].name}</span>
              </>
            )}
          </div>
          <span className="topbar-note">
            Учитесь. Практикуйтесь. Создавайте.
          </span>
          <div className="topbar-actions">
            <button
              className="icon-button"
              title="Настройки читаемости"
              aria-label="Настройки"
              aria-expanded={settings}
              onClick={() => setSettings((v) => !v)}
            >
              <Settings size={20} />
            </button>
            <button
              className={`icon-button ${demo ? "active" : ""}`}
              title="Временный режим демонстрации"
              aria-label={
                demo ? "Выключить демонстрацию" : "Режим демонстрации"
              }
              aria-pressed={demo}
              onClick={() => setDemo((v) => !v)}
            >
              <Presentation size={20} />
            </button>
          </div>
          <span className="avatar">С</span>
        </header>
        {demo && (
          <section
            className="demo-toolbar"
            aria-label="Управление демонстрацией"
          >
            <strong>Демонстрация</strong>
            <label>
              Пример{" "}
              <select
                aria-label="Быстрый переход к примеру"
                value={progress.lastTopic}
                onChange={(e) => navigate("theory?topic=" + e.target.value)}
              >
                {lessons.map((l, i) => (
                  <option key={l.title} value={i}>
                    {i + 1}. {l.title}
                  </option>
                ))}
              </select>
            </label>
            <a href="#practice">Практикум</a>
            <a href={"#variants?id=" + progress.primaryVariant}>
              Схема варианта
            </a>
            <span>Временный режим · Esc для выхода</span>
          </section>
        )}
        {settings && (
          <section
            className="settings-panel panel"
            aria-label="Настройки читаемости"
          >
            <h2>Настройки интерфейса</h2>
            <label>
              Учебный текст{" "}
              <select
                aria-label="Размер учебного текста"
                value={progress.textSize}
                onChange={(e) =>
                  setProgress((p) => ({
                    ...p,
                    textSize: e.target.value as "normal" | "large",
                  }))
                }
              >
                <option value="normal">Обычный — 18 px</option>
                <option value="large">Увеличенный — 21 px</option>
              </select>
            </label>
            <p>
              Настройки сохраняются в этом браузере. Режим демонстрации
              включается временно.
            </p>
            <button
              className="button secondary"
              onClick={() => setSettings(false)}
            >
              Закрыть настройки
            </button>
          </section>
        )}
        <main id="main-content" tabIndex={-1}>
          {storageError && (
            <div role="alert" className="feedback error">
              Браузер не смог сохранить прогресс. Проверьте свободное место и
              доступ к хранилищу.
            </div>
          )}
          {page === "home" ? (
            <Home progress={progress} navigate={navigate} />
          ) : page === "theory" ? (
            <Theory progress={progress} update={setProgress} />
          ) : page === "variants" ? (
            <Variants
              progress={progress}
              update={setProgress}
              choose={(id) => {
                setProgress((p) => ({ ...p, variant: id }));
                navigate("practice");
              }}
            />
          ) : page === "practice" || page === "sandbox" ? (
            <Suspense fallback={<p>Загрузка рабочей среды…</p>}>
              <Workspace
                key={page}
                sandbox={page === "sandbox"}
                progress={progress}
                update={setProgress}
              />
            </Suspense>
          ) : page === "progress" ? (
            <Progress progress={progress} update={setProgress} />
          ) : page === "teacher" ? (
            <Teacher update={setProgress} />
          ) : (
            <About />
          )}
          <footer>
            SQL Lab <span>Практика превращает знания в навык.</span>
            <span>SQLite · Локальное обучение</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
export default App;
