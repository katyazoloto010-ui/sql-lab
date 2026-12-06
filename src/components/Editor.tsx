import { useEffect, useRef } from "react";
import { EditorView, keymap } from "@codemirror/view";
import { basicSetup } from "codemirror";
import { EditorState, Prec } from "@codemirror/state";
import { sql, SQLite } from "@codemirror/lang-sql";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
const labSyntax = HighlightStyle.define([
  { tag: tags.keyword, color: "var(--syntax-keyword)" },
  { tag: tags.string, color: "var(--syntax-string)" },
  { tag: tags.number, color: "var(--syntax-number)" },
  { tag: tags.comment, color: "var(--muted)", fontStyle: "italic" },
  { tag: tags.operator, color: "var(--text)" },
]);
export function Editor({
  value,
  onChange,
  onRun,
  schema = {},
}: {
  value: string;
  onChange: (s: string) => void;
  onRun: () => void;
  schema?: Record<string, string[]>;
}) {
  const host = useRef<HTMLDivElement>(null),
    view = useRef<EditorView | null>(null),
    change = useRef(onChange),
    run = useRef(onRun);
  change.current = onChange;
  run.current = onRun;
  useEffect(() => {
    const v = new EditorView({
      doc: value,
      extensions: [
        EditorState.phrases.of({
          Find: "Найти",
          Replace: "Заменить",
          next: "далее",
          previous: "назад",
          all: "все",
          "match case": "учитывать регистр",
          "by word": "слово целиком",
          regexp: "регулярное выражение",
          replace: "заменить",
          "replace all": "заменить всё",
          close: "закрыть",
          "Fold line": "Свернуть строку",
          "Unfold line": "Развернуть строку",
          "Go to line": "Перейти к строке",
          go: "перейти",
          "No diagnostics": "Нет замечаний",
        }),
        basicSetup,
        syntaxHighlighting(labSyntax),
        sql({ dialect: SQLite, schema }),
        Prec.highest(
          keymap.of([
            {
              key: "Mod-Enter",
              run: () => {
                run.current();
                return true;
              },
            },
          ]),
        ),
        EditorView.contentAttributes.of({ "aria-label": "Редактор SQL" }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) change.current(u.state.doc.toString());
        }),
      ],
      parent: host.current!,
    });
    view.current = v;
    return () => v.destroy();
  }, [JSON.stringify(schema)]);
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value)
      v.dispatch({
        changes: { from: 0, to: v.state.doc.length, insert: value },
      });
  }, [value]);
  return <div className="editor" ref={host} />;
}
