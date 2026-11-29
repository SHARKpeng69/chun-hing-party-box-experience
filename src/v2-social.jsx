import React, { useState } from "react";
import {
  Heading,
  Lightbox,
  Picture,
  useSwipe,
} from "./v2-shared.jsx";
const moments = [
  ["social", "露天燒烤", "使用概念圖。便攜炭爐只適用於准許燒烤的露天場地。"],
  ["scenes/seaside", "海邊聚會", "使用概念圖。日落海岸，享用已煮熟的丸子串。"],
  ["scenes/picnic", "野餐與朋友", "使用概念圖。公園野餐，分享已烹調的食品。"],
  ["scenes/family", "家庭聚會", "使用概念圖。室內使用電烤設備，包裝遠離熱源。"],
  ["scenes/night", "露天朋友小酌", "使用概念圖。露天聚會空間，分享熟食與飲品。"],
];
function Gallery({ config }) {
  const [i, setI] = useState(0),
    [open, setOpen] = useState(false);
  const move = (d) => setI((v) => (v + d + moments.length) % moments.length),
    { handlers, dragged } = useSwipe(move);
  const cards = moments.map(([image, label, text], n) => [
    image,
    config.socialGalleryUrls?.[n],
    label,
    text,
  ]);
  const [image, url, label, text] = cards[i];
  const art = (id, src, name) =>
    src ? (
      <img src={src} alt={name} loading="lazy" />
    ) : id ? (
      <Picture id={id} alt={name} />
    ) : (
      <div className="v2-gallery-concept">
        <span>LOCATION CONCEPT</span>
        <b>{name}</b>
      </div>
    );
  return (
    <section id="social-gallery" data-scene className="v2-section v2-gallery">
      <Heading
        kicker="SOCIAL LIFE / CAMPAIGN STUDIES"
        title="WHERE WE MEET."
        sub="拖動或用方向鍵瀏覽。"
      />
      <div
        className="v2-gallery-stage"
        {...handlers}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            move(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        {cards.map(([id, src, name], n) => {
          const relative = (n - i + cards.length) % cards.length;
          const pos = relative === cards.length - 1 ? 3 : relative > 1 ? 2 : relative;
          return (
            <button
              key={name}
              type="button"
              className={"v2-gallery-card gallery-position-" + pos}
              tabIndex={pos === 0 ? 0 : -1}
              aria-label={name + " ↗"}
              onClick={() => {
                if (dragged.current) return;
                if (pos === 0) setOpen(true);
                else setI(n);
              }}
            >
              {art(id, src, name)}
              <span>{name} ↗</span>
            </button>
          );
        })}
      </div>
      <div className="v2-food-foot">
        <button aria-label="上一張" onClick={() => move(-1)}>
          ←
        </button>
        <span aria-live="polite">
          0{i + 1} / 0{cards.length}　{label}
        </span>
        <button aria-label="下一張" onClick={() => move(1)}>
          →
        </button>
      </div>
      <Lightbox open={open} onClose={() => setOpen(false)} label={label}>
        {art(image, url, label)}
        <p>{text}</p>
      </Lightbox>
      <p className="gallery-note">PRODUCT USE CONCEPTS / 產品使用概念圖</p>
      <h2 className="v2-social-close">有聚會，就有振興。</h2>
    </section>
  );
}
export default function Social({ config, present }) {
  return (
    <>
      <section
        id="social-carry"
        data-scene
        className="feature social-feature v2-carry"
      >
        {config.carryImageUrl ? (
          <img src={config.carryImageUrl} alt="PARTY BOX 街拍" />
        ) : (
          <Picture
            id="social-table"
            alt="概念聚會場景，桌上的 PARTY BOX 包裝"
            loading="eager"
          />
        )}
        <div>
          <p className="kicker">SOCIAL LIFE / CARRY IT</p>
          <h1 tabIndex={-1}>
            A WALKING
            <br />
            ADVERTISEMENT<span>.</span>
          </h1>
          <p className="intro">從出發到見面，包裝可以成為移動的品牌觸點。</p>
          {!config.carryImageUrl && (
            <p className="kicker">聚會概念效果 / CARRY CAMPAIGN 待拍攝</p>
          )}
        </div>
      </section>
      <Gallery config={config} />
    </>
  );
}
