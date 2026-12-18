import { inputType } from "../engine/blocks";

type Props = {
  label: string;
  port: string;
  value: string;
  wired: boolean;
  busy: boolean;
  onChange: (value: string) => void;
};

export function Operand({ label, port, value, wired, busy, onChange }: Props) {
  const props = {
    "aria-label": label,
    disabled: busy || wired,
    value: wired ? "From wire" : value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      onChange(e.target.value),
  };
  if (inputType(port) === "Boolean" && !wired)
    return (
      <select {...props}>
        <option value="">Choose a value</option>
        <option value="true">true</option>
        <option value="false">false</option>
      </select>
    );
  return (
    <input
      {...props}
      spellCheck={false}
      maxLength={256}
      placeholder="Integer or expression"
    />
  );
}
