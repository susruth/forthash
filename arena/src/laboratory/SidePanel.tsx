import { useRef, useState, useEffect } from "react";
export function SidePanel({
  side,
  children,
}: {
  side: "left" | "right";
  children: React.ReactNode;
}) {
  const left = side === "left",
    storage = "quanta-panel-" + side;
  const [viewport, setViewport] = useState(innerWidth);
  const [preferred, setPreferred] = useState<number | undefined>(() => {
    try {
      const saved = Number(localStorage.getItem(storage));
      if (Number.isFinite(saved) && saved > 0) return saved;
    } catch {}
  });
  const drag = useRef({ x: 0, width: 0 });
  useEffect(() => {
    const update = () => setViewport(innerWidth);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  useEffect(() => {
    try {
      if (preferred === undefined) localStorage.removeItem(storage);
      else localStorage.setItem(storage, String(preferred));
    } catch {}
  }, [preferred, storage]);
  const fallback = viewport <= 1200 ? (left ? 230 : 245) : left ? 256 : 278;
  const max = Math.max(
    1,
    Math.floor(
      Math.min(
        560,
        viewport <= 900
          ? viewport - 48
          : viewport <= 1080
            ? viewport * 0.42
            : viewport * 0.34,
      ),
    ),
  );
  const min = Math.min(left ? 222 : 230, max);
  const clamp = (w: number) => Math.max(min, Math.min(max, Math.round(w)));
  const width = clamp(preferred ?? fallback);
  const direction = left ? 1 : -1;
  return (
    <div className={side + " side"} style={{ width }}>
      {children}
      <div
        className="panel-divider"
        role="separator"
        tabIndex={0}
        aria-label={left ? "Library width" : "Inspector width"}
        aria-orientation="vertical"
        aria-valuenow={width}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={width + " pixels"}
        title="Drag to resize · Double-click to reset"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          drag.current = { x: e.clientX, width };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            setPreferred(
              clamp(
                drag.current.width + direction * (e.clientX - drag.current.x),
              ),
            );
        }}
        onDoubleClick={() => setPreferred(undefined)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight")
            setPreferred(
              clamp(width + direction * (e.key === "ArrowRight" ? 16 : -16)),
            );
          else if (e.key === "Home") setPreferred(min);
          else if (e.key === "End") setPreferred(max);
          else if (e.key === "Enter") setPreferred(undefined);
          else return;
          e.preventDefault();
          e.stopPropagation();
        }}
      />
    </div>
  );
}
