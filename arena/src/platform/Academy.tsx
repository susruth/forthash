import { Engraving } from "./Engraving";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  BookOpen,
  Gem,
  Star,
  CheckCircle2,
} from "lucide-react";
import katex from "katex";
import { Relic, accession } from "./Art";
import {
  assignmentId,
  regions,
  stats,
  type Quest,
  type Profile,
  type QuestContent,
} from "./model";
import { quests } from "./quests";
import { briefings, type Topic } from "./briefings";
import { Circuit, instruments } from "./Instruments";
import { BenchContext, useBench } from "./useBench";
import "../styles/academy.css";

const sections = [
  "The problem",
  "The intuition",
  "The mathematics",
  "Worked example",
  "Interactive experiment",
  "Knowledge check",
  "Research assignment",
];
const num = (n: number) => String(n + 1).padStart(2, "0");
function Formula({ source }: { source: string }) {
  return (
    <div
      className="brief-formula"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(source, {
          throwOnError: false,
          displayMode: true,
        }),
      }}
    />
  );
}
function Chapter({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className="brief-chapter" id={"brief-" + n}>
      <h2>
        <span>{num(n)}</span>
        {sections[n]}
      </h2>
      {children}
    </div>
  );
}
function Aside({ item }: { item: [string, string] }) {
  const [open, setOpen] = useBench("aside-" + item[0], false);
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{item[0]}</summary>
      <p>{item[1]}</p>
    </details>
  );
}
function Checkpoint({
  check,
  hint,
  n,
}: {
  check: QuestContent["check"];
  hint: string;
  n: number;
}) {
  const [choice, choose] = useBench("check" + n, -1);
  return (
    <div className="brief-check">
      <h3>{check.question}</h3>
      <div className="brief-actions">
        {check.options.map((text, i) => (
          <button
            key={text}
            aria-pressed={choice === i}
            onClick={() => choose(i)}
          >
            {text}
          </button>
        ))}
      </div>
      {choice >= 0 && (
        <p
          role="status"
          className={choice === check.correct ? "correct" : "retry"}
        >
          {choice === check.correct
            ? "Correct. " + check.explanation
            : "Try again. " + hint}
        </p>
      )}
    </div>
  );
}
function Worked({ topic }: { topic: Topic }) {
  const b = briefings[topic],
    [step, setStep] = useBench("step", 0);
  return (
    <>
      <p>{b.worked}</p>
      <div className="brief-worked">
        <div className="brief-actions">
          {b.steps.map(([label], i) => (
            <button
              key={label}
              aria-pressed={step === i}
              onClick={() => setStep(i)}
            >
              Step {i + 1}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <h3>{b.steps[step][0]}</h3>
          <p>{b.steps[step][1]}</p>
          <Formula source={b.steps[step][2]} />
        </div>
        <div className="brief-actions">
          <button disabled={!step} onClick={() => setStep(step - 1)}>
            Previous
          </button>
          <button onClick={() => setStep((step + 1) % b.steps.length)}>
            {step === b.steps.length - 1 ? "Start again" : "Next step"}
            <ArrowRight />
          </button>
        </div>
      </div>
    </>
  );
}
export function Lesson({
  quest: q,
  onEnter,
  profileId,
}: {
  quest: Quest;
  onEnter: () => void;
  profileId: string;
}) {
  const c = q.content!,
    topic = c.demo,
    b = briefings[topic],
    Instrument = instruments[topic];
  const storage = "veil:reading:" + profileId + ":" + q.id;
  const [active, setActive] = useState(0),
    [percent, setPercent] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      setPercent(Math.min(100, Math.round((100 * y) / Math.max(1, max))));
      const current = sections.reduce(
        (last, _, i) =>
          (document.getElementById("brief-" + i)?.getBoundingClientRect().top ??
            Infinity) < 120
            ? i
            : last,
        0,
      );
      setActive(y >= max - 1 ? sections.length - 1 : current);
      try {
        sessionStorage.setItem(storage, String(y));
      } catch {}
    };
    const frame = requestAnimationFrame(() => {
      try {
        window.scrollTo(0, Number(sessionStorage.getItem(storage)) || 0);
      } catch {}
      measure();
      window.addEventListener("scroll", measure, { passive: true });
      window.addEventListener("resize", measure);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [storage]);
  useLayoutEffect(() => {
    const bar = rail.current;
    const el = bar?.children[active] as HTMLElement | undefined;
    if (bar && el) bar.scrollLeft = el.offsetLeft - bar.offsetLeft - 15;
  }, [active]);
  return (
    <BenchContext.Provider value={storage}>
      <div className="brief">
        <div className="brief-title">
          <div>
            <div className="brief-tag">
              {assignmentId(q)}　/　Research briefing　/　{regions[q.region]}
            </div>
            <h1>{q.title}</h1>
            <div className="brief-meta">
              <Clock3 /> {c.reading} min briefing <BookOpen />
              {q.difficulty}
              <Star />
              {q.xp} XP
            </div>
          </div>
          <div className="chapter-figure">
            <Engraving
              plate="regions"
              index={
                (
                  { caesar: 0, vigenere: 7, xor: 2, rsa: 5 } as Record<
                    string,
                    number
                  >
                )[q.id] ?? q.region
              }
            />
          </div>
        </div>
        <div className="brief-layout">
          <div className="brief-rail">
            <div className="brief-tag">
              Contents <span>{percent}%</span>
            </div>
            <progress max="100" value={percent} aria-label="Reading progress" />
            <div ref={rail}>
              {sections.map((name, i) => (
                <button
                  key={name}
                  aria-current={active === i ? "location" : undefined}
                  onClick={() =>
                    document.getElementById("brief-" + i)?.scrollIntoView()
                  }
                >
                  <span>{num(i)}</span>
                  {name}
                </button>
              ))}
            </div>
            <button className="veil-secondary" onClick={onEnter}>
              Open laboratory
              <ArrowRight />
            </button>
          </div>
          <div className="brief-copy">
            <div className="brief-goals">
              <div className="brief-tag">Learning objectives</div>
              {c.objectives.map((item) => (
                <div key={item}>
                  <Check />
                  {item}
                </div>
              ))}
            </div>
            <Chapter n={0}>
              {b.problem.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </Chapter>
            <Chapter n={1}>
              {b.intuition.map((t) => (
                <p key={t}>{t}</p>
              ))}
              <Aside item={b.refresher} />
            </Chapter>
            <Chapter n={2}>
              <p>{b.symbols}</p>
              <Formula source={c.formula} />
              {b.math.map((t) => (
                <p key={t}>{t}</p>
              ))}
              <Aside item={b.deeper} />
            </Chapter>
            <Chapter n={3}>
              <Worked topic={topic} />
            </Chapter>
            <Chapter n={4}>
              <p>{b.experiment}</p>
              <div className="cipher-desk">
                <div className="brief-tag">Figure 01　/　{q.concept}</div>
                <Instrument />
              </div>
              <p>
                In the laboratory, wires carry values from one block to another.
                Use the small circuit below to practise reading a result. Change
                the input to run the whole circuit, or press Restart and step
                through one block at a time.
              </p>
              <Circuit topic={topic} />
            </Chapter>
            <Chapter n={5}>
              <Checkpoint n={0} check={c.check} hint={b.hint} />
              <Checkpoint n={1} check={b.second} hint={b.second.hint} />
            </Chapter>
            <Chapter n={6}>
              <p>{q.summary}</p>
              <p>{b.handoff}</p>
              <div className="brief-goals">
                <div className="brief-tag">Experiment　/　{q.minutes} min</div>
                <strong>{c.objective}</strong>
              </div>
              <button className="veil-primary" onClick={onEnter}>
                Enter laboratory <ArrowRight />
              </button>
            </Chapter>
          </div>
        </div>
      </div>
    </BenchContext.Provider>
  );
}
export function Complete({
  quest: q,
  profile,
  newClaim,
  onSolution,
  onContinue,
}: {
  quest: Quest;
  profile: Profile;
  newClaim: boolean;
  onSolution: () => void;
  onContinue: () => void;
}) {
  const s = stats(profile, quests),
    c = q.content!,
    next = quests.filter(
      (n) =>
        n.released &&
        n.prerequisites.includes(q.id) &&
        n.prerequisites.every((id) => profile.claims[id]),
    );
  return (
    <div className="brief report">
      <div className="brief-title">
        <div>
          <div className="brief-tag">
            {assignmentId(q)}　/　Experiment completed
          </div>
          <h1>{q.title}</h1>
          <div className="brief-meta">
            <Star />
            {newClaim ? "+" : ""}
            {q.xp} XP <Gem />
            {newClaim ? "+" : ""}
            {q.fragments} fragments{!newClaim && " · Already claimed"}
          </div>
        </div>
        <div className="report-stamp">
          <CheckCircle2 />
          Verified
        </div>
      </div>
      <div className="report-layout">
        <div className="brief-copy">
          <h2>Research findings</h2>
          <p>{c.explanation}</p>
          <p>{c.alternative}</p>
          <div className="brief-goals">
            <div className="brief-tag">
              {profile.claims[q.id].mastered ? "Mastered" : "Optional mastery"}
            </div>
            {c.mastery}
          </div>
          <div className="brief-actions">
            <button className="veil-primary" onClick={onContinue}>
              Continue research <ArrowRight />
            </button>
            <button className="veil-secondary" onClick={onSolution}>
              View completed circuit
            </button>
          </div>
        </div>
        <div className="report-award">
          <div className="brief-tag">{q.artifact.rarity} research artifact</div>
          <Relic quest={q} size={168} />
          <div className="report-code">
            {accession(q).serial} · {accession(q).period}
          </div>
          <h3>{q.artifact.name}</h3>
          <p>{q.artifact.description}</p>
          <div className="brief-tag">
            Level {s.level} · {s.rank}
          </div>
          <progress value={s.levelXP} max={s.nextXP} />
          {s.levelXP} / {s.nextXP} XP
          <p>Unlocked tools · {q.unlocks.join(", ")}</p>
          {next.map((n) => (
            <p key={n.id}>Assignment available · {n.title}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
