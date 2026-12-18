import { createRoot } from "react-dom/client";
import { ReactFlowProvider } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/jetbrains-mono";
import "katex/dist/katex.min.css";
import "./styles/base.css";
import "./styles/tokens.css";
import "./styles/laboratory.css";
import "./styles/society.css";
import { WorkspaceProvider, useWorkspace } from "./laboratory/workspace";
import { Navigation } from "./laboratory/Navigation";
import { Library } from "./laboratory/Library";
import { Canvas } from "./laboratory/Canvas";
import { ExecutionConsole } from "./laboratory/ExecutionConsole";
import { Inspector } from "./laboratory/Inspector";
import { Dialogs } from "./laboratory/Dialogs";

import { useEffect, useState } from "react";
import { Identity } from "./platform/Identity";
import { Shell } from "./platform/Shell";
import { QuestMap } from "./platform/QuestMap";
import { CharacterProfile } from "./platform/Profile";
import { Lesson, Complete } from "./platform/Academy";
import { type EditorSession } from "./laboratory/workspace";
import { claim, stateOf, type Profile } from "./platform/model";

import "./styles/edition.css";
import { quests, rsa } from "./platform/quests";
import {
  identities,
  login,
  current,
  save,
  circuitKey,
  saveCircuit,
} from "./platform/storage";

function App() {
  const { left, right } = useWorkspace();
  return (
    <>
      <Navigation />
      <section>
        {left && <Library />}
        <div className="middle">
          <Canvas />
          <ExecutionConsole />
        </div>
        {right && <Inspector />}
      </section>
      <Dialogs />
    </>
  );
}
function Playground({ session }: { session: EditorSession }) {
  return (
    <ReactFlowProvider key={session.storageKey}>
      <WorkspaceProvider session={session}>
        <App />
      </WorkspaceProvider>
    </ReactFlowProvider>
  );
}
function go(view: string) {
  location.hash = view;
}
function Platform() {
  const [route, setRoute] = useState(location.hash.slice(1)),
    [player, setPlayer] = useState(current),
    [earned, setEarned] = useState("");
  useEffect(() => {
    function navigate() {
      setRoute(location.hash.slice(1));
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  function update(profile: Profile) {
    save(profile);
    setPlayer(profile);
  }
  function switchTo(id?: string) {
    login(id);
    setPlayer(current());
    setEarned("");
    go("map");
  }
  if (route === "legacy")
    return (
      <Playground
        session={{
          quest: rsa,
          storageKey: "quanta-v1",
          onMap: () => go("map"),
        }}
      />
    );
  if (!player)
    return (
      <Identity
        profiles={identities()}
        onLogin={switchTo}
        onCreate={(name, avatar) => {
          const p = {
            name,
            avatar,
            id: crypto.randomUUID(),
            claims: {},
            started: [],
          };
          save(p);
          switchTo(p.id);
        }}
      />
    );
  const [view, id] = route.split("/");
  const q = quests.find(
    (x) => x.id === id && x.released && stateOf(x, player) !== "locked",
  );
  function open(id: string) {
    if (!player) return;
    if (!player.started.includes(id))
      update({ ...player, started: [...player.started, id] });
    go("learn/" + id);
  }
  const onMap = () => go("map");
  if (q && view === "solve") {
    const key = circuitKey(player, q);
    return (
      <Playground
        session={{
          quest: q,
          storageKey: key,
          onMap,
          onLesson: () => go("learn/" + id),
          onComplete: (g, mastered) => {
            saveCircuit(key, g);
            setEarned(player.claims[id] ? "" : id);
            update(claim(player, q, mastered));
            go("complete/" + id);
          },
        }}
      />
    );
  }
  const page =
    view === "profile"
      ? "profile"
      : q && (view === "learn" || (view === "complete" && player.claims[id]))
        ? view
        : "map";
  return (
    <Shell
      profile={player}
      quests={quests}
      page={page}
      onMap={onMap}
      onProfile={() => go("profile")}
      onLogout={() => switchTo()}
    >
      {page === "profile" ? (
        <CharacterProfile
          profile={player}
          quests={quests}
          onOpen={open}
          onShowcase={(questId) => update({ ...player, showcase: questId })}
        />
      ) : q && page === "learn" ? (
        <Lesson
          profileId={player.id}
          key={id}
          quest={q}
          onEnter={() => go("solve/" + id)}
        />
      ) : q && page === "complete" ? (
        <Complete
          quest={q}
          profile={player}
          newClaim={id === earned}
          onSolution={() => go("solve/" + id)}
          onContinue={onMap}
        />
      ) : (
        <QuestMap quests={quests} profile={player} onOpen={open} />
      )}
    </Shell>
  );
}
createRoot(document.getElementById("root")!).render(<Platform />);
