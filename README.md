# CHUN HING PARTY BOX. — SOCIAL SERIES / 001

獨立的 React / Vite 產品網站。內容以 REV 02 為基線。原 Pitch 專案及原始產品素材保持在原位置。

## 本地與生產建置

需要 Node.js 22.12+。執行 `npm ci`、`npm run dev`，打開 Vite 印出的網址。`npm run build` 產生 `dist/`，`npm run preview` 對該建置提供本地預覽。網站須由 HTTP 服務運行。

直接路由為 `/`、`/icon`、`/unbox`、`/social`、`/get-it`、`/appendix`。公開視覺圖冊位於 `/media/rev02.pdf`，完整內部36頁報告不隨公開版本發佈。

## 產品資產設定

編輯 `public/config.json` 後重新建置。可使用本站路徑或可信任的 HTTPS 資產網址。

- `modelUrl` 指向正式 GLB／GLTF。原始檔另行保存。GLTF 的相對貼圖和 buffer 須保持目錄結構。跨域資產需 CORS。Draco 與 Meshopt 解碼已配置。用 `modelYawDegrees` 校正正面朝向。首次接入後應重新檢查中心點、材質、包裝文字及所有視口。
- `campaignFilmUrl` 使用可由瀏覽器解碼的版本，例如 H.264/AAC MP4。填寫後顯示原生播放器及重播按鈕。播放器由觀眾開始播放。
- `tagArtworkUrl` 使用確認的吊牌正面圖稿。THE TAG 預設使用使用者提供的最新完整16:9 Tag主視覺；此設定保留給其他品牌應用示範。
- `plannerUrl` 使用正式 AI Party Planner 網址。空白時只顯示其規劃狀態。
- GLB 未設定或載入失敗時，首頁使用現有產品效果圖。未提供零件模型或實際開箱序列時，開箱使用 REV 02 的可逆六步和三層滾動展示。程式不產生替代箱體模型。

## Presentation Mode

頁首按 **Present**。方向鍵向前／向後。**Esc** 退出 360° 或返回首頁。**F** 切換全螢幕。**R** 重置並重播當前場景。**Space** 在可見影片上播放／暫停，其他時候往下一場景。焦點位於標準按鈕、連結、影片或表單時保留原生操作；底部目錄可以直接跳往任一畫面。

## Cloudflare Pages

使用 Node 22，建置指令 `npm ci && npm run build`，產物目錄 `dist`。亦可在專案內登入 Cloudflare 後執行 `npx wrangler pages deploy dist --project-name <專案名>`。確認路由重新整理回傳 200，媒體類型正確，影片可分段載入。公開版已移除內部成本、BOM及供應商頁；公開附錄僅包含8頁產品視覺。

模型或影片超出 Pages 單檔限制時，可用有相應存取控制的 R2 或其他授權媒體主機，提供 HTTPS、正確 MIME、CORS 和 Range 支援。別把登入資料放入前端設定。

## 嵌入現有 Pitch

1. 在本站 `config.json` 設定 `pitchOrigin` 為家長頁的完整 origin（協定、主機與必要的埠），以及可選的 `pitchReturnUrl`。用 `?embed=1` 開啟網站。
2. 公開展示設定允許 HTTPS 母頁及本機 Pitch 測試嵌入，可在 `public/_headers` 收窄為指定 origin。跨域換成可被 Pitch 觀眾存取的已授權版本。
3. 在 Pitch 自己的相應項目處使用以下 iframe 和監聽。既有 Pitch 專案未改動。

```html
<iframe id="party-box" title="CHUN HING PARTY BOX"
  src="https://party.example/?embed=1" allow="fullscreen" allowfullscreen></iframe>
<script>
  const frame = document.querySelector('#party-box');
  const partyOrigin = new URL(frame.src).origin;
  window.addEventListener('message', (event) => {
    if (event.origin !== partyOrigin || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'chun-hing:party-box-exit') {
      // 用 Pitch 既有的關閉方法恢復原投影片。
      frame.hidden = true;
    }
  });
</script>
```

未配置父頁 origin 時，Exit 可使用配置的返回網址或同 origin 的來源頁；兩者都欠缺時會回到本頁首頁。iframe 內先退出子場景，再次 Exit 才返回 Pitch。

## V2 場景與既有 Pitch

按 **PRESENT** 後可從「簡報場景」直接跳到 18 個場景。演講重點組按品牌案例、顏色、攜帶、工程、渠道、合箱和試銷排列。場景有可分享的雜湊網址，例如 `/get-it#get-assembly`。左右方向鍵切換網站模組，**Space** 或底部 **→** 先推進支援手動控制的當前場景，再到下一幕。**P** 暫停合箱或影片，**R** 重播當前場景，**F** 需瀏覽器或 iframe 授權全屏，**Esc** 退出場景。已聚焦的文字輸入、原生控制與對話框保留自己的按鍵行為。

對同一來源或已批准跨域部署，可使用配套腳本更新現有 Pitch 的一個章節：

```sh
node integration/pitch-party-box.mjs /path/to/pitch/outputs/content-config.js https://party.example/
```

腳本先備份，僅設定 `party-box` 章節的網站入口。先把 Party Box 的 `pitchOrigin` 與部署響應 `frame-ancestors` 設為已確認的 Pitch 來源，並驗證其觀眾能在 iframe 中存取該站。V2 沿用 `chun-hing:party-box-exit`，並向同一個指定來源發送既有 Pitch 接收的 `{type:'chun-hing:close',editing:false}`。Pitch 會驗證 sender window 和 origin。預設 Private Sites 登入可能不適合嵌入其他來源，正式展示前需按實際域名和登入模式驗證。原 Pitch 專案保持原樣，整段操作使用其原始檔案的本地可回復副本驗證。

## Final public archive

Version tag: `v3.0-final-presentation`. Public repository starts from an audited final snapshot; earlier private history is intentionally excluded. Desktop presentation targets: 1920×1080, 1440×900 and 1280×720. No mobile QA is required for this release.
