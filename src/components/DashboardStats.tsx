import { Database, Zap, Layers, ChartNoAxesCombined } from "lucide-react";
import { lessons } from "../curriculum";
import { variants } from "../databases";
import { tasksFor } from "../tasks";
import type { Progress } from "../types";

export function DashboardStats({ progress }: { progress: Progress }) {
  const count = variants.flatMap(tasksFor).length;
  const percent = Math.round(
    ((progress.topics.length + progress.solved.length) /
      (lessons.length + count)) *
      100,
  );
  const stats = [
    {
      label: "Последовательный курс",
      value: lessons.length,
      unit: "тем",
      note: "От основ до объединения таблиц",
      Icon: Database,
      tone: "green",
    },
    {
      label: "Настоящая практика",
      value: count,
      unit: "задания",
      note: "Три уровня сложности",
      Icon: Zap,
      tone: "lime",
    },
    {
      label: "Учебные базы",
      value: variants.length,
      unit: "вариантов",
      note: "Разные предметные области",
      Icon: Layers,
      tone: "mint",
    },
    {
      label: "Ваш прогресс",
      value: percent,
      unit: "%",
      note: `${progress.topics.length} тем · ${progress.solved.length} решений`,
      Icon: ChartNoAxesCombined,
      tone: "slate",
    },
  ];
  return (
    <div className="stats dashboard-stats">
      {stats.map(({ label, value, unit, note, Icon, tone }, i) => (
        <div className={`panel stat stat-${tone}`} key={label}>
          <span className="stat-icon" aria-hidden="true">
            <Icon size={24} strokeWidth={1.8} />
          </span>
          <div className="stat-content">
            <span className="stat-label">{label}</span>
            <strong>
              {value}
              <small>{unit}</small>
            </strong>
            {i === 3 && (
              <progress
                aria-label="Общий прогресс обучения"
                max={100}
                value={percent}
              />
            )}
            <span className="stat-note">{note}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
