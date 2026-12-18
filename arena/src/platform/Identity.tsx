import { Engraving } from "./Engraving";
import { useState } from "react";
import { ArrowRight, Check, Fingerprint, Plus } from "lucide-react";
import { Avatar, Emblem, portraits } from "./Art";
import type { Profile } from "./model";
type Props = {
  profiles: Profile[];
  onCreate: (name: string, avatar: number) => void;
  onLogin: (id: string) => void;
};
export function Identity({ profiles, onCreate, onLogin }: Props) {
  const [create, setCreate] = useState(!profiles.length),
    [avatar, setAvatar] = useState(2),
    [name, setName] = useState(""),
    [error, setError] = useState("");
  return (
    <div className="society veil-entry">
      <div className="veil-portal">
        <div className="plate-rail">
          <span>OV / SIGNAL LABORATORY</span>
          <span />
          FIG. 01
        </div>
        <div
          className="signal-lab"
          role="img"
          aria-label="A researcher at a cipher machine in the institute computing hall"
        >
          <Engraving plate="frontispiece" inverse />
        </div>
        <div className="plate-rail">
          <b>01</b>Signal laboratory · 1976
          <span />
          PLATE A
        </div>
      </div>
      <div className="veil-enrol">
        <div className="veil-welcome">
          <div className="veil-wordmark">
            <Emblem size={43} />
            <div>
              Order of the Veil<small>Cryptographic Research Institute</small>
            </div>
          </div>
          <div className="veil-eyebrow">
            {create ? "01 / Researcher registration" : "02 / Local directory"}
          </div>
          <h1>{create ? "Researcher ID" : "Welcome back"}</h1>
          <p>
            {create
              ? "Study the history of secret communication, from rotating alphabets to quantum circuits. Create a local ID to begin."
              : "Select your research record to return to the laboratory."}
          </p>
          {create ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const value = name.trim();
                if (!value) return setError("Choose a username.");
                if (
                  profiles.some(
                    (p) => p.name.toLowerCase() === value.toLowerCase(),
                  )
                )
                  return setError(
                    "That name is already in use on this device.",
                  );
                onCreate(value, avatar);
              }}
            >
              <label className="veil-eyebrow" htmlFor="veil-name">
                Username
              </label>
              <input
                id="veil-name"
                autoComplete="off"
                maxLength={24}
                placeholder="Choose a name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
              />
              {error && <p role="alert">{error}</p>}
              <div className="veil-eyebrow">ID photograph</div>
              <div className="veil-portraits">
                {portraits.map((label, i) => (
                  <button
                    type="button"
                    key={label}
                    title={label}
                    aria-pressed={avatar === i}
                    onClick={() => setAvatar(i)}
                  >
                    <Avatar size={64} avatar={i} />
                    {avatar === i && <Check />}
                  </button>
                ))}
              </div>
              <button className="veil-primary" type="submit">
                Create identity
                <ArrowRight />
              </button>
              {!!profiles.length && (
                <button
                  className="veil-link"
                  type="button"
                  onClick={() => setCreate(false)}
                >
                  Use an existing identity
                </button>
              )}
            </form>
          ) : (
            <>
              <div className="veil-logins">
                {profiles.map((p) => (
                  <button
                    key={p.id}
                    aria-label={p.name}
                    onClick={() => onLogin(p.id)}
                  >
                    <Avatar avatar={p.avatar} />
                    <strong>{p.name}</strong>
                    <span />
                    <ArrowRight />
                  </button>
                ))}
              </div>
              <button
                className="veil-secondary"
                onClick={() => setCreate(true)}
              >
                <Plus />
                Create another identity
              </button>
            </>
          )}
          <div className="veil-note">
            <Fingerprint />
            Local prototype · Identity and progress are saved in this browser
            only.
          </div>
        </div>
      </div>
    </div>
  );
}
