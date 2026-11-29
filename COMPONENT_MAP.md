# Components

| 元件 | 版本與官方來源 | 實際用途／差異 | 授權及性能 |
|---|---|---|---|
| Magnet | React Bits JS-CSS registry，2026-11-29 取得。https://reactbits.dev/r/Magnet-JS-CSS.json | 模組下一站連結；公開 API 用於吸附距離與強度。 | 加入 React 匯入以配合 Vite；低動態模式跳過。授權見 REACT_BITS_LICENSE.txt。 |
| Scroll Reveal | React Bits JS-CSS registry，2026-11-29 取得。https://reactbits.dev/r/ScrollReveal-JS-CSS.json | Get It 的物流說明逐字淡入。停用模糊與旋轉。 | 加入 React 匯入以配合 Vite；GSAP / ScrollTrigger；低動態版直接顯示原文。 |
| Viewer | three 0.181.1，GLTFLoader、OrbitControls、RoomEnvironment、Draco、Meshopt | 保留原模型材質，包圍盒定標，共用一個主 WebGL 畫布。 | MIT；按需載入，卸載釋放 GPU 資源。 |
| GSAP ScrollTrigger | GSAP 3.13.0 | 首頁圖層可逆視差及三層黏性圖片卡，模組卸載回收。 | GSAP standard license。 |
| 圓形路由轉場 | GSAP 與 CSS clip-path | 來源圓擴張，Exit 從保留的入口位置反向收縮。 | 低動態立即切換。 |
| 點陣／吊牌／畫廊 | Canvas 2D、CSS 3D 及原生橫向捲動 | 自有品牌資產和輪廓。正式吊牌缺件時使用紙質示意。 | 點陣在形態切換完即停止，畫廊可鍵盤操作。 |

## V2 scene components

| Component | Source | Integration |
|---|---|---|
| GlareHover JS-CSS | [React Bits registry](https://reactbits.dev/r/GlareHover-JS-CSS.json) | Icon Silver uses a restrained highlight over the existing pack render in the revealed shelf concept. Vendor copy imports React for Vite. |
| Lanyard JS-CSS | [React Bits registry](https://reactbits.dev/r/Lanyard-JS-CSS.json) | Opt-in WebGL physics, pointer drag/release and tap flip. Matte square paper adaptation removes the metallic clasp, uses a dark cord and neutral concept artwork. The lightweight paper interaction is the default and supports keyboard. Both accept the final art URL. The physical connector placement is a visual approximation. |
| Scroll Reveal and Magnet | Existing React Bits source | Reused for evolution text and module links. |
| GSAP / ScrollTrigger | Existing 3.13.0 dependency | Sticky reversible scroll chapters and commercial assembly timeline. On leaving the assembly scene or tab, playback pauses. Native scene section layout is retained for reduced motion. |
| Canvas 2D | [Kindred Dot Hands](https://uidiscovery.com/motionsites/kindred-dots-hero) as interaction reference | Samples an existing food image and interpolates ordered masks between the outline, one disc and a symmetric four dot mark. Rendering is event driven and pauses outside the viewport. |
| Image stages and food carousel | [Soda Bottles](https://uidiscovery.com/motionsites/soda-bottles), [Protein Bars](https://uidiscovery.com/motionsites/protein-bars) | Shared scroll stages run from REV 02 imagery. CSS perspective, pointer release, and button/keyboard links provide food pack selection. No undocumented articulated model. |
| Editorial spatial gallery | [Print Gallery](https://uidiscovery.com/motionsites/print-gallery) | CSS perspective and background/foreground cards with a native modal. Mouse/touch/keyboard navigation and project visuals. |
| Decision path | HTML/SVG with local CSS | Four planned decision stages. Geometry depicts direction, never numerical performance. |
| Existing model viewer | [Sky Cookie repo](https://github.com/vikod3/cookies_3d_ui) as interaction reference, existing Three.js viewer | Original home path retained and viewer reused conditionally in Grab & Go. No template assets copied. |

React Bits licensed files follow the included upstream licence. No Pro components are required.

## Final visual update

B&C uses the supplied full white-background bag reference in a contain layout. THE TAG uses the approved complete 16:9 presentation visual by default. The archived Lanyard implementation remains available in source, but its old schematic is not shown on THE TAG. Presentation routing, Canvas circle/cube morph and other modules remain intact.

CampaignFilm (`src/campaign-film.jsx` and CSS) uses native video/Fullscreen API, full Blob prefetch and a viewport fallback. It pauses the existing GSAP timeline and CSS animation during playback, and restores scroll, focus and prior presentation fullscreen on close.
