# VaultFile (`https://ddukkit.com/files/`) — 글로벌 홍보·백링크·검색노출 운영 대장 (`ezpzfile.com` 역추적 기반)

> **목표:** `ezpzfile.com`이 실제로 글로벌 백링크·검색 노출·애드센스 트래픽을 확보한 전 채널을 100% 역추적하여 동급 이상으로 선점하고, 해외 고단가(US·EU·JP) 트래픽과 수익(AdSense + Pro Pass + Contextual CPA)이 발생할 때까지 지속 관리한다.

---

## 1. 검색엔진 & AI 검색 자동 노출 파이프라인

| 채널 | 대상 URL / 수단 | 상태 | 비고 |
| :--- | :--- | :--- | :--- |
| **IndexNow (Bing·Yandex·Naver·DuckDuckGo)** | `node infra/promo/run-website-promo.mjs --live-ping` (377 URL + 10개 국어 WebSub Atom RSS) | 배포 직후 자동 실행 (HTTP 200 / 204 확인) | 검증 키 `/files/d4f8e2a91c6b40739e5a12c8b0f74e31.txt` |
| **robots.txt 듀얼 사이트맵 + AI 크롤러 허용** | `https://ddukkit.com/robots.txt` → `/sitemap.xml` & `/files/sitemap.xml` | 자동 배포 반영 | GPTBot·OAI-SearchBot·PerplexityBot·ClaudeBot 허용 |
| **AI 답변엔진 GEO 매니페스트** | `https://ddukkit.com/files/llms.txt` | 자동 배포 반영 | 52종 도구 + 12편 가이드 + 60 비교페이지 + MCP 서버 구조화 |
| **Google Search Console** | `https://ddukkit.com/files/sitemap.xml` (733p) & `/sitemap.xml` 제출 완료 (2026-12-26) | `site:ddukkit.com/files/` 52종 색인 진입 확인 (2026-12-28) | 루트 `ddukkit.com/sitemap.xml`에도 52종·`/files/mcp/`·`/files/global-hub/` 통합 |
| **Google AdSense & Gumroad Pro Pass** | `ca-pub-9828999554814217` (재심사 대기) + Gumroad `$29` 평생 패스 라이브 | 실서버 `/api/vaultfile/verify-license` 검증 완료 | 토스 WebView·Pro 사용자 자동 광고 제외 |

---

## 2. `ezpzfile.com` 역추적 고권위 디렉터리 백링크 & 런칭 채널 (14곳)

