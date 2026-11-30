import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { drawCube } from "./symbol-cube.js";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import GlareHover from "./vendor/GlareHover.jsx";
import {
  Heading,
  Mark,
  Picture,
  Select,
  img,
  reduced,
  useDeckAnimation,
  usePresentationAction,
  useStage,
} from "./v2-shared.jsx";
const labels = ["牛肉丸", "單圓", "四圓", "魔方"];
const grid = (step, inside) => {
  const pts = [];
  for (let y = step / 2; y < 440; y += step)
    for (let x = step / 2; x < 720; x += step)
      if (inside(x - 360, y - 220)) pts.push([x, y]);
  return pts;
};
const circle = (x, y) => Math.hypot(x, y) < 127;
const four = (x, y) =>
  [-72, 72].some((a) => [-72, 72].some((b) => Math.hypot(x - a, y - b) < 61));
function Symbol({ present }) {
  const root = useRef(null),
    canvas = useRef(null),
    position = useRef(0),
    redraw = useRef(null);
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const ctx = canvas.current.getContext("2d");
    if (!ctx) return;
    const spacing = innerWidth < 740 ? 8 : 6;
    const masks = [
      grid(spacing, circle),
      grid(spacing, circle),
      grid(spacing, circle),
      grid(spacing, four),
    ];
    const count = masks[2].length;
    const tex = new Image();
    tex.src = img("meatball");
    const colors = [];
    const texture = document.createElement("canvas");
    texture.width = 720;
    texture.height = 440;
    let last = performance.now(),
      live = 0,
      frame = 0,
      inView = true;
    function draw(p) {
      canvas.current.dataset.progress = p.toFixed(3);
      if (p > 2) {
        drawCube(ctx, p - 2, masks[3], count, spacing);
        return;
      }
      // Reuse the original single-circle → four-circle segment verbatim.
      const legacy = p < 1 ? 1 + p : p + 1;
      const from = Math.min(2, Math.floor(legacy)),
        t = legacy - from,
        e = t * t * (3 - 2 * t);
      ctx.clearRect(0, 0, 720, 440);
      if (p < 1 && tex.complete && tex.naturalWidth) {
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.drawImage(texture, 0, 0);
        ctx.restore();
      }
      for (let i = 0; i < count; i++) {
        const a = masks[from][Math.floor((i * masks[from].length) / count)],
          b = masks[from + 1][Math.floor((i * masks[from + 1].length) / count)];
        const x = a[0] + (b[0] - a[0]) * e,
          y = a[1] + (b[1] - a[1]) * e;
        const gray =
          colors[i] || 0.56 + 0.42 * Math.pow((Math.sin(i * 8.17) + 1) / 2, 2);
        const o = p < 1 ? p : 1;
        const f = legacy < 2 ? gray + (1 - gray) * Math.max(0, legacy - 1) : 1;
        ctx.fillStyle = "rgba(246,242,231," + o * f + ")";
        ctx.beginPath();
        ctx.arc(x, y, spacing * (legacy > 2 ? 0.28 : 0.34), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    tex.onload = () => {
      const tx = texture.getContext("2d", { willReadFrequently: true });
      const scale = Math.min(292 / tex.naturalWidth, 306 / tex.naturalHeight);
      const w = tex.naturalWidth * scale, h = tex.naturalHeight * scale;
      tx.drawImage(tex, 360 - w / 2, 220 - h / 2, w, h);
      const data = tx.getImageData(0, 0, 720, 440).data;
      // Sample the real alpha silhouette, never a geometric approximation.
      masks[0] = masks[1] = grid(spacing, (x, y) => {
        const k = (Math.round(y + 220) * 720 + Math.round(x + 360)) * 4;
        return data[k + 3] > 160;
      });
      canvas.current.dataset.silhouette = masks[0].length;
      for (let i = 0; i < count; i++) {
        const [x,y] = masks[0][Math.floor(i * masks[0].length / count)];
        const k = (Math.round(y) * 720 + Math.round(x)) * 4;
        colors[i] = 0.34 + (0.66 * (data[k] + data[k + 1] + data[k + 2])) / 765;
      }
      draw(live);
    };
    const animate = (now) => {
      frame = 0;
      if (!inView || document.hidden) return;
      const diff = position.current - live;
      live =
        reduced() || Math.abs(diff) < 0.012
          ? position.current
          : live + (Math.max(live, position.current) > 2
              ? Math.sign(diff) * Math.min(Math.abs(diff), (now - last) / 1200)
              : diff * Math.min(0.38, (now - last) * 0.014));
      last = now;
      draw(live);
      if (live !== position.current) frame = requestAnimationFrame(animate);
    };
    function wake() {
      if (!frame && inView && !document.hidden) {
        last = performance.now() - 16;
        frame = requestAnimationFrame(animate);
      }
    }
    redraw.current = wake;
    draw(0);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) wake();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    io.observe(canvas.current);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(frame);
      tex.onload = null;
      io.disconnect();
      document.removeEventListener("visibilitychange", wake);
      redraw.current = null;
    };
  }, []);
  function set(p) {
    position.current = p;
    setStage(Math.round(p));
    redraw.current?.();
  }
  useEffect(() => {
    if (present || reduced() || paused) return;
    const s = ScrollTrigger.create({
      trigger: root.current,
      start: "top top+=66",
      end: "bottom bottom",
      onUpdate: ({ progress }) => set(progress * 3),
      onRefresh: ({ progress }) => set(progress * 3),
    });
    return () => s.kill();
  }, [present, paused]);
  useEffect(() => {
    if (present) set(0);
  }, [present]);
  usePresentationAction(root, present, (action) => {
    if (action === "replay") {
      set(0);
      return true;
    }
    if (action === "previous" && stage > 0) {
      set(stage - 1);
      return true;
    }
    if (action === "advance" && stage < 3) {
      set(stage + 1);
      return true;
    }
    if (action === "pause") {
      setPaused(!paused);
      return true;
    }
    return false;
  });
  return (
    <section
      id="icon-symbol"
      data-scene
      ref={root}
      className="v2-track v2-symbol"
    >
      <div className="v2-sticky symbol-stage">
        <div className="symbol-copy">
          <p className="kicker">THE ICON</p>
          <h1 tabIndex={-1}>
            FROM PRODUCT
            <br />
            TO SYMBOL<span>.</span>
          </h1>
          <p className="intro">由產品形態，演化為品牌語言。</p>
          <p className="kicker symbol-keys">
            SIMPLE. / RECOGNISABLE. / REPEATABLE.
          </p>
        </div>
        <div className="symbol-art">
          <canvas
            ref={canvas}
            width="720"
            height="440"
            role="img"
            aria-label={labels[stage] + (stage === 3 ? " — RUBIK’S CUBE" : "品牌形態")}
          />
          <Select
            labels={labels}
            value={stage}
            onChange={(i) => {
              if (!present) setPaused(true);
              set(i);
            }}
            label="品牌形態"
          />
          {!present && !reduced() && paused && (
            <button className="v2-text-button" onClick={() => setPaused(false)}>
              恢復捲動
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
const cases = [
  [
    "BUTTERFUL & CREAMOROUS",
    "PACKAGING AS MEDIA.",
    "螢光綠與巨大的 &，讓購物袋走出門店後仍可能被認出。",
  ],
  ["NIKE", "SHAPE RECOGNITION.", "一筆 Swoosh，留下容易辨認的輪廓。"],
  [
    "MASTERCARD",
    "GEOMETRIC IDENTITY.",
    "兩個相交的圓，建立可跨媒介使用的圖形。",
  ],
  [
    "CHUN HING",
    "OUR SOCIAL ICON.",
    "四個圓，延伸自丸類與 2×2 魔方的設計聯想。",
  ],
];
function References({ present, art }) {
  const root = useRef(null),
    [i, select] = useStage(root, 4, present);
  useDeckAnimation(root, i);
  const [brand, title, text] = cases[i];
  return (
    <section
      id="icon-references"
      data-scene
      ref={root}
      className="v2-track v2-reference"
    >
      <div className="v2-sticky v2-reference-inner">
        <Heading
          kicker="DESIGN REFERENCES"
          title="A SYMBOL IS ENOUGH."
          sub="由一個圖形，建立一套品牌語言。"
        />
        <div className={"reference-display reference-" + i} data-animate>
          <div className="reference-art">
            {i === 0 ? (
              <figure className="bc-photo">
                <img src={art || "/media/reference/bc-green-bag-final.webp"} alt="BUTTERFUL & CREAMOROUS 綠色紙袋白底包裝參考圖，保留完整紙袋及手提動作" />
                <figcaption>品牌包裝視覺參考 / 使用者提供圖片 · 非合作品牌</figcaption>
              </figure>
            ) : i === 1 ? (
              <img src="/media/reference/nike.svg" alt="Nike Swoosh" />
            ) : i === 2 ? (
              <img
                src="/media/reference/mastercard.svg"
                alt="Mastercard 兩個相交的圓"
              />
            ) : (
              <Mark />
            )}
          </div>
          <div className="reference-copy">
            <p className="kicker">{brand}</p>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        </div>
        <Select
          labels={["B&C", "Nike", "Mastercard", "振興"]}
          value={i}
          onChange={select}
          label="品牌案例"
        />
      </div>
    </section>
  );
}
function StreetCampaign({ present }) {
  const root = useRef(null);
  useEffect(() => {
    if (present || reduced()) return;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({scrollTrigger: {trigger: root.current, start: "top 75%", toggleActions: "play none none none"}});
      timeline.fromTo(".street-campaign-image", {scale: 1.025}, {scale: 1, duration: 1.4, ease: "power2.out"}, 0)
        .fromTo(".street-campaign-line", {opacity: 0, y: 18}, {opacity: 1, y: 0, stagger: .12, duration: .65, ease: "power2.out"}, .1)
        .fromTo(".street-campaign-description", {opacity: 0, y: 8}, {opacity: 1, y: 0, duration: .5}, .5);
    }, root);
    return () => context.revert();
  }, [present]);
  return <section id="icon-street" data-scene ref={root} className="street-campaign" aria-labelledby="street-campaign-title">
    <img className="street-campaign-image" src="/media/scenes/beyond-the-shelf.png" alt="手提銀色 PARTY BOX 行走街頭的品牌概念視覺，右上為振興招牌" loading="lazy"/>
    <div className="street-campaign-copy">
      <p className="kicker">CHUN HING / SOCIAL SERIES 001</p>
      <h2 id="street-campaign-title"><span className="street-campaign-line">BEYOND</span><span className="street-campaign-line">THE SHELF.</span></h2>
      <div className="street-campaign-description"><p>從貨架，到街頭。</p><small>讓每一次攜帶，都成為一次品牌曝光的機會。</small></div>
    </div>
    <small className="street-campaign-note">CAMPAIGN CONCEPT / 品牌概念視覺</small>
  </section>;
}
function Silver({ present }) {
  const root = useRef(null), [i, select] = useStage(root, 2, present);
  return <section id="icon-silver" data-scene ref={root} className="v2-track v2-silver">
    <div className="v2-sticky v2-silver-inner">
      <Heading kicker="MATERIAL / SHELF STUDY" title="BUILT TO STAND OUT." sub="從貨架，到街頭。" />
      <div className={"retail-compare " + (i ? "revealed" : "")} aria-label="零售陳列前後比較">
        <Picture id="scenes/retail-before" alt="普通食品冷櫃與旁邊的常溫展示架" />
        <Picture id="scenes/retail-after" alt="冷櫃內的玫瑰金食品包，旁邊常溫架上的銀色展示樣箱" />
        <span className="retail-caption">{i ? "PARTY BOX DISPLAY" : "CONVENTIONAL DISPLAY"}</span>
      </div>
      <div className="v2-meta"><span>RETAIL DISPLAY CONCEPT / 模擬陳列</span><span>NOVELTY. / VISIBILITY. / DESIRABILITY.</span></div>
      <Select labels={["一般陳列", "加入 PARTY BOX"]} value={i} onChange={select} label="陳列比較" />
    </div>
  </section>;
}
function Colour() {
  return <section id="icon-colour" data-scene className="v2-section v2-colour">
    <Heading kicker="COLOUR / MATERIAL" title="COOL OUTSIDE. WARM INSIDE." sub="銀色建立外部識別，玫瑰金營造食物的暖感與精緻感。" />
    <GlareHover width="100%" height="auto" borderRadius="0" glareOpacity={0.13} glareSize={24} rimGlint={false} className="material-campaign">
      <Picture id="scenes/campaign" alt="完整銀色 PARTY BOX 與玫瑰金食品包，在同一攝影空間自然形成冷暖材質對比" />
    </GlareHover>
    <div className="v2-meta material-labels"><div><b>SILVER</b><p>Distinctiveness / Attention / Industrial Design</p></div><div><b>ROSE GOLD</b><p>Warmth / Food Appeal / Premium Feel</p></div></div>
  </section>;
}
function PaperTag({ art }) {
  const node = useRef(null),
    drag = useRef(null),
    suppress = useRef(false),
    [flipped, flip] = useState(false);
  const end = () => {
    node.current.style.setProperty("--swing", "0deg");
    drag.current = null;
  };
  return (
    <div className="tag-area">
      <button
        ref={node}
        className={"tag " + (flipped ? "flipped" : "")}
        aria-label="翻轉吊牌"
        aria-pressed={flipped}
        onPointerDown={(e) => {
          drag.current = e.clientX;
          suppress.current = false;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current === null) return;
          const dx = e.clientX - drag.current;
          suppress.current = Math.abs(dx) > 8 || suppress.current;
          node.current.style.setProperty(
            "--swing",
            Math.max(-38, Math.min(38, dx * 0.28)) + "deg",
          );
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onClick={() => {
          if (!suppress.current) flip(!flipped);
          suppress.current = false;
        }}
      >
        <span>{art ? <img src={art} alt="品牌吊牌" /> : <Mark />}</span>
        <span>
          CHUN HING
          <br />
          SOCIAL SERIES / 001
        </span>
      </button>
    </div>
  );
}
function TagScene() {
  return (
    <section id="icon-tag" data-scene className="v2-section v2-tag">
      <Heading kicker="MATERIAL / PAPER" title="THE TAG." />
      <p className="tag-subtitle">小小吊牌，延伸品牌識別。</p>
      <div className="v2-tag-display tag-final-photo">
        <Picture id="reference/tag-presentation-final" alt="最新 CHUN HING SOCIAL SERIES 001 吊牌：黑卡與磨砂半透明覆層、四個白色圓點、黑色掛繩及右下十字，掛在銀色 PARTY BOX 提手旁" loading="eager" />
      </div>
    </section>
  );
}
const mediaDeck = [
  ["closed", "外箱"],
  ["beef", "食品袋"],
  ["tag", "紙質吊牌"],
  ["screen", "數碼識別"],
];
function System({ config, present }) {
  const root = useRef(null),
    [i, select] = useStage(root, 4, present);
  useDeckAnimation(root, i);
  const [file, label] = mediaDeck[i];
  return (
    <>
      <section
        id="icon-system"
        data-scene
        ref={root}
        className="v2-track v2-system"
      >
        <div className="v2-sticky v2-system-inner">
          <Heading
            kicker="SOCIAL SERIES DESIGN SYSTEM"
            title="ONE SYMBOL. ONE VISUAL LANGUAGE."
            sub="一個符號，延伸至每一次聚會。"
          />
          <div className={"v2-system-art system-" + i} data-animate>
            {i < 2 ? (
              <Picture id={file} alt={label} />
            ) : i === 2 ? (
              <PaperTag art={config.tagArtworkUrl} />
            ) : (
              <div className="system-digital">
                <Mark />
                <p>PARTY PLANNER / 視覺延伸構想</p>
              </div>
            )}
            <div className="moving-mark">
              <Mark />
            </div>
          </div>
          <div className="v2-system-foot">
            <Select
              labels={mediaDeck.map((x) => x[1])}
              value={i}
              onChange={select}
              label="品牌應用"
            />
            <img src="/media/brand.png" alt="振興原版彩色品牌標誌" />
          </div>
        </div>
      </section>
      {config.campaignFilmUrl && (
        <section className="film v2-section" id="campaign-film">
          <Heading kicker="SOCIAL SERIES" title="CAMPAIGN FILM." />
          <video
            controls
            playsInline
            preload="metadata"
            poster={img("social")}
            src={config.campaignFilmUrl}
          />
          <button
            onClick={(e) => {
              const v = e.currentTarget.previousElementSibling;
              v.currentTime = 0;
              v.play().catch(() => {});
            }}
          >
            REPLAY ↺
          </button>
        </section>
      )}
    </>
  );
}
export default function Icon({ config, present }) {
  return (
    <>
      <Symbol present={present} />
      <References present={present} art={config.bcReferenceUrl} />
      <Silver present={present} art={config.shelfReferenceUrl} />
      <StreetCampaign present={present} />
      <Colour present={present} />
      <TagScene art={config.tagArtworkUrl} />
      <System config={config} present={present} />
    </>
  );
}
