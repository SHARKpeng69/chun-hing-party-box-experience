import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ScrollReveal from "./vendor/ScrollReveal.jsx";
import {
  Heading,
  Mark,
  Picture,
  Select,
  reduced,
  useDeckAnimation,
  usePresentationAction,
} from "./v2-shared.jsx";
const channels = [
  ["ONLINE STORE", "官網下單", ["選擇產品及人數", "確認訂單", "配送／自取"]],
  ["IN-STORE", "門店選購", ["到店選擇組合", "由店員合箱", "直接帶走"]],
  [
    "AI PARTY PLANNER",
    "聚會規劃",
    ["規劃聚會", "推薦食品組合", "連接購買渠道"],
  ],
];
// Verified against https://www.tpch.com.hk/branch/list on 2026-11-30.
const stores = [
  {name: "大埔老店", area: "TAI PO", address: "大埔墟鄉事會街47號地舖", transit: "港鐵大埔墟站 A2 出口", hours: "08:00–19:00", phone: "6876 0566"},
  {name: "天后分店", area: "TIN HAU", address: "天后琉璃街13–17號南景樓大廈地下A舖", transit: "港鐵天后站 A1 出口", hours: "11:00–21:00", phone: "6850 7738"},
  {name: "黃大仙分店", area: "WONG TAI SIN", address: "黃大仙中心南館G13A舖", transit: "港鐵黃大仙站 D3 出口", hours: "10:00–20:00", phone: "6065 7100"},
  {name: "樂富分店", area: "LOK FU", address: "樂富廣場A區3樓3132A號舖", transit: "港鐵樂富站 A1 出口", hours: "10:00–20:00", phone: "6876 7966"},
  {name: "元朗分店", area: "YUEN LONG", address: "元朗同樂街11號地下B舖", transit: "", hours: "09:00–19:00", phone: "6876 8733"},
];
function RetailNetwork({image}) {
  return <div className="retail-network">
    <div className="retail-handoff">{image ? <img src={image} alt="門店交付 PARTY BOX 的擬議自取場景"/> : <Picture id="scenes/pickup" alt="門店交付 PARTY BOX 的擬議自取場景"/>}</div>
    <div className="retail-directory">
      <header><p className="kicker">CHUN HING / RETAIL NETWORK</p><h2>FIND US.</h2><p>全港五間門店。</p></header>
      <div className="retail-stores">{stores.map((store,n) => <a key={store.area} href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(store.name + " 大埔振興 香港 " + store.address)} target="_blank" rel="noopener noreferrer" aria-label={"在 Google Maps 查看" + store.name} style={{"--store-index":n}}>
        <div className="retail-store-name"><span>0{n+1}</span><div><b>{store.name}</b><small>{store.area}</small></div></div>
        <div className="retail-store-address"><p>{store.address}</p><small>{store.hours}{store.transit && " · " + store.transit}</small></div>
        <span className="retail-map-arrow" aria-hidden="true">↗</span>
      </a>)}</div>
      <footer className="retail-note"><b>EXISTING RETAIL NETWORK.</b><p>運用現有門店，延伸聚會消費場景。</p><small>PARTY BOX 為產品概念，門店供應安排有待確認。</small><a href="https://www.tpch.com.hk/branch/list" target="_blank" rel="noopener noreferrer">官方門店資料 ↗</a></footer>
    </div>
  </div>;
}
function Channels({ config }) {
  const root = useRef(null),
    [i, setI] = useState(0);
  useDeckAnimation(root, i);
  const [name, title, flow] = channels[i];
  return (
    <section
      id="get-channels"
      data-scene
      ref={root}
      className={"v2-section v2-channels" + (i === 1 ? " in-store-active" : "")}
    >
      <p className="kicker">GET IT / PROPOSED SALES CHANNELS</p>
      <h1 tabIndex={-1}>
        THREE WAYS TO GET IT<span>.</span>
      </h1>
      <p className="intro">試銷構想，按你的聚會方式選擇。</p>
      <div className="channel-options" role="group" aria-label="擬議購買渠道">
        {channels.map(([en, zh], n) => (
          <button
            key={en}
            type="button"
            aria-pressed={i === n}
            onClick={() => setI(n)}
          >
            <span>
              0{n + 1} / {zh}
            </span>
            <b>{en}</b>
          </button>
        ))}
      </div>
      <div className="channel-flow" key={i} data-animate>
        <ol aria-label={title}>
          {flow.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
        {i === 2 &&
          (config.plannerUrl ? (
            <a
              href={config.plannerUrl}
              className="action"
              target="_blank"
              rel="noreferrer"
            >
              開啟 PARTY PLANNER ↗
            </a>
          ) : (
            <p>正式 Party Planner 連結待確認。</p>
          ))}
        {i === 1 && <RetailNetwork image={config.channelReferenceUrls?.[i]}/>}
        {i !== 1 && config.channelReferenceUrls?.[i] && (
          <img
            src={config.channelReferenceUrls[i]}
            alt={name + " 參考畫面"}
            loading="lazy"
          />
        )}
      </div>
    </section>
  );
}
const assembly = [
  ["READY", "分開儲存，接單合箱。"],
  ["ORDER CONFIRMED", "已確認模擬訂單。"],
  ["PULL COLD STOCK", "按組合取出獨立密封食品。"],
  ["PACK COLD MODULE", "將密封食品放入保冷袋，配合適用保冷劑。"],
  ["BRING THE DRY KIT", "預裝乾貨箱進入合箱工位。"],
  ["ASSEMBLE", "保冷袋裝入乾貨箱；食品與燃料保持分隔。"],
  ["HAND OFF", "閉合包裝，選擇配送或自取。"],
];
function Assembly({ present }) {
  const root = useRef(null),
    animation = useRef(null),
    [i, setI] = useState(0),
    [running, setRunning] = useState(false),
    [paused, setPaused] = useState(false),
    [handoff, setHandoff] = useState("");
  const stop = () => {
    animation.current?.kill();
    animation.current = null;
    setRunning(false);
    setPaused(false);
  };
  const reset = () => {
    stop();
    setI(0);
    setHandoff("");
  };
  const start = () => {
    stop();
    setHandoff("");
    setI(1);
    if (reduced()) {
      setI(6);
      return;
    }
    const timeline = gsap.timeline({
      onComplete: () => {
        animation.current = null;
        setRunning(false);
        setPaused(false);
      },
    });
    animation.current = timeline;
    setRunning(true);
    for (let n = 2; n < assembly.length; n++)
      timeline.call(() => setI(n), [], (n - 1) * 0.92);
  };
  const advance = () => {
    stop();
    setI((n) => Math.min(n + 1, 6));
  };
  const pause = () => {
    if (!animation.current) return false;
    const next = !animation.current.paused();
    animation.current.paused(next);
    setPaused(next);
    return true;
  };
  useEffect(() => {
    const suspend = () => {
      if (animation.current && !animation.current.paused()) {
        animation.current.pause();
        setPaused(true);
      }
    };
    const visibility = () => {
      if (document.hidden) suspend();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) suspend();
    });
    observer.observe(root.current);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      animation.current?.kill();
    };
  }, []);
  usePresentationAction(root, present, (action) => {
    if (action === "replay") {
      start();
      return true;
    }
    if (action === "pause") return pause();
    if (action === "previous" && i > 0) {
      stop(); setI(i - 1); return true;
    }
    if (action === "advance" && i < 6) {
      advance();
      return true;
    }
    return false;
  });
  const cold = i === 2 ? "beef" : "food";
  return (
    <section
      id="get-assembly"
      data-scene
      ref={root}
      className="v2-section v2-assembly"
    >
      <Heading
        kicker="ASSEMBLE ON ORDER"
        title="TWO MODULES. ONE BOX."
        sub="分開儲存，接單合箱。"
      />
      <div
        className="assembly-stage"
        data-step={i}
        aria-label="冷乾模組合箱演示"
      >
        <div className="assembly-module assembly-cold">
          <div className="assembly-img">
            <Picture
              id={cold}
              alt={i === 2 ? "密封食品袋" : "食品保冷袋、保冷劑及食品袋"}
              loading="eager"
            />
          </div>
          <div>
            <b>COLD MODULE</b>
            <span>CHILLED / FROZEN</span>
          </div>
        </div>
        <span className="assembly-joint" aria-hidden="true">
          ＋
        </span>
        <div className="assembly-module assembly-dry">
          <div className="assembly-img">
            <Picture
              id="dry-kit"
              alt="預裝乾貨箱：餐具及工具層，下方為獨立爐具層，不含食品保冷袋"
              loading="eager"
            />
          </div>
          <div>
            <b>DRY MODULE</b>
            <span>ROOM TEMPERATURE / DRY STORAGE</span>
          </div>
        </div>
        <div className="assembly-closed">
          <Picture
            id={i === 5 ? "exploded" : "closed"}
            alt={i === 5 ? "三層合箱位置" : "合箱後的完整產品"}
            loading="eager"
          />
        </div>
      </div>
      <div className="assembly-foot">
        <div aria-live="polite">
          <p className="kicker">{assembly[i][0]}</p>
          <p>{assembly[i][1]}</p>
        </div>
        <div className="controls">
          <button onClick={start}>
            {i === 0 ? "PLACE ORDER / 模擬下單" : "REPLAY / 重播"}
          </button>
          {running && (
            <button onClick={pause}>
              {paused ? "RESUME / 繼續" : "PAUSE / 暫停"}
            </button>
          )}
          {present && i < 6 && (
            <button onClick={advance}>NEXT STEP / 下一步</button>
          )}
          {i > 0 && <button onClick={reset}>RESET / 重設</button>}
        </div>
      </div>
      {i === 6 && (
        <div className="handoff">
          <div className="controls">
            <button
              aria-pressed={handoff === "delivery"}
              onClick={() => setHandoff("delivery")}
            >
              DELIVERY / 配送
            </button>
            <button
              aria-pressed={handoff === "pickup"}
              onClick={() => setHandoff("pickup")}
            >
              PICKUP / 自取
            </button>
          </div>
          <p aria-live="polite">
            {handoff === "delivery"
              ? "擬議：按已驗證的冷鏈條件配送。"
              : handoff === "pickup"
                ? "擬議：到店時確認訂單及儲存指引。"
                : "兩種擬議交付方式。"}
          </p>
        </div>
      )}
    </section>
  );
}
const combinations = [
  ["beef", "BEEF BALL", "振興牛肉丸"],
  ["squid", "CUTTLEFISH BALL", "振興墨魚丸"],
  ["cheese-sausage", "CHICKEN SAUSAGE", "流心芝士雞肉腸"],
  [null, "SEASONAL MIX", "FUTURE OPTION / 季節組合"],
];
function Benefits() {
  const root = useRef(null),
    [i, setI] = useState(0);
  useDeckAnimation(root, i);
  return (
    <section
      id="get-benefits"
      data-scene
      ref={root}
      className="v2-section v2-benefits"
    >
      <Heading
        kicker="MODULAR INVENTORY"
        title="STORE LESS IN THE COLD."
        sub="外箱共用，食品和乾貨分開管理。"
      />
      <div className="benefit-board">
        <div className="volume-diagram">
          <div>
            <b>外箱</b>
            <span>480 × 300 × 310 mm</span>
          </div>
          <div>
            <b>保冷袋</b>
            <span>456 × 276 × 88 mm</span>
          </div>
          <p>設計包絡尺寸示意。冷櫃實際容量與節省幅度待量測。</p>
        </div>
        <div className="combo-art" data-animate>
          {combinations[i][0] ? (
            <Picture id={combinations[i][0]} alt={combinations[i][1]} />
          ) : (
            <div>
              <Mark />
              <strong>SEASONAL MIX</strong>
            </div>
          )}
          <p>{combinations[i][2]}</p>
        </div>
      </div>
      <Select
        labels={combinations.map((x) => x[1])}
        value={i}
        onChange={setI}
        label="食品庫存選項"
      />
      <div className="v2-meta">
        <b>LESS COLD SPACE. / FLEXIBLE STOCK. / EASIER EXPANSION.</b>
      </div>
      <details className="v2-disclosure">
        <summary>食品儲存與合箱 — 驗證條件</summary>
        <p>
          冷藏方案目標 0–4°C。凍貨通常 −18°C
          或以下，實際以食品標籤和驗證結果為準。燃料和爐具分開常溫乾存；沒有供應商低溫兼容證明前，不長期整套冷存。門店只將密封食品模組與乾貨合箱。保冷時間、配送冷鏈及牌照待驗證。
        </p>
      </details>
    </section>
  );
}
const phases = [
  ["PILOT LAUNCH", "小批量推出，記錄每批到貨、售罄及剩餘存量。"],
  ["MARKET VALIDATION", "比較銷售、毛利與真實分享，配合消費者回饋判讀。"],
  [
    "SCALE / ITERATE",
    "表現達標再擴大。否則調整組合、成本、價格或渠道，再測一次。",
  ],
  ["EXIT IF NEEDED", "需求持續不足時暫停補貨，管理存量和投入。"],
];
function Pilot({ present }) {
  const root = useRef(null),
    [i, setI] = useState(0);
  useDeckAnimation(root, i);
  usePresentationAction(root, present, (action) => {
    if (action === "replay") {
      setI(0);
      return true;
    }
    if (action === "advance" && i < 3) {
      setI(i + 1);
      return true;
    }
    return false;
  });
  return (
    <section
      id="get-pilot"
      data-scene
      ref={root}
      className="v2-section v2-pilot"
    >
      <Heading
        kicker="LIMITED DROP / STRATEGY CONCEPT"
        title="START SMALL. SCALE SMART."
        sub="先用小批量試銷驗證，再決定下一步。"
      />
      <div className="pilot-map">
        <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M5 16 H74 Q84 16 91 6 M74 16 Q84 16 91 26"
            fill="none"
            vectorEffect="non-scaling-stroke"
            stroke="#ffffff60"
          />
          <path
            d={
              [
                "M5 16 H21",
                "M5 16 H48",
                "M5 16 H74 Q84 16 91 6",
                "M5 16 H74 Q84 16 91 26",
              ][i]
            }
            pathLength="1"
            fill="none"
            vectorEffect="non-scaling-stroke"
            stroke="#ed541d"
            strokeWidth="3"
            key={i}
            className="pilot-trace"
          />
        </svg>
        <Select
          labels={phases.map((x) => x[0])}
          value={i}
          onChange={setI}
          label="試銷決策階段"
        />
      </div>
      <p className="pilot-result" data-animate key={i} aria-live="polite">
        {phases[i][1]}
      </p>
      <div className="v2-metric">
        <b>SELL-THROUGH</b>
        <b>CONTRIBUTION MARGIN</b>
        <b>UGC / SOCIAL SHARING</b>
      </div>
      <details className="v2-disclosure">
        <summary>商業 Appendix / 操作指標</summary>
        <p>
          記錄每單合箱時間、訂購渠道轉化、補購率、折讓、損耗及退貨。樣本、觀察期間與門檻待試銷設計確認。
        </p>
      </details>
    </section>
  );
}
function Evolution() {
  const [i, setI] = useState(0);
  const options = [
    ["closed", "PARTY BOX / 001", "數碼原型"],
    ["beef", "REFILL PACK", "獨立補購構想"],
    ["chicken", "SEASONAL EDITION", "季節食品組合構想"],
    [null, "FUTURE SOCIAL PRODUCTS", "未來聚會產品構想"],
  ];
  const [file, title, sub] = options[i];
  return (
    <section id="get-evolution" data-scene className="v2-section v2-evolution">
      <Heading
        kicker="SOCIAL SERIES"
        title="PRODUCTS EVOLVE. BRAND ASSETS REMAIN."
      />
      {reduced() ? (
        <p>產品可以迭代，品牌資產持續累積。</p>
      ) : (
        <ScrollReveal
          baseOpacity={0.78}
          baseRotation={0}
          enableBlur={false}
          splitBy="chars"
        >
          產品可以迭代，品牌資產持續累積。
        </ScrollReveal>
      )}
      <div className="evolution-art">
        {file ? <Picture id={file} alt={title} /> : <Mark />}
        <div>
          <b>{title}</b>
          <p>{sub}</p>
        </div>
      </div>
      <Select
        labels={options.map((x) => x[1])}
        value={i}
        onChange={setI}
        label="產品延伸"
      />
    </section>
  );
}
export default function GetIt({ config, present }) {
  return (
    <>
      <Channels config={config} />
      <Assembly present={present} />
      <Benefits />
      <Pilot present={present} />
      <Evolution />
    </>
  );
}
