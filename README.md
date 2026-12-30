# 뚝딱 · ddukkit

손글씨로 내 글꼴을 만들고, 사진 속 반려동물을 픽셀 친구로 만나 보세요. **앱과 게임 15종**을 기기와 용도에 맞춰 고를 수 있습니다.

[한국어](https://ddukkit.com/discover/ko.html) · [English](https://ddukkit.com/discover/en.html) · [日本語](https://ddukkit.com/discover/ja.html) · [Deutsch](https://ddukkit.com/discover/de.html) · [Português do Brasil](https://ddukkit.com/discover/pt-br.html)

**[무료 오프라인 앱 4종 받기 · ZIP](https://github.com/yonggunyoung/todayfeelgood/releases/download/ddukkit-offline-v1.1.0/ddukkit-pocket-v1.1.0.zip)** · [개별 다운로드와 업데이트 안내](https://github.com/yonggunyoung/todayfeelgood/releases/tag/ddukkit-offline-v1.1.0)

냉비서, 글꾸미, 광클대전 연습 모드, 오늘 기분을 설치 없이 쓸 수 있습니다. 새 폴더에 압축을 풀고 `index.html`을 연 다음 **저장한 앱 열기**를 누르세요. 다른 11종을 열려면 인터넷 연결이 필요합니다.

**[파일금고 · VaultFile 도구 52종](https://ddukkit.com/files/ko/)** · [PDF 합치기](https://ddukkit.com/files/ko/merge-pdf/)와 [사진 압축](https://ddukkit.com/files/ko/compress-image/)을 파일 업로드 없이 브라우저에서 처리하세요.

**English** · [Explore 15 apps and games](https://ddukkit.com/discover/en.html) or [open 52 browser tools](https://ddukkit.com/files/). For the four offline apps, unzip the pack above, open `en.html` and choose **Open offline**.

---

# 🧊 냉비서 — 내 냉장고 비서

**영수증 한 장으로 냉장고를 등록하고, 내 목표에 맞는 "오늘 뭐 해먹지"를 추천받고, 요리 완료 한 번이면 재고가 알아서 줄어드는 앱.**

빌드 과정이 없는 정적 웹앱(PWA)이라 어떤 정적 호스팅에든 올리면 바로 동작하고, 휴대폰에서는 홈 화면에 설치해 앱처럼 쓸 수 있습니다. 같은 동기화 코드를 입력한 기기끼리는 냉장고가 실시간으로 연동됩니다 (가족 공유 포함).

> 제품 기획 전체(0→100 설계)는 [`docs/`](./docs/00-overview.md) 폴더에 있습니다.
> (이전 프로토타입 코드는 git 히스토리에 보존되어 있습니다.)

## 주요 기능

| 기능 | 설명 | 비용 |
|---|---|---|
| 🧊 **냉장고 선반 뷰** | 냉장/냉동/실온 선반에 재료가 타일로 한눈에 — 임박 신호등 점, 내 사진(실사) 첨부 가능 | 무료 |
| 📷 **AI 입고 스캔** | 영수증/장본 사진 1장 → 품목·수량 자동 인식 → 일괄 등록 | 본인 Claude API 키 (장당 수~수십 원) |
| ➕ **빠른 추가** | 재료 78종 사전에서 검색 후 탭 — 소비기한·보관위치 자동 | 무료 |
| 🍳 **모드별 추천** | 기본/💪운동/🪙자린고비/🥢반찬/🤰산모(주의재료 차단) — 내 냉장고 기준 정렬, 레시피 59종 내장 | 무료 |
| ⭐ **나만의 모드 제작** | 추천 기준(단백질·임박·지출0원), 선호 태그, 제외 재료를 직접 설계 — 공유 코드로 친구에게 전달 | 무료 |
| 📒 **내 레시피·유튜브 저장** | 유튜브 링크 붙여넣기 → 실사 썸네일·영상 자동 연결, 내 재고와 자동 매칭 · ❤️ 찜 | 무료 |
| 🤖 **빠른 레시피 보기** | 영상을 안 봐도 AI가 영상 설명란·웹을 읽어 재료와 순서를 자동 정리 → 확인 후 저장 | 본인 Claude API 키 (웹 도구 사용으로 사진 스캔보다 토큰 소모 큼) |
| 🍽️ **인분 환산** | 레시피 상세에서 1~4인분 선택 → 재료량 실시간 환산, 차감에도 그대로 반영 | 무료 |
| 🧾 **요리 완료 원탭 차감** | 인분 수만 고르면 전표 스타일로 재고 자동 차감 (양념은 차감 안 함) | 무료 |
| 🍱 **잔반 관리** | 남은 음식 3초 등록 → D-day 타이머 → 홈 최상단 "먼저 먹기" · 임박 재료 "활용 →" 아이디어 | 무료 |
| 🧺 **장보기 연결** | 다 떨어진 재료 자동 담기 → 쿠팡 검색 원탭 → 산 것들 원탭 재입고 | 무료 |
| 💰 **절약 장부** | 임박 재료 소진·잔반 해결로 "아낀 돈", 폐기로 "버린 돈" 집계 | 무료 |
| 📤 **공유 코드** | 레시피·모드를 코드(NB1.…)로 카톡 등에서 주고받기 — 커뮤니티의 1단계 | 무료 |
| 🔄 **기기 연동** | 동기화 코드 하나로 폰↔PC↔가족 냉장고 공유 (본인 Firebase 무료 티어) | 무료 |

## 바로 띄우기 (GitHub Pages — 5분)

1. 이 브랜치를 `main`에 병합
2. GitHub 저장소 → **Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`** 선택
3. 1~2분 후 발급되는 주소로 접속: `https://yonggunyoung.github.io/todayfeelgood/`

다른 정적 호스팅(Vercel, Netlify, Cloudflare Pages)도 저장소 연결만 하면 끝납니다 (빌드 명령 없음, 출력 디렉터리 = 루트).

## 뚝딱 사이트에 연결하기

발급된 주소를 뚝딱 사이트에 연결하는 방법은 두 가지입니다.

**① 링크/버튼 연결 (권장)** — 메뉴나 버튼의 링크 주소로 위 URL을 넣으면 끝.

**② 페이지 안에 임베드** — HTML 삽입(임베드) 위젯에 아래 코드를 붙여넣기:

```html
<iframe src="https://yonggunyoung.github.io/todayfeelgood/"
        style="width:100%;max-width:480px;height:780px;border:1.5px solid #20312a;border-radius:18px"
        title="냉비서"></iframe>
```

모바일 사용자는 앱 화면 그대로, 데스크톱 사용자는 사이트 본문 속 위젯으로 쓰게 됩니다.

## 휴대폰에 "앱"으로 설치 (PWA)

- **Android (Chrome)**: 사이트 접속 → 메뉴 ⋮ → **홈 화면에 추가/앱 설치**
- **iPhone (Safari)**: 공유 버튼 → **홈 화면에 추가**

설치하면 전체화면 단독 앱으로 실행되고, 앱 셸이 캐시되어 오프라인에서도 냉장고를 확인할 수 있습니다. (스토어 배포가 필요해지면 같은 코드를 Capacitor로 감싸는 경로를 권장 — `docs/04-tech-architecture.md` 참고)

## 기기 연동·가족 공유 설정 (선택)

설정 없이도 앱은 기기 로컬 모드로 완전히 동작합니다. 폰↔PC↔가족 연동을 원할 때만:

1. [Firebase 콘솔](https://console.firebase.google.com)에서 무료 프로젝트 생성 → 웹앱 추가 → 설정(JSON) 복사
2. **Authentication → 로그인 방법 → 익명** 사용 설정
3. **Firestore Database** 생성 (테스트 모드로 시작 가능)
4. 앱의 **설정 → 기기 연동**에 JSON 붙여넣기 + 동기화 코드 생성
5. 다른 기기에서도 같은 JSON + 같은 코드 입력 → 냉장고가 합쳐짐

API 키(AI용)는 보안상 동기화되지 않고 각 기기에만 저장됩니다.

## AI 스캔 설정 (선택)

설정 → AI 스캔에 본인의 Claude API 키([console.anthropic.com](https://console.anthropic.com)에서 발급)를 등록하면 영수증/사진 입고가 활성화됩니다. 비용은 본인 계정 과금이며 모델을 선택할 수 있습니다 (기본: Opus 4.8). 공용 기기에서는 키를 등록하지 마세요. 서비스로 정식 운영할 때는 키를 클라이언트에 두지 않고 서버(Cloud Functions) 경유로 전환하는 설계가 `docs/04-tech-architecture.md`에 있습니다.

## 개발

```bash
npm start     # 로컬 서버 (http://localhost:8080) — python3 http.server 사용
npm test      # 추천/차감 엔진 스모크 테스트 (node)
```

빌드 도구·의존성 없음. 구조:

```
index.html            앱 셸
css/styles.css        디자인 시스템 ("신선식료품점 × 종이 가계부")
js/main.js            화면·상호작용 전부
js/engine.js          추천·차감 엔진 (전부 비AI — 변동비 0원 코어)
js/store.js           상태 + localStorage 영속화
js/ai.js              AI 입고 스캔 (Claude API)
js/sync.js            선택적 Firebase 동기화
js/data/              재료 사전 77종 · 레시피 40종 시드
docs/                 제품 기획 문서 (0→100)
```

## 로드맵 요약

Phase 1(현재): 코어 루프 완성 → Phase 2: 소비 패턴 학습 선제 알림, 유튜브 레시피 추출, 산모 모드 검수 출시, 서버 경유 AI(구독 모델) → Phase 3: 커뮤니티·크리에이터 제휴. 상세: [`docs/05-roadmap.md`](./docs/05-roadmap.md)
