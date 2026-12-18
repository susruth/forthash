import { useEffect, useRef } from "react";

const sheets = { regions: 3, specimens: 2, frontispiece: 1, portraits: 2 };
type Plate = keyof typeof sheets;
const images = new Map<Plate, HTMLImageElement>();
function sheet(name: Plate) {
  let img = images.get(name);
  if (!img) {
    img = new Image();
    img.src = "/art/" + name + ".jpg";
    images.set(name, img);
  }
  return img;
}
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
type Source =
  | { plate: Plate; index?: number }
  | {
      plate: "geometry";
      draw: (ctx: CanvasRenderingContext2D, size: number) => void;
    };
type Props = Source & { animate?: boolean; inverse?: boolean; chars?: string };

// Both printed plates and procedural figures are sampled on the same grid.
// Idle and offscreen plates have no running animation loop.
export function Engraving(props: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const {
    plate,
    animate = true,
    inverse = false,
    chars = " ·:-=+*#%@",
  } = props;
  const index = "index" in props ? (props.index ?? 0) : 0;
  const draw = "draw" in props ? props.draw : null;
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d")!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false,
      frame = 0,
      ready = false,
      visible = false,
      shown = false;
    let start = 0,
      x = -500,
      y = -500,
      last = -1e5;
    const paper = inverse ? "#10135f" : "#f6f4ee",
      ink = inverse ? "#f6f4ee" : "#2335d8";
    const rgb = (hex: string) =>
      [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const back = rgb(paper),
      front = rgb(ink);
    const columns = plate === "frontispiece" ? 60 : 24;
    const base = document.createElement("canvas"),
      g = base.getContext("2d")!;
    let cells: { x: number; y: number; amount: number; letter: string }[] = [];
    function paint(time: number) {
      frame = 0;
      if (!ready || !visible) return;
      const size = el.width;
      ctx.drawImage(base, 0, 0);
      if (media.matches || !animate) {
        shown = true;
        return;
      }
      if (!start) start = time;
      const phase = (time - start) / 950,
        hover = (time - last) / 550;
      const unit = size / columns;
      ctx.font = unit + 'px "JetBrains Mono Variable", monospace';
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      for (const c of cells) {
        const distance = hover >= 1 ? 1 : Math.hypot(c.x - x, c.y - y) / size;
        if ((shown || phase > c.amount) && distance * 5 + hover > 1) continue;
        ctx.fillStyle = paper;
        ctx.fillRect(c.x, c.y, unit, unit);
        if (c.letter === " ") continue;
        ctx.fillStyle = ink;
        ctx.fillText(c.letter, c.x + unit / 2, c.y + unit / 2);
      }
      if (phase >= 1) shown = true;
      if (!shown || hover < 1) frame = requestAnimationFrame(paint);
    }
    function schedule() {
      if (!frame && visible && ready) frame = requestAnimationFrame(paint);
    }
    function move(e: PointerEvent) {
      if (media.matches || !animate || e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      x = ((e.clientX - r.left) * el.width) / r.width;
      y = ((e.clientY - r.top) * el.height) / r.height;
      last = performance.now();
      schedule();
    }
    async function prepare() {
      const img = plate === "geometry" ? null : sheet(plate);
      // Cached dimensions can be available before drawImage can read pixels.
      if (img) await img.decode();
      if (disposed) return;
      const size =
        plate === "frontispiece" ? 960 : plate === "portraits" ? 240 : 480;
      el.width = el.height = base.width = base.height = size;
      g.fillStyle = "#fff";
      g.fillRect(0, 0, size, size);
      if (img && plate !== "geometry") {
        const n = sheets[plate],
          w = img.width / n,
          h = img.height / n;
        g.drawImage(
          img,
          (index % n) * w,
          Math.floor(index / n) * h,
          w,
          h,
          0,
          0,
          size,
          size,
        );
      } else draw?.(g, size);
      const pixels = g.getImageData(0, 0, size, size);
      const tones = new Float32Array(columns * columns);
      const u = size / columns;
      for (let i = 0; i < pixels.data.length; i += 4) {
        const col = (i / 4) % size,
          row = Math.floor(i / 4 / size);
        const t = Math.max(0, Math.min(1, (250 - pixels.data[i]) / 212));
        tones[Math.floor(row / u) * columns + Math.floor(col / u)] +=
          t / (u * u);
        for (let j = 0; j < 3; j++) {
          const a = back[j],
            b = front[j];
          pixels.data[i + j] = a + (b - a) * t;
        }
      }
      g.putImageData(pixels, 0, 0);
      cells = Array.from(tones, (t, i) => {
        const col = i % columns,
          row = Math.floor(i / columns),
          d = bayer[(row % 4) * 4 + (col % 4)] / 16;
        const density = Math.max(
          0,
          Math.min(1, Math.sqrt(t) + (d - 0.5) * 0.16),
        );
        return {
          x: col * u,
          y: row * u,
          amount: 0.1 + (0.54 * row) / columns + 0.35 * d,
          letter: chars[Math.round(density * (chars.length - 1))],
        };
      });
      ready = true;
      schedule();
    }
    let requested = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !requested) {
        requested = true;
        void prepare().catch(() => {
          if (!disposed) el.hidden = true;
        });
      }
      schedule();
    });
    observer.observe(el);
    el.addEventListener("pointermove", move);
    media.addEventListener("change", schedule);

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      media.removeEventListener("change", schedule);
    };
  }, [plate, index, animate, inverse, chars, draw]);
  return <canvas className="engraving" aria-hidden="true" ref={ref} />;
}
