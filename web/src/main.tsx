import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  LayoutDashboard,
  ListOrdered,
  Settings,
  RefreshCw,
  Plus,
  Search,
  ChevronRight,
  X,
  ArrowDown,
  ArrowUp,
  Boxes,
  Target,
  Clock3,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import { JiraPanel } from "./JiraPanel";
import {
  sample,
  preview,
  ideaFields,
  restoreIdeas,
  ranked,
  checkHealth,
  labels,
  matches,
  type Idea,
} from "./model.ts";

const areas = ["Integrations", "Security", "Analytics", "Experience"];
const pages = ["Dashboard", "Idea pool", "Settings"];
const storage = "priolens.sample.v1";
function Status() {
  const [state, set] = useState("Checking");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    const run = async () => {
      const ok = await checkHealth();
      if (active) set(ok ? "Online" : "Offline");
    };
    run();
    const id = setInterval(run, 15000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [attempt]);
  return (
    <button
      className="status"
      disabled={state === "Checking"}
      onClick={() => {
        set("Checking");
        retry(attempt + 1);
      }}
      title="Retry API health check"
    >
      <i className={state} />
      API {state}
      <RefreshCw size={13} />
    </button>
  );
}
function Editor({
  idea,
  save,
  close,
}: {
  idea: Idea;
  save: (item: Idea) => void;
  close: () => void;
}) {
  const [draft, change] = useState(idea);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const result = preview(draft.inputs);
  const value = result.status === "scored" ? result.ideaValue : null;
  const empty = draft.inputs.every((s) => !s);
  return (
    <dialog ref={ref} onCancel={close} aria-label="Idea details">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save({ ...draft, title: draft.title.trim() });
        }}
      >
        <div className="line">
          <strong>{idea.key}</strong>
          <button type="button" onClick={close} aria-label="Close">
            <X />
          </button>
        </div>
        <h2>{idea.title ? "Edit idea" : "New idea"}</h2>
        <label>
          Idea title
          <input
            required
            autoFocus
            value={draft.title}
            onChange={(e) => change({ ...draft, title: e.target.value })}
          />
        </label>
        <label>
          Product area
          <select
            value={draft.area}
            onChange={(e) => change({ ...draft, area: e.target.value })}
          >
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <h3>RICE scoring</h3>
        <div className="fields">
          {labels.map((l, i) => (
            <label key={l}>
              {l}
              <small>
                {
                  ["Users per quarter", "1 to 5", "0 to 100%", "Person-months"][
                    i
                  ]
                }
              </small>
              <input
                type="number"
                min={[0, 1, 0, 0][i]}
                max={[undefined, 5, 100, undefined][i]}
                step={i < 2 ? 1 : "any"}
                value={draft.inputs[i]}
                onChange={(e) =>
                  change({
                    ...draft,
                    inputs: draft.inputs.map((s, n) =>
                      n === i ? e.target.value : s,
                    ),
                  })
                }
              />
            </label>
          ))}
        </div>
        <div className="result" aria-live="polite">
          {result.status === "scored" && (
            <div>
              RICE score{" "}
              <b>
                {result.rawRice.toLocaleString("en-US", {
                  maximumFractionDigits: 6,
                })}
              </b>
            </div>
          )}{" "}
          IDEA Value <b>{value?.toFixed(2) ?? "Unscored"}</b>
        </div>
        <p>
          {result.status === "invalid"
            ? Object.values(result.errors).join(" ")
            : !empty && value === null
              ? "Complete all four fields or clear the score."
              : "Reach × Impact × Confidence (%) ÷ Effort"}
        </p>
        <div className="line">
          <button
            type="button"
            onClick={() => change({ ...draft, inputs: ["", "", "", ""] })}
          >
            Clear score
          </button>
          <button
            className="primary"
            disabled={!draft.title.trim() || (!empty && value === null)}
          >
            Save idea
          </button>
        </div>
      </form>
    </dialog>
  );
}
function App() {
  const [ideas, setIdeas] = useState<Idea[]>(() => {
    try {
      return restoreIdeas(localStorage.getItem(storage));
    } catch {
      return sample;
    }
  });
  const [page, go] = useState(0),
    [edit, open] = useState<Idea | null>(null),
    [query, search] = useState(""),
    [area, filter] = useState(""),
    [status, select] = useState(""),
    [asc, sort] = useState(false),
    [notice, warn] = useState("");
  function update(next: Idea[]) {
    setIdeas(next);
    open(null);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      warn("");
    } catch {
      warn("Browser storage unavailable. Changes will last until refresh.");
    }
  }
  function reset() {
    filter("");
    select("");
    search("");
    sort(false);
  }
  const rows = ranked(ideas),
    count = rows.filter((i) => i.rank !== null).length,
    percent = Math.round((count * 100) / rows.length);
  const shown = rows.filter((i) => matches(i, query, area, status));
  if (asc) shown.sort((a, b) => (a.value ?? Infinity) - (b.value ?? Infinity));
  return (
    <>
      <header>
        <div className="wrap">
          <div className="logo">
            <Layers strokeWidth={2.5} />
            PrioLens
          </div>
          <nav>
            {[LayoutDashboard, ListOrdered, Settings].map((Icon, i) => (
              <button
                key={i}
                aria-current={page === i ? "page" : undefined}
                onClick={() => {
                  go(i);
                  reset();
                }}
              >
                <Icon />
                {pages[i]}
              </button>
            ))}
          </nav>
          <Status />
          <span className="avatar">SA</span>
        </div>
      </header>
      <main className="wrap">
        <div className="line heading">
          <div>
            <div className="eyebrow">SAMPLE WORKSPACE</div>
            <h1>{page === 0 ? "Priority overview" : pages[page]}</h1>
          </div>
          {page !== 2 && (
            <button
              className="primary"
              onClick={() =>
                open({
                  title: "",
                  area: areas[0],
                  key: "IDEA-" + (ideas.length + 101),
                  inputs: ["", "", "", ""],
                })
              }
            >
              <Plus />
              Add idea
            </button>
          )}
        </div>
        {notice && <p>{notice}</p>}
        {page === 2 ? (
          <>
            <JiraPanel />
            <section className="settings">
              <h2>Workspace settings</h2>
              <h3>Prioritization method</h3>
              <p>RICE · Highest IDEA Value first. Equal values share a rank.</p>
              <h3>Local API</h3>
              <p>
                Checks /api/health every 15 seconds. Select the API status in
                the header to retry.
              </p>
              <h3>Sample data</h3>
              <p>
                Edits stay in this browser. Resetting restores all 12 original
                ideas. Live Jira data stays separate.
              </p>
              <button
                className="primary"
                onClick={() => {
                  if (
                    confirm(
                      "Replace all local ideas with the original sample data?",
                    )
                  ) {
                    update(sample);
                    reset();
                    go(0);
                  }
                }}
              >
                Reset sample data
              </button>
            </section>
          </>
        ) : (
          <>
            {page === 0 && (
              <div className="stats">
                <article>
                  <div>
                    <span>
                      <Boxes />
                      Total ideas
                    </span>
                    <b>{ideas.length}</b>
                  </div>
                  <div className="bars">
                    {areas.map((a, i) => (
                      <div
                        key={a}
                        style={{
                          height:
                            12 + ideas.filter((t) => t.area === a).length * 6,
                        }}
                        title={a}
                      />
                    ))}
                  </div>
                </article>
                <article>
                  <div>
                    <span>
                      <Target />
                      Scored
                    </span>
                    <b>{count}</b>
                  </div>
                  <div
                    className="ring"
                    style={{
                      background:
                        "conic-gradient(#087e72 " + percent + "%,#e3f2ee 0)",
                    }}
                  >
                    <strong>{percent}%</strong>
                  </div>
                </article>
                <article>
                  <div>
                    <span>
                      <Clock3 />
                      Unscored
                    </span>
                    <b>{ideas.length - count}</b>
                  </div>
                  <button
                    className="review"
                    onClick={() => {
                      reset();
                      select("Unscored");
                    }}
                  >
                    Review
                    <ChevronRight />
                  </button>
                </article>
              </div>
            )}
            <section>
              <div className="tools">
                <h2>
                  {page === 0 ? "Idea pool" : "All ideas"}{" "}
                  <small>{shown.length}</small>
                </h2>
                <div className="search">
                  <Search />
                  <input
                    aria-label="Search ideas"
                    placeholder="Search ideas..."
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </div>
                <select
                  aria-label="Product area"
                  value={area}
                  onChange={(e) => filter(e.target.value)}
                >
                  <option value="">All areas</option>
                  {areas.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
                <select
                  aria-label="Scoring status"
                  value={status}
                  onChange={(e) => select(e.target.value)}
                >
                  <option value="">All statuses</option>
                  <option>Scored</option>
                  <option>Unscored</option>
                </select>
              </div>
              <div className="row titles">
                <span>Rank</span>
                <span>Idea</span>
                <span>Product area</span>
                <span>Status</span>
                <button onClick={() => sort(!asc)}>
                  IDEA Value {asc ? <ArrowUp /> : <ArrowDown />}
                </button>
                <span />
              </div>
              {shown.map((t) => (
                <button
                  className="row item"
                  key={t.key}
                  onClick={() => open(ideaFields(t))}
                >
                  <span>{t.rank ?? "—"}</span>
                  <span className="idea">
                    <small>{t.key}</small>
                    {t.title}
                  </span>
                  <span>
                    <em className={t.area}>{t.area}</em>
                  </span>
                  <span className="state">
                    <i className={t.rank ? "Online" : ""} />
                    {t.rank ? "Scored" : "Unscored"}
                  </span>
                  <strong>{t.value?.toFixed(2) ?? "—"}</strong>
                  <ChevronRight />
                </button>
              ))}
              {!shown.length && (
                <div className="settings">
                  No matching ideas.{" "}
                  <button className="review" onClick={reset}>
                    Clear filters
                  </button>
                </div>
              )}
            </section>
          </>
        )}
      </main>
      {edit && (
        <Editor
          idea={edit}
          close={() => open(null)}
          save={(t) => {
            update(
              edit.title
                ? ideas.map((i) => (i.key === t.key ? t : i))
                : [...ideas, t],
            );
            reset();
          }}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
