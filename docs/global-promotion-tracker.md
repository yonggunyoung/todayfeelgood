# VaultFile (`https://ddukkit.com/files/`) — 글로벌 홍보·백링크·검색노출 운영 대장 (`ezpzfile.com` 역추적 기반)

> **목표:** `ezpzfile.com`이 실제로 글로벌 백링크·검색 노출·애드센스 트래픽을 확보한 전 채널을 100% 역추적하여 동급 이상으로 선점하고, 해외 고단가(US·EU·JP) 트래픽과 수익(AdSense + Pro Pass + Contextual CPA)이 발생할 때까지 지속 관리한다. (**유튜브 채널·네이버 블로그와 100% 분리 운영**)

---

## 1. 검색엔진 & AI 검색 자동 노출 파이프라인 (2027-01-02 업데이트)

| 채널 | 대상 URL / 수단 | 상태 | 비고 |
| :--- | :--- | :--- | :--- |
| **IndexNow (Bing·Yandex·Naver·DuckDuckGo)** | `node infra/scripts/ping-indexnow.mjs` (**전 페이지 903 URL** + 10개 국어 WebSub Atom RSS) | 배포 직후 자동 실행 (HTTP 200 / 204 확인) | 검증 키 `https://ddukkit.com/d4f8e2a91c6b40739e5a12c8b0f74e31.txt` (HTTP 200) |
| **robots.txt 듀얼 사이트맵 + AI 크롤러 허용** | `https://ddukkit.com/robots.txt` → `/sitemap.xml` & `/files/sitemap.xml` | 자동 배포 반영 | GPTBot·OAI-SearchBot·PerplexityBot·ClaudeBot 허용 |
| **10개 국어 전 도구(56×10)·100개 BOFU 비교(`vs/*`)·`/files/pro/` 100% 현지화 + 40편 장문 필러** | 10개 언어 56종 도구 + 10대 경쟁사 BOFU 비교 100페이지(`Sejda`·`Remove.bg`·`Photoroom`·`jwt.io` 신규 추가) + **40편 장문 권위 필러** (`EN 16 + KO 8 + DE 5 + JA 5 + FR 3 + ZH-TW 3`) | 2027-01-03 Cycle 7 반영 (**863 SSG 페이지**) | 영어 절벽 0% · React Hydration 오류 0건 · 백틱 렌더링 0건 · 고단가 B2B/셀러 전환 극대화 |
| **AI 답변엔진 GEO 매니페스트** | `https://ddukkit.com/files/llms.txt` | 자동 배포 반영 | 56종 도구 + `$29` 평생 요금제 + 40편 장문 필러 + 100 비교페이지 + `vaultfile-mcp v1.2.0` (7도구) |
| **Google Search Console** | `https://ddukkit.com/files/sitemap.xml` (863p) & `/sitemap.xml` | `site:ddukkit.com/files/` 구글 실색인 가속 | `/files/pro/`·Wave 4 4대 도구·4대 신규 `vs/*`·40편 필러 색인 확장 |
| **Google AdSense & Gumroad Pro Pass** | `ca-pub-9828999554814217` (12-26 재심사 대기 · 거절 없음) + Gumroad `$29` 평생 패스 & `$199` 팀 10좌석 팩 라이브 | 실서버 `/api/vaultfile/verify-license` + 73/73 라이브 체크 | 토스 WebView·Pro 사용자 자동 광고 제외 |

---

## 2. `ezpzfile.com` 역추적 고권위 디렉터리 백링크 & 런칭 채널 (14곳)

