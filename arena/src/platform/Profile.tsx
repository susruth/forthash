import { Gem, Star, Check, ArrowUpRight } from "lucide-react";
import { ShieldCheck, Library, Award } from "lucide-react";
import { stats, regions, type Quest, type Profile } from "./model";
import { Avatar, Relic, accession, Emblem } from "./Art";
type Props = {
  profile: Profile;
  quests: Quest[];
  onShowcase: (id: string) => void;
  onOpen: (id: string) => void;
};
export function CharacterProfile({
  profile,
  quests,
  onShowcase,
  onOpen,
}: Props) {
  const s = stats(profile, quests);
  const completed = quests.filter((q) => profile.claims[q.id]),
    available = quests.filter((q) => q.released);
  const featured =
    completed.find((q) => q.id === profile.showcase) ?? completed[0];
  const awards = [
    {
      title: "First verification",
      earned: completed.length > 0,
      task: "Verify an experiment",
      icon: ShieldCheck,
    },
    {
      title: "Archivist",
      earned: available
        .filter((q) => q.region === 0)
        .every((q) => profile.claims[q.id]),
      task: "Complete the three introductory assignments",
      icon: Library,
    },
    {
      title: "Independent Scholar",
      earned: completed.some((q) => profile.claims[q.id].mastered),
      task: "Master an assignment",
      icon: Award,
    },
  ];
  return (
    <div className="veil-profile">
      <div className="veil-person">
        <div className="id-strip">
          <Emblem size={24} /> Researcher profile
          <span />
          ID / {profile.id.slice(0, 8).toUpperCase()}
        </div>
        <Avatar size={114} avatar={profile.avatar} />
        <div>
          <div className="veil-eyebrow">
            Level {s.level} · {s.rank}
          </div>
          <h1>{profile.name}</h1>
          <div className="veil-amounts">
            <Star />
            {s.xp} XP <Gem />
            {s.fragments} fragments · {completed.length} completed
          </div>
        </div>
        {featured && (
          <div className="veil-featured">
            <Relic quest={featured} />
            <div>
              <div className="veil-eyebrow">Showcased</div>
              {featured.artifact.name}
            </div>
          </div>
        )}
      </div>
      <div className="veil-record">
        <div>
          <div className="veil-eyebrow">Catalog / Instruments</div>
          <h2>Research archive</h2>
          {available.map((q) => {
            const earned = !!profile.claims[q.id];
            return (
              <div
                key={q.id}
                className={"veil-object" + (earned ? "" : " unclaimed")}
              >
                <Relic quest={q} size={105} />
                <div>
                  <div className="veil-eyebrow">
                    {accession(q).serial} / {accession(q).period}
                  </div>
                  <strong>{q.artifact.name}</strong>
                  <small>
                    {q.artifact.rarity} · {q.concept} ·{" "}
                    {earned ? "Collected" : "Uncollected"}
                  </small>
                  <p>{q.artifact.description}</p>
                  <button
                    className="veil-link"
                    disabled={!earned}
                    onClick={() => onOpen(q.id)}
                  >
                    {q.title}
                    {earned && <ArrowUpRight />}
                  </button>
                </div>
                {earned && (
                  <button
                    className="veil-secondary"
                    disabled={featured === q}
                    onClick={() => onShowcase(q.id)}
                  >
                    {featured === q ? (
                      <>
                        <Check />
                        Featured
                      </>
                    ) : (
                      "Showcase"
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <div className="veil-achievements">
          <div className="veil-eyebrow">
            Experience · {s.levelXP} / {s.nextXP} XP
          </div>
          <progress value={s.levelXP} max={s.nextXP} />
          <h3>Research distinctions</h3>
          {awards.map((a) => (
            <div
              className={"veil-award" + (a.earned ? "" : " unclaimed")}
              key={a.title}
            >
              <a.icon />
              <div>
                {a.title}
                <small>{a.task}</small>
              </div>
              <span />
              {a.earned && <Check />}
            </div>
          ))}
          <h3>Domain mastery</h3>
          {regions.map((region, i) => {
            const group = available.filter((q) => q.region === i);
            if (!group.length) return null;
            return (
              <div key={region} className="veil-domain">
                <b>{region}</b>
                <progress
                  aria-label={region}
                  max={group.length}
                  value={group.filter((q) => profile.claims[q.id]).length}
                />
                <small>
                  {group.filter((q) => profile.claims[q.id]).length}/
                  {group.length} complete ·{" "}
                  {group.filter((q) => profile.claims[q.id]?.mastered).length}{" "}
                  mastered
                </small>
              </div>
            );
          })}
          <h3>Unlocked tools</h3>
          {s.unlocked.length ? (
            <div className="veil-powers">
              {s.unlocked.map((name) => (
                <code key={name}>{name}</code>
              ))}
            </div>
          ) : (
            <p>Complete your first assignment to earn a mathematical block.</p>
          )}
        </div>
      </div>
    </div>
  );
}
