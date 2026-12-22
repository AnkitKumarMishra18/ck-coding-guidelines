"use client";
import React, { useEffect, useState, createContext, useContext } from "react";
import {
  BookOpen,
  ShieldCheck,
  Database,
  PanelsTopLeft,
  Workflow,
  FlaskConical,
  Component,
  Cable,
  ScrollText,
  Zap,
  Cloud,
  Boxes,
  CaseSensitive,
  AlignLeft,
  FileText,
  CircleAlert,
  Gauge,
  GitPullRequest,
  Bot,
  Layers3,
  CodeXml,
  ArrowUpRight,
  Bookmark,
  ChevronRight,
  Copy,
  Check,
  Download,
  type LucideIcon,
} from "lucide-react";
import Prism from "prismjs";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-apex";
import { topics, type Topic, type Rule } from "../content/standards";

export const icons: Record<string, LucideIcon> = {
  apex: CodeXml,
  security: ShieldCheck,
  queries: Database,
  lwc: PanelsTopLeft,
  triggers: Zap,
  flows: Workflow,
  testing: FlaskConical,
  integrations: Cable,
  transactions: ScrollText,
  async: Cloud,
  events: Component,
  architecture: Boxes,
  names: CaseSensitive,
  format: AlignLeft,
  docs: FileText,
  errors: CircleAlert,
  performance: Gauge,
  devops: GitPullRequest,
  agents: Bot,
  patterns: Layers3,
};
declare global {
  interface Window {
    __demoImages: Record<string, string>;
  }
}
export const asset = (file: string) =>
  process.env.NEXT_PUBLIC_OFFLINE === "true"
    ? window.__demoImages[file]
    : (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/images/" + file;
export const href = (id: string) => "#rule/" + id;
export function go(path: string) {
  window.location.hash = path;
}
export const ViewContext = createContext({
  saved: [] as string[],
  toggle: (_id: string) => {},
  openSearch: () => {},
});
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("ck.demo." + key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          Array.isArray(initial)
            ? Array.isArray(parsed)
            : typeof parsed === typeof initial
        )
          setValue(parsed);
      }
    } catch {}
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("ck.demo." + key, JSON.stringify(value));
      } catch {}
  }, [key, ready, value]);
  return [value, setValue] as const;
}
export function Save({ rule }: { rule: Rule }) {
  const { saved, toggle } = useContext(ViewContext);
  const active = saved.includes(rule.id);
  const label = active ? "Remove bookmark" : "Bookmark guideline";
  return (
    <button
      className={"icon save " + (active ? "active" : "")}
      title={label}
      aria-label={label + " " + rule.id}
      aria-pressed={active}
      onClick={() => toggle(rule.id)}
    >
      <Bookmark size={19} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
export function CopyButton({
  text,
  children = "Copy",
  link = false,
}: {
  text: string;
  children?: React.ReactNode;
  link?: boolean;
}) {
  const [status, set] = useState("");
  return (
    <button
      className="copy"
      onClick={async () => {
        const content = link ? location.href : text;
        try {
          await navigator.clipboard.writeText(content);
          set("Copied");
        } catch {
          const tmp = document.createElement("textarea");
          tmp.value = content;
          document.body.append(tmp);
          tmp.select();
          let ok = false;
          try {
            ok = document.execCommand("copy");
          } catch {}
          tmp.remove();
          set(ok ? "Copied" : "Copy unavailable");
        }
        setTimeout(() => set(""), 1700);
      }}
    >
      <span aria-hidden>
        {status === "Copied" ? <Check size={15} /> : <Copy size={15} />}
      </span>
      {status || children}
    </button>
  );
}
export function saveText(name: string, text: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const el = document.createElement("a");
  el.href = url;
  el.download = name;
  el.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function Code({
  source,
  title,
  language = "apex",
  tone = "",
  file,
}: {
  source: string;
  title: string;
  language?: string;
  tone?: string;
  file?: string;
}) {
  const lang =
    language === "javascript" && source.startsWith("<") ? "markup" : language;
  const grammar = Prism.languages[lang];
  // Only curated examples go through Prism. User input remains plain text in the editor.
  return (
    <div className={"code " + tone}>
      <div className="codebar">
        <strong>{title}</strong>
        {file && (
          <button className="copy" onClick={() => saveText(file, source)}>
            <Download size={16} />
            Download
          </button>
        )}
        <CopyButton text={source} />
      </div>
      <pre tabIndex={0}>
        {grammar ? (
          <code
            dangerouslySetInnerHTML={{
              __html: Prism.highlight(source, grammar, lang),
            }}
          />
        ) : (
          <code>{source}</code>
        )}
      </pre>
    </div>
  );
}
export function PageTop({
  title,
  description,
  parent,
  children,
}: {
  title: string;
  description?: string;
  parent?: [string, string];
  children?: React.ReactNode;
}) {
  return (
    <div className="pageTop">
      <div className="wrap">
        <nav className="crumb">
          <a href="#home">Home</a>
          <ChevronRight />
          {parent && (
            <>
              <a href={parent[1]}>{parent[0]}</a>
              <ChevronRight />
            </>
          )}
          <span>{title}</span>
        </nav>
        <div className="between">
          <h1>{title}</h1>
          {children}
        </div>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}
export function TopicCards({ list = topics }: { list?: Topic[] }) {
  return (
    <div className="cards">
      {list.map((t) => {
        const Icon = icons[t.slug] || BookOpen;
        return (
          <a
            key={t.slug}
            href={"#topic/" + t.slug}
            className={"topicCard photo-" + t.slug}
          >
            <img loading="lazy" src={asset(t.slug + ".webp")} alt="" />
            <div className="between">
              <Icon size={28} strokeWidth={1.65} />
              <ArrowUpRight size={21} />
            </div>
            <div>
              <h3>{t.title}</h3>
              <span>{t.rules.length} guidelines</span>
            </div>
          </a>
        );
      })}
    </div>
  );
}
export function RuleList({
  list,
  empty = "No matching guidelines. Try another filter.",
}: {
  list: Rule[];
  empty?: string;
}) {
  return list.length ? (
    <div className="rulelist">
      {list.map((r) => (
        <div className="ruleRow" key={r.id}>
          <a href={href(r.id)}>
            <div className="eyeline">
              <span className="mono">{r.id}</span>
              <span className={"level " + r.level}>{r.level}</span>
              <span>{r.topic}</span>
            </div>
            <h3>{r.title}</h3>
          </a>
          <Save rule={r} />
        </div>
      ))}
    </div>
  ) : (
    <div className="empty">
      <BookOpen />
      {empty}
    </div>
  );
}
export function Chips({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (s: string) => void;
}) {
  return (
    <div className="chips">
      {options.map((s) => (
        <button key={s} aria-pressed={s === value} onClick={() => onChange(s)}>
          {s}
        </button>
      ))}
    </div>
  );
}
