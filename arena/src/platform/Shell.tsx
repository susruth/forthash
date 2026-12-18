import type { ReactNode } from "react";
import { Network, Layers, UserRound, LogOut } from "lucide-react";
import { stats, type Profile, type Quest } from "./model";
import { Avatar, Emblem } from "./Art";
type Props = {
  profile: Profile;
  quests: Quest[];
  page: string;
  onMap: () => void;
  onProfile: () => void;
  onLogout: () => void;
  children: ReactNode;
};
export function Shell({
  profile,
  quests,
  page,
  onMap,
  onProfile,
  onLogout,
  children,
}: Props) {
  const s = stats(profile, quests);
  return (
    <div className="society">
      <div className="veil-bar">
        <button
          className="veil-wordmark"
          onClick={onMap}
          aria-label="Order of the Veil"
        >
          <Emblem size={39} />
          <span>
            Order of the Veil<small>Cryptographic Research Institute</small>
          </span>
        </button>
        <button
          className="veil-tab"
          aria-current={page === "map" ? "page" : undefined}
          onClick={onMap}
        >
          <Network />
          Research atlas
        </button>
        <button
          className="veil-tab"
          aria-current={page === "profile" ? "page" : undefined}
          onClick={onProfile}
        >
          <UserRound />
          Profile
        </button>
        <span />
        <div className="veil-coins" title="Fragments">
          <Layers />
          {s.fragments}
        </div>
        <button className="veil-user" onClick={onProfile}>
          <Avatar avatar={profile.avatar} size={37} />
          <div>
            {profile.name}
            <small>
              Lv. {s.level} · {s.rank}
            </small>
          </div>
        </button>
        <button
          onClick={onLogout}
          title="Switch identity"
          aria-label="Switch identity"
        >
          <LogOut />
        </button>
      </div>
      <div className="veil-body">{children}</div>
    </div>
  );
}
