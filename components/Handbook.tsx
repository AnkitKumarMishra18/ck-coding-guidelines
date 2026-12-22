"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Search,
  Moon,
  Sun,
  Menu,
  X,
  Bookmark,
  Sparkles,
  Layers,
  CodeXml,
  ClipboardCheck,
  ScanLine,
  Route,
  GraduationCap,
  CornerDownLeft,
  ArrowUp,
  ShieldAlert,
  History,
  Braces,
  Library,
} from "lucide-react";
import MiniSearch from "minisearch";
import {
  topics,
  rules,
  groups,
  findRule,
  type Rule,
} from "../content/standards";
import { templates } from "../content/tools";
import {
  ViewContext,
  asset,
  go,
  useStored,
  TopicCards,
  RuleList,
  Chips,
  PageTop,
} from "./shared";
import { Article, RuleBrowser, Tools, Review, Releases } from "./Pages";

export const tools = [
  {
    key: "checklist",
    icon: ClipboardCheck,
    name: "PR Checklist",
    info: "Track the checks for your next pull request.",
  },
  {
    key: "templates",
    icon: Braces,
    name: "Code Templates",
    info: "Copy or download starter files.",
  },
  {
    key: "pmd",
    icon: ScanLine,
    name: "PMD Rule Explorer",
    info: "Match scan findings to practical fixes.",
  },
  {
    key: "decisions",
    icon: Route,
    name: "Decision Guide",
    info: "Compare architecture choices by scenario.",
  },
  {
    key: "quiz",
    icon: GraduationCap,
    name: "Knowledge Check",
    info: "Practice with five short questions.",
  },
];
const pages = [
  { key: "guidelines", icon: Library, name: "All Guidelines" },
  { key: "strict", icon: ShieldAlert, name: "Strict Don’ts" },
  { key: "saved", icon: Bookmark, name: "Bookmarks" },
  { key: "recent", icon: History, name: "Recently Viewed" },
];
const extra = [
  ...tools,
  ...pages,
  { key: "releases", name: "What’s New" },
  { key: "review", name: "AI Code Review" },
];
type Entry = { id: string; title: string; meta: string; body: string };
const entries: Entry[] = [
  ...topics.map((t) => ({
    id: "topic/" + t.slug,
    title: t.title,
    meta: "Topic",
    body: t.summary,
  })),
  ...extra.map((t) => ({ id: t.key, title: t.name, meta: "Page", body: "" })),
  ...rules.map((r) => ({
    id: "rule/" + r.id,
    title: r.title,
    meta: r.id + " · " + r.topic,
    body: [r.why, r.check, r.pmd, r.good].join(" "),
  })),
  ...templates.map((t, i) => ({
    id: "templates/" + i,
    title: t[0],
    meta: "Code template",
    body: t[1],
  })),
];
function Finder({ close }: { close: () => void }) {
  const [q, setQuery] = useState(""),
    [selection, select] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const engine = useMemo(() => {
    const idx = new MiniSearch<Entry>({
      fields: ["title", "meta", "body"],
      storeFields: ["title", "meta"],
    });
    idx.addAll(entries);
    return idx;
  }, []);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      el.close();
    };
  }, []);
  const popular = [
    "topic/apex",
    "rule/CK-SEC-001",
    "rule/CK-APX-002",
    "templates",
    "checklist",
    "pmd",
  ];
  const query = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (!query) return popular.map((x) => entries.find((e) => e.id === x)!);
    const exact = entries.filter(
      (x) =>
        x.title.toLowerCase().includes(query) ||
        x.meta.toLowerCase().startsWith(query),
    );
    const matches = engine.search(query, {
      prefix: true,
      fuzzy: 0.18,
      boost: { title: 6, meta: 4 },
      combineWith: "AND",
    });
    return [
      ...exact,
      ...matches.filter((x) => !exact.some((e) => x.id === e.id)),
    ].slice(0, 25);
  }, [engine, query]);
  useEffect(() => {
    dialog.current
      ?.querySelector('[data-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selection]);
  return (
    <dialog
      ref={dialog}
      className="finder"
      aria-label="Search handbook"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          select((i) =>
            results.length
              ? (i + (e.key === "ArrowDown" ? 1 : -1) + results.length) %
                results.length
              : 0,
          );
        }
        if (
          e.key === "Enter" &&
          results[selection] &&
          e.target instanceof HTMLInputElement
        ) {
          e.preventDefault();
          go(results[selection].id);
          close();
        }
      }}
    >
      <div>
        <div className="findbar">
          <Search />
          <input
            autoFocus
            autoComplete="off"
            value={q}
            onChange={(e) => {
              setQuery(e.target.value);
              select(0);
            }}
            placeholder="Search rules, examples, PMD and tools…"
            aria-label="Search handbook"
          />
          <button className="icon" aria-label="Close search" onClick={close}>
            <X />
          </button>
        </div>
        <div className="resultlist">
          <small>{query ? "Search results" : "Quick links"}</small>
          {results.map((x, i) => (
            <a
              key={x.id}
              data-selected={i === selection}
              href={"#" + x.id}
              onClick={close}
            >
              <div>
                <b>{x.title}</b>
                <span>{x.meta}</span>
              </div>
              <ArrowUpRight size={17} />
            </a>
          ))}
          {!results.length && (
            <p>No matches. Try “user mode”, “SOQL” or a rule ID.</p>
          )}
        </div>
        <div className="findfoot">
          ↑ ↓ Navigate <CornerDownLeft size={13} /> Open{" "}
          <span>Esc to close</span>
        </div>
      </div>
    </dialog>
  );
}
function Header({
  page,
  dark,
  toggle,
  search,
}: {
  page: string;
  dark: boolean;
  toggle: () => void;
  search: () => void;
}) {
  const [mobile, setMobile] = useState(false),
    [drop, setDrop] = useState("");
  const head = useRef<HTMLElement>(null);
  const close = () => {
    setDrop("");
    setMobile(false);
  };
  useEffect(() => {
    const out = (e: PointerEvent) => {
      if (!head.current?.contains(e.target as Node)) close();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", out);
      document.removeEventListener("keydown", key);
    };
  }, []);
  const dropdown = (name: string, list: typeof pages, active: boolean) => (
    <div className="navdrop">
      <button
        className={active ? "navactive" : ""}
        aria-expanded={drop === name}
        onClick={() => setDrop((d) => (d === name ? "" : name))}
      >
        {name}
        <ChevronDown size={15} />
      </button>
      {drop === name && (
        <div className="dropmenu">
          {list.map(({ key, name, icon: Icon }) => (
            <a key={key} href={"#" + key}>
              <Icon size={18} />
              {name}
            </a>
          ))}
        </div>
      )}
    </div>
  );
  return (
    <header
      ref={head}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) close();
      }}
    >
      <div className="wrap top">
        <a href="#home" aria-label="CloudKaptan home">
          <img
            className="logo"
            alt="CloudKaptan"
            src={asset("cloudkaptan.svg")}
          />
        </a>
        <nav
          aria-label="Main"
          className={"mainnav " + (mobile ? "expanded" : "")}
        >
          <a href="#home" className={page === "home" ? "navactive" : ""}>
            Home
          </a>
          {dropdown(
            "Guidelines",
            pages,
            ["rule", "topic", "guidelines", "saved", "recent"].includes(page),
          )}
          <a href="#strict" className={page === "strict" ? "navactive" : ""}>
            Strict Don’ts
          </a>
          {dropdown(
            "Developer Tools",
            tools,
            tools.some((t) => t.key === page),
          )}
          <a
            href="#releases"
            className={page === "releases" ? "navactive" : ""}
          >
            What’s New
          </a>
          <a className="mobileOnly" href="#saved">
            Bookmarks
          </a>
        </nav>
        <div className="header-tools">
          {page !== "home" && (
            <button
              className="icon"
              aria-label="Search"
              title="Search (Ctrl or ⌘ K)"
              onClick={() => {
                close();
                search();
              }}
            >
              <Search />
            </button>
          )}
          <a
            href="#saved"
            className="icon bookmarkTop"
            aria-label="Bookmarks"
            title="Bookmarks"
          >
            <Bookmark />
          </a>
          <button
            className="icon"
            onClick={toggle}
            title={dark ? "Light mode" : "Dark mode"}
            aria-label={dark ? "Light mode" : "Dark mode"}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <a className="cta" href="#review">
            <Sparkles size={17} /> AI Code Review
          </a>
          <button
            aria-label="Menu"
            aria-expanded={mobile}
            className="icon mobileOnly"
            onClick={() => setMobile(!mobile)}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