| 순위 | 플랫폼 | 유형 / DR | 제출 URL | 우선 타깃 훅 |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **AlternativeTo** | 소프트웨어 대안 (DR 81) | `https://alternativeto.net/` | iLovePDF, Smallpdf, Adobe Acrobat, ezpzfile, CloudConvert의 *Zero-Upload Offline Alternative* |
| 2 | **SaaSHub** | SaaS 비교 (DR 74) | `https://www.saashub.com/services/submit` | 48 Private Browser Tools + 1-Click Pipeline + AI PII Redactor |
| 3 | **cursor.directory** | MCP 디렉터리 (DR 68) | `https://cursor.directory/mcp` | `vaultfile-mcp` (Local PII Redactor, OFX→CSV, SHA-256, SRT Shift) |
| 4 | **Smithery / PulseMCP / Glama / MCP.so** | MCP 생태계 (DR 55~65) | `https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp` (**LIVE**) · `https://mcpservers.org/submit` · `https://www.pulsemcp.com/submit` · `https://mcp.so/submit` | Glama 등재 완료(2026-12-28) + `punkpeye/awesome-mcp-servers`(99.6k★) PR 제출 완료 |
| 5 | **Fazier** | 인디 런칭 (DR 54) | `https://fazier.com/` | `ezpzfile` 실노출 확인 채널 — 48종 도구 + AI PII + Bank QBO 차별화 |
| 6 | **Twelve Tools** | 도구 디렉터리 (DR 45) | `https://twelve.tools/` | `ezpzfile` 실노출 확인 채널 |
| 7 | **Startup Fame** | 런칭 디렉터리 (DR 48) | `https://startupfa.me/` | `ezpzfile` 실노출 확인 채널 |
| 8 | **LaunchIgniter / Uneed / DevHunt** | 런칭 보드 | `https://launchigniter.com` · `https://www.uneed.best` | 무료 뱃지 & 초기 DR 백링크 |
| 9 | **GitHub Awesome Lists (무가입 PR)** | 오픈소스 (DR 96) | `TensorBlock#12492`(MERGED) · `rohitg00#1459`(OPEN·CLEAN) · `yzfly#1967`(OPEN·CLEAN) · `ripienaar/free-for-dev`(146k★) · `pluja/awesome-privacy`(20k★) · `hesreallyhim/awesome-claude-code`(2027-01-08 자격 도달) | `vaultfile-mcp v1.1.3` — 14일 누적 클론 105회(고유 62명)·일본 `qiita.com` 유입 확인 |
| 10 | **Hacker News (`Show HN`)** | 테크 바이럴 (DR 91) | `https://news.ycombinator.com/submit` | *"Show HN: VaultFile – 48 zero-upload browser file tools (PII scrubber, PDF visual diff, QBO→CSV, pure-JS GIF89a)"* |
| 11 | **Product Hunt** | 글로벌 런칭 (DR 91) | `https://www.producthunt.com/posts/new` | *48 private file tools & 1-click pipelines. 0 bytes uploaded.* |
| 12 | **Reddit 4대 서브레딧** | 오가닉 유입 | `r/privacy`, `r/InternetIsBeautiful`, `r/ChatGPT`, `r/freelance` | 시차 게시 (하루 1곳, DevTools 오프라인 검증 gif 첨부) |
| 13 | **Medium (영문) & Dev.to** | 글로벌 SEO 신디케이션 | `/files/guides/` 12편을 canonical link 달아 2차 발행 | *rel=canonical → `https://ddukkit.com/files/guides/...`* |
| 14 | **note.com (일본어) & YouTube Shorts** | 일본 Tier-1 RPM + 쇼츠 | `ezpzfile` 핵심 일본 유입 채널 복제·강화 | 일본어 `/files/ja/` 48종 도구 소개 + 20초 무편집 로컬 변환 쇼츠 |

---

## 3. 일본 `note.com` & 영문 `Medium` / `Dev.to` 즉시 복붙용 런칭 원고

### 🇯🇵 일본 `note.com` 즉시 발행 원고 (고단가 일본 트래픽 공략)
- **제목:** `【完全無料・サーバー送信0】PDF100KB圧縮・ChatGPT個人情報マスク・EXIF削除など48種のツールがブラウザ内で完結する「VaultFile」`
- **핵심 본문:**
  > 仕事で使う契約書PDF・銀行明細・iPhone写真を「無料変換サイト」にアップロードするのに不安を感じたことはありませんか？
  > **VaultFile（https://ddukkit.com/files/ja/）** は、登録不要・透かしなし・**サーバーへのアップロード0バイト**で動作する48種類のローカルファイル工房です。
  > - **PDF 100KB/200KB精密圧縮 & 契約書2ファイル視覚Diff比較**
  > - **ChatGPT / Claude貼り付け前の個人情報・APIキー自動マスク**
  > - **iPhone写真のGPS位置情報(EXIF)を無劣化削除**
  > - **MP4動画を待機時間なしでGIF変換 & 音声無音カット**
  > ページを開いた後に機内モード（オフライン）にしてもそのまま動くので、機密文書でも安心して使えます。👉 https://ddukkit.com/files/ja/

### 🇺🇸 영문 `Dev.to` / `Medium` 기술 포스트 (Canonical → `https://ddukkit.com/files/guides/client-side-browser-processing-gdpr-hipaa-audit/`)
- **Title:** *Why We Built 48 Zero-Upload Browser File Tools (Pure-JS GIF89a, PDF Visual Diff, AI PII Scrubber & Bank QBO Parser) With \$0 Server Compute*
- **Hook:** Open Chrome DevTools → Network → Offline, drop a confidential PDF or photo with GPS EXIF into `https://ddukkit.com/files/`, and watch it finish in <150ms with 0 bytes transmitted.
