# 婚禮兄弟姊妹發報中心

Wedding Crew Broadcast Hub — 私人婚禮專屬公告與手機推送中心。可放喺 Home Lab，用 Docker 運行，再經 Cloudflare Tunnel 對外提供 HTTPS。

## 功能

- Google 登入（Auth.js / NextAuth v5），並以 `ADMIN_EMAILS`、`CREW_EMAILS` 做權限
- 訊息發報中心：置頂、標籤、收到／已讀、管理員可查看邊個已確認
- Web Push（VAPID + `web-push`），無需第三方付費推送服務
- 可安裝 PWA；iPhone 會提示「分享 → 加入主畫面」
- SQLite 資料庫存放喺 Docker volume：`./data:/app/data`

## 角色

| 名單 | 權限 |
| --- | --- |
| `ADMIN_EMAILS` | 閱讀、發佈、編輯、刪除、置頂、發送推送 |
| `CREW_EMAILS` | 閱讀公告、訂閱／取消推送、撳「收到」 |
| 其他 Google 帳號 | 見到「私人婚禮專屬空間 — 此帳號未獲授權」 |

電郵比對不分大小寫。

## 本機準備

1. 複製環境變數：

```bash
cp .env.example .env
```

2. 產生 `AUTH_SECRET`：

```bash
openssl rand -base64 33
```

3. 產生 VAPID 金鑰：

```bash
npx web-push generate-vapid-keys
```

將 Public Key 填入 `NEXT_PUBLIC_VAPID_PUBLIC_KEY`，Private Key 填入 `VAPID_PRIVATE_KEY`。`VAPID_SUBJECT` 用 `mailto:你的電郵`。

4. 本機資料庫路徑（Prisma schema 位於 `prisma/`，相對路徑會由嗰度計）：

```bash
DATABASE_URL="file:../data/wedding.db"
```

Docker 會覆寫為 `file:/app/data/wedding.db`。

## Google Cloud OAuth

1. 打開 [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials
2. 建立 OAuth client ID，類型選 **Web application**
3. Authorized JavaScript origins：
   - `http://localhost:3000`
   - `https://你的 Cloudflare Tunnel 網域`
4. Authorized redirect URIs：
   - `http://localhost:3000/api/auth/callback/google`
   - `https://你的 Cloudflare Tunnel 網域/api/auth/callback/google`
5. 將 Client ID / Secret 填入 `AUTH_GOOGLE_ID`、`AUTH_GOOGLE_SECRET`
6. 正式環境請設定：
   - `AUTH_URL=https://你的 Cloudflare Tunnel 網域`
   - `AUTH_TRUST_HOST=true`

Cloudflare Tunnel 會轉發 `X-Forwarded-Host` / `X-Forwarded-Proto`。Auth.js 已設定 `trustHost: true`，並讀取 `AUTH_URL`。

## 用 Docker 啟動

```bash
docker compose up -d
```

資料庫檔案會寫入 `./data/wedding.db`。更新程式後再執行：

```bash
docker compose up -d --build
```

## 本機開發

```bash
npm install
npx prisma migrate deploy
npm run dev
```

如未有 Google 憑證，可只喺本機開發開啟後門（正式 Docker 環境不會生效）：

```bash
DEV_AUTH_BYPASS=true
```

然後喺登入頁用 `ADMIN_EMAILS` 或 `CREW_EMAILS` 入面嘅電郵登入。**不要**喺 production 設定 `DEV_AUTH_BYPASS`。

## 可選：顯示名稱

```bash
AUTHOR_ALIASES=david@example.com:新郎,cherry@example.com:Cherry
```

如果冇設定別名，系統會將 `David Liu` 顯示為「新郎」，名稱包含 Cherry 就顯示 Cherry，否則用 Google 名稱。

## 注意

- 不要把 `.env`、VAPID private key、OAuth secret 提交到 Git
- iOS Safari 必須先「加入主畫面」，先可以用 Web Push
- Service Worker 檔案位於 `public/sw.js`
