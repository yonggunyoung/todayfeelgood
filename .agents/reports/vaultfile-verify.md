# VaultFile (`/files/`) — 통합 검증 및 아키텍처 결정 보고서

**한 줄 결론:** **PASS (Blocker 0 / Warning 0)** — 36종 로컬 브라우저 변환 엔진, 6개 국어 223개 정적 SSG SEO 페이지, 3중 수익화 퍼널, `ddukkit.com` 허브 통합이 완료 및 검증됨.

## 추적 가능한 아키텍처 결정 (CLAUDE.md §8.2)
- **D-VF1 (3중 무서버 수익화 아키텍처):**
  - *이유:* `ezpzfile.com`의 단일 자동광고 의존(저단가 RPM)을 극복하면서 오라클 무료 티어에 유료 결제 DB 부하를 추가하지 않기 위함.
  - *구성:* ① AdSense(`ca-pub-9828999554814217`, 토스 미니앱 WebView 자동 OFF 가드) ② `VaultFile Pro` (\$5/월 · \$29 평생 패스, FNV-1a 오프라인 체크섬 키 `VFPRO-XXXX-XXXX-XXXX` 인증) ③ 변환 완료 직후 카테고리 매칭 고단가 B2B 파트너 슬롯.
  - *비용:* 서버 비용 \$0. *탈출구:* `static-apps/files/js/monetize-config.js` 한 곳에서 결제 링크/파트너 링크/광고 슬롯 즉시 교체 가능.
- **D-VF2 (Windows/Linux 호환 OG 라우트 동적 서빙):**
  - *이유:* Windows Node 22 로컬 `next build` 시 `@vercel/og`의 백슬래시 `fileURLToPath` 프리렌더 충돌을 방지하고 로컬·서버 빌드 일관성을 확보.
  - *비용:* 0 (Cloudflare Edge 캐시 유지). *탈출구:* `home/app/og/route.tsx`의 `dynamic` 상수 1줄.
- **D-VF3 (Zero-Container 정적 SSG 마운트 전략):**
  - *이유:* `docker-compose.yml`에 7번째 Node 컨테이너를 띄우면 오라클 무료 티어 OOM 위험이 커지므로, `infra/scripts/build-vaultfile.mjs`로 223개 정적 HTML을 사전 생성해 `nginx`가 `/srv/static-apps/files/`에서 직접 서빙하도록 설계.
  - *변경 반경(건드리지 않은 것):* 기존 `apps/font`, `apps/sticker`, `apps/sign`, `apps/kit`, `apps/textmoji`, `engine` 6개 컨테이너 소스 무수정 → 배포 시 Docker 레이어 캐시 100% 보존.

## 검증 내역
- `node infra/scripts/verify-vaultfile.mjs`: 4종 경계 테스트(정상/매핑/None/변조), 223개 HTML JSON-LD 파싱 및 `ItemList`(36종) 정합성, 7개 `hreflang` 대칭성, PNG 시그니처, `nginx` 라우팅 전 항목 PASS.
