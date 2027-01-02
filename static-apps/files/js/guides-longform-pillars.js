/**
 * VaultFile High-CPC Longform Pillar Guides (AdSense Authority + Organic Search Revenue Engine)
 * Expands 6 top-intent monetization verticals (AI Privacy/DLP, Accounting OFX/QBO, EXIF Privacy,
 * and KO/DE 100KB PDF Compliance) with 1,200–2,000 word technical depth, benchmark tables,
 * compliance checklists, HowTo + FAQPage JSON-LD, internal VaultFile links, and official citations.
 */

export const GUIDES_LONGFORM_PILLARS = {
  "compress-pdf-under-100kb-without-uploading": {
    ko: {
      metaTitle: "서버 업로드 없이 PDF 100KB 이하 압축 가이드 (관공서·비자·채용 완벽 대응 2027)",
      title: "개인정보 유출 없이 민감한 PDF를 100KB 이하로 정확히 압축하는 완벽 가이드",
      desc: "정부24·홈택스·전자소송·비자·대기업 채용 포털의 100KB PDF 용량 제한을 외부 서버 업로드 0바이트로 통과하는 기술 원리, DPI/화질 벤치마크, 개인정보보호법(PIPA) 체크리스트를 정리했습니다.",
      readMin: 11,
      dateModified: "2027-01-02",
      toolLabel: "PDF 100KB 정밀 압축기 (서버 전송 0 B)",
      toolDesc: "여권·주민등록등본·재직증명서·계약서를 외부 서버에 올리지 않고 브라우저 RAM에서 100KB 미만으로 자동 맞춤 압축합니다.",
      blocks: [
        {
          h2: "왜 관공서·채용·비자 포털의 100KB 제한이 보안 사고로 이어질까?",
          paragraphs: [
            "정부24 민원 서류, 법원 전자소송 첨부파일, 해외 비자 신청서, 대학원 원서, 대기업 인사 포털에 서류를 제출하다 보면 '첨부파일은 100KB 이하의 PDF만 가능합니다'라는 오류 창을 마주하는 경우가 많습니다. 마감 직전 급한 마음에 검색창에 'PDF 용량 줄이기'를 입력하고 최상단에 뜨는 무료 클라우드 변환 사이트에 여권 사본, 신분증, 통장 사본, 근로계약서, 급여명세서를 그대로 드래그해 업로드하는 습관이 가장 큰 보안 허점입니다.",
            "해외 클라우드 PDF 사이트 대부분이 '1~2시간 후 자동 삭제'를 내세우지만, 실제로 파일이 HTTPS로 전송되는 순간 CDN 엣지 서버, 로드밸런서, 임시 스토리지 버킷, 워커 컨테이너 메모리, 장애 복구 로그 등 여러 인프라를 거칩니다. 일단 내 컴퓨터를 떠난 개인정보 문서가 제3자 서버에서 진짜로 완전 파기되었는지 사용자는 기술적으로 검증할 방법이 없습니다."
          ],
          subsections: [
            {
              h3: "클라우드 PDF 압축 사이트 내부에서 벌어지는 일",
              paragraphs: [
                "서버형 압축 도구는 사용자의 PDF를 HTTP POST로 전송받아 원격 디스크(/tmp 또는 S3 임시 버킷)에 기록한 뒤 Ghostscript 같은 백엔드 엔진으로 재압축해 다운로드 링크를 발급합니다. 만약 변환 중 워커 프로세스가 비정상 종료되거나 재시도 큐에 들어가면 안내된 보관 시간보다 훨씬 오래 원본 신분증 PDF가 잔류할 위험이 존재합니다."
              ]
            },
            {
              h3: "브라우저 RAM 로컬 처리(Zero-Upload)가 근본 해법인 이유",
              paragraphs: [
                "최신 웹 브라우저(Chrome·Edge·Safari)는 별도 프로그램 설치 없이도 자체 JavaScript·Canvas 엔진으로 PDF 파싱, 해상도 증류, 바이너리 재조립을 밀리초 단위로 처리합니다. VaultFile은 Mozilla PDF.js와 pdf-lib을 자체 호스팅해 모든 연산을 사용자 기기 메모리 안에서만 수행하므로 외부 네트워크 전송량이 정확히 0바이트입니다."
              ]
            }
          ]
        },
        {
          h2: "이진 탐색(Binary Search) DPI·양자화 압축으로 100KB를 정확히 맞추는 원리",
          paragraphs: [
            "일반 PDF 사이트의 '보통 압축 / 강력 압축' 버튼은 파일마다 결과가 들쭉날쭉합니다. '보통'을 누르면 380KB가 나와 포털에서 거절당하고, '강력'을 누르면 32KB로 뭉개져 여권 번호나 도장 글씨를 알아볼 수 없게 됩니다. 100KB(102,400바이트) 상한선 바로 아래인 85~98KB 구간에 정확히 안착하면서 글자 선명도를 최대화하려면 목표 용량 기반 반복 증류 알고리즘이 필요합니다."
          ],
          subsections: [
            {
              h3: "1단계: 벡터 무손실 패스 사전 검사 (화질 저하 및 용량 역전 방지)",
              paragraphs: [
                "한글(HWP)이나 워드·구글 문서에서 바로 저장한 디지털 PDF는 고해상도 사진이 아니라 가벼운 벡터 글꼴과 선으로 구성됩니다. 이런 파일을 무조건 이미지로 변환하면 오히려 용량이 커지고 글자가 흐려집니다. VaultFile은 먼저 pdf-lib으로 메타데이터와 중복 객체 스트림만 정리한 무손실 용량을 측정해 이미 100KB 미만이면 벡터 선명도를 100% 그대로 유지합니다."
              ]
            },
            {
              h3: "2단계: 단계별 DPI 스케일링 + 이진 탐색 JPEG 품질 수렴",
              paragraphs: [
                "100KB 제한에 걸리는 문서의 대부분은 스마트폰 카메라 촬영본이나 300~600 DPI 복합기 스캔 PDF입니다. VaultFile은 페이지를 150 DPI → 115 DPI → 96 DPI → 72 DPI 순으로 점진 조정하면서 이진 탐색으로 JPEG 품질 계수를 6~8회 정밀 계측해 100KB 미만에서 얻을 수 있는 가장 선명한 출력본을 1~2초 만에 찾아냅니다."
              ]
            },
            {
              h3: "3단계: 숨은 XMP 편집 이력·미리보기 썸네일·ICC 프로파일 제거",
              paragraphs: [
                "복합기 드라이버와 문서 편집기는 PDF 내부에 작성자 Windows 계정명, 사용 프로그램, 수정 시각, 대형 ICC 색 프로파일과 내장 썸네일을 30~120KB씩 몰래 삽입합니다. 재조립 과정에서 불필요한 메타데이터를 소거하는 것만으로도 화질 저하 없이 수십 KB를 즉시 회수할 수 있습니다."
              ]
            }
          ]
        },
        {
          h2: "로컬 브라우저 압축 vs 클라우드 사이트 vs 유료 데스크톱 비교표",
          paragraphs: [
            "보안뿐만 아니라 사내 VPN, 모바일 핫스팟, 공용 와이파이 환경에서는 대용량 스캔 파일을 올리고 대기하는 시간 자체가 사라져 작업 속도가 5~15배 빨라집니다."
          ],
          table: {
            headers: [
              "비교 항목",
              "VaultFile (브라우저 RAM 로컬)",
              "일반 무료 클라우드 PDF 사이트",
              "유료 데스크톱 프로그램 (Acrobat Pro)"
            ],
            rows: [
              ["외부 서버 파일 전송량", "0 바이트 (F12 오프라인 모드 검증 가능)", "원본 100% 업로드 + 결과물 재다운로드", "로컬 실행 시 0 바이트 (클라우드 동기화 제외)"],
              ["정확한 100KB 목표 맞춤", "지원 (이진 탐색으로 100KB 미만 자동 수렴)", "대부분 미지원 (추상적 보통/강력 프리셋)", "최적화 메뉴에서 수동 반복 조정 필요"],
              ["처리 속도 (2.5MB 스캔 기준)", "0.8 ~ 2.0초 (업로드 대기 0초)", "8 ~ 35초 (업로드·대기열·다운로드)", "2 ~ 5초 (프로그램 구동 시간 별도)"],
              ["개인정보보호법(PIPA)·사내보안", "제3자 위탁·국외이전 없음", "해외 서버 위탁 및 개인정보 유출 우려", "사내 IT 라이선스 관리 필요"],
              ["가입·워터마크·비용", "가입 없음 · 워터마크 0 · 핵심 52종 무료", "일일 2건 제한 또는 유료 전환 유도", "월간 정기 구독 비용 발생"]
            ]
          }
        },
        {
          h2: "개인정보보호법(PIPA) · 사내 정보보안 실무 체크리스트",
          paragraphs: [
            "기업 인사팀·법무팀·회계 담당자나 개인 지원자가 민감한 서류를 다룰 때 아래 5가지를 지키면 불필요한 개인정보 사고를 원천 차단할 수 있습니다."
          ],
          bullets: [
            "브라우저 오프라인 검증: 도구 페이지를 연 뒤 F12 → Network 탭에서 Offline 체크(또는 스마트폰 비행기 모드) 후 변환을 실행해 0바이트 통신을 직접 확인하세요.",
            "불필요한 안내 페이지 선제 삭제: 10페이지짜리 문서에서 실제 제출 서류가 2페이지라면 먼저 'PDF 분할'로 필요한 페이지만 남긴 뒤 100KB 압축을 실행하면 페이지당 화질 예산이 5배 늘어납니다.",
            "주민등록번호 뒷자리 영구 마스킹: 일반 뷰어에서 검은 네모만 얹으면 드래그 복사로 번호가 유출됩니다. 'PDF 픽셀 평탄화 영구 마스킹' 후 100KB 압축을 진행하세요.",
            "포털 상한선 확인: 제출처 허용 한도가 200KB나 500KB라면 굳이 100KB까지 낮추지 말고 전용 200KB·500KB 도구를 사용해 인감·작은 글씨 선명도를 지키세요.",
            "공용 PC 정리: 변환 완료 후 제출을 마쳤다면 공용 PC의 다운로드 폴더에서 민감한 PDF 원본과 압축본을 즉시 완전 삭제(Shift+Delete)하세요."
          ]
        }
      ],
      howToHeading: "외부 업로드 0%로 PDF를 100KB 이하로 압축하는 6단계 실전 순서",
      howToSteps: [
        "VaultFile 'PDF 100KB 정밀 압축' 도구를 PC 또는 모바일 브라우저에서 엽니다 (로그인·설치 불필요).",
        "(선택 보안 검증) Chrome 개발자도구(F12 → Network → Offline) 또는 비행기 모드를 켜 외부 통신을 차단합니다.",
        "제출에 불필요한 표지·안내 페이지가 섞여 있다면 먼저 'PDF 페이지 분할' 도구로 필수 페이지만 추출합니다.",
        "점선 박스 안에 PDF 파일을 끌어다 놓거나 선택합니다 (파일은 기기 브라우저 RAM에만 적재).",
        "엔진이 벡터 무손실 패스 또는 단계별 DPI·이진 탐색 JPEG 양자화를 자동 수행해 100KB 미만 최적본을 1~2초 내 완성합니다.",
        "줄어든 용량(KB)과 절감률을 확인한 뒤 다운로드하여 정부24·채용·비자 포털에 바로 제출합니다."
      ],
      faqHeading: "자주 묻는 질문 (FAQ: 무업로드 PDF 100KB 압축)",
      faqs: [
        {
          q: "여권이나 주민등록등본 PDF가 진짜로 서버에 전송되지 않나요?",
          a: "네, 단 1바이트도 전송되지 않습니다. 페이지를 불러온 뒤 인터넷(와이파이)을 완전히 끄고 파일을 넣어도 동일하게 100KB 이하로 압축되는 것을 직접 확인하실 수 있습니다."
        },
        {
          q: "무료 PDF 사이트에서 압축했더니 오히려 파일 용량이 커진 이유는?",
          a: "가벼운 텍스트 벡터 PDF를 검사 없이 통째로 이미지(래스터)로 바꿔버렸기 때문입니다. VaultFile은 벡터 무손실 크기를 먼저 대조해 불필요한 이미지화 역전 현상을 방지합니다."
        },
        {
          q: "100KB 이하로 글자가 선명하게 읽히는 최대 페이지 수는 몇 장인가요?",
          a: "스캔 문서는 1~2페이지(장당 45~95KB)가 가장 선명하며, 흑백 정형 서식은 3~5페이지까지 실용적입니다. 6페이지 이상이라면 포털이 200KB·500KB 또는 분할 제출을 지원하는지 확인하는 편이 안전합니다."
        },
        {
          q: "압축과 동시에 작성자 이름(Windows 계정명) 같은 숨은 정보도 지워지나요?",
          a: "네. 재조립 시 XMP 수정 이력과 작성자 메타데이터를 함께 정리하며, 추가 보안이 필요하면 'PDF 메타데이터 삭제·평탄화' 도구를 병행할 수 있습니다."
        },
        {
          q: "PDF가 아니라 원서 증명사진(JPG)을 20KB·50KB 이하로 줄여야 할 때는?",
          a: "전용 '이미지 20KB / 50KB 정밀 압축기'와 '여권·비자 증명사진 리사이저'를 쓰면 사진 속 GPS 위치 정보 삭제와 정확한 용량 고정을 한 번에 해결할 수 있습니다."
        },
        {
          q: "회사의 대량 PDF 수백 개를 광고 없이 일괄 처리할 수도 있나요?",
          a: "기본 52종 도구는 한 번에 25개 파일까지 평생 무료이며, 최대 500개 일괄 파이프라인·저장 워크플로우 레시피·무광고 모드가 필요한 실무자는 VaultFile Pro 평생 패스($29 1회 결제)로 잠금 해제할 수 있습니다."
        }
      ],
      internalToolsHeading: "함께 쓰면 좋은 VaultFile 무업로드 PDF·보안 도구",
      internalTools: [
        { name: "PDF 100KB 정밀 압축", url: "https://ddukkit.com/files/ko/compress-pdf-to-100kb/", desc: "정부24·비자·채용 포털 100KB 상한선에 정확히 맞추는 전용 로컬 엔진." },
        { name: "PDF 200KB 정밀 압축", url: "https://ddukkit.com/files/ko/compress-pdf-to-200kb/", desc: "2~4장 성적증명서·이력서를 고화질로 200KB 미만 압축." },
        { name: "PDF 500KB 정밀 압축", url: "https://ddukkit.com/files/ko/compress-pdf-to-500kb/", desc: "다페이지 계약서·포트폴리오용 정밀 용량 고정." },
        { name: "PDF 분할 · 페이지 추출", url: "https://ddukkit.com/files/ko/split-pdf/", desc: "불필요한 안내 페이지를 먼저 제거해 화질 예산 극대화." },
        { name: "PDF 메타데이터 삭제 · 픽셀 평탄화", url: "https://ddukkit.com/files/ko/redact-sanitize-pdf/", desc: "작성자 계정명 소거 및 드래그 복사 불가 영구 마스킹." },
        { name: "원클릭 자동화 파이프라인", url: "https://ddukkit.com/files/ko/workflow-pipeline/", desc: "리사이즈·압축·워터마크·EXIF 삭제·ZIP 묶기 원클릭 실행." }
      ],
      referencesHeading: "공식 법령·보안 표준 및 오픈소스 기술 출처",
      references: [
        { label: "개인정보보호위원회(PIPC) — 개인정보 보호법 및 기술적·관리적 보호조치 기준", url: "https://www.pipc.go.kr/" },
        { label: "EUR-Lex — EU 일반 개인정보 보호법 (GDPR: Regulation 2016/679)", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj" },
        { label: "Mozilla PDF.js — 오픈소스 브라우저 PDF 렌더링 엔진 (Apache-2.0)", url: "https://mozilla.github.io/pdf.js/" },
        { label: "pdf-lib — 순수 JavaScript PDF 객체 조립·최적화 라이브러리 (MIT)", url: "https://pdf-lib.js.org/" }
      ]
    },
    de: {
      metaTitle: "PDF unter 100 KB komprimieren ohne Upload — DSGVO-Leitfaden (2027)",
      title: "PDF unter 100 KB komprimieren ohne Server-Upload (100 % DSGVO-konform)",
      desc: "Erfüllen Sie strenge 100-KB-Limits für Behörden, Bewerbungsportale, Hochschulen und Krankenkassen direkt im Browser-RAM mit 0 Bytes Upload. Inklusive DSGVO-Checkliste, DPI-Benchmarks und Flugmodus-Test.",
      readMin: 11,
      dateModified: "2027-01-02",
      toolLabel: "PDF unter 100 KB komprimieren (Zero-Upload)",
      toolDesc: "Verkleinert Ausweiskopien, Zeugnisse, Verträge und Anträge lokal im Browser-Arbeitsspeicher exakt unter 100 KB — ohne einen einzigen Byte an externe Server zu senden.",
      blocks: [
        {
          h2: "Warum 100-KB-Uploadgrenzen ein unterschätztes DSGVO-Risiko schaffen",
          paragraphs: [
            "Bei Behördenportalen, Ausländerbehörden, Krankenkassen, Hochschulbewerbungen oder HR-Systemen stoßen Nutzer regelmäßig auf harte Upload-Grenzen von 100 KB pro PDF. Unter Zeitdruck laden viele Bewerber und Mitarbeiter Personalausweise, Gehaltsabrechnungen, Arztbriefe oder unterschriebene Arbeitsverträge einfach auf den erstbesten kostenlosen Online-PDF-Komprimierer hoch.",
            "Aus Datenschutzsicht (DSGVO Art. 5, Art. 28 und Art. 32) ist dieser Vorgang hochproblematisch: Selbst Anbieter mit dem Versprechen „Löschung nach 1 Stunde“ verarbeiten unverschlüsselte Klartext-PDFs über Reverse-Proxies, Cloud-Worker, temporäre Objektspeicher und Fehlerprotokolle außerhalb Ihrer Kontrolle. Für Unternehmen und Kanzleien entsteht sofort die Frage nach einem gültigen Auftragsverarbeitungsvertrag (AVV) und möglichem Drittlandtransfer."
          ],
          subsections: [
            {
              h3: "Architekturvergleich: Lokale Browser-Engine vs. Cloud-Komprimierer",
              paragraphs: [
                "VaultFile führt Mozilla PDF.js und pdf-lib vollständig lokal in der Sandbox Ihres Webbrowsers aus. Weder das Originaldokument noch das komprimierte Ergebnis verlassen jemals Ihr Gerät. Es findet keine Auftragsverarbeitung durch Drittserver statt — die Übertragung beträgt nachweislich exakt 0 Bytes."
              ]
            }
          ]
        },
        {
          h2: "Wie adaptive DPI-Skalierung und binäre Suche exakt unter 100 KB landen",
          paragraphs: [
            "Klassische Online-Komprimierer bieten nur pauschale Stufen wie „Mittel“ oder „Stark“. Bei einem harten 100-KB-Limit liefert „Mittel“ oft 340 KB (Ablehnung) und „Stark“ unleserliche 35 KB. VaultFile kombiniert drei lokale Optimierungsschritte, um das maximale Schärfeniveau knapp unterhalb von 102.400 Bytes zu treffen:"
          ],
          bullets: [
            "Vektor-Schnellpfad: Digital erzeugte PDFs aus Word, LibreOffice oder LaTeX werden zuerst verlustfrei über pdf-lib bereinigt, sodass gestochen scharfer Text erhalten bleibt statt unnötig gerastert zu werden.",
            "Adaptive DPI- & JPEG-Binärsuche: Schwere Smartphone-Scans (300–600 DPI) werden stufenweise (150 → 115 → 96 → 72 DPI) mit binärer Suche über den JPEG-Qualitätsfaktor eingepasst, bis die Zieldatei sauber unter 100 KB liegt.",
            "Metadaten- & XMP-Bereinigung: Versteckte Autorennamen, Drucker-Profile (ICC), Bearbeitungshistorien und Vorschaubilder (oft 30–120 KB) werden automatisch entfernt."
          ]
        },
        {
          h2: "Vergleichstabelle: VaultFile Lokal vs. Cloud-Dienste vs. Desktop-Abo",
          paragraphs: [
            "Der direkte Architekturvergleich zeigt, warum lokale Verarbeitung sowohl beim Datenschutz als auch bei Geschwindigkeit im Firmen-VPN oder Mobilfunknetz deutlich überlegen ist:"
          ],
          table: {
            headers: [
              "Bewertungskriterium",
              "VaultFile (100 % Lokal im RAM)",
              "Cloud-PDF-Webseiten",
              "Desktop-Abo (Acrobat Pro)"
            ],
            rows: [
              ["Datenübertragung an Fremdserver", "0 Bytes (im DevTools Offline-Modus prüfbar)", "100 % Upload + Download über Drittserver", "0 Bytes offline (ohne Cloud-Sync)"],
              ["Exaktes 100-KB-Ziel", "Ja — automatische binäre Zielsuche", "Selten — meist nur grob Niedrig/Mittel/Hoch", "Manuelles Probieren im PDF-Optimizer"],
              ["DSGVO Art. 28 AVV erforderlich?", "Nein — kein Server-Upload, kein Auftragsverarbeiter", "Ja — AVV & Unterauftragsverarbeiter nötig", "Über Unternehmenslizenz geregelt"],
              ["Verarbeitungszeit (2,5 MB Scan)", "0,8 – 2,0 Sekunden direkt auf dem Gerät", "8 – 35 Sekunden inkl. Upload & Warteschlange", "2 – 5 Sekunden plus Programmstart"],
              ["Kosten & Wasserzeichen", "52 Tools kostenlos, kein Konto, kein Wasserzeichen", "Oft Tageslimit oder Paywall", "Laufendes Monatsabo"]
            ]
          }
        },
        {
          h2: "DSGVO-Praxis-Checkliste für sensible Anträge und Unternehmensdokumente",
          paragraphs: [
            "Prüfen Sie diese fünf Punkte vor dem Versand sensibler PDF-Anhänge:"
          ],
          bullets: [
            "Flugmodus- oder DevTools-Beweis: Öffnen Sie F12 → Netzwerk → Offline, ziehen Sie Ihr PDF in VaultFile und überzeugen Sie sich selbst von 0 Bytes Netzwerkverkehr.",
            "Leere oder unnötige Seiten vorab entfernen: Nutzen Sie vorher „PDF teilen“, damit das 100-KB-Budget voll den Pflichtseiten zugutekommt.",
            "Echte Pixel-Schwärzung nutzen: Vor dem Komprimieren sensible IBANs oder Steuernummern per Pixel-Flattening dauerhaft entfernen statt nur schwarze Rechtecke darüberzulegen.",
            "Portallimit prüfen: Erlaubt das Portal 200 KB oder 500 KB, wählen Sie das passende Ziel-Preset für noch feinere Stempel- und Schriftdetails.",
            "Downloads auf geteilten Arbeitsplätzen löschen: Nach erfolgreichem Portal-Upload lokale Kopien aus dem Download-Ordner entfernen."
          ]
        }
      ],
      howToHeading: "Schritt-für-Schritt: PDF DSGVO-sicher unter 100 KB verkleinern",
      howToSteps: [
        "Öffnen Sie das VaultFile-Tool „PDF auf 100 KB komprimieren“ im Desktop- oder Smartphone-Browser (ohne Registrierung).",
        "Optionaler Sicherheitsnachweis: Aktivieren Sie in Chrome/Firefox DevTools (F12 → Netzwerk) den Offline-Modus.",
        "Entfernen Sie überflüssige Deckblätter vorab mit „PDF teilen“, um die maximale Lesbarkeit pro Seite zu sichern.",
        "Ziehen Sie Ihr PDF in den markierten Bereich — die Datei verbleibt ausschließlich im lokalen RAM.",
        "Warten Sie 1–2 Sekunden, bis Vektor-Fast-Path oder binäre DPI/JPEG-Optimierung exakt unter 100 KB abschließt.",
        "Prüfen Sie Dateigröße und Lesbarkeit und laden Sie das fertige PDF für Ihr Portal herunter."
      ],
      faqHeading: "Häufige Fragen (FAQ: DSGVO PDF 100 KB Komprimierung)",
      faqs: [
        {
          q: "Ist die lokale Komprimierung mit VaultFile wirklich DSGVO-konform?",
          a: "Ja. Da technisch exakt 0 Bytes Ihrer Datei an einen externen Server übertragen werden, erfolgt keine Drittverarbeitung personenbezogener Daten im Sinne von Art. 28 DSGVO."
        },
        {
          q: "Wie viele Seiten bleiben unter 100 KB gut lesbar?",
          a: "Für gescannte Ausweise, Zeugnisse und Verträge liefern 1–2 Seiten optimale Schärfe; bei schlichten Schwarz-Weiß-Formularen sind bis zu 4–5 Seiten realistisch."
        },
        {
          q: "Werden versteckte PDF-Metadaten (Autor, Windows-Benutzername) mit entfernt?",
          a: "Ja, beim lokalen Neuaufbau werden überflüssige XMP- und Info-Einträge bereinigt. Für maximale Sicherheit steht zusätzlich der PDF-Metadaten-Entferner bereit."
        },
        {
          q: "Funktioniert die Komprimierung auch auf dem iPhone oder iPad?",
          a: "Ja — direkt in Safari oder Chrome ohne App-Installation und ohne Cloud-Upload."
        },
        {
          q: "Gibt es eine Lösung für 500 Dateien pro Stapel und werbefreies Arbeiten im Team?",
          a: "Alle 52 Kerntools bleiben kostenlos (bis 25 Dateien/Stapel). Mit dem einmaligen VaultFile Pro Lifetime Pass ($29, kein Abo) schalten Power-User 500 Dateien/Stapel, gespeicherte Workflow-Rezepte und den werbefreien Modus frei."
        }
      ],
      internalToolsHeading: "Passende DSGVO-konforme VaultFile-Tools",
      internalTools: [
        { name: "PDF auf 100 KB komprimieren", url: "https://ddukkit.com/files/de/compress-pdf-to-100kb/", desc: "Exakte 100-KB-Zielkomprimierung direkt im Browser-RAM." },
        { name: "PDF auf 200 KB komprimieren", url: "https://ddukkit.com/files/de/compress-pdf-to-200kb/", desc: "Ideal für mehrseitige Zeugnisse und Bewerbungsmappen." },
        { name: "PDF teilen & Seiten extrahieren", url: "https://ddukkit.com/files/de/split-pdf/", desc: "Unnötige Seiten vor der Komprimierung verlustfrei entfernen." },
        { name: "PDF-Metadaten löschen & glätten", url: "https://ddukkit.com/files/de/redact-sanitize-pdf/", desc: "Autorennamen, XMP-Historie und versteckte Textebenen entfernen." },
        { name: "PII & IBAN vor ChatGPT schwärzen", url: "https://ddukkit.com/files/de/pii-text-redactor/", desc: "Automatische lokale Anonymisierung inkl. Mod-97-IBAN-Prüfung." },
        { name: "EU-Passfoto (35×45 mm) lokal zuschneiden", url: "https://ddukkit.com/files/de/passport-photo-resizer/", desc: "Biometrische Formate lokal ohne Foto-Upload." }
      ],
      referencesHeading: "Offizielle Rechtsgrundlagen & Open-Source-Referenzen",
      references: [
        { label: "EUR-Lex — Datenschutz-Grundverordnung (DSGVO / Verordnung (EU) 2016/679)", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj" },
        { label: "BSI — Bundesamt für Sicherheit in der Informationstechnik (IT-Grundschutz)", url: "https://www.bsi.bund.de/" },
        { label: "Mozilla PDF.js — Lokale Browser-PDF-Engine (Apache-2.0)", url: "https://mozilla.github.io/pdf.js/" },
        { label: "pdf-lib — Reine JavaScript-PDF-Bibliothek (MIT)", url: "https://pdf-lib.js.org/" }
      ]
    }
  },

  "scrub-pii-ssn-api-keys-before-chatgpt": {
    en: {
      metaTitle: "How to Scrub PII, SSNs, IBANs & API Keys Before ChatGPT / Claude (2027 Guide)",
      title: "How to Automatically Scrub PII, Credit Cards, IBANs & API Keys Locally Before Pasting Into ChatGPT or Claude",
      desc: "Prevent shadow-AI data leaks in 1 millisecond without enterprise SaaS overhead. Learn why deterministic [EMAIL_1] tokenization beats **** redaction, how Luhn + ISO 13616 Mod-97 validation eliminates false positives, and how to wire VaultFile MCP (Glama Rated A) directly into Claude Code and Cursor.",
      readMin: 12,
      dateModified: "2027-01-02",
      toolLabel: "AI Prompt Privacy Scrubber (1ms Local PII Tokenizer)",
      toolDesc: "Detect and replace emails, US SSNs, Luhn credit cards, Mod-97 EU IBANs, phone numbers, and AWS/OpenAI/Stripe/GitHub secrets in browser RAM with 0 bytes uploaded.",
      blocks: [
        {
          h2: "The Shadow-AI Leak Problem: Why Engineers & Analysts Paste Raw Secrets Into LLMs",
          paragraphs: [
            "Every single day, software engineers paste production stack traces containing AWS keys (`AKIA...`), OpenAI keys (`sk-...`), Stripe live keys (`sk_live_...`), and customer emails straight into ChatGPT, Claude, or Gemini to debug faster. Finance analysts paste customer billing CSVs with credit card numbers or European IBANs; HR and legal teams paste draft severance agreements containing US Social Security Numbers and home phone numbers.",
            "Even when an organization pays for an enterprise LLM tier promising zero model training, raw secrets still traverse external API gateways, third-party prompt telemetry, browser extensions, and shared conversation histories. Worse, when employees use personal accounts on tight deadlines, a single pasted `.env` file or production log dump can trigger a mandatory GDPR Article 33 breach notification, SOC 2 audit finding, or immediate credential compromise."
          ],
          subsections: [
            {
              h3: "Why Manual Find-and-Replace Fails Under Real Deadlines",
              paragraphs: [
                "Manual editing breaks down on any log or contract longer than 30 lines. Humans routinely overlook a secondary email inside a JSON header, miss a formatted credit card number wrapped across spaces, or forget an authorization token buried inside a cURL snippet. Conversely, naive regex scripts destroy useful context by wiping timestamps, order IDs, or currency labels like `EUR` right next to an IBAN."
              ]
            },
            {
              h3: "Mathematical Validation: Luhn Checksums + ISO 13616 Mod-97 IBANs",
              paragraphs: [
                "VaultFile's local PII scrubber avoids noisy false positives by verifying candidate strings mathematically inside your browser RAM before redacting them. Candidate 13–19 digit payment numbers must pass the Luhn checksum algorithm (so invoice numbers and Unix timestamps stay untouched), and European IBAN candidates must pass ISO 13616 Mod-97 modular arithmetic while explicitly preserving adjacent currency codes such as `EUR` or `GBP`."
              ]
            }
          ]
        },
        {
          h2: "Why Deterministic Tokenization (`[EMAIL_1]`) Beats Blind `****` Masking for LLM Accuracy",
          paragraphs: [
            "Most naive redactors overwrite every secret with identical asterisks (`****` or `[REDACTED]`). When you ask Claude or ChatGPT to trace why a webhook failed across 200 log lines, replacing three different users with `[REDACTED]` destroys referential integrity—the LLM can no longer tell whether the user who triggered the checkout in line 14 is the same person whose refund failed in line 182.",
            "VaultFile defaults to deterministic numbered tokens: the first unique email becomes `[EMAIL_1]` everywhere it appears, the second becomes `[EMAIL_2]`, the first US SSN becomes `[SSN_1]`, and the first AWS secret becomes `[API_KEY_1]`. The LLM retains 100% logical graph accuracy to diagnose bugs or rewrite contracts while seeing zero real personal identifiers."
          ]
        },
        {
          h2: "Comparison: Local Browser Scrubber + MCP Server vs. Cloud DLP Proxies vs. Manual Redaction",
          paragraphs: [
            "Teams evaluating AI privacy controls typically compare three operational models. The table below benchmarks deployment friction, accuracy, and data custody:"
          ],
          table: {
            headers: [
              "Capability",
              "VaultFile Web + vaultfile-mcp (Local)",
              "Enterprise Cloud AI DLP Proxies",
              "Manual Find & Replace"
            ],
            rows: [
              ["Raw Data Sent to Vendor Cloud", "0 bytes (Browser RAM or local stdio MCP)", "100% routed through cloud MITM proxy", "0 bytes until human misses a secret"],
              ["Processing Latency (100KB Log)", "~1 – 4 milliseconds locally", "150 – 800 ms network inspection hop", "5 – 15 minutes of manual review"],
              ["Referential Context (`[EMAIL_1]`)", "Yes — deterministic per-entity numbering", "Varies by vendor tier", "Inconsistent and error-prone"],
              ["Mathematical Luhn + Mod-97 IBAN", "Yes — prevents order-ID false positives", "Usually available on enterprise plans", "No"],
              ["Coding Agent Integration (Claude/Cursor)", "Native MIT MCP Server (Glama Rated A)", "Requires corporate proxy/VPN rollout", "None"],
              ["Cost & Onboarding", "Free core web + MIT MCP ($29 Pro for 500-file bulk)", "$15 – $45 / seat / month SaaS contract", "High engineering time cost"]
            ]
          }
        },
        {
          h2: "Automating PII Scrubbing Directly Inside Claude Code, Cursor & Antigravity via MCP",
          paragraphs: [
            "If you work in terminal-first coding agents like Claude Code, Cursor, Windsurf, or Google Antigravity, copying files into a browser tab is still an extra step. VaultFile publishes an official zero-dependency, MIT-licensed Model Context Protocol server (`vaultfile-mcp`, inspected and Rated A on Glama) that runs strictly over local `stdio`.",
            "Calling `redact_pii` with either raw text or a local `filePath` performs strictly read-only sanitization—returning `redactedText` and a count summary without ever modifying or overwriting your source file on disk. You can also combine browser visual review on `/files/pii-text-redactor/` for non-technical legal/HR teammates with `vaultfile-mcp` for engineering workflows."
          ],
          bullets: [
            "Verify read-only safety: `redact_pii({ filePath: './logs/error.log' })` reads locally, scrubs secrets in RAM, and never writes over the original log file.",
            "Check before pasting: Pair PII text redaction with VaultFile's Visual PDF Blackout Redactor whenever sharing scanned exhibits or invoices.",
            "Rotate leaked credentials immediately: If a live `sk_live_`, `ghp_`, or `AKIA` key was already pasted into a cloud chat before scrubbing, revoke and regenerate it immediately (you can generate fresh 256-bit replacements locally via VaultFile's WebCrypto Secret Generator)."
          ]
        }
      ],
      howToHeading: "Step-by-Step: Scrub Sensitive Text, CSVs & Logs Before Any AI Prompt",
      howToSteps: [
        "Open VaultFile's AI Prompt Privacy Scrubber in your browser (or invoke `redact_pii` through `vaultfile-mcp` in Claude Code/Cursor).",
        "Optionally switch your browser DevTools Network tab to Offline mode to confirm 0 bytes leave your machine.",
        "Paste your raw contract, email thread, JSON payload, or drop `.txt`/`.log`/`.csv` files directly into the dropzone.",
        "Select Deterministic Tokens (`[EMAIL_1]`, `[CARD_1]`, `[IBAN_1]`, `[API_KEY_1]`) to preserve analytical accuracy for ChatGPT or Claude, or Solid Redaction for public sharing.",
        "Review the instant redaction summary counter showing exactly how many emails, SSNs, cards, IBANs, phones, and API keys were neutralized.",
        "Copy or download the clean text and paste it confidently into your AI assistant."
      ],
      faqHeading: "Frequently Asked Questions (AI Prompt PII Redaction & MCP)",
      faqs: [
        {
          q: "Does VaultFile's PII scrubber send my text to an AI model to find personal data?",
          a: "No! Using a cloud AI model to hide data before sending it to another cloud AI defeats the entire purpose. VaultFile runs deterministic local JavaScript pattern matching plus Luhn and Mod-97 checksums in ~1 millisecond with 0 network calls."
        },
        {
          q: "Which secret keys and PII formats are detected automatically?",
          a: "Emails, US Social Security Numbers (SSN), Luhn-validated credit/debit cards, ISO 13616 Mod-97 EU IBAN bank numbers, international phone numbers, IPv4 addresses, and AWS (`AKIA`), OpenAI (`sk-`), Stripe (`sk_live_`/`pk_live_`), and GitHub (`ghp_`/`github_pat_`) tokens."
        },
        {
          q: "Will redacting an IBAN accidentally delete currency labels like EUR next to it?",
          a: "No. VaultFile's IBAN matcher specifically validates length and Mod-97 checksum boundaries so adjacent text such as `EUR 1,250.00` remains intact."
        },
        {
          q: "Can I sanitize sensitive PDF files—not just plain text—before uploading to an AI?",
          a: "Yes. Use VaultFile's Permanent PDF Blackout Redactor & Metadata Stripper to burn solid pixel boxes over sensitive numbers and wipe hidden author/XMP tags locally."
        },
        {
          q: "How do I install `vaultfile-mcp` in Claude Code or Cursor?",
          a: "Visit `/files/mcp/` for the exact commit-pinned `npx` one-liner (Node.js 20+, zero npm dependencies, Docker non-root verified, Glama Rated A)."
        },
        {
          q: "Can teams process hundreds of log or CSV files in one batch without ads?",
          a: "Core tools process up to 25 files free forever. Unlock the one-time VaultFile Pro Pass ($29 lifetime on Gumroad) for 500-file bulk processing, saved workflow recipes, and an ad-free workbench."
        }
      ],
      internalToolsHeading: "Related Local AI Privacy & Developer Security Tools",
      internalTools: [
        { name: "AI Prompt Privacy Scrubber (PII)", url: "https://ddukkit.com/files/pii-text-redactor/", desc: "1ms local masking for emails, SSNs, Luhn cards, Mod-97 IBANs & API keys." },
        { name: "VaultFile MCP Server (Glama A)", url: "https://ddukkit.com/files/mcp/", desc: "Zero-dependency local stdio MCP server for Claude Code, Cursor & Antigravity." },
        { name: "Offline JWT & JSON/YAML Decoder", url: "https://ddukkit.com/files/json-jwt-formatter/", desc: "Inspect production JWT headers & expiry locally instead of pasting into jwt.io." },
        { name: "256-Bit .env Secret & UUID v7 Generator", url: "https://ddukkit.com/files/secret-password-key-generator/", desc: "Generate fresh WebCrypto API keys locally after rotating compromised secrets." },
        { name: "PDF Metadata Stripper & Flattener", url: "https://ddukkit.com/files/redact-sanitize-pdf/", desc: "Destroy hidden Author/XMP metadata and selectable text layers in PDFs." },
        { name: "Offline Text & Contract Diff Checker", url: "https://ddukkit.com/files/text-code-diff-checker/", desc: "Compare revised NDAs, `.env` configs, or code diffs with 0 bytes uploaded." }
      ],
      referencesHeading: "Official Security Standards & AI Governance References",
      references: [
        { label: "OWASP Top 10 for Large Language Model Applications (LLM02: Sensitive Information Disclosure)", url: "https://genai.owasp.org/llm-top-10/" },
        { label: "NIST AI Risk Management Framework (AI RMF 1.0)", url: "https://www.nist.gov/itl/ai-risk-management-framework" },
        { label: "EUR-Lex — GDPR Article 32 & 33 (Security of Processing & Breach Notification)", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj" },
        { label: "VaultFile MCP Server on Glama (Rated A · Open Source MIT)", url: "https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp" }
      ]
    },
    ko: {
      metaTitle: "ChatGPT·Claude 입력 전 개인정보·카드번호·API 키 1ms 로컬 익명화 완벽 가이드 (2027)",
      title: "ChatGPT·Claude에 업무 문서와 로그를 넣기 전 개인정보·API 키를 1ms 만에 로컬 익명화하는 방법",
      desc: "사내 AI 보안 사고(Shadow AI)를 비용 0원으로 차단하세요. 단순 별표(****) 대신 [EMAIL_1] 일관 토큰화가 AI 답변 정확도를 살리는 이유, Luhn 카드·Mod-97 IBAN 수학 검증 원리, 그리고 Glama A등급 vaultfile-mcp 로컬 연동법까지 총정리했습니다.",
      readMin: 11,
      dateModified: "2027-01-02",
      toolLabel: "AI 프롬프트 개인정보 마스킹기 (1ms 로컬)",
      toolDesc: "이메일·주민번호/SSN·신용카드(Luhn)·유럽 IBAN(Mod-97)·전화번호·AWS/OpenAI/Stripe/GitHub API 키를 브라우저 RAM에서 0바이트 전송으로 즉시 치환합니다.",
      blocks: [
        {
          h2: "왜 업무용 ChatGPT·Claude 사용이 사내 보안 사고로 직결될까?",
          paragraphs: [
            "개발자는 장애 원인을 빠르게 찾으려 AWS 키(`AKIA...`), OpenAI 키(`sk-...`), 고객 이메일이 섞인 운영 서버 로그를 ChatGPT에 그대로 붙여넣고, 기획·재무·법무 담당자는 고객명·카드번호·계좌번호가 담긴 엑셀 CSV나 계약서 초안을 Claude에 통째로 입력하는 일이 비일비재합니다.",
            "유료 팀 플랜이나 학습 거부 옵션을 켰더라도 원본 민감정보가 외부 API 게이트웨이, 브라우저 확장프로그램, 팀 공유 채팅 이력에 그대로 남는다는 근본 리스크는 사라지지 않습니다. 개인정보·인증키가 단 한 번이라도 외부 프롬프트에 노출되면 개인정보보호법 위반 신고, 고객 신뢰 하락, 클라우드 과금 폭탄(키 탈취)으로 직결됩니다."
          ],
          subsections: [
            {
              h3: "단순 별표(****) 치환보다 `[EMAIL_1]` 결정적 토큰화가 압도적으로 유리한 이유",
              paragraphs: [
                "모든 개인정보를 똑같이 `****`나 `[REDACTED]`로 덮어버리면 AI가 문맥을 잃어버립니다. 예를 들어 200줄짜리 결제 오류 로그에서 결제 요청자와 환불 실패자가 같은 사람인지 다른 사람인지 LLM이 구분할 수 없게 됩니다. VaultFile은 첫 번째 이메일을 문서 전체에서 `[EMAIL_1]`, 두 번째를 `[EMAIL_2]`로 일관 치환하므로 AI 추론 정확도는 100% 유지하면서 실제 개인정보는 0% 노출합니다."
              ]
            },
            {
              h3: "Luhn 알고리즘 + ISO 13616 Mod-97 수학 검증으로 오탐 최소화",
              paragraphs: [
                "어설픈 정규식 스크립트는 주문번호·송장번호·타임스탬프까지 죄다 카드번호로 오인해 로그를 망가뜨립니다. VaultFile은 13~19자리 숫자에 Luhn 체크섬을, 유럽 계좌번호(IBAN)에는 ISO 13616 Mod-97 수학 검증을 적용하고 인접 통화 기호(`EUR`)는 보존해 업무 문서 훼손을 방지합니다."
              ]
            }
          ]
        },
        {
          h2: "AI 개인정보 보호 방식 3종 비교 (로컬 브라우저·MCP vs 기업용 DLP vs 수동 편집)",
          paragraphs: [
            "기업과 1인 개발자·프리랜서가 바로 도입할 수 있는 3가지 보안 방식을 속도, 오탐률, 비용 관점에서 비교했습니다."
          ],
          table: {
            headers: [
              "비교 기준",
              "VaultFile 웹 + vaultfile-mcp (로컬)",
              "기업용 클라우드 AI DLP 프록시",
              "수동 찾기/바꾸기 (메모장)"
            ],
            rows: [
              ["외부 서버 원본 전송량", "0 바이트 (브라우저 RAM / 로컬 stdio)", "100% 클라우드 프록시 경유", "수동 실수 전까지 0 바이트"],
              ["100KB 로그 처리 속도", "약 1 ~ 4 밀리초(ms)", "150 ~ 800 ms 네트워크 왕복", "5 ~ 15분 인력 소모 + 누락 위험"],
              ["문맥 유지 토큰 (`[EMAIL_1]`)", "기본 지원 (동일 개체 번호 매핑)", "고급 유료 플랜 한정", "일관성 유지 불가"],
              ["Luhn 카드 + Mod-97 IBAN 검증", "지원 (주문번호 오탐 방지)", "엔터프라이즈 등급 지원", "미지원"],
              ["AI 코딩 에이전트 자동 연동", "MIT 오픈소스 MCP 서버 (Glama A등급)", "사내 VPN/프록시 강제 구축 필요", "불가능"],
              ["도입 비용", "웹 52종·MCP 무료 ($29 Pro 평생 패스)", "좌석당 월 $15 ~ $45 구독", "엔지니어링 인건비 낭비"]
            ]
          }
        },
        {
          h2: "Claude Code · Cursor · Antigravity에 `vaultfile-mcp` 로컬 자동화 연결하기",
          paragraphs: [
            "개발자가 매번 브라우저에 로그를 복사해 넣는 번거로움을 없애기 위해 VaultFile은 외부 의존성 0개·MIT 오픈소스 MCP 서버(`vaultfile-mcp`, Glama A등급 인증)를 제공합니다. Claude Code나 Cursor에서 `redact_pii`를 로컬 `filePath` 대상으로 호출하면 원본 파일을 절대 덮어쓰지 않는 읽기 전용(read-only) 방식으로 안전하게 마스킹된 텍스트만 AI에 전달합니다."
          ]
        }
      ],
      howToHeading: "ChatGPT·Claude 입력 전 10초 로컬 개인정보 익명화 5단계",
      howToSteps: [
        "VaultFile 'AI 프롬프트 개인정보 마스킹기'를 브라우저에서 엽니다 (오프라인 비행기 모드 지원).",
        "계약서·고객 문의·운영 로그 텍스트를 붙여넣거나 `.txt`/`.log`/`.csv` 파일을 드래그해 넣습니다.",
        "AI 분석용이라면 '문맥 유지 토큰 (`[EMAIL_1]`, `[API_KEY_1]`)' 모드를 선택합니다.",
        "상단 탐지 요약 배지에서 마스킹된 이메일·카드·IBAN·시크릿 키 건수를 즉시 확인합니다.",
        "완성된 안전한 텍스트를 복사해 ChatGPT·Claude·Gemini에 붙여넣어 업무를 진행합니다."
      ],
      faqHeading: "자주 묻는 질문 (FAQ: AI 개인정보 마스킹)",
      faqs: [
        {
          q: "개인정보를 찾기 위해 또 다른 클라우드 AI를 호출하는 건 아닌가요?",
          a: "절대 아닙니다. 100% 브라우저 내부 JavaScript 패턴과 Luhn·Mod-97 수학 검증만으로 1ms 내에 로컬 처리되며 외부 네트워크 요청은 정확히 0건입니다."
        },
        {
          q: "어떤 종류의 API 키와 개인정보를 자동으로 잡아내나요?",
          a: "이메일, 미국 SSN, Luhn 유효 신용카드 번호, Mod-97 유효 유럽 IBAN, 전화번호, IPv4, 그리고 AWS(`AKIA`), OpenAI(`sk-`), Stripe(`sk_live_`), GitHub(`ghp_`) 시크릿 토큰을 탐지합니다."
        },
        {
          q: "이미 실수로 ChatGPT에 붙여넣은 API 키가 있다면 어떻게 해야 하나요?",
          a: "즉시 해당 서비스 콘솔에서 기존 키를 폐기(Revoke)하고, VaultFile의 'WebCrypto 256-bit 시크릿 키 생성기'로 안전한 새 키를 오프라인 발급해 교체하세요."
        },
        {
          q: "텍스트가 아니라 PDF 계약서 속 계좌번호·주민번호를 가리고 싶을 때는?",
          a: "VaultFile의 'PDF 영구 마스킹(픽셀 평탄화)' 도구를 쓰면 텍스트 레이어 자체를 소멸시켜 AI나 외부인에게 공유해도 원본 복원이 불가능합니다."
        },
        {
          q: "사내 개발팀이 Claude Code나 Cursor에서 자동 실행하려면?",
          a: "`/files/mcp/` 페이지에서 커밋 해시가 고정된 `npx` 설치 명령어 한 줄을 복사해 등록하면 별도 서버 구축 없이 로컬 stdio로 즉시 연동됩니다."
        }
      ],
      internalToolsHeading: "함께 쓰면 좋은 AI 보안 · 개발자 로컬 도구",
      internalTools: [
        { name: "AI 프롬프트 개인정보 마스킹", url: "https://ddukkit.com/files/ko/pii-text-redactor/", desc: "이메일·카드·IBAN·API 키 1ms 로컬 익명화." },
        { name: "VaultFile MCP 서버 (Glama A)", url: "https://ddukkit.com/files/mcp/", desc: "Claude Code·Cursor·Antigravity용 무의존 로컬 MCP." },
        { name: "오프라인 JWT · JSON/YAML 디코더", url: "https://ddukkit.com/files/ko/json-jwt-formatter/", desc: "jwt.io 대신 로컬 RAM에서 운영 JWT 토큰 안전 분석." },
        { name: "256-bit .env 시크릿 · UUID v7 생성기", url: "https://ddukkit.com/files/ko/secret-password-key-generator/", desc: "유출 키 교체용 WebCrypto 암호학 시크릿 로컬 발급." },
        { name: "계약서·코드 텍스트 비교 (Diff)", url: "https://ddukkit.com/files/ko/text-code-diff-checker/", desc: "외부 전송 없이 계약서·설정파일 변경점 하이라이트 비교." },
        { name: "글자수·바이트·LLM 토큰 계산기", url: "https://ddukkit.com/files/ko/word-byte-token-counter/", desc: "프롬프트 예상 토큰과 UTF-8 바이트 로컬 즉시 계측." }
      ],
      referencesHeading: "공식 AI 보안 가이드라인 및 표준 출처",
      references: [
        { label: "OWASP LLM Top 10 — LLM02 민감 정보 노출(Sensitive Information Disclosure)", url: "https://genai.owasp.org/llm-top-10/" },
        { label: "개인정보보호위원회 — 생성형 AI 개인정보 처리 안내서", url: "https://www.pipc.go.kr/" },
        { label: "VaultFile MCP Server 공식 Glama 검증 페이지 (A등급)", url: "https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp" }
      ]
    }
  },

  "convert-qbo-ofx-bank-statements-to-csv": {
    en: {
      metaTitle: "Convert Bank OFX, QFX & QBO to QuickBooks / Xero / Excel CSV Locally (Zero Upload)",
      title: "How to Convert Bank OFX, QFX & QBO Statements to Clean QuickBooks, Xero & Excel CSV Without Uploading Financial Ledgers",
      desc: "Stop uploading corporate bank statements and credit card ledgers to unknown cloud converters. Complete bookkeeping guide covering OFX 1.x SGML vs 2.x XML parsing, QuickBooks 3-Column CSV headers, Xero bank feed formatting, and Excel UTF-8 BOM fixes — 100% in browser RAM.",
      readMin: 11,
      dateModified: "2027-01-02",
      toolLabel: "Bank Statement QBO/OFX → CSV Cleaner (0 Bytes Uploaded)",
      toolDesc: "Parse .ofx, .qfx, and .qbo bank exports into QuickBooks Online, Xero, or Excel UTF-8 BOM CSV strictly inside local browser memory.",
      blocks: [
        {
          h2: "Why Uploading Bank Statements (.OFX / .QBO / .QFX) to Cloud Converters Is a Severe Accounting Risk",
          paragraphs: [
            "Every month-end close, bookkeepers, CPAs, controllers, and indie founders download transaction exports from banks that only offer Web Connect `.QBO`, Quicken `.QFX`, or Open Financial Exchange `.OFX` files—only to discover they need a clean `.CSV` to reconcile in Microsoft Excel, import historical periods into QuickBooks Online, or upload into Xero.",
            "Typing 'convert QBO to CSV' into a search engine leads directly to dozens of paid SaaS utilities and ad-heavy cloud upload sites. Uploading a `.QBO` or `.OFX` file to an external web server exposes full account routing metadata (`<BANKID>`, `<ACCTID>`), exact payroll disbursements, vendor pricing, client retainers, and corporate cash reserves to a third-party backend you do not audit."
          ],
          subsections: [
            {
              h3: "Under the Hood: OFX 1.x SGML vs. OFX 2.x Strict XML",
              paragraphs: [
                "Many legacy banks still emit OFX 1.02–1.6 files formatted in SGML—meaning leaf tags like `<DTPOSTED>20261215120000` and `<TRNAMT>-148.50` have no closing `</DTPOSTED>` tags, which crashes standard XML parsers. Modern institutions emit OFX 2.x XML with encoded entities like `&amp;` inside `<NAME>` merchant descriptions. VaultFile's local parser handles both SGML and XML `<STMTTRN>` transaction blocks cleanly, normalizes dates to `YYYY-MM-DD`, decodes XML entities in a single safe pass (preventing double-unescaping bugs), and outputs spotless RFC 4180 CSV."
              ]
            }
          ]
        },
        {
          h2: "Exact Column Schemas Required by QuickBooks Online, Xero & Excel",
          paragraphs: [
            "Bank feed imports fail most often because of subtle header mismatches, reversed debit/credit signs, or missing UTF-8 BOM headers causing international vendor names to turn into garbled characters in desktop Excel. Selecting the right output template eliminates manual spreadsheet reformatting:"
          ],
          table: {
            headers: [
              "Accounting Platform",
              "VaultFile Output Preset",
              "Required Columns & Formatting Rules",
              "Common Import Pitfall Prevented"
            ],
            rows: [
              ["QuickBooks Online", "QuickBooks 3-Column CSV", "`Date`, `Description`, `Amount` (ISO/MM-DD-YYYY, signed `+/-` values, no currency `$` symbols)", "Prevents `$` symbol parse errors & merged debit/credit sign inversions"],
              ["Xero Accounting", "Xero Bank Statement CSV", "`*Date`, `*Amount`, `Payee`, `Description`, `Reference`, `Check Number`", "Preserves FITID transaction reference to stop duplicate reconciliation lines"],
              ["Microsoft Excel / Google Sheets", "Excel UTF-8 BOM Master CSV", "Full ledger (`Date`, `Type`, `Amount`, `Payee`, `Memo`, `FITID`) with `EF BB BF` UTF-8 BOM", "Eliminates garbled accents/CJK merchant names in desktop Excel"]
            ]
          }
        },
        {
          h2: "Local Browser vs. Paid Desktop/Cloud OFX Converters: Cost & Security Audit",
          paragraphs: [
            "Specialized OFX/QBO conversion software frequently charges $59–$199 per year just to parse a plain-text transaction schema. Compare the economics and compliance posture:"
          ],
          table: {
            headers: [
              "Criterion",
              "VaultFile Browser + MCP (`parse_ofx_to_csv`)",
              "Cloud OFX-to-CSV Web Sites",
              "Paid Desktop Converter Suites"
            ],
            rows: [
              ["Financial Ledger Privacy", "0 bytes uploaded (works in Airplane Mode)", "Full bank statement uploaded to remote server", "Local, but closed-source installer"],
              ["Annual Software Cost", "$0 Free (52 tools) / $29 Lifetime Pro optional", "$19 – $49 / month recurring subscription", "$59 – $199 / year per machine"],
              ["Supports OFX 1.x SGML + 2.x XML + QBO + QFX", "Yes — unified tolerant parser", "Often caps at 10 transactions in free trial", "Yes"],
              ["Works on Mac, Windows, Chromebook & Linux", "Yes — instant browser execution", "Yes (requires internet)", "OS-locked license key"],
              ["AI Bookkeeping Automation (MCP)", "Yes — `parse_ofx_to_csv` in `vaultfile-mcp`", "No", "No"]
            ]
          }
        },
        {
          h2: "Bookkeeper Month-End Security & Reconciliation Checklist",
          paragraphs: [
            "Follow these best practices whenever processing client bank exports across multiple entities:"
          ],
          bullets: [
            "Verify transaction count & running net sum: Confirm total row count and net cash flow in Excel match the bank PDF statement ending balance before importing into QuickBooks or Xero.",
            "Keep `<FITID>` unique IDs when archiving: Storing the Financial Institution Transaction ID prevents accidental duplicate imports when date ranges overlap.",
            "Never email raw CSVs unencrypted: If sending cleaned reports externally, scrub sensitive memo fields via VaultFile's PII Scrubber or compare monthly PDF statements offline with Visual PDF Diff.",
            "Automate multi-account batch folders: Accounting firms reconciling dozens of monthly client accounts can also call `parse_ofx_to_csv` locally inside Claude Code or Cursor via `vaultfile-mcp`."
          ]
        }
      ],
      howToHeading: "Step-by-Step: Convert QBO, OFX or QFX Bank Exports to Clean CSV Locally",
      howToSteps: [
        "Download your `.QBO`, `.OFX`, or `.QFX` statement from your bank's online portal.",
        "Open VaultFile's Bank Statement QBO/OFX → CSV Cleaner (optionally toggle DevTools Offline Mode to verify zero network traffic).",
        "Choose your target accounting template: QuickBooks Online CSV, Xero CSV, or Universal Excel UTF-8 BOM CSV.",
        "Drop your `.qbo` / `.ofx` / `.qfx` file into the dropzone — parsing executes immediately inside browser RAM.",
        "Inspect the live parsed preview table (normalized `YYYY-MM-DD` dates, clean Payee/Memo descriptions, signed amounts).",
        "Click Download `.csv` and upload directly into QuickBooks Online, Xero, or Excel with zero encoding errors."
      ],
      faqHeading: "Frequently Asked Questions (Local QBO / OFX / QFX to CSV Conversion)",
      faqs: [
        {
          q: "Is it safe to convert confidential business bank statements in VaultFile?",
          a: "Yes. Every byte of your `.QBO`, `.OFX`, or `.QFX` file stays strictly in local tab memory (0 bytes transmitted over the network). You can physically disconnect Wi-Fi after loading the page and convert with identical results."
        },
        {
          q: "What is the difference between OFX, QFX, and QBO file formats?",
          a: "All three share the exact same underlying Open Financial Exchange transaction structure (`<STMTTRN>`). `.QBO` adds an Intuit QuickBooks bank branding tag (`INTU.BID`) and `.QFX` is Quicken's branded variant—VaultFile parses all three identically."
        },
        {
          q: "Why does QuickBooks Online reject some manually edited CSV files?",
          a: "QuickBooks strictly rejects rows with currency symbols (`$`, `€`), extra summary footer lines, or non-standard date formats. VaultFile outputs clean numeric amounts and uniform dates ready for immediate import."
        },
        {
          q: "My exported CSV shows garbled foreign merchant names in Excel — how do I fix it?",
          a: "VaultFile automatically prepends a UTF-8 Byte Order Mark (BOM) to Excel CSV exports so Microsoft Excel interprets UTF-8 international vendor names properly on double-click. For existing broken CSVs, use our CSV Encoding Fixer."
        },
        {
          q: "Can I also generate clean multi-currency freelance PDF invoices locally?",
          a: "Yes — VaultFile includes a completely free, watermark-free USD/EUR/GBP/JPY PDF Invoice Generator with automatic tax/VAT math right beside the bank statement cleaner."
        }
      ],
      internalToolsHeading: "Related Local Accounting, Finance & B2B Document Tools",
      internalTools: [
        { name: "Bank Statement QBO/OFX → CSV Cleaner", url: "https://ddukkit.com/files/bank-statement-csv-cleaner/", desc: "Local SGML/XML parser for QuickBooks, Xero & Excel UTF-8 BOM CSV." },
        { name: "Garbled CSV Encoding Fixer & Deduplicator", url: "https://ddukkit.com/files/csv-encoding-fixer/", desc: "Repair broken Excel encodings and strip duplicate rows offline." },
        { name: "Free Freelance PDF Invoice Generator", url: "https://ddukkit.com/files/invoice-pdf-generator/", desc: "Issue watermark-free USD/EUR/GBP/JPY invoices locally in seconds." },
        { name: "Visual 2-PDF Contract Diff", url: "https://ddukkit.com/files/pdf-compare-diff/", desc: "Spot altered invoice totals or contract terms without Acrobat Pro." },
        { name: "JSON ↔ CSV / SQL / Markdown Converter", url: "https://ddukkit.com/files/json-to-csv/", desc: "Turn Stripe or accounting API JSON exports into clean spreadsheets." },
        { name: "VaultFile MCP Server (`parse_ofx_to_csv`)", url: "https://ddukkit.com/files/mcp/", desc: "Run local OFX-to-CSV conversions directly inside AI coding agents." }
      ],
      referencesHeading: "Official Financial Data & Accounting Import Specifications",
      references: [
        { label: "Financial Data Exchange (FDX) — Open Financial Exchange (OFX) Specification Archive", url: "https://financialdataexchange.org/" },
        { label: "Intuit QuickBooks Online — Format CSV Files in Excel to Get Bank Transactions", url: "https://quickbooks.intuit.com/learn-support/" },
        { label: "Xero Central — Import a CSV Bank Statement Template Guide", url: "https://central.xero.com/" },
        { label: "IETF RFC 4180 — Common Format and MIME Type for CSV Files", url: "https://datatracker.ietf.org/doc/html/rfc4180" }
      ]
    }
  },

  "strip-iphone-gps-exif-metadata-photos": {
    en: {
      metaTitle: "How to View & Losslessly Strip iPhone GPS EXIF Metadata From Photos (0 Upload · 2027)",
      title: "How to Inspect & Losslessly Strip iPhone GPS Coordinates and EXIF Metadata Before Sharing Photos Online",
      desc: "Every smartphone photo can leak your home latitude/longitude to within 3 meters, exact timestamp, and device serials. Learn why binary JPEG APP1 stripping preserves 100% original pixel quality while re-encoding degrades photos — and verify 0-byte upload locally.",
      readMin: 10,
      dateModified: "2027-01-02",
      toolLabel: "EXIF & GPS Location Metadata Scrubber (100% Lossless)",
      toolDesc: "Inspect hidden GPS coordinates, iPhone model, and timestamps inside your photos first, then strip APP1–APP15 segments losslessly in browser RAM.",
      blocks: [
        {
          h2: "What Hidden Privacy Data Lives Inside Every iPhone & Android Photo?",
          paragraphs: [
            "When you snap a quick photo of a sofa for Facebook Marketplace, a watch for a forum post, an apartment view for a blog, or a document for an online application, your phone silently embeds a structured TIFF/EXIF header right inside the image's binary `APP1` segment. That hidden header routinely includes exact GPS latitude and longitude accurate to roughly 3–5 meters, altitude, compass bearing, exact second of capture, camera make/model (e.g., iPhone 16 Pro), lens serial numbers, and even embedded low-resolution thumbnails of the uncropped original photo.",
            "While major consumer social networks like Instagram or X strip EXIF upon upload, dozens of everyday channels preserve raw EXIF verbatim: email attachments, direct forum uploads, WordPress/Ghost blogs, Craigslist/classifieds mirrors, Slack/Discord raw files, Google Drive shares, and PDF documents assembled from raw smartphone photos."
          ],
          subsections: [
            {
              h3: "Why Uploading Private Home Photos to an 'Online EXIF Remover' Backfires",
              paragraphs: [
                "Sending a photo containing your exact home GPS coordinates to an unknown cloud EXIF-removal website hands the third-party server the exact geolocation and photo you were trying to hide—paired with your IP address. True photo privacy requires inspecting and removing metadata locally before the image ever touches a network socket."
              ]
            }
          ]
        },
        {
          h2: "Lossless Binary Segment Stripping vs. Destructive Canvas Re-Encoding",
          paragraphs: [
            "Most quick web tools 'remove EXIF' by drawing your photo onto an HTML5 Canvas and re-exporting a brand-new JPEG. While that drops EXIF, it introduces generational JPEG compression artifacts, shifts subtle color tones, and can alter file size unpredictably.",
            "VaultFile treats JPEGs surgically: it parses the JPEG binary marker stream (`FF D8` Start-of-Image through `FF DA` Start-of-Scan) using a pure-JS `DataView`, reveals every leaked EXIF/GPS tag visually on screen first, and then excises only the `APP1` (EXIF/XMP), `APP2–APP15`, and `COM` comment markers while copying the compressed Huffman image bitstream byte-for-byte. You get 0% quality loss and 100% metadata removal."
          ],
          table: {
            headers: [
              "EXIF Removal Method",
              "VaultFile Binary APP1 Stripper",
              "Canvas Re-Encode Web Tools",
              "Cloud EXIF Remover Sites"
            ],
            rows: [
              ["JPEG Pixel Quality Loss", "0% — 100% byte-identical image scan", "Generational JPEG re-compression blur", "Often re-encoded or downscaled"],
              ["GPS / EXIF Sent Over Internet", "0 bytes (100% local RAM inspection)", "0 bytes (if local), degrades quality", "100% of original GPS photo uploaded"],
              ["Pre-Scrub Visual Audit of Leaked Tags", "Yes — shows exact GPS, camera & date tags", "Rarely shown", "Server-side only"],
              ["Batch Multi-Photo Processing (.ZIP)", "Up to 25 photos free / 500 with Pro", "Usually 1 photo at a time", "Watermarks, ads, or file-size caps"],
              ["Strips Embedded Original Thumbnails", "Yes — removes full APP1 IFD1 thumbnail", "Yes", "Inconsistent"]
            ]
          }
        },
        {
          h2: "High-Risk Scenarios Where EXIF Scrubbing Is Essential",
          paragraphs: [
            "Always run a 1-second local EXIF check before sharing images in these five real-world contexts:"
          ],
          bullets: [
            "Local marketplaces & classifieds (Facebook Marketplace, eBay, Vinted, Danggeun): Selling high-value electronics, bikes, or collectibles photographed inside your home should never advertise your exact street address.",
            "Journalism, whistleblowing & activist reporting: Source photos must be stripped of both GPS coordinates and unique camera serials/timestamps before publication.",
            "E-commerce & SEO blogs: Removing 40–90 KB of bloated ICC profiles and Photoshop XMP history also shrinks page weight and boosts Google Core Web Vitals.",
            "Real-estate & Airbnb listings: Prevent unauthorized visitors from geolocating vacant properties prior to confirmed bookings.",
            "Combining photos into PDFs: Scrub GPS tags before bundling smartphone scans into PDFs (or run VaultFile's Workflow Pipeline to resize, compress to exact KB, strip EXIF, watermark, and ZIP in one click)."
          ]
        }
      ],
      howToHeading: "Step-by-Step: Inspect & Losslessly Remove GPS EXIF From Photos Locally",
      howToSteps: [
        "Open VaultFile's EXIF & GPS Location Metadata Scrubber on desktop or mobile (works even in Airplane Mode).",
        "Drop up to 25 JPG, PNG, or WebP photos (or click '⚡ Try Instant Sample' to inspect a demo GPS-tagged JPEG).",
        "Review the instant Privacy Scan banner showing exact discovered EXIF blocks, camera model, date, and GPS coordinates.",
        "VaultFile automatically strips all APP1–APP15 and COM metadata segments losslessly inside browser memory in milliseconds.",
        "Download cleaned `-clean.jpg` photos individually or click 'Download All (.ZIP)' for full batches.",
        "Optionally chain cleaned photos directly into VaultFile's Workflow Pipeline to convert to WebP, resize, or add copyright watermarks."
      ],
      faqHeading: "Frequently Asked Questions (Lossless EXIF & GPS Removal)",
      faqs: [
        {
          q: "Does VaultFile reduce my photo resolution or sharpness when removing EXIF?",
          a: "Not by a single pixel on JPEG files. Our binary DataView parser excises only the APP1–APP15 and comment markers while leaving the original JPEG entropy-coded image stream completely untouched."
        },
        {
          q: "Doesn't the iPhone Share Sheet already let me turn off Location?",
          a: "Only when you remember to tap Options → toggle Location OFF on every single share action, and it still keeps camera model, lens, and exact shoot timestamps unless stripped completely. Dropping photos into VaultFile guarantees total metadata removal across batches."
        },
        {
          q: "What about iPhone .HEIC photos — how do I strip EXIF and convert to JPG at once?",
          a: "Use VaultFile's HEIC to JPG Converter or 1-Click Workflow Pipeline: decoding HEIC onto a clean Canvas automatically strips every iOS GPS, Live Photo, and Apple MakerNote tag while outputting universal JPG or WebP."
        },
        {
          q: "Can PNG and WebP files also contain hidden metadata?",
          a: "Yes — PNGs can store `tEXt`, `iTXt`, `zTXt`, and `eXIf` chunks (including AI prompt generation parameters from Stable Diffusion/ComfyUI!), and WebP supports EXIF/XMP chunks. VaultFile scrubs PNG and WebP cleanly into metadata-free pixel buffers."
        },
        {
          q: "Can I prove to my team or readers that zero photos are uploaded?",
          a: "Yes. Open Chrome DevTools (F12 → Network), check Offline, and scrub a batch of photos—everything completes in milliseconds with 0 bytes transferred."
        },
        {
          q: "How can photographers or e-commerce teams process 100–500 photos with saved rules?",
          a: "Unlock VaultFile Pro ($29 one-time Lifetime Pass) to raise batch capacity from 25 to 500 files, save reusable Workflow Pipeline recipes (Resize + Compress + Watermark + Strip EXIF + Rename + ZIP), and remove all ads."
        }
      ],
      internalToolsHeading: "Related Local Photo Privacy & E-Commerce Optimization Tools",
      internalTools: [
        { name: "EXIF & GPS Location Metadata Scrubber", url: "https://ddukkit.com/files/remove-exif-metadata/", desc: "Inspect leaked GPS tags and strip JPEG APP1 segments 100% losslessly." },
        { name: "1-Click Workflow Pipeline (EXIF + Resize + ZIP)", url: "https://ddukkit.com/files/workflow-pipeline/", desc: "Chain resize, exact-KB compression, watermark, EXIF strip & ZIP in one pass." },
        { name: "HEIC to JPG / WebP Batch Converter", url: "https://ddukkit.com/files/heic-to-jpg/", desc: "Convert Apple iPhone HEIC batches locally without uploading personal albums." },
        { name: "PNG / JPG to WebP & AVIF Optimizer", url: "https://ddukkit.com/files/png-to-webp/", desc: "Cut website image weight by up to 85% for Core Web Vitals." },
        { name: "Smart Image Compressor (Exact KB Lock)", url: "https://ddukkit.com/files/compress-image/", desc: "Hit exact 20KB, 50KB, or 100KB upload caps via local binary search." },
        { name: "US Visa & EU Passport Photo Resizer", url: "https://ddukkit.com/files/passport-photo-resizer/", desc: "Crop biometric ID portraits locally with zero face-photo uploads." }
      ],
      referencesHeading: "Official Image Metadata & Privacy Specifications",
      references: [
        { label: "CIPA / JEITA — Exchangeable Image File Format (Exif) Standard Specification", url: "https://www.cipa.jp/std/std-sec_e.html" },
        { label: "Adobe XMP — Extensible Metadata Platform Specification", url: "https://www.adobe.com/devnet/xmp.html" },
        { label: "Electronic Frontier Foundation (EFF) — Surveillance Self-Defense: Protecting Photo Metadata", url: "https://ssd.eff.org/" },
        { label: "W3C — Media & Image Format Privacy Considerations", url: "https://www.w3.org/TR/" }
      ]
    }
  }
};