| 순위 | 플랫폼 | 유형 / DR | 제출 URL / 현황 | 우선 타깃 훅 |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Glama / MCPServers.org / MCP.so / PulseMCP** | MCP 생태계 (DR 55~65) | **✅ Glama LIVE (등급 A 달성!)** (`https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp`, `v1.1.4` 5도구 스키마 검증·Deploy Server 활성화) · **✅ MCPServers.org LIVE** (`wong2` 4.4k★, 구글 색인 진입) · **✅ MCP.so LIVE** · ⬜ PulseMCP (`https://www.pulsemcp.com/submit`, 피클 2단계 위임 완료) | 3/4 MCP 디렉터리 라이브 + Glama **A등급** 승격 완료 |
| 2 | **GitHub Awesome Lists (무가입 PR)** | 오픈소스 (DR 96) | **✅ `TensorBlock/awesome-mcp-servers#12492` MERGED** · **✅ `rohitg00/awesome-claude-code-toolkit#1459` MERGED** · **🟡 `punkpeye/awesome-mcp-servers#25275` (99.8k★) OPEN·CLEAN** · **🟡 `rohitg00/awesome-devops-mcp-servers#622` (1.0k★) OPEN·CLEAN** · **🟡 `YuzeHao2023/Awesome-MCP-Servers#1772` (1.1k★) OPEN·CLEAN** · **🟡 `yzfly/Awesome-MCP-ZH#1967` OPEN·CLEAN** · **🟡 `YSGStudyHards/Awesome-Tools#730` (1.2k★) OPEN·CLEAN** · ⏳ `hesreallyhim/awesome-claude-code` (2027-01-08 자격 도달) | `vaultfile-mcp v1.2.0` (7도구 · Glama A등급) — 14일 누적 클론 **208회(고유 115명)** |
| 3 | **AlternativeTo** | 소프트웨어 대안 (DR 81) | ⬜ `https://alternativeto.net/` (피클/대표님 로그인 제출 대기) | iLovePDF, Smallpdf, Adobe Acrobat, TinyPNG, ezpzfile의 *Zero-Upload Offline Alternative* |
| 4 | **SaaSHub** | SaaS 비교 (DR 74) | ⬜ `https://www.saashub.com/services/submit` | 52 Private Browser Tools + 1-Click Pipeline + AI PII Redactor |
| 5 | **cursor.directory** | MCP 디렉터리 (DR 68) | ⬜ `https://cursor.directory/mcp` | `vaultfile-mcp` (Local PII Redactor, OFX→CSV, SHA-256, SRT Shift) |
| 6 | **Fazier** | 인디 런칭 (DR 54) | ⬜ `https://fazier.com/` | `ezpzfile` 실노출 확인 채널 — 52종 도구 + AI PII + Bank QBO 차별화 |
| 7 | **Twelve Tools** | 도구 디렉터리 (DR 45) | ⬜ `https://twelve.tools/` | `ezpzfile` 실노출 확인 채널 |
| 8 | **Startup Fame** | 런칭 디렉터리 (DR 48) | ⬜ `https://startupfa.me/` | `ezpzfile` 실노출 확인 채널 |
| 9 | **LaunchIgniter / Uneed / DevHunt** | 런칭 보드 | ⬜ `https://launchigniter.com` · `https://www.uneed.best` | 무료 뱃지 & 초기 DR 백링크 |
| 10 | **Hacker News (`Show HN`)** | 테크 바이럴 (DR 91) | ⬜ `https://news.ycombinator.com/submit` | *"Show HN: VaultFile – 52 zero-upload browser file tools (PII scrubber, PDF visual diff, QBO→CSV, pure-JS GIF89a)"* |
| 11 | **Product Hunt** | 글로벌 런칭 (DR 91) | ⬜ `https://www.producthunt.com/posts/new` | *52 private file tools & 1-click pipelines. 0 bytes uploaded.* |
| 12 | **Reddit 4대 서브레딧** | 오가닉 유입 | ⬜ `r/privacy`, `r/InternetIsBeautiful`, `r/ChatGPT`, `r/freelance` | 시차 게시 (하루 1곳, DevTools 오프라인 검증 안내 포함) |
| 13 | **Medium (영문) & Dev.to** | 글로벌 SEO 신디케이션 | ⬜ `/files/guides/` 12편을 canonical link 달아 2차 발행 | *rel=canonical → `https://ddukkit.com/files/guides/...`* |
| 14 | **note.com (일본어) & 해외 무료도구 매체 제보** | 일본·대만·유럽 고단가 트래픽 | ⬜ `note.com` 4편 + `free.com.tw` + `GIGAZINE` + `Caschys` + `Heise` + `Korben` | `ezpzfile` 핵심 일본 유입 채널 복제·강화 + 유럽 DSGVO/RGPD 제보 |

---

## 3. 일본 `note.com` & 영문 `Medium` / `Dev.to` 즉시 복붙용 런칭 원고

### 🇯🇵 일본 `note.com` 즉시 발행 원고 (고단가 일본 트래픽 공략)
- **제목:** `【完全無料・サーバー送信0】PDF100KB圧縮・ChatGPT個人情報マスク・EXIF削除・Diff・JWTなど52種のツールがブラウザ内で完結する「VaultFile」`
- **핵심 본문:**
  > 仕事で使う契約書PDF・銀行明細・iPhone写真を「無料変換サイト」にアップロードするのに不安を感じたことはありませんか？
  > **VaultFile（https://ddukkit.com/files/ja/）** は、登録不要・透かしなし・**サーバーへのアップロード0バイト**で動作する52種類のローカルファイル工房です。
  > - **PDF 100KB/200KB精密圧縮 & 契約書2ファイル視覚Diff比較**
  > - **ChatGPT / Claude貼り付け前の個人情報・APIキー自動マスク**
  > - **オフラインJSON/YAML・JWTデコーダー・テキストDiff・文字数/LLMトークン計算**
  > - **iPhone写真のGPS位置情報(EXIF)を無劣化削除 & MP4→純JS GIF89a変換**
  > ページを開いた後に機内モード（オフライン）にしてもそのまま動くので、機密文書でも安心して使えます。👉 https://ddukkit.com/files/ja/

### 🇺🇸 영문 `Dev.to` / `Medium` 기술 포스트 (Canonical → `https://ddukkit.com/files/guides/client-side-browser-processing-gdpr-hipaa-audit/`)
- **Title:** *Why We Built 52 Zero-Upload Browser File Tools (Pure-JS GIF89a, PDF Visual Diff, Offline JWT/Diff, AI PII Scrubber & Bank QBO Parser) With \$0 Server Compute*
- **Hook:** Open Chrome DevTools → Network → Offline, drop a confidential PDF or photo with GPS EXIF into `https://ddukkit.com/files/`, and watch it finish in <150ms with 0 bytes transmitted.
