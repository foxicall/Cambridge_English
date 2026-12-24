# SpeakUp 家庭方案與 Google Play 發佈清單

**交付範圍**　前 50 項為本輪可在儲存庫及測試環境驗收的工程與設計工作。後 50 項是正式上架和營運前後的工作。打勾代表對應的實作或交付物已具備，商家開通、真機付款及 Google 審核須另外驗收。現時沒有真實訂單。

**排序方式**　用帕累托原則先處理最會影響家庭信任、重複扣款、權益錯發、商店拒審和持續使用的 20 項。再做能獨立驗收的 30 項。這是工程優先序，沒有假設實測轉換率。第 51–90 項中適用的上架關卡都要在對外收款前完成。

## 第一批　最先排除的 20 個風險

| 編號 | 需求與完成條件 | 驗收位置 |
| --- | --- | --- |
| 01 | ☑ 保留免登入、免費開始口說的入口，購買不會阻斷練習 | 首頁、練習頁 |
| 02 | ☑ 家長方案放在設定，考試畫面不顯示方案連結 | Header.tsx |
| 03 | ☑ 月繳與年繳互斥，預設較小的單次付款額，使用者自行確認 | Plans.tsx |
| 04 | ☑ 年繳直接顯示全年總額、貨幣和週期 | Plans.tsx、plan-flows.mjs |
| 05 | ☑ 同幣別才比較十二期月費，折扣無條件捨去，不誇大節省 | offers.ts、plans.test.ts |
| 06 | ☑ 確認前顯示續訂、取消方法，移除程式不代表取消 | 方案頁、確認視窗 |
| 07 | ☑ 付款及帳單管理前須另行確認成年人身分，可返回或關閉。這是防誤按提示 | Review、plan-flows.mjs |
| 08 | ☑ Pages 無商家後端時只顯示示例及今天應付零元，不收卡資料 | 靜態預覽、網路斷言 |
| 09 | ☑ Android 數位內容採原生 Play Billing，購買流程不連到網頁付款 | PlayBilling.java、Play 專用建置 |
| 10 | ☑ 取用商店當地價格，只接受指定月、年基礎方案的循環價格 | Subscription.java、PlayBilling.java |
| 11 | ☑ Play 結帳前再查擁有狀態與價格，檢查後端模式及套件名稱 | PlayVerifier.java、HEAD /api/billing/play |
| 12 | ☑ 透過 Android Publisher subscriptionsv2 驗證權杖、品項、方案、到期日及環境 | playBilling.ts、play-billing.test.ts |
| 13 | ☑ 已驗證的首購由伺服器確認，處理重複確認和並行衝突 | playBilling.ts |
| 14 | ☑ 付款待處理、暫停、過期或驗證錯誤不開通。已取消但仍在付費期內按商店狀態處理 | 訂閱生命週期測試 |
| 15 | ☑ 已購買者可重新向 Play 查證與恢復，提供系統訂閱管理入口 | play.ts、PlayBilling.java |
| 16 | ☑ 網頁採 Stripe 託管訂閱結帳，開放信用卡及符合資格的 Google Pay。此版僅接受測試密鑰 | webBillingStripe.ts、web-billing.test.ts |
| 17 | ☑ 價格 ID 僅由伺服器決定，提交金額不一致即中止 | checkout、catalogue |
| 18 | ☑ 點擊期間鎖定動作，重用未付款的相同結帳單，防止已訂閱者重購 | Plans.tsx、Stripe 冪等測試 |
| 19 | ☑ 只按經核實的付款狀態給予權益，回傳網址與本機旗標不能解鎖 | 狀態 API、plan-flows.mjs |
| 20 | ☑ 會員持續價值為每週三個口說任務，依個別進度及週次更新，保留原有免費功能 | weeklyPlan、Week |

## 第二批　30 項交付與驗收

