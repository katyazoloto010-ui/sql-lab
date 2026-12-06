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
function route() {
  const r = location.hash.slice(1);
  return navigation.some((n) => n[0] === r) ? r : "home";
}
function App() {
  const { progress, setProgress, storageError } = useProgress();
  const [page, setPage] = useState(route),
    [mobile, setMobile] = useState(false);
  useEffect(() => {
    const on = () => {
      setPage(route());
      setMobile(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = progress.dark ? "dark" : "light";
  }, [progress.dark]);
  const navigate = (s: string) => {
    location.hash = s;
  };
  return (
    <div className="app">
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
        <nav>
          {navigation.map(([id, label, Icon], i) => (
            <React.Fragment key={id}>
              {i === 6 && <div className="nav-divider" />}
              <a
                href={`#${id}`}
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
            onClick={() => setMobile(!mobile)}
          >
            <Menu size={22} />
          </button>
          <div className="breadcrumb">
            SQL Lab <ChevronRight size={14} />
            <strong>{navigation.find((n) => n[0] === page)?.[1]}</strong>
          </div>
          <span className="topbar-note">
            Учитесь. Практикуйтесь. Создавайте.
          </span>
          <span className="avatar">С</span>
        </header>
        <main>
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
            <Teacher />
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