const slides = [
  {
    img: "hero",
    label: "Engineering standards",
    title: (
      <>
        Salesforce Coding
        <br />
        Guidelines
      </>
    ),
    desc: "Explore coding standards, best practices, and code examples for building secure, scalable Salesforce applications.",
    to: "",
    button: "",
  },
  {
    img: "devops",
    label: "Developer tools",
    title: (
      <>
        Pull Request
        <br />
        Checklist
      </>
    ),
    desc: "Check record access, test coverage, and deployment dependencies before you request a review.",
    to: "#checklist",
    button: "Open checklist",
  },
  {
    img: "async",
    label: "Interactive demo",
    title: (
      <>
        AI Code
        <br />
        Review
      </>
    ),
    desc: "Explore a sample report with line references, severity levels, and links to the relevant guidelines.",
    to: "#review",
    button: "Try the demo",
  },
];
function Home({ search, recent }: { search: () => void; recent: Rule[] }) {
  const [slide, set] = useState(0);
  const s = slides[slide];
  const [shortcut, setShortcut] = useState("⌘ K");
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut("Ctrl K");
  }, []);
  return (
    <>
      <section aria-label="Featured resources" className="hero">
        <div className="heroPhoto" key={s.img}>
          <img src={asset(s.img + ".webp")} fetchPriority="high" alt="" />
        </div>
        <div className="wrap heroContent">
          <div key={s.label} className="intro">
            <span className="pill">
              <CodeXml size={16} />
              {s.label}
            </span>
            <h1>{s.title}</h1>
            <p>{s.desc}</p>
            {slide === 0 ? (
              <button
                className="searchBox"
                onClick={search}
                aria-label="Search guidelines"
              >
                <Search size={22} />
                <span>Search guidelines, examples, PMD rules…</span>
                <kbd>{shortcut}</kbd>
              </button>
            ) : (
              <a href={s.to} className="cta big">
                {s.button}
                <ArrowRight size={18} />
              </a>
            )}
          </div>
          <div className="heroFoot">
            <div className="stats">
              {[
                [topics.length, "Topics", "#1accbe", "#guidelines"],
                [rules.length, "Guidelines", "#427afc", "#all"],
                [templates.length, "Code Templates", "#9775ff", "#templates"],
              ].map(([val, name, c, to]) => (
                <a key={name} href={String(to)}>
                  <i style={{ background: String(c) }} />
                  <b>{val}</b>
                  <span>{name}</span>
                </a>
              ))}
            </div>
            <div className="slider">
              <span>
                0{slide + 1} <b>/ 03</b>
              </span>
              <button
                aria-label="Previous slide"
                onClick={() => set((slide + 2) % 3)}
              >
                <ArrowLeft />
              </button>
              <button
                aria-label="Next slide"
                onClick={() => set((slide + 1) % 3)}
              >
                <ArrowRight />
              </button>
            </div>
          </div>
        </div>
      </section>
      <section className="section pattern">
        <div className="wrap">
          <div className="sectionHead">
            <div>
              <span className="pill">
                <Layers size={14} />
                Guideline library
              </span>
              <h2>Explore by topic</h2>
            </div>
            <a className="textlink" href="#guidelines">
              View all topics <ArrowUpRight size={18} />
            </a>
          </div>
          <TopicCards list={topics.slice(0, 8)} />
        </div>
      </section>
      <section className="section white">
        <div className="wrap">
          <div className="sectionHead">
            <h2>Developer tools</h2>
          </div>
          <div className="toolgrid">
            {[
              ...tools,
              {
                key: "review",
                name: "AI Code Review",
                icon: Sparkles,
                info: "Explore a sample report in demo mode.",
              },
            ].map(({ key, name, icon: Icon, info }) => (
              <a href={"#" + key} key={key}>
                <div className="between">
                  <Icon size={25} />
                  <ArrowUpRight size={18} />
                </div>
                <h3>{name}</h3>
                <p>{info}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="sectionHead">
            <h2>{recent.length ? "Recently viewed" : "Recommended reading"}</h2>
            <a className="textlink" href={recent.length ? "#recent" : "#all"}>
              View all <ArrowUpRight size={17} />
            </a>
          </div>
          <RuleList
            list={
              recent.length
                ? recent.slice(0, 4)
                : ["CK-SEC-001", "CK-APX-001", "CK-DML-002", "CK-TST-001"].map(
                    (id) => findRule(id)!,
                  )
            }
          />
        </div>
      </section>
    </>
  );
}
function LibraryIndex() {
  const [group, filter] = useState("All");
  return (
    <>
      <PageTop
        title="Coding guidelines"
        description="Browse all topics or filter by discipline. Each guideline includes examples and a review check."
      >
        <a href="#all" className="textlink">
          All {rules.length} guidelines <ArrowRight size={17} />
        </a>
      </PageTop>
      <section className="wrap section compact">
        <Chips value={group} options={groups} onChange={filter} />
        <TopicCards
          list={topics.filter((t) => group === "All" || t.group === group)}
        />
      </section>
    </>
  );
}
function resolveIds(ids: string[]) {
  return ids.map(findRule).filter((e): e is Rule => !!e);
}
export default function Handbook() {
  const [route, setRoute] = useState("home");
  const [saved, setSaved] = useStored<string[]>("saved", []),
    [recent, setRecent] = useStored<string[]>("recent", []),
    [dark, setDark] = useStored("dark", false);
  const [finder, search] = useState(false);
  const [page, param] = route.split("/");
  useEffect(() => {
    const change = () => {
      setRoute(location.hash.slice(1) || "home");
      search(false);
      window.scrollTo(0, 0);
    };
    const hot = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search(true);
      }
    };
    change();
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", hot);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", hot);
    };
  }, []);
  const rule = findRule(param),
    topic = topics.find((t) => t.slug === param);
  useEffect(() => {
    if (page === "rule" && rule)
      setRecent((prev) =>
        [rule.id, ...prev.filter((id) => id !== rule.id)].slice(0, 12),
      );
    const title =
      rule?.title ||
      topic?.title ||
      extra.find((t) => t.key === page)?.name ||
      (page === "all" ? "All Guidelines" : "Salesforce Coding Guidelines");
    document.title = title + " | CloudKaptan";
    document.getElementById("content")?.focus({ preventScroll: true });
  }, [route]);
  const openSearch = () => search(true);
  const render = () => {
    if (page === "home")
      return <Home search={openSearch} recent={resolveIds(recent)} />;
    if (page === "guidelines") return <LibraryIndex />;
    if (page === "topic" && topic) return <RuleBrowser topic={topic} />;
    if (page === "strict" || page === "all")
      return <RuleBrowser strict={page === "strict"} />;
    if (page === "rule" && rule) return <Article rule={rule} />;
    if (page === "review") return <Review />;
    if (page === "releases") return <Releases />;
    if (tools.some((t) => t.key === page))
      return <Tools page={page} param={param} />;
    if (page === "saved" || page === "recent") {
      const history = page === "recent";
      const list = resolveIds(history ? recent : saved);
      return (
        <>
          <PageTop
            title={history ? "Recently viewed" : "Bookmarks"}
            description="Saved in this browser only."
          >
            <a className="textlink" href="#all">
              Browse guidelines <ArrowRight size={17} />
            </a>
          </PageTop>
          <section className="wrap section compact">
            {history && list.length > 0 && (
              <button className="subtle" onClick={() => setRecent([])}>
                Clear history
              </button>
            )}
            <RuleList
              list={list}
              empty={
                history
                  ? "Open a guideline to start your reading history."
                  : "Use the bookmark icon on a guideline to save it here."
              }
            />
          </section>
        </>
      );
    }
    return (
      <PageTop title="Page not found">
        <a className="textlink" href="#home">
          Go home <ArrowRight />
        </a>
      </PageTop>
    );
  };
  return (
    <ViewContext.Provider
      value={{
        saved,
        toggle: (id) =>
          setSaved((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev],
          ),
        openSearch,
      }}
    >
      <div className={"site " + (dark ? "dark" : "")}>
        <Header
          page={page}
          dark={dark}
          toggle={() => setDark((v) => !v)}
          search={openSearch}
        />
        <main id="content" tabIndex={-1}>
          <React.Fragment key={page === "templates" ? page : route}>
            {render()}
          </React.Fragment>
        </main>
        <footer>
          <div className="wrap">
            <div className="footerTop">
              <a href="#home">
                <img
                  className="logo"
                  src={asset("cloudkaptan.svg")}
                  alt="CloudKaptan"
                />
              </a>
              <a href="#guidelines">Guidelines</a>
              <a href="#checklist">PR Checklist</a>
              <a href="#releases">What’s New</a>
              <button
                className="icon"
                title="Back to top"
                aria-label="Back to top"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              >
                <ArrowUp />
              </button>
            </div>
            <div className="footerBottom">
              <span>
                © 2026 CloudKaptan Consultancy Services Private Limited.
              </span>
              <span>Demo edition · v4.0 · Sample guidance for evaluation</span>
            </div>
          </div>
        </footer>
        {finder && <Finder close={() => search(false)} />}
      </div>
    </ViewContext.Provider>
  );
}
