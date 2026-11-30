import gsap from "gsap";
import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Heading,
  Lightbox,
  Picture,
  reduced,
  Select,
  useDeckAnimation,
  useStage,
  useSwipe,
} from "./v2-shared.jsx";
const Viewer = lazy(() => import("./viewer.jsx"));
const names = ["閉合", "開蓋", "食品", "餐具及工具", "爐具", "三層展開"];
const stages = [
  ["closed", "CLOSED.", "手提包裝，頂部開蓋。"],
  ["reveal", "OPEN THE LID.", "向上翻蓋，先看到玫瑰金食品袋。"],
  ["food", "FOOD MODULE.", "六袋、每袋四串。柔性保冷袋可整袋取出。"],
  ["support", "TOOLS MODULE.", "餐具、調味、食品處理工具及清潔用品。"],
  ["grill", "GRILL MODULE.", "一套便攜戶外爐具及獨立盛盤。"],
  ["exploded", "THREE LAYERS.", "密封食品與爐具燃料分隔。"],
];
const foods = [
  ["beef", "金牌牛肉丸串", "GOLD MEDAL BEEF BALL SKEWERS / 金牌牛肉丸，每袋四串。"],
  ["squid", "金牌墨魚丸串", "GOLD MEDAL CUTTLEFISH BALL SKEWERS / 金牌墨魚丸，每袋四串。"],
  ["cheese-sausage", "流心芝士雞肉腸", "CHEESE-FILLED CHICKEN SAUSAGES / 流心芝士雞肉腸。"],
];
const drawings = [
  ["orthographic", "外箱三視圖"],
  ["section", "剖面與食品坐標"],
  ["packing", "中層及底層平面"],
  ["handle", "提手與承力"],
  ["cooler", "保冷袋材料節點"],
  ["assembly", "爆炸圖與合箱流程"],
];
function Product({ config }) {
  const plate = useRef(null),
    [near, setNear] = useState(false),
    [status, setStatus] = useState("idle"),
    [orbit, setOrbit] = useState(false),
    [reset, setReset] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        if (!entry.isIntersecting) setOrbit(false);
      },
      { rootMargin: "180px" },
    );
    io.observe(plate.current);
    return () => io.disconnect();
  }, []);
  return (
    <section id="unbox-product" data-scene className="v2-section product-intro">
      <p className="kicker">UNBOX IT / PRODUCT EXPERIENCE</p>
      <h1 tabIndex={-1}>
        GRAB &amp; GO<span>.</span>
      </h1>
      <div className="v2-product-plate" ref={plate}>
        <Picture
          id="closed"
          alt="完整銀色手提 PARTY BOX"
          loading="eager"
          className={status === "ready" && near ? "picture-off" : ""}
        />
        {config.modelUrl && near && (
          <Suspense>
            <Viewer
              url={config.modelUrl}
              yaw={config.modelYawDegrees}
              progress={0}
              orbit={orbit}
              reset={reset}
              onStatus={setStatus}
            />
          </Suspense>
        )}
        {status === "ready" && near && (
          <div className="v2-model-controls controls">
            <button onClick={() => setOrbit(!orbit)}>
              {orbit ? "EXIT 360°" : "EXPLORE 360°"}
            </button>
            <button onClick={() => setReset(reset + 1)}>RESET VIEW</button>
          </div>
        )}
      </div>
      <div className="v2-meta">
        <b>ALL-IN-ONE. / 4–6 PEOPLE. / GRAB &amp; GO.</b>
        <span>重量預算約 5.26 kg · 待實物驗證</span>
      </div>
    </section>
  );
}
function ProductStage({ index }) {
  const root = useRef(null), previous = useRef(index);
  useEffect(() => {
    const images = [...root.current.querySelectorAll("img")];
    const old = previous.current, direction = index >= old ? 1 : -1;
    previous.current = index;
    gsap.set(images, { opacity: 0, xPercent: 0, y: 0, rotateX: 0, scale: 1 });
    if (reduced() || old === index) { gsap.set(images[index], { opacity: 1 }); return; }
    const timeline = gsap.timeline();
    timeline.fromTo(images[old], {opacity: 1}, {opacity: 0, y: -24 * direction, scale: .96, duration: .42, ease: "power2.out"}, 0)
      .fromTo(images[index], {opacity: 0, y: 28 * direction, scale: 1.035, rotateX: 3 * direction}, {opacity: 1, y: 0, scale: 1, rotateX: 0, duration: .65, ease: "power3.out"}, .06);
    return () => timeline.kill();
  }, [index]);
  return <div ref={root} className="product-stage" aria-label="六階段產品展示">
    {stages.map(([id,title], n) => <Picture key={id} id={id} alt={title + " 產品開發效果圖"} className={"stage-product " + (n === index ? "unbox-image" : "")} loading="eager" />)}
  </div>;
}
function Layers({ present }) {
  const root = useRef(null),
    [i, select] = useStage(root, stages.length, present);
  useDeckAnimation(root, i);
  return (
    <section
      id="unbox-layers"
      data-scene
      ref={root}
      className="v2-track v2-layers"
    >
      <div className="v2-sticky v2-layers-inner">
        <Heading
          kicker="TOP OPEN / 3 LAYERS"
          title="THE UNBOXING EXPERIENCE."
          sub="由頂部開箱，逐層取出。"
        />
        <div className="unbox-display">
          <ProductStage index={i} />
          <div key={i} className="unbox-info" data-animate aria-live="polite">
            <p className="kicker">0{i + 1} / 06</p>
            <h2>{stages[i][1]}</h2>
            <p>{stages[i][2]}</p>
          </div>
        </div>
        <Select labels={names} value={i} onChange={select} label="開箱步驟" />
        <label className="scrub">
          <span>開箱進度</span>
          <input
            aria-label="開箱進度"
            type="range"
            min="0"
            max="5"
            value={i}
            onChange={(e) => select(+e.target.value)}
          />
        </label>
      </div>
    </section>
  );
}
function Food() {
  const [i, setI] = useState(0),
    [open, setOpen] = useState(false);
  const move = (n) => setI((x) => (x + n + foods.length) % foods.length),
    { handlers, dragged } = useSwipe(move);
  return (
    <section id="unbox-food" data-scene className="v2-section v2-food">
      <Heading
        kicker="FOOD MODULE / REFILL POTENTIAL"
        title="THE FOOD SYSTEM."
        sub="按需搭配，未來可獨立補購。"
      />
      <div
        className="v2-food-deck"
        {...handlers}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            move(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        {foods.map(([id, name], n) => (
          <button
            key={id}
            className={i === n ? "active" : ""}
            style={{ "--slot": ((n - i + foods.length + 1) % foods.length) - 1 }}
            onPointerMove={(e) => {
              if (i !== n || e.pointerType !== "mouse" || reduced()) return;
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--tilt-y", ((e.clientX - r.left) / r.width - .5) * 8 + "deg");
              e.currentTarget.style.setProperty("--tilt-x", ((e.clientY - r.top) / r.height - .5) * -6 + "deg");
              e.currentTarget.style.setProperty("--light", 1.025);
            }}
            onPointerLeave={(e) => {
              e.currentTarget.style.setProperty("--tilt-y", "0deg");
              e.currentTarget.style.setProperty("--tilt-x", "0deg");
              e.currentTarget.style.setProperty("--light", 1);
            }}
            aria-pressed={i === n}
            onClick={() => {
              if (dragged.current) return;
              if (i === n) setOpen(true);
              else setI(n);
            }}
          >
            <Picture id={id} alt={name} />
          </button>
        ))}
      </div>
      <div className="v2-food-foot">
        <button aria-label="上一款食品" onClick={() => move(-1)}>
          ←
        </button>
        <div aria-live="polite">
          <b>{foods[i][1]}</b>
          <p>{foods[i][2]}</p>
        </div>
        <button aria-label="下一款食品" onClick={() => move(1)}>
          →
        </button>
      </div>
      <Lightbox open={open} onClose={() => setOpen(false)} label={foods[i][1]}>
        <Picture
          id={foods[i][0]}
          alt={foods[i][1]}
          className="v2-pouch-detail"
        />
      </Lightbox>
    </section>
  );
}
function Engineering() {
  const [i, setI] = useState(0),
    [viewer, setViewer] = useState("");
  const [drawing, label] = drawings[i];
  return (
    <section
      id="unbox-engineering"
      data-scene
      className="v2-section v2-engineering"
    >
      <Heading
        kicker="ENGINEERING / REV 02"
        title="ENGINEERED TO WORK."
        sub="READY FOR PHYSICAL PROTOTYPING."
      />
      <div className="v2-metric">
        <b>480 × 300 × 310 mm</b>
        <b>24 SKEWERS</b>
        <b>3 LAYERS</b>
        <b>4–6 PEOPLE</b>
      </div>
      <div className="engineering-grid">
        <button
          className="engineering-image"
          aria-label={"放大" + label}
          onClick={() => setViewer("drawing")}
        >
          <Picture id={"engineering/" + drawing} alt={label} />
        </button>
        <div className="engineering-notes">
          <p className="kicker">COMPLETED / 數碼原型</p>
          <p>結構設計、尺寸規劃、初步裝配分析及工程圖。</p>
          <p className="kicker">NEXT STEP / 實物驗證</p>
          <p>白樣、承重、保冷曲線、食品安全及牌照審核。</p>
          <button className="action" onClick={() => setViewer("pdf")}>
            REV 02 APPENDIX ↗
          </button>
        </div>
      </div>
      <Select
        labels={drawings.map((x) => x[1])}
        value={i}
        onChange={setI}
        label="工程圖紙"
      />
      <details className="v2-disclosure">
        <summary>查看組件平鋪</summary>
        <Picture id="flat" alt="PARTY BOX 食品、爐具及工具完整平鋪圖" />
      </details>
      <Lightbox
        open={!!viewer}
        onClose={() => setViewer("")}
        label={viewer === "pdf" ? "REV 02 工程圖冊" : label}
      >
        {viewer === "pdf" ? (
          <>
            <iframe
              className="v2-pdf"
              title="REV 02 工程圖冊"
              src="/media/rev02.pdf"
            />
            <a href="/media/rev02.pdf" target="_blank" rel="noreferrer">
              在新分頁打開 PDF ↗
            </a>
          </>
        ) : (
          <Picture id={"engineering/" + drawing} alt={label} />
        )}
      </Lightbox>
    </section>
  );
}
export default function Unbox({ config, present }) {
  return (
    <>
      <Product config={config} />
      <Layers present={present} />
      <Food />
      <Engineering />
    </>
  );
}
