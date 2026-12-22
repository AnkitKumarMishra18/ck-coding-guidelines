"use client";
import { useRef, useState } from "react";
import Prism from "prismjs";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Check,
  BookOpen,
  ChevronRight,
  CodeXml,
  Printer,
  FileCode2,
  ShieldCheck,
  Sparkles,
  Trash2,
  RotateCcw,
  ClipboardCheck,
  Search,
  TriangleAlert,
} from "lucide-react";
import {
  topics,
  rules,
  levels,
  findRule,
  type Rule,
  type Topic,
} from "../content/standards";
import { pmd } from "../content/pmd";
import {
  templates,
  samples,
  releases,
  releaseLinks,
  checklist,
  quiz,
  decisions,
} from "../content/tools";
import {
  Code,
  CopyButton,
  Save,
  useStored,
  PageTop,
  RuleList,
  Chips,
  href,
} from "./shared";

export function RuleBrowser({
  topic,
  strict = false,
}: {
  topic?: Topic;
  strict?: boolean;
}) {
  const [level, setLevel] = useState("All"),
    [query, setQuery] = useState(""),
    [slug, setSlug] = useState("");
  const base = topic?.rules || rules;
  const items = base.filter(
    (r) =>
      (!strict || ["High", "Critical"].includes(r.level)) &&
      (!slug || r.slug === slug) &&
      (level === "All" || level === r.level) &&
      [r.id, r.pmd, r.title, r.why, r.topic, r.check, r.good]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <PageTop
        parent={topic ? ["Guidelines", "#guidelines"] : undefined}
        title={topic?.title || (strict ? "Strict Don’ts" : "All guidelines")}
        description={
          topic?.summary ||
          (strict
            ? "Critical and high-risk practices to address before a merge. Open a rule to see what to avoid and how to correct it."
            : "Filter the handbook by topic, severity, rule ID or keyword.")
        }
      />
      <section className="wrap section compact">
        <div className="filters">
          <label className="field">
            <Search size={18} />
            <input
              aria-label="Filter guidelines"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter guidelines…"
            />
          </label>
          {!topic && (
            <select
              aria-label="Topic"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            >
              <option value="">All topics</option>
              {topics
                .filter(
                  (t) =>
                    !strict ||
                    t.rules.some((r) => ["Critical", "High"].includes(r.level)),
                )
                .map((t) => (
                  <option value={t.slug} key={t.slug}>
                    {t.title}
                  </option>
                ))}
            </select>
          )}
          <select
            aria-label="Severity"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="All">All severities</option>
            {(strict ? levels.slice(0, 2) : levels).map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <span className="muted">
            {items.length} {items.length === 1 ? "result" : "results"}
          </span>
        </div>
        <RuleList list={items} />
      </section>
    </>
  );
}
export function Article({ rule: r }: { rule: Rule }) {
  const t = topics.find((t) => t.slug === r.slug)!;
  const idx = rules.indexOf(r);
  return (
    <div className="wrap article">
      <aside>
        <a href="#guidelines" className="textlink">
          <ArrowLeft size={16} />
          All topics
        </a>
        <h3>
          <a href={"#topic/" + r.slug}>{t.title}</a>
        </h3>
        {t.rules.map((s) => (
          <a
            href={href(s.id)}
            key={s.id}
            aria-current={s.id === r.id ? "page" : undefined}
          >
            {s.title}
          </a>
        ))}
        <hr />
        <a href="#checklist">
          <ClipboardCheck size={17} />
          PR Checklist
        </a>
        <a href="#templates">
          <FileCode2 size={17} />
          Code Templates
        </a>
      </aside>
      <article>
        <div className="between">
          <a href={"#topic/" + r.slug} className="textlink">
            <BookOpen size={17} />
            {r.topic}
          </a>
          <div className="inline">
            <CopyButton text="" link>
              Copy link
            </CopyButton>
            <button
              className="icon"
              onClick={() => window.print()}
              title="Print / Save PDF"
              aria-label="Print / Save PDF"
            >
              <Printer size={18} />
            </button>
            <Save rule={r} />
          </div>
        </div>
        <h1>{r.title}</h1>
        <div className="eyeline">
          <span className="mono">{r.id}</span>
          <span className={"level " + r.level}>{r.level}</span>
          {r.version && <span>{r.version}</span>}
          <span>{r.pmd ? "PMD + manual review" : "Manual review"}</span>
        </div>
        <h2>Why it matters</h2>
        <p>{r.why}</p>
        <Code source={r.bad} title="Avoid" language={r.language} tone="bad" />
        <Code
          source={r.good}
          title="Recommended"
          language={r.language}
          tone="good"
        />
        <div className="note">
          <h3>
            <ShieldCheck size={19} />
            Review check
          </h3>
          <p>{r.check}</p>
        </div>
        <h2>References</h2>
        <div className="references">
          <a href={r.url} target="_blank" rel="noreferrer">
            {r.url.includes("owasp")
              ? "OWASP guidance"
              : "Salesforce documentation"}{" "}
            <ArrowUpRight size={16} />
          </a>
          {r.pmd && (
            <a href={pmd[r.pmd]} target="_blank" rel="noreferrer">
              {r.pmd}
              <ArrowUpRight size={16} />
            </a>
          )}
        </div>
        <div className="endnav">
          {idx > 0 && (
            <a href={href(rules[idx - 1].id)}>
              <ArrowLeft size={17} /> Previous guideline
            </a>
          )}
          {idx < rules.length - 1 && (
            <a href={href(rules[idx + 1].id)}>
              Next guideline <ArrowRight size={17} />
            </a>
          )}
        </div>
      </article>
    </div>
  );
}
function Checklist() {
  const [done, setDone] = useStored<number[]>("checklist", []);
  const progress = checklist.filter((_, i) => done.includes(i)).length;
  const output = checklist
    .map(
      ([key, item], i) =>
        "- [" + (done.includes(i) ? "x" : " ") + "] " + key + " — " + item,
    )
    .join("\n");
  return (
    <>
      <PageTop
        title="PR Checklist"
        description="Check each item before opening your pull request. Progress stays in this browser."
      />
      <section className="wrap section compact narrow">
        <div className="panel">
          <div className="between spread">
            <h3>
              {progress} of {checklist.length} complete
            </h3>
            <div className="inline">
              <button
                disabled={!progress}
                className="copy"
                onClick={() => setDone([])}
              >
                <RotateCcw size={15} />
                Reset
              </button>
              <CopyButton text={output}>Copy checklist</CopyButton>
            </div>
          </div>
          <progress
            value={progress}
            max={checklist.length}
            aria-label="Checklist progress"
          />
          {checklist.map(([key, item, id], i) => (
            <div className="task" key={key}>
              <label>
                <input
                  type="checkbox"
                  checked={done.includes(i)}
                  onChange={() =>
                    setDone((prev) =>
                      prev.includes(i)
                        ? prev.filter((n) => n !== i)
                        : [...prev, i],
                    )
                  }
                />
                <span>
                  <b>{key}</b>
                  <span>{item}</span>
                </span>
              </label>
              <a className="mono" href={href(id)}>
                {id}
              </a>
            </div>
          ))}
          {progress === checklist.length && (
            <div className="note">
              <Check size={17} /> Checklist complete. Attach the test evidence
              to your pull request.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
function Templates({ param }: { param?: string }) {
  const index = Number(param) || 0;
  const t = templates[index] || templates[0];
  return (
    <>
      <PageTop
        title="Code Templates"
        description="Starter files for Salesforce projects. Adapt the examples, verify dependencies and test in your target org."
      />
      <div className="wrap workspace">
        <div className="sidenav">
          {templates.map(([file, title], i) => (
            <a
              href={"#templates/" + i}
              aria-current={t[0] === file ? "page" : undefined}
              key={file}
            >
              <FileCode2 size={17} />
              {title}
            </a>
          ))}
        </div>
        <div>
          <h2>{t[1]}</h2>
          <p>{t[2]}</p>
          <Code
            source={t[3]}
            file={t[0]}
            language={t[0].endsWith("soql") ? "sql" : "apex"}
            title={t[0]}
          />
        </div>
      </div>
    </>
  );
}
function PmdIndex() {
  const [q, set] = useState("");
  const names = Object.keys(pmd)
    .sort()
    .filter((k) =>
      [k, ...rules.filter((r) => r.pmd === k).map((r) => r.title)]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
    );
  return (
    <>
      <PageTop
        title="PMD Rule Explorer"
        description="Look up a rule and open the corresponding examples. Rule availability depends on your installed PMD engine and project configuration."
      />
      <section className="wrap section compact">
        <div className="filters">
          <label className="field">
            <Search size={19} />
            <input
              type="search"
              placeholder="Search PMD rules…"
              aria-label="Search PMD"
              value={q}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <span>{names.length} rules</span>
        </div>
        <div className="pmdGrid">
          {names.map((name) => (
            <div className="panel" key={name}>
              <a
                className="textlink"
                target="_blank"
                rel="noreferrer"
                href={pmd[name]}
              >
                {name}
                <ArrowUpRight size={16} />
              </a>
              {rules
                .filter((r) => r.pmd === name)
                .map((r) => (
                  <a href={href(r.id)} key={r.id}>
                    {r.title} <ChevronRight size={16} />
                  </a>
                ))}
            </div>
          ))}
        </div>
        {!names.length && <div className="empty">No matching PMD rule.</div>}
      </section>
    </>
  );
}
function Decisions() {
  const [i, set] = useState(0),
    [choice, choose] = useState(-1);
  const d = decisions[i],
    a = d[2][choice];
  return (
    <>
      <PageTop
        title="Decision Guide"
        description="Choose an engineering decision and select the scenario that fits your project."
      />
      <div className="wrap workspace">
        <div className="sidenav">
          {decisions.map(([title], k) => (
            <button
              aria-current={i === k ? "page" : undefined}
              key={title}
              onClick={() => {
                set(k);
                choose(-1);
              }}
            >
              {title}
            </button>
          ))}
        </div>
        <div className="panel">
          <h2>{d[1]}</h2>
          {d[2].map(([option], k) => (
            <button
              className="choice"
              aria-pressed={choice === k}
              key={option}
              onClick={() => choose(k)}
            >
              {option}
              <ChevronRight size={17} />
            </button>
          ))}
          {a && (
            <div aria-live="polite" className="note">
              <small>Recommended approach</small>
              <h3>{a[1]}</h3>
              <p>{a[2]}</p>
              <a className="textlink" href={href(a[3])}>
                Read guideline <ArrowRight size={16} />
              </a>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
function Quiz() {
  const [answers, set] = useState<number[]>([]),
    [current, next] = useState(0);
  const entry = quiz[current],
    answer = answers[current],
    rule = entry && findRule(entry[3]);
  const score = answers.filter((a, i) => a === quiz[i][2]).length;
  return (
    <>
      <PageTop
        title="Knowledge Check"
        description="Five Salesforce engineering scenarios with immediate feedback."
      />
      <section className="wrap section compact narrow">
        <div className="panel quiz">
          {entry && rule ? (
            <>
              <small>
                Question {current + 1} of {quiz.length}
              </small>
              <h2>{entry[0]}</h2>
              {entry[1].map((s, i) => (
                <button
                  disabled={answer !== undefined}
                  className={
                    "choice " +
                    (answer === undefined
                      ? ""
                      : i === entry[2]
                        ? "correct"
                        : answer === i
                          ? "wrong"
                          : "")
                  }
                  key={s}
                  onClick={() => set([...answers, i])}
                >
                  {s}
                </button>
              ))}
              {answer !== undefined && (
                <>
                  <div className="note" role="status">
                    <h3>
                      {entry[2] === answer
                        ? "Correct"
                        : "Review the highlighted answer"}
                    </h3>
                    <p>{rule.why}</p>
                    <a
                      href={href(rule.id)}
                      target="_blank"
                      rel="noreferrer"
                      className="textlink"
                    >
                      {rule.id}
                      <ArrowUpRight size={16} />
                    </a>
                  </div>
                  <button className="cta" onClick={() => next(current + 1)}>
                    {current === quiz.length - 1
                      ? "View score"
                      : "Next question"}
                    <ArrowRight size={17} />
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <h2>
                Score · {score} / {quiz.length}
              </h2>
              <p>
                {score === quiz.length
                  ? "All answers correct."
                  : "Revisit these guidelines and try again."}
              </p>
              {answers.map((v, i) =>
                v === quiz[i][2] ? null : (
                  <p key={i}>
                    <a href={href(quiz[i][3])} className="textlink">
                      {findRule(quiz[i][3])?.title}
                      <ArrowRight size={16} />
                    </a>
                  </p>
                ),
              )}
              <button
                className="cta"
                onClick={() => {
                  set([]);
                  next(0);
                }}
              >
                Try again
              </button>
            </>
          )}
        </div>
      </section>
    </>
  );
}
export function Tools({ page, param }: { page: string; param?: string }) {
  switch (page) {
    case "templates":
      return <Templates param={param} />;
    case "pmd":
      return <PmdIndex />;
    case "decisions":
      return <Decisions />;
    case "quiz":
      return <Quiz />;
    default:
      return <Checklist />;
  }
}
export function Releases() {
  const [version, setVersion] = useState("All");
  return (
    <>
      <PageTop
        title="What’s New"
        description="Selected Salesforce changes through Winter ’27. Check the component API version and feature availability before adoption."
      />
      <section className="wrap section compact">
        <Chips
          value={version}
          options={["All", ...new Set(releases.map((r) => r[0]))]}
          onChange={setVersion}
        />
        <div className="releaseGrid">
          {releases
            .filter((r) => version === "All" || version === r[0])
            .map(([season, api, title, status, info, id]) => (
              <section key={title} className="panel">
                <div className="eyeline">
                  {season} · API {api}
                  <span
                    className={
                      "level " + (status === "Released" ? "Low" : "Medium")
                    }
                  >
                    {status}
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{info}</p>
                <div className="between">
                  <a className="textlink" href={href(id)}>
                    Read guideline <ArrowRight size={16} />
                  </a>
                  <a
                    className="textlink"
                    rel="noreferrer"
                    target="_blank"
                    href={releaseLinks[api]}
                  >
                    Source <ArrowUpRight size={15} />
                  </a>
                </div>
              </section>
            ))}
        </div>
      </section>
    </>
  );
}
export function Review() {
  const [type, setType] = useState(0),
    [drafts, setDrafts] = useState<string[]>(() => samples.map((s) => s.code)),
    [report, show] = useState(false);
  const [api, version] = useState("68.0"),
    [project, choose] = useState("Salesforce Core");
  const sample = samples[type],
    text = drafts[type],
    custom = text !== sample.code;
  const input = useRef<HTMLTextAreaElement>(null),
    gutter = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLPreElement>(null),
    resultPanel = useRef<HTMLDivElement>(null);
  const language = ["apex", "javascript", "sql"][type];
  function openReport() {
    show(true);
    requestAnimationFrame(() => {
      const panel = resultPanel.current;
      if (panel) {
        panel.scrollTop = 0;
        if (matchMedia("(max-width:1040px)").matches)
          panel.scrollIntoView({ block: "start" });
      }
    });
  }
  function edit(s: string) {
    if (s === sample.code && input.current) {
      input.current.scrollTop = 0;
      input.current.scrollLeft = 0;
    }
    setDrafts((prev) => prev.map((d, i) => (i === type ? s : d)));
    show(false);
  }
  function mark(line: number) {
    const el = input.current;
    if (!el) return;
    const parts = text.split("\n");
    const start = parts
      .slice(0, line - 1)
      .reduce((n, v) => n + v.length + 1, 0);
    el.focus();
    el.setSelectionRange(start, start + parts[line - 1].length);
    el.scrollTop = Math.max(0, (line - 4) * 24);
  }
  return (
    <>
      <PageTop
        title="AI Code Review"
        description="Explore a sample review with line references and linked engineering guidelines."
      >
        <span className="demo">
          <Sparkles size={15} /> Demo mode
        </span>
      </PageTop>
      <div className="wrap section compact">
        <div className="privacy">
          <ShieldCheck size={20} />
          <span>
            The editor runs locally. No code is sent or saved. Reports use
            built-in samples only. Keep customer data and secrets out of the
            demo.
          </span>
        </div>
        <div className="reviewgrid">
          <div className="editor">
            <div className="editorOptions">
              <label>
                Language
                <select
                  value={type}
                  onChange={(e) => {
                    setType(+e.target.value);
                    show(false);
                  }}
                >
                  {samples.map((s, i) => (
                    <option key={s.label} value={i}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                API version
                <select
                  value={api}
                  onChange={(e) => {
                    version(e.target.value);
                    show(false);
                  }}
                >
                  {["68.0", "67.0", "66.0", "65.0"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                Project
                <select
                  value={project}
                  onChange={(e) => {
                    choose(e.target.value);
                    show(false);
                  }}
                >
                  <option>Salesforce Core</option>
                  <option>Financial Services</option>
                  <option>Managed Package</option>
                </select>
              </label>
            </div>
            <div className="codebar">
              <strong>
                <CodeXml size={15} />
                {custom ? "Your draft" : sample.file}
              </strong>
              <button className="copy" onClick={() => edit(sample.code)}>
                Load sample
              </button>
              <button className="copy" onClick={() => edit("")}>
                <Trash2 size={14} />
                Clear
              </button>
            </div>
            <div className="editarea">
              <div className="numbers" aria-hidden ref={gutter}>
                {Array.from(
                  { length: text.split("\n").length },
                  (_, i) => i + 1,
                ).join("\n")}
              </div>
              <div className={"inputWrap " + (custom ? "" : "colorized")}>
                {!custom && (
                  <pre
                    ref={overlay}
                    className="overlay"
                    aria-hidden
                    dangerouslySetInnerHTML={{
                      __html: Prism.highlight(
                        sample.code,
                        Prism.languages[language],
                        language,
                      ),
                    }}
                  />
                )}
                <textarea
                  aria-label="Code editor"
                  wrap="off"
                  spellCheck={false}
                  autoCorrect="off"
                  autoComplete="off"
                  maxLength={100000}
                  autoCapitalize="off"
                  ref={input}
                  value={text}
                  onChange={(e) => edit(e.target.value)}
                  onScroll={(e) => {
                    if (gutter.current)
                      gutter.current.scrollTop = e.currentTarget.scrollTop;
                    if (overlay.current) {
                      overlay.current.scrollTop = e.currentTarget.scrollTop;
                      overlay.current.scrollLeft = e.currentTarget.scrollLeft;
                    }
                  }}
                  placeholder="Paste non-sensitive sample code here…"
                />
              </div>
            </div>
            <div className="runbar">
              <span>{text.length.toLocaleString("en-US")} characters</span>
              <button className="cta" onClick={openReport}>
                <Sparkles size={16} />{" "}
                {custom ? "View sample report" : "Run demo review"}
              </button>
            </div>
          </div>
          <div className="panel report" ref={resultPanel}>
            <div className="between">
              <h3>Review results</h3>
              <span className="mono">
                {sample.label} · v{api}
              </span>
            </div>
            {!report ? (
              <div className="unrun">
                <Sparkles />
                <h3>Ready for a demo</h3>
                <p>
                  {custom
                    ? "Your draft stays in this tab. View the built-in sample report to explore the review format."
                    : "Run the demo to see findings for " + sample.file + "."}
                </p>
              </div>
            ) : (
              <div aria-live="polite">
                <div className="reportlabel">
                  Sample report · {sample.file}
                  <br />
                  {project} · {sample.findings.length} findings
                </div>
                {custom && (
                  <div className="warning">
                    <TriangleAlert size={16} />
                    This report describes the sample file. Your draft was not
                    analyzed.
                  </div>
                )}
                {sample.findings.map(([id, line]) => {
                  const r = findRule(id)!;
                  return (
                    <div className="finding" key={id}>
                      <div className="eyeline">
                        <span className={"level " + r.level}>{r.level}</span>
                        {custom ? (
                          <span>Sample line {line}</span>
                        ) : (
                          <button
                            className="textlink"
                            onClick={() => mark(line)}
                          >
                            Line {line}
                          </button>
                        )}
                      </div>
                      <h4>{r.title}</h4>
                      <p>{r.why}</p>
                      <a
                        className="textlink"
                        href={href(id)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {id} · View fix <ArrowUpRight size={15} />
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