| 編號 | 需求與完成條件 | 驗收位置 |
| --- | --- | --- |
| 21 | ☑ 六個級別可試看課表，三個任務連到不同的有效試卷 | LevelSelect、plans.test.ts |
| 22 | ☑ 會員按當地週一計算次數與分鐘，支援列印，資料不傳給收款方 | Week、printReport |
| 23 | ☑ 家長介面有繁中與英文及本機語言偏好，練習內容維持英文 | Plans.tsx |
| 24 | ☑ 月年選擇支援鍵盤方向鍵，確認視窗可按 Escape 關閉並還原焦點 | plan-flows.mjs |
| 25 | ☑ 手機到桌面支援 320、390、768、1440 寬度與雙倍文字 | plans.module.css、瀏覽器驗收 |
| 26 | ☑ 沿用高對比及減少動態效果，提供可見焦點和讀屏狀態 | globals.css、方案樣式、axe 檢查 |
| 27 | ☑ 支援取消、查詢中、待確認、逾期及離線失敗的復原路徑 | 方案狀態與重試按鈕 |
| 28 | ☑ 網頁可開啟原顧客的 Stripe 帳單入口管理訂閱 | portal、web-billing.test.ts |
| 29 | ☑ 付款工作階段由有時限的簽名 HttpOnly、Secure、SameSite cookie 綁定 | webBilling.ts |
| 30 | ☑ 網頁寫入檢查請求來源、固定回跳及限定 Stripe 主機 | webBilling.ts、web.ts |
| 31 | ☑ Webhook 驗原始內容簽名、時效及測試環境，重新查詢供應商狀態 | webhook、reconcile |
| 32 | ☑ 付款路由限制資料大小、驗證欄位，錯誤不回送憑證或購買權杖 | 兩組 API 測試 |
| 33 | ☑ Play 權杖留在原生程式和驗證服務之間，JS 只取得狀態與到期日等必要欄位 | PlayVerifier.java、play.ts |
| 34 | ☑ 商家密鑰、上傳金鑰、憑證檔、打包產物有隔離與忽略規則 | .env.example、.gitignore |
| 35 | ☑ 提供 Android 專用網頁建置，移除教育工作區、瀏覽器辨識和網站更新提示 | npm run build:play |
| 36 | ☑ Android 專案設定應用程式 ID、版本、最低 API 26 及目標 API 36 | android/app/build.gradle |
| 37 | ☑ 本機 HTTPS 資源載入，限制非信任來源、外站導向與跨來源橋接 | MainActivity.java |
| 38 | ☑ Android 麥克風按需詢問，無麥克風仍可使用文字練習 | Manifest、WebChromeClient |
| 39 | ☑ Android 排除廣告識別碼及定位權限，停用明文 HTTP 和自動備份 | AndroidManifest.xml |
| 40 | ☑ Android 支援返回、系統列留白、離開時停止錄音 | MainActivity.java |
| 41 | ☑ Android 可經系統檔案選擇器匯入與另存進度 | store.tsx、MainActivity.java |
| 42 | ☑ 系統列印接上評分報告，避免依賴 WebView 的視窗列印 | device.ts、Report.tsx |
| 43 | ☑ 語音包使用 install-time 配送，辨識模型隨應用程式安裝 | android/voicepack、verify_bundle.py |
| 44 | ☑ 建立無正式金鑰的 Android 產出流程、套件完整性及基礎模組大小檢查 | android.yml、verify_bundle.py |
| 45 | ☑ 提供公開 HTML 隱私說明草案，涵蓋錄音、資料刪除與訂閱取消 | public/privacy.html |
| 46 | ☑ 整理英式英文及繁體中文商店標題、簡介、長說明及獨立聲明 | store/en-GB、store/zh-Hant |
| 47 | ☑ 準備 512 × 512 圖示及 1024 × 500 商店主視覺 | public/speakup-512.png、feature-graphic.png |
| 48 | ☑ 擷取四張 1080 × 1920 真實網頁介面圖，附替代文字，交由裝置實拍複核 | store/en-GB |
| 49 | ☑ 加入付款單元及瀏覽器測試，涵蓋模擬訂單、錯誤、跨級課表和無密鑰預覽 | tests/*billing*.test.ts、plans.test.ts、plan-flows.mjs |
| 50 | ☑ 寫出安裝、測試、停收、申報及發佈操作指引，列明供應商驗收界線 | README、android/README、下方清單 |

## 第三批　商家、帳號及法規

| 編號 | 尚待執行 | 驗收依據 |
| --- | --- | --- |
| 51 | □ 確認經營者身分、開發者帳號類別及驗證狀態 | Play Console 帳號已核實 |
| 52 | □ 核准不可隨意更換的套件名稱、品牌及首發區域 | 經營者紀錄與 Console 一致 |
| 53 | □ 確認商業登記、收款銀行、幣別及適用稅務 | Google Payments 驗證 |
| 54 | □ 設定商店客服信箱及私密求助途徑 | 測試收到客服信 |
| 55 | □ 確認兒童、青少年及成人的目標年齡 | Console 受眾與實際內容相符 |
| 56 | □ 依市場審查兒童資料、家長告知與同意流程 | 逐地區審查紀錄 |
| 57 | □ 人工檢查所有 SDK 資料流及兒童服務適用性 | 軟體清單與封包實測 |
| 58 | □ 依實際資料流程完成 Data safety 表格 | 比對網域、用途、留存及刪除 |
| 59 | □ 補全隱私文件營運身分、私密聯絡與合法留存期 | 公開 HTTPS 連結、無登入或地區限制 |
| 60 | □ 審核訂閱條款、取消生效日、退款與稅項文字 | 目標市場語言覆核 |
| 61 | □ 完成內容分級、廣告聲明及應用存取說明 | IARC 與 Console 項目完成 |
| 62 | □ 核實插畫、語音包、字型、語音模型、商標及第三方授權 | 授權清冊及必要聲明 |
| 63 | □ 領取並離線備份上傳金鑰，啟用 Play App Signing | 受控測試簽署與復原演練 |
| 64 | □ 檢查簽署後 AAB 的套件、版本和檔案配置 | bundletool 與 Play Console |
| 65 | □ 在上傳當日重新確認目標 SDK、帳戶及 Billing 期限 | 官方政策與上傳檢查 |

## 第四批　實際商品及付款驗證

| 編號 | 尚待執行 | 驗收依據 |
| --- | --- | --- |
| 66 | □ 確定正式月價、年價、幣別及各市場含稅總額 | 核准價目表 |
| 67 | □ 建立兩個 Play 訂閱商品和對應月、年基礎方案 | 指定國家均能讀取商品 |
| 68 | □ 部署正式 HTTPS 後端，區隔測試與正式密鑰 | 憑證輪替及環境隔離演練 |
| 69 | □ 設定 Play Developer API 服務帳號最小權限 | 實際測試訂單可查詢及確認 |
| 70 | □ 設定入口限流、監控及日誌遮罩 | 不記錄購買憑證或兒童資料 |
| 71 | □ 建立可復原的家長帳戶與付費權益持久化 | 換機、清除 cookie 後仍能復原 |
| 72 | □ 建立訂單與帳戶唯一關聯、防跨帳戶重放 | 相同訂單不能被另一人認領 |
| 73 | □ 接收並驗證 Google 即時開發人員通知 | Pub/Sub 測試通知與重播 |
| 74 | □ 建立訂單確認失敗重試與超時告警 | 模擬平台中斷與補償成功 |
| 75 | □ 以授權測試員驗證 Play 月訂、年訂及取消流程 | Play 測試卡訂單與確認狀態 |
| 76 | □ 測試家庭購買核准、拒絕、待付及回前景 | 不發生重複扣款或錯誤解鎖 |
| 77 | □ 測試續期、寬限期、保留、暫停及恢復 | 加速訂閱生命週期紀錄 |
| 78 | □ 測試退款、撤銷、換機及重裝復原 | 實際權益與商店一致 |
| 79 | □ 核准 Stripe 商家及可用地區，開通卡片與 Google Pay | Stripe 控制台與商家審核 |
| 80 | □ 設好 Stripe 測試商品、入口、事件目的地及稅務 | 真實沙盒會話及簽名送達 |
| 81 | □ 在符合資格的手機驗收 Google Pay | 錢包可用與不可用各一次 |
| 82 | □ 驗收測試信用卡、3DS、拒付、重試與取消 | 不留重複訂單 |
| 83 | □ 建立網頁付款事件持久化、亂序與對帳修復 | 重複事件及日結測試 |
| 84 | □ 安全審查後另行開通正式 Stripe 模式 | 正式密鑰隔離及受控驗收 |
| 85 | □ 驗證停賣、退款和訂閱客服流程 | 停售後舊會員仍能取消 |

## 第五批　上線與維護

| 編號 | 尚待執行 | 驗收依據 |
| --- | --- | --- |
| 86 | □ Play 內部測試驗證真實下載大小、語音資源包、離線及低儲存 | 低階手機與平板 |
| 87 | □ Android 麥克風、藍牙、來電、權限拒絕及背景真機測試 | 實體手機及不同 WebView |
| 88 | □ TalkBack、字體縮放、分割畫面及真機列印與檔案還原 | 多語操作錄影 |
| 89 | □ 以最終 Android 版本複核商店畫面並補足平板及本地化素材 | 目標裝置截圖與預發布報告 |
| 90 | □ 適用時完成新個人帳戶封閉測試要求並申請正式權限 | 目前至少 12 位測試者連續 14 天，依 Console 為準 |
| 91 | □ 邀請家長及學習者在監督下測試練習與付款理解 | 能說出金額、週期與退出方式 |
| 92 | □ 核實所有未完成的發佈條件，向 Play 提交審核 | 正式送審紀錄 |
| 93 | □ 規劃首發市場及分批更新、停止與回復程序 | 發行與撤回負責人確認 |
| 94 | □ 首週每日檢視 Android Vitals 及付款失敗 | 當機、無回應、訂單異常清單 |
| 95 | □ 對帳平台費用、稅款與退款 | 各平台結算核對 |
| 96 | □ 定期演練密鑰輪替和事件通知恢復 | 實際演練報告 |
| 97 | □ 以合規且彙總的資料評估續訂與取消原因 | 不紀錄兒童語音或廣告識別碼 |
| 98 | □ 驗證家庭課表持續價值 | 家長能找到下一週任務和改善重點 |
| 99 | □ 每次更新重新檢查 6 級教材、資料安全與商店申報 | 發佈檢查紀錄 |
| 100 | □ 每季重排最有影響的 20 項 | 根據家長回饋、政策與實際故障排序 |

## 官方核對入口

- [Google Play 付款政策](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en) · [訂閱政策](https://support.google.com/googleplay/android-developer/answer/9900533?hl=en) · [家庭政策](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en)
- [目標 API](https://developer.android.com/google/play/requirements/target-sdk) · [Billing Library 期限](https://developer.android.com/google/play/billing/deprecation-faq) · [訂閱狀態](https://developer.android.com/google/play/billing/lifecycle/subscriptions)
- [商店圖像規格](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en) · [新個人帳戶測試要求](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
- [Stripe 託管付款](https://docs.stripe.com/payments/checkout) · [Google Pay](https://docs.stripe.com/payments/google-pay) · [訂閱管理](https://docs.stripe.com/customer-management)
