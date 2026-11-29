import React, { lazy, Suspense, useEffect, useState } from "react";
import Magnet from "./vendor/Magnet/Magnet.jsx";
import { Heading, Lightbox, reduced } from "./v2-shared.jsx";
import { research } from "./research.js";
import "./v2.css";
import "./v3.css";
const views = {
  "/icon": lazy(() => import("./v2-icon.jsx")),
  "/unbox": lazy(() => import("./v2-unbox.jsx")),
  "/social": lazy(() => import("./v2-social.jsx")),
  "/get-it": lazy(() => import("./v2-commercial.jsx")),
};
const next = {
  "/icon": ["/unbox", "UNBOX IT"],
  "/unbox": ["/social", "SOCIAL LIFE"],
  "/social": ["/get-it", "GET IT"],
  "/get-it": ["/appendix", "APPENDIX"],
  "/appendix": ["/", "HERO"],
};
function Appendix() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <section className="v2-section appendix">
        <h1 tabIndex={-1}>
          APPENDIX<span>.</span>
        </h1>
        <p className="intro">產品設計、工程與研究依據</p>
        <p>
          數碼原型完成。實物工程、冷鏈、食品標籤及牌照待驗證；試銷策略與績效數據處於擬議階段。
        </p>
        <button className="action" onClick={() => setOpen(true)}>
          打開 REV 02 公開展示圖冊 ↗
        </button>
        <a
          className="v2-text-button"
          href="/media/rev02.pdf"
          target="_blank"
          rel="noreferrer"
        >
          在新分頁打開 PDF ↗
        </a>
      </section>
      <section className="v2-section evidence">
        <Heading
          kicker="EVIDENCE REGISTER"
          title="RESEARCH &amp; EVIDENCE."
          sub="研究原則、團隊假設與待驗證項目。"
        />
        <dl>
          {research.map(([label, kind, description, url]) => (
            <div key={label}>
              <dt>
                <span>{kind}</span>
                {label}
              </dt>
              <dd>
                {description}{" "}
                {url && (
                  <a href={url} target="_blank" rel="noreferrer">
                    來源 ↗
                  </a>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <Lightbox
        open={open}
        onClose={() => setOpen(false)}
        label="REV 02 工程圖冊"
      >
        <iframe
          className="v2-pdf"
          title="REV 02 工程圖冊"
          src="/media/rev02.pdf"
        />
        <a href="/media/rev02.pdf" target="_blank" rel="noreferrer">
          在新分頁打開 PDF ↗
        </a>
      </Lightbox>
    </>
  );
}
export default function Modules({ path, config, go, present, onReady }) {
  const View = views[path] || Appendix,
    [url, label] = next[path];
  return (
    <main className={"module v2-module " + path.slice(1)}>
      <Suspense fallback={<div className="loading">CHUN HING</div>}>
        <View config={config} present={present} />
        <Ready onReady={onReady} />
      </Suspense>
      <footer className="module-footer">
        <span>CHUN HING / SOCIAL SERIES 001</span>
        {reduced() ? (
          <a href={url + location.search} onClick={(e) => go(e, url)}>
            {label} ↗
          </a>
        ) : (
          <Magnet padding={18} magnetStrength={8}>
            <a href={url + location.search} onClick={(e) => go(e, url)}>
              {label} ↗
            </a>
          </Magnet>
        )}
      </footer>
    </main>
  );
}
function Ready({ onReady }) {
  useEffect(() => {
    onReady();
  }, []);
  return null;
}
