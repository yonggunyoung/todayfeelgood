/**
 * VaultFile Per-Tool Unique Technical Architecture, Specs & Domain FAQs (AdSense E-E-A-T & Anti-Boilerplate Engine)
 * Eliminates cross-page template duplication across all 560 tool pages by supplying engine-authentic
 * specifications, real byte-level processing explanations, use-case scenarios, and 2 tool-specific FAQs.
 */

const SPEC_LABELS = {
  en: { heading: "Technical Engine Specs & Real-World Use Cases", engine: "Local Engine", formats: "Supported Formats", privacy: "Network Transfer", bestFor: "Best Used For" },
  ko: { heading: "로컬 엔진 기술 사양 및 실전 활용 분야", engine: "로컬 처리 엔진", formats: "지원 입·출력 포맷", privacy: "외부 네트워크 전송", bestFor: "핵심 추천 용도" },
  ja: { heading: "ローカル処理エンジンの技術仕様と主な用途", engine: "ローカル処理エンジン", formats: "対応入出力フォーマット", privacy: "外部通信量", bestFor: "おすすめの用途" },
  "zh-tw": { heading: "本機處理引擎技術規格與實戰應用", engine: "本機引擎", formats: "支援輸入／輸出格式", privacy: "外部網路傳輸", bestFor: "最佳適用場景" },
  de: { heading: "Technische Engine-Spezifikation & Praxis-Einsatz", engine: "Lokale Engine", formats: "Unterstützte Formate", privacy: "Netzwerk-Upload", bestFor: "Ideal geeignet für" },
  fr: { heading: "Spécifications Techniques Locales & Cas d'Usage", engine: "Moteur local", formats: "Formats pris en charge", privacy: "Transfert réseau", bestFor: "Idéal pour" },
  it: { heading: "Specifiche Tecniche del Motore Locale e Casi d'Uso", engine: "Motore locale", formats: "Formati supportati", privacy: "Trasferimento rete", bestFor: "Ideale per" },
  pl: { heading: "Specyfikacja Silnika Lokalnego i Zastosowania", engine: "Silnik lokalny", formats: "Obsługiwane formaty", privacy: "Wysyłka sieciowa", bestFor: "Najlepsze zastosowania" },
  es: { heading: "Especificaciones Técnicas Locales y Casos de Uso", engine: "Motor local", formats: "Formatos admitidos", privacy: "Transferencia de red", bestFor: "Ideal para" },
  pt: { heading: "Especificações Técnicas Locais e Casos de Uso", engine: "Motor local", formats: "Formatos suportados", privacy: "Transferência de rede", bestFor: "Ideal para" },
};

const ENGINE_SPECS = {
  pipeline: {
    engine: "Multi-Stage Canvas + Binary EXIF Stripper + fflate DEFLATE ZIP",
    formats: "JPG, PNG, WebP, HEIC, SVG → Optimized Images + Pattern-Renamed .ZIP",
    bestForEn: "E-commerce product catalogs (Shopify/Coupang), agency handoffs, and photographers batch-preparing 25–500 web assets in one deterministic click.",
    bestForKo: "스마트스토어·쇼피파이 상품 썸네일 일괄 규격화, 에이전시 납품용 워터마크+리사이즈+EXIF 제거+ZIP 패키징 원클릭 자동화.",
    deepEn: "Unlike single-purpose web converters that force you to download and re-upload files 5 times across separate tabs, VaultFile's Workflow Pipeline keeps intermediate binary Blobs directly inside browser RAM. Each file flows sequentially through decoding, aspect-safe resizing, binary-search KB compression, optional copyright watermarking, APP1 EXIF stripping, slug renaming, and fflate ZIP archiving in one uninterrupted pass.",
    deepKo: "단일 변환 사이트에서 파일을 5번씩 올리고 내리는 비효율 대신, 브라우저 RAM 안에서 디코딩 → 리사이즈 → 목표 KB 이진탐색 압축 → 워터마크 → EXIF 삭제 → 파일명 일괄 정규화 → fflate ZIP 묶기를 단 한 번의 로컬 파이프라인으로 연속 실행합니다.",
    faqEn: [
      { q: "Can I save and reuse my custom pipeline settings later?", a: "Yes — VaultFile Pro lets you save named workflow recipes locally in your browser so recurring e-commerce or publishing pipelines run with one click up to 500 files at once." },
      { q: "Does chaining multiple stages degrade image quality twice?", a: "No. All pixel operations execute on a single uncompressed Canvas bitmap in memory and encode to your target JPG/WebP format only once at the final stage." },
    ],
    faqKo: [
      { q: "자주 쓰는 파이프라인 설정을 프리셋으로 저장해 재사용할 수 있나요?", a: "네. VaultFile Pro에서는 커스텀 워크플로우 레시피를 이름으로 저장해 두고 매번 동일한 리사이즈·용량·워터마크·파일명 규칙을 원클릭(최대 500개)으로 반복 실행할 수 있습니다." },
      { q: "여러 단계를 한 번에 거치면 화질이 중복 열화되지 않나요?", a: "중간 단계는 모두 무압축 메모리 비트맵(Canvas) 상태로 처리하고 마지막 출력 시점에만 단 1회 인코딩하므로 화질 손실을 최소화합니다." },
    ],
  },
  "merge-pdf": {
    engine: "pdf-lib v1.17.1 Pure-JS PDF Object Graph Assembler",
    formats: "Multiple .pdf files → Single merged .pdf (vector-lossless)",
    bestForEn: "Combining signed NDAs, tax appendices, monthly invoices, real-estate disclosures, and multi-part scholarship applications without server exposure.",
    bestForKo: "계약서 본문+별첨 서류 병합, 세금계산서·증빙 묶음, 입사지원서·포트폴리오 통합 PDF 제작.",
    deepEn: "VaultFile merges PDFs at the native PDF object-stream level using pdf-lib's copyPages() API. Because vector fonts, crisp text glyphs, vector charts, and internal link geometry are copied directly without rasterizing pages into bitmaps, merged contracts retain 100% sharp print fidelity and selectable text.",
    deepKo: "pdf-lib의 네이티브 오브젝트 스트림 복사(copyPages) 방식으로 페이지를 결합하므로 문서를 이미지로 재압축하지 않고 벡터 폰트, 선명한 텍스트 선택 기능, 인쇄 해상도를 100% 원본 그대로 보존합니다.",
    faqEn: [
      { q: "Does merging PDFs reduce text sharpness or break copy-paste?", a: "No. Pages are concatenated losslessly at the PDF object level, preserving selectable vector text, embedded font subsets, and original page dimensions." },
      { q: "How many PDFs can I combine at once?", a: "You can merge up to 25 PDF files per batch completely free, or up to 500 files with VaultFile Pro, constrained only by your device RAM." },
    ],
    faqKo: [
      { q: "PDF를 합치면 글자가 흐려지거나 텍스트 복사가 깨지나요?", a: "아니요. 비트맵 변환 없이 PDF 객체 단위로 무손실 결합하므로 원본 벡터 글꼴과 드래그·복사 기능이 100% 유지됩니다." },
      { q: "한 번에 몇 개의 PDF 파일을 합칠 수 있나요?", a: "무료 모드에서 한 번에 최대 25개, Pro 패스에서는 최대 500개까지 기기 메모리가 허용하는 한 무제한 횟수로 병합할 수 있습니다." },
    ],
  },
  "compress-pdf": {
    engine: "Mozilla PDF.js v3.11 + pdf-lib Adaptive DPI & Binary-Search Quantizer",
    formats: "Scanned or Vector .pdf → Exact Target-KB .pdf (100KB / 200KB / 500KB / custom)",
    bestForEn: "Meeting strict 100KB–500KB portal caps on government visa gateways, university admissions, court e-filing, and HR onboarding forms.",
    bestForKo: "관공서·비자·장학금·전자소송·채용 포털의 100KB/200KB/500KB 엄격한 첨부 용량 제한을 개인정보 유출 없이 정확히 통과할 때.",
    deepEn: "First, VaultFile inspects whether your PDF is already compact vector geometry so lossless stream re-saving can shrink it without touching crisp text. For heavy smartphone or flatbed scans, it steps through calibrated DPI ceilings (150 → 115 → 96 → 72 DPI) and runs a fast binary search over JPEG quantization factors until the rebuilt PDF lands cleanly below your exact KB ceiling.",
    deepKo: "먼저 원본이 가벼운 벡터 문서인지 검사해 불필요한 화질 저하(오히려 용량이 커지는 현상)를 방어합니다. 고해상도 스캔 PDF는 단계별 DPI(150→115→96→72 DPI)와 이진 탐색 JPEG 품질 수렴 알고리즘으로 지정 KB 미만에서 최대 가독성을 확보합니다.",
    faqEn: [
      { q: "Why does VaultFile hit exact 100KB/200KB caps better than generic 'Medium' presets?", a: "Generic presets guess a single blind ratio. VaultFile iteratively measures the actual output byte size in RAM and converges right below your target ceiling to preserve maximum text legibility." },
      { q: "What if my 10-page scanned PDF still looks blurry under 100KB?", a: "With ~10KB per page, remove unneeded cover/instruction pages first via Split PDF, or verify whether the portal allows 200KB or 500KB." },
    ],
    faqKo: [
      { q: "일반 사이트의 '보통/강력 압축'보다 100KB·200KB 맞춤이 정확한 이유는?", a: "단일 고정 비율 대신 실제 출력 바이트 수를 로컬에서 반복 계측하며 목표 상한선 직전까지 품질을 끌어올려 가독성과 용량 통과를 동시에 잡기 때문입니다." },
      { q: "10페이지 이상 스캔본을 100KB 이하로 줄였더니 글자가 흐릿하면 어떻게 하나요?", a: "페이지당 할당 바이트가 10KB 미만이면 물리적 한계가 생깁니다. 먼저 'PDF 분할'로 불필요한 표지·안내 페이지를 제거하거나 포털 허용 한도(200KB/500KB)를 확인하세요." },
    ],
  },
  "split-pdf": {
    engine: "pdf-lib Range Extractor & fflate Multi-PDF ZIP Bundler",
    formats: "Single multi-page .pdf → Extracted range .pdf or Per-page .zip",
    bestForEn: "Pulling only signature pages from a 60-page lease, isolating individual tax schedules, or bursting monthly statement packets into single-page files.",
    bestForKo: "수십 페이지 계약서에서 서명 페이지만 발췌하거나, 합본 명세서를 페이지별 개별 PDF ZIP으로 즉시 분리할 때.",
    deepEn: "Enter flexible ranges such as '1-3, 5, 8-10' or select Burst All Pages. VaultFile validates and clamps out-of-bounds indices safely, copies only requested page dictionaries via pdf-lib without re-encoding graphics, and automatically packages multi-file bursts into a zero-compression-wait fflate ZIP archive.",
    deepKo: "'1-3, 5' 같은 유연한 페이지 범위 추출과 전체 페이지 개별 분할을 모두 지원합니다. 원본 벡터 품질을 건드리지 않고 필요한 페이지만 복사해 즉시 PDF 또는 ZIP으로 내려받습니다.",
    faqEn: [
      { q: "Can I extract non-contiguous pages like 1-2 and 7 into one PDF?", a: "Yes. Enter comma-separated pages and ranges (e.g., 1-2, 7) to compile only those exact pages into a clean new PDF." },
      { q: "Does splitting strip links or alter page orientation?", a: "No. Page dimensions, rotation flags, and vector fonts are preserved identically from the source PDF." },
    ],
    faqKo: [
      { q: "1~2페이지와 7페이지처럼 떨어진 페이지만 묶어 새 PDF로 만들 수 있나요?", a: "네. '1-2, 7'처럼 쉼표와 하이픈으로 지정하면 원하는 페이지만 골라 깔끔한 단일 PDF로 추출됩니다." },
      { q: "분할 후 가로/세로 방향이나 글꼴이 바뀌지 않나요?", a: "원본 페이지의 회전 속성과 벡터 글꼴을 그대로 유지해 복사합니다." },
    ],
  },
  "pdf-to-jpg": {
    engine: "Mozilla PDF.js High-DPI Offscreen Canvas Renderer",
    formats: ".pdf → 150 / 300 DPI .jpg, .png, or .webp (+ auto .zip for multi-page)",
    bestForEn: "Turning PDF slides, menus, flyers, or architectural sheets into crisp social-media images, PowerPoint embeds, or mobile-friendly previews.",
    bestForKo: "PDF 제안서·메뉴판·카드뉴스·도면을 SNS 업로드나 PPT 삽입용 고해상도(150/300 DPI) 이미지로 변환할 때.",
    deepEn: "Each PDF page is parsed locally by PDF.js and rasterized onto a high-DPI HTML5 Canvas at your selected scale (150 DPI for fast web sharing, 300 DPI for crisp print/archival detail), then encoded directly to JPG, lossless PNG, or lightweight WebP inside browser memory.",
    deepKo: "PDF.js 엔진이 각 페이지를 150 DPI(웹 공유용) 또는 300 DPI(인쇄·고화질용) 캔버스에 정밀 렌더링한 뒤 JPG·무손실 PNG·초경량 WebP로 변환해 단일 이미지 또는 ZIP으로 제공합니다.",
    faqEn: [
      { q: "Should I pick 150 DPI or 300 DPI?", a: "Choose 150 DPI for slides, email previews, and web uploads (fast and compact); choose 300 DPI when rendering fine print, diagrams, or invoices for printing." },
      { q: "Which output image format produces the sharpest text?", a: "PNG is lossless and keeps crisp black-on-white typography free of JPEG artifacts; WebP offers nearly identical clarity at ~60% smaller size." },
    ],
    faqKo: [
      { q: "150 DPI와 300 DPI 중 무엇을 선택해야 하나요?", a: "웹 공유·PPT 삽입·이메일 첨부는 150 DPI가 가볍고 빠르며, 작은 글씨 계약서나 인쇄용 도면은 300 DPI를 권장합니다." },
      { q: "텍스트가 가장 선명한 출력 포맷은 무엇인가요?", a: "무손실 PNG가 글자 번짐이 전혀 없고 가장 선명하며, 용량까지 줄이려면 WebP가 효율적입니다." },
    ],
  },
  "images-to-pdf": {
    engine: "pdf-lib Multi-Image A4 / US Letter Layout Composer",
    formats: "Multiple JPG, PNG, WebP → Clean A4, US Letter, or Fit-to-Image .pdf",
    bestForEn: "Bundling photographed expense receipts, multi-page handwritten notes, passport copies, and visual portfolios into one printable PDF.",
    bestForKo: "스마트폰으로 찍은 영수증·서류 사진·신분증 사본·작업물 이미지를 A4/Letter 규격 PDF 한 권으로 정리할 때.",
    deepEn: "VaultFile decodes each image locally, scales it proportionally to fit standard ISO A4 (595×842 pt), US Letter (612×792 pt), or exact full-bleed pixel bounds without distorting aspect ratios, and embeds the compressed image streams directly inside a standards-compliant PDF.",
    deepKo: "이미지 비율을 깨뜨리지 않고 국제 A4(595×842pt), 미국 Letter 또는 원본 여백 없는 규격에 자동 중앙 정렬해 인쇄 및 전자제출에 최적화된 PDF로 묶어줍니다.",
    faqEn: [
      { q: "Will portrait and landscape photos be stretched?", a: "No. Images are aspect-ratio preserved and centered cleanly within the chosen A4/Letter page margins." },
      { q: "Can I mix PNG screenshots and JPG photos in one PDF?", a: "Yes — drop mixed JPG, PNG, and WebP files together and VaultFile embeds them seamlessly in order." },
    ],
    faqKo: [
      { q: "가로 사진과 세로 사진을 함께 넣어도 찌그러지지 않나요?", a: "네. 원본 가로·세로 비율을 유지한 채 용지 여백 안에 자동 맞춤 배치됩니다." },
      { q: "PNG 스크린샷과 JPG 사진을 섞어서 하나의 PDF로 만들 수 있나요?", a: "가능합니다. JPG·PNG·WebP가 섞여 있어도 한 번에 순서대로 결합됩니다." },
    ],
  },
  "sign-watermark-pdf": {
    engine: "pdf-lib Vector Diagonal Watermark & Local Timestamp Stamper",
    formats: ".pdf → Watermarked / Timestamp-Stamped .pdf",
    bestForEn: "Marking draft proposals 'CONFIDENTIAL' or 'DO NOT DISTRIBUTE', adding ID copy purpose notices ('For Bank Verification Only'), and stamping date/approval signatures.",
    bestForKo: "신분증 사본에 '은행 제출용·재사용 금지' 문구를 넣거나 대외비 제안서·견적서에 대각선 워터마크와 서명을 새길 때.",
    deepEn: "Renders crisp semi-transparent diagonal text across every page and embeds a clean footer timestamp signature block directly into the PDF vector layer via pdf-lib—ensuring your ID scan or confidential draft never touches an external signing server.",
    deepKo: "모든 페이지에 반투명 대각선 텍스트와 하단 로컬 타임스탬프 서명을 벡터 레이어로 직접 그려 넣으므로, 민감한 신분증 사본이나 대외비 초안을 외부 전자서명 서버에 올릴 필요가 없습니다.",
    faqEn: [
      { q: "Can I watermark an ID scan with 'For Verification Only' offline?", a: "Yes — that is one of the safest real-world uses of this tool. Toggle Airplane Mode if desired, type your custom purpose text, and stamp locally." },
      { q: "Does the watermark cover important text underneath?", a: "No. Opacity is tuned so the diagonal ownership notice remains clearly visible while keeping all contract text underneath readable." },
    ],
    faqKo: [
      { q: "신분증 사본에 '통신사 개통용 외 사용금지' 워터마크를 안전하게 넣을 수 있나요?", a: "네. 오프라인 비행기 모드에서도 동작하므로 신분증·통장 사본 도용 방지 워터마크 삽입에 가장 안전합니다." },
      { q: "워터마크 때문에 아래 글씨가 안 보이지는 않나요?", a: "반투명도로 정밀 조정되어 문서 본문 가독성은 유지하면서 무단 도용 방지 문구가 선명하게 표시됩니다." },
    ],
  },
  "redact-sanitize-pdf": {
    engine: "pdf-lib Info/XMP Metadata Wiper + Optional Pixel Flattener",
    formats: ".pdf → Metadata-Cleaned or Fully Pixel-Flattened .pdf",
    bestForEn: "Stripping employee usernames, company software versions, revision timestamps, and hidden annotations before sharing legal, RFP, or whistleblowing documents.",
    bestForKo: "입찰 제안서·법무 문서·외부 제출 PDF에 숨어 있는 작성자 Windows 계정명, 사용 프로그램, 수정 이력(XMP)을 완전히 제거할 때.",
    deepEn: "Desktop tools like Word, Acrobat, and macOS Preview silently store Author, Creator, Producer, CreationDate, ModDate, and XML XMP edit trails inside every PDF. VaultFile wipes those dictionary entries and optionally raster-flattens every page into clean pixel images so hidden layers, off-canvas text, and comments are physically impossible to recover.",
    deepKo: "Word·한글·Acrobat이 PDF 내부에 몰래 기록하는 작성자·계정명·생성 프로그램·수정 날짜·XMP 메타데이터를 초기화하며, 필요 시 전체 페이지를 비트맵 평탄화해 숨겨진 주석·레이어 복원 가능성을 원천 차단합니다.",
    faqEn: [
      { q: "What is the difference between metadata stripping and full flattening?", a: "Metadata stripping wipes hidden Author/Producer/XMP fields while keeping text selectable. Full flattening converts every page to pure pixels, permanently destroying hidden layers, annotations, and off-page text." },
      { q: "Why should I sanitize PDFs before submitting competitive bids or legal exhibits?", a: "Hidden metadata often exposes internal employee names, original template creators, or last-minute edit timestamps." },
    ],
    faqKo: [
      { q: "메타데이터 삭제와 전체 픽셀 평탄화의 차이는 무엇인가요?", a: "메타데이터 삭제는 텍스트 선택 기능을 유지하면서 작성자·수정 이력만 지우고, 픽셀 평탄화는 모든 숨김 레이어·주석·복사 가능한 텍스트 객체 자체를 영구 파괴합니다." },
      { q: "외부 제출 전 PDF 메타데이터 정리가 왜 중요한가요?", a: "사내 직원 계정명, 원본 양식 출처, 마감 직전 수정 시각 등 의도치 않은 내부 정보가 파일 속성에 그대로 노출되기 때문입니다." },
    ],
  },
  "rotate-reorder-pdf": {
    engine: "pdf-lib Lossless Page Rotation Matrix & Selective Subsetter",
    formats: ".pdf → Re-oriented & Reordered .pdf",
    bestForEn: "Fixing sideways mobile scans, removing blank reverse pages from duplex scanners, and reordering document packets before submission.",
    bestForKo: "거꾸로·옆으로 스캔된 PDF를 90°/180°/270° 바로잡고 양면 스캔 시 끼어든 빈 페이지를 깔끔하게 삭제할 때.",
    deepEn: "Applies exact 90-degree incremental rotation transforms directly to PDF page dictionaries and compiles only the pages you choose into a clean output file without re-compressing a single embedded image.",
    deepKo: "이미지를 다시 압축하지 않고 PDF 페이지 회전 행렬만 무손실로 수정하고 원하는 페이지 번호만 추출해 원본 화질을 100% 보존합니다.",
    faqEn: [
      { q: "Will rotating a scanned PDF make the file bigger or blurrier?", a: "No. Rotation updates the PDF page rotation metadata losslessly without re-encoding image streams." },
      { q: "Can I both rotate and remove blank pages in one run?", a: "Yes — enter the exact pages to keep (e.g., 1, 3-6) alongside your desired rotation angle." },
    ],
    faqKo: [
      { q: "PDF를 회전하면 용량이 커지거나 화질이 떨어지나요?", a: "아니요. 이미지 재인코딩 없이 페이지 회전 속성만 무손실로 변경합니다." },
      { q: "회전하면서 빈 페이지를 동시에 삭제할 수 있나요?", a: "네. 남길 페이지 번호(예: 1, 3-6)와 회전 각도를 함께 지정하면 한 번에 처리됩니다." },
    ],
  },
  "invoice-pdf": {
    engine: "pdf-lib Vector Commercial Invoice Layout & Tax/VAT Engine",
    formats: "Form Inputs (USD/EUR/GBP/JPY/KRW) → Boardroom-Ready Vector .pdf",
    bestForEn: "Freelancers, consultants, SaaS indie founders, and global contractors issuing clean multi-currency invoices with automatic tax/VAT totals and zero SaaS fees.",
    bestForKo: "해외 클라이언트·프리랜서·1인 기업이 USD/EUR/GBP/JPY 영문 인보이스 PDF를 가입·결제 없이 10초 만에 발행할 때.",
    deepEn: "Computes line-item subtotals, regional tax/VAT percentages, and grand totals directly in your browser and synthesizes a crisp vector PDF invoice with itemized table formatting, payment terms, and zero third-party watermarks or stored client billing records.",
    deepKo: "항목별 금액과 세율(VAT/Tax)을 자동 합산해 깔끔한 영문 비즈니스 레이아웃의 벡터 PDF 인보이스를 생성하며, 고객사 청구 내역이나 계좌 정보가 외부 서버에 일절 저장되지 않습니다.",
    faqEn: [
      { q: "Are my client names, rates, or bank details stored anywhere?", a: "Never. The invoice PDF is assembled purely in local tab memory and disappears as soon as you close or refresh the page." },
      { q: "Does the generated PDF have a 'Created with...' watermark?", a: "Zero watermarks — your invoice looks completely clean and ready to send to enterprise accounts payable." },
    ],
    faqKo: [
      { q: "입력한 고객사 정보나 단가·계좌번호가 서버에 저장되나요?", a: "절대 저장되지 않습니다. 브라우저 탭 메모리에서만 PDF를 조립하고 창을 닫으면 즉시 소멸합니다." },
      { q: "무료 인보이스 하단에 사이트 워터마크가 박히나요?", a: "강제 워터마크가 전혀 없어 해외 기업 정산팀에 바로 제출하실 수 있습니다." },
    ],
  },
  "remove-exif": {
    engine: "Pure-JS Binary JPEG DataView APP1–APP15 / COM Segment Stripper",
    formats: "JPEG (100% lossless byte strip) & PNG/WebP → GPS/EXIF-Clean Photos",
    bestForEn: "Scrubbing home GPS latitude/longitude, iPhone model, lens serials, and exact shoot timestamps before posting to marketplaces, forums, blogs, or journalism.",
    bestForKo: "당근마켓·중고나라·SNS·커뮤니티·이메일에 사진을 올리기 전 집 주소 GPS 좌표와 아이폰 기기 정보를 화질 손실 0%로 삭제할 때.",
    deepEn: "Before scrubbing, VaultFile parses binary TIFF/EXIF headers inside your JPEG to reveal exact leaked tags (GPS coordinates, Make/Model, DateTimeOriginal). For JPEGs, it surgically excises APP1 (EXIF/XMP), APP2–APP15, and COM segments directly at the binary byte level while leaving the original Huffman image scan untouched—meaning 0% generational JPEG quality loss.",
    deepKo: "삭제 전 JPEG 내부의 바이너리 TIFF/EXIF 헤더를 스캔해 노출된 GPS 위도·경도와 카메라 정보를 먼저 보여줍니다. 이후 JPEG 픽셀을 재압축하지 않고 APP1(EXIF/XMP)·COM 메타 세그먼트만 바이너리 단위로 외과적으로 제거해 100% 무손실 화질을 유지합니다.",
    faqEn: [
      { q: "Does removing EXIF from a JPEG degrade photo sharpness?", a: "No. VaultFile uses lossless binary marker stripping on JPEGs so the compressed pixel scan is copied byte-for-byte without re-encoding." },
      { q: "What hidden data is typically inside an iPhone photo?", a: "GPS latitude/longitude (often accurate to ~3 meters), altitude, camera direction, exact timestamp, iPhone model, lens aperture, and editing software tags." },
    ],
    faqKo: [
      { q: "JPEG에서 EXIF를 지우면 사진 화질이 떨어지나요?", a: "아니요. 재인코딩 없이 바이너리 메타데이터 마커만 도려내는 무손실 방식이라 원본 화질이 100% 동일하게 유지됩니다." },
      { q: "아이폰 사진 안에는 주로 어떤 개인정보가 들어있나요?", a: "오차 3m 이내의 촬영 GPS 위도·경도, 고도, 정확한 촬영 일시, 아이폰 기종·렌즈 정보 등이 숨어 있습니다." },
    ],
  },
  "image-convert": {
    engine: "Browser Native ImageDecoder & HTML5 Canvas Multi-Format Encoder",
    formats: "HEIC, HEIF, WebP, AVIF, PNG, JPG → Universal JPG, PNG, or WebP",
    bestForEn: "Opening Apple iPhone HEIC photos on Windows/legacy portals, converting downloaded WebP/AVIF web images to Photoshop-ready PNG/JPG, or optimizing Core Web Vitals payloads.",
    bestForKo: "윈도우·관공서에서 안 열리는 아이폰 HEIC 사진을 JPG/무손실 PNG로 바꾸거나, 웹사이트 속도(LCP) 개선용 WebP로 일괄 변환할 때.",
    deepEn: "Decodes modern camera and web image containers directly inside browser memory and encodes clean output Blobs at your chosen quality factor. Converting PNG/JPG assets to WebP typically cuts page weight by 60–85% for faster Google Core Web Vitals (LCP), while HEIC→PNG preserves lossless alpha/editing fidelity for Figma and Premiere.",
    deepKo: "브라우저 내장 디코더와 Canvas 파이프라인으로 HEIC·WebP·AVIF·PNG·JPG 간 초고속 일괄 변환을 수행합니다. 웹용 WebP 변환은 용량을 최대 85% 절감하고, HEIC→PNG는 디자인 편집용 무손실 화질을 보장합니다.",
    faqEn: [
      { q: "Why do websites or Windows apps reject iPhone .HEIC photos?", a: "Apple uses HEIF/HEVC by default to save phone storage, but many HR portals, older Windows apps, and CMS forms only accept standard JPG or PNG." },
      { q: "Does converting PNG to WebP keep transparent backgrounds?", a: "Yes. WebP natively supports full 8-bit alpha transparency at a fraction of PNG file size." },
    ],
    faqKo: [
      { q: "아이폰 .HEIC 사진이 관공서나 윈도우에서 안 열리는 이유는?", a: "아이폰은 저장공간 절약을 위해 HEIF 포맷을 기본 사용하지만 많은 웹 포털·구형 프로그램은 JPG/PNG만 허용하기 때문입니다." },
      { q: "투명 배경 PNG를 WebP로 바꿔도 투명 배경이 유지되나요?", a: "네. WebP는 알파 투명도를 완벽 지원하면서 PNG 대비 용량을 대폭 줄여줍니다." },
    ],
  },
  "image-target-kb": {
    engine: "Binary-Search Quality & Scale Convergence Compressor",
    formats: "JPG, PNG, WebP, HEIC → Strictly ≤ 20KB / 50KB / 100KB / Custom KB",
    bestForEn: "Exam registration portraits (20KB/50KB), digital signature scans, visa portal photos, Shopify thumbnails, and email attachment limits.",
    bestForKo: "자격증·공무원 원서 증명사진(20KB/50KB), 전자서명 이미지, 블로그·쇼핑몰 100KB 미만 썸네일 일괄 압축.",
    deepEn: "Instead of forcing trial-and-error quality sliders, VaultFile executes a logarithmic binary search across encoder quality settings (and controlled dimension scaling only if needed) directly in RAM, converging right below your exact 20KB, 50KB, or 100KB ceiling in under 150ms per photo.",
    deepKo: "품질 슬라이더를 감으로 여러 번 조절할 필요 없이, 이진 탐색 압축 엔진이 150ms 이내에 목표 용량(20KB/50KB/100KB) 바로 아래 지점의 최고 화질을 자동 탐색합니다.",
    faqEn: [
      { q: "Why did my signature scan fail a 20KB portal upload even after shrinking dimensions?", a: "PNG saves uncompressed-style color channels and metadata. Switching to JPG or WebP via binary-search KB locking cleanly hits 12–19KB while keeping strokes sharp." },
      { q: "Can I compress 20 product images under 100KB at once?", a: "Yes — drop up to 25 images free (500 Pro) and download every compressed image in one .ZIP archive." },
    ],
    faqKo: [
      { q: "서명 이미지를 작게 줄였는데도 20KB 제한에 걸리는 이유는?", a: "PNG 포맷이나 메타데이터가 용량을 차지하기 때문입니다. JPG/WebP 이진탐색 목표 용량 잠금을 쓰면 선명도를 유지하며 15~19KB로 정확히 맞출 수 있습니다." },
      { q: "상품 이미지 20장을 한 번에 100KB 미만으로 줄일 수 있나요?", a: "네. 무료 25장(Pro 500장)까지 일괄 압축 후 단일 ZIP으로 다운로드할 수 있습니다." },
    ],
  },
  "resize-crop": {
    engine: "High-Quality Bicubic Canvas Resizer & Official Visa/Social Preset Engine",
    formats: "JPG, PNG, WebP → Exact Pixel Bounds (600×600 US Visa, 35×45mm Schengen/KR, Shopify, YouTube, IG)",
    bestForEn: "Cropping passport/visa portraits privately, standardizing e-commerce product grids (2048×2048), and formatting YouTube/Instagram assets in bulk.",
    bestForKo: "미국 비자(600×600px)·여권(35×45mm) 증명사진 규격 크롭, 쇼핑몰 정사각(2048×2048)·유튜브·인스타 일괄 리사이즈.",
    deepEn: "Applies high-quality Canvas image smoothing (`imageSmoothingQuality: 'high'`) with center-weighted aspect cropping or proportional bounding-box scaling—eliminating distortion while keeping personal passport portraits 100% off third-party photo servers.",
    deepKo: "고품질 보간 필터와 비율 유지 중앙 크롭으로 여권·비자 얼굴 사진이나 상품 이미지를 찌그러짐 없이 공식 픽셀 규격에 맞춰주며, 개인 얼굴 사진이 외부 서버에 전혀 저장되지 않습니다.",
    faqEn: [
      { q: "What dimensions do US Visa vs Schengen/Korean passport portals require?", a: "US Department of State portals require square 600×600px (2×2 inches); Schengen, UK, Japan, and Korean passports follow the 35×45mm (7:9) portrait ratio." },
      { q: "Will resizing strip embedded EXIF GPS data too?", a: "Yes — re-drawing onto a clean Canvas automatically discards hidden camera EXIF and GPS tags." },
    ],
    faqKo: [
      { q: "미국 비자 사진과 한국/유럽 여권 사진 규격 차이는 무엇인가요?", a: "미국 비자·여권은 정사각형 600×600px(2×2인치), 한국·유럽(솅겐)·일본 여권은 35×45mm(7:9 비율) 규격을 사용합니다." },
      { q: "리사이즈하면 사진 속 GPS 정보도 함께 지워지나요?", a: "네. 새 캔버스에 다시 그리는 과정에서 숨은 EXIF·GPS 메타데이터가 자동으로 제거됩니다." },
    ],
  },
  "svg-to-png": {
    engine: "Browser SVG DOM Rasterizer (@1x / @2x / @4x Retina Scaling)",
    formats: ".svg → Transparent High-DPI .png or .webp",
    bestForEn: "Exporting vector brand logos, app icons, Figma badges, and Mermaid diagrams into crisp @2x/@4x Retina PNGs for App Stores, pitch decks, and emails.",
    bestForKo: "SVG 로고·아이콘·다이어그램을 레티나(@2x/@4x) 투명 배경 PNG로 변환해 PPT·앱스토어·이메일에 삽입할 때.",
    deepEn: "Parses the SVG viewBox geometry locally, renders the vector paths onto an oversampled Retina Canvas (up to 4× pixel density), and exports razor-sharp anti-aliased transparent PNGs with zero server upload.",
    deepKo: "SVG viewBox 좌표를 로컬에서 해석해 최대 4배(@4x) 고밀도 캔버스에 안티앨리어싱 렌더링하므로 로고 경계가 깨지지 않는 투명 PNG를 즉시 얻을 수 있습니다.",
    faqEn: [
      { q: "Why should I export @2x or @4x instead of @1x?", a: "Modern Retina/HiDPI laptops and smartphones pack 2×–3× physical pixels per CSS pixel; exporting @2x or @4x prevents blurry logos in presentations and websites." },
      { q: "Does transparency stay intact?", a: "Yes — transparent SVG backgrounds export as full alpha-channel PNG or WebP." },
    ],
    faqKo: [
      { q: "@1x 대신 @2x나 @4x로 내보내는 것이 좋은 이유는?", a: "맥북 레티나·스마트폰 고해상도 디스플레이에서는 2~4배 해상도로 내보내야 PPT나 웹사이트에서 로고가 흐려지지 않습니다." },
      { q: "투명 배경이 그대로 유지되나요?", a: "네. 투명 배경 SVG는 알파 채널이 살아 있는 PNG/WebP로 저장됩니다." },
    ],
  },
  "watermark-images": {
    engine: "Canvas Diagonal Tile & Corner Copyright Compositor",
    formats: "Batch JPG, PNG, WebP → Copyright-Protected Images + .ZIP",
    bestForEn: "Photographers, real-estate agents, designers, and e-commerce sellers protecting sample proofs and product photography from unauthorized scraping.",
    bestForKo: "사진작가·디자이너·중개사·쇼핑몰 운영자가 시안·상품 사진의 무단 도용을 막기 위해 대량 워터마크를 일괄 삽입할 때.",
    deepEn: "Composites crisp tiled diagonal copyright text or discreet corner brand labels across up to 25 photos (500 Pro) in a single client-side loop—keeping unreleased client proofs strictly on your device.",
    deepKo: "미공개 시안·상품 사진을 외부에 올리지 않고 최대 25장(Pro 500장)에 대각선 반복 패턴 또는 모서리 브랜드 로고를 한 번에 합성해 ZIP으로 내려받습니다.",
    faqEn: [
      { q: "Diagonal tiled vs corner watermark — which prevents theft better?", a: "Tiled diagonal watermarks cannot be cropped out and are ideal for client proofs; subtle corner badges suit published e-commerce galleries." },
      { q: "Can I watermark an entire folder of photos at once?", a: "Yes — drop up to 25 images free or 500 with Pro and download the full batch as a single .ZIP." },
    ],
    faqKo: [
      { q: "대각선 반복형과 모서리형 중 어느 쪽이 도용 방지에 유리한가요?", a: "시안 검수용은 잘라내기 불가능한 대각선 반복형이 안전하며, 실제 게시용 상품 이미지는 모서리 배지가 깔끔합니다." },
      { q: "폴더 안 사진 수십 장에 한꺼번에 적용할 수 있나요?", a: "네. 한 번에 최대 25장(Pro 500장)을 일괄 처리해 ZIP으로 받을 수 있습니다." },
    ],
  },
  "video-to-gif": {
    engine: "Pure-JS HTML5 Video Sampler + 256-Color Dithered GIF89a LZW Encoder",
    formats: ".mp4, .webm, .mov → Animated .gif (or WebP/PNG frame bursts)",
    bestForEn: "Creating GitHub README demos, Slack/Notion bug reproductions, product feature loops, and high-res video thumbnails without downloading 30MB FFmpeg WASM.",
    bestForKo: "GitHub README 데모, 슬랙·노션 버그 재현 움짤, 제품 소개 GIF 및 고해상도 썸네일을 무거운 프로그램 설치 없이 즉시 만들 때.",
    deepEn: "Seeks frames directly via the browser's hardware-accelerated HTML5 `<video>` decoder, quantizes each frame to an optimized 256-color palette, and encodes standards-compliant GIF89a LZW streams in pure JavaScript—launching instantly without a 30MB WASM download or cloud video queue.",
    deepKo: "30MB짜리 무거운 WASM 다운로드나 서버 인코딩 대기 없이 브라우저 하드웨어 비디오 디코더와 순수 JS 256색 GIF89a LZW 인코더로 즉시 부드러운 움짤과 프레임 정지화면을 생성합니다.",
    faqEn: [
      { q: "How do I keep my animated GIF small enough for GitHub or Slack?", a: "Keep width at 480–640px, FPS at 10–12, and trim the clip to 3–8 seconds; this typically yields a crisp 800KB–2MB loop." },
      { q: "Why is this faster than cloud MP4-to-GIF converters?", a: "A 50MB screen recording never has to upload over your internet connection — frames are sampled straight from local disk/RAM." },
    ],
    faqKo: [
      { q: "GitHub·슬랙·블로그용 GIF 용량을 가볍게 만드는 팁은?", a: "가로 폭 480~640px, 10~12 FPS, 길이 3~8초로 맞추면 선명하면서도 1~2MB 이내의 가벼운 움짤이 완성됩니다." },
      { q: "클라우드 움짤 사이트보다 훨씬 빠른 이유는?", a: "수십 MB짜리 원본 동영상을 업로드하는 대기 시간 자체가 0초이기 때문입니다." },
    ],
  },
  "audio-studio": {
    engine: "WebAudio API Float32 PCM Decoder, RMS Silence Detector & 16-Bit RIFF WAV Encoder",
    formats: ".mp3, .wav, .m4a, .ogg, .mp4 audio → Trimmed / Normalized / Dead-Air-Cut 16-bit .wav",
    bestForEn: "Cleaning dead-air pauses from podcasts and voice memos, trimming meeting recordings, normalizing uneven microphone volume, and adjusting playback speed.",
    bestForKo: "팟캐스트·강의 녹음·음성 메모의 어색한 무음 공백 자동 제거, 구간 자르기, 볼륨 노멀라이즈 및 배속 조절.",
    deepEn: "Decodes compressed audio tracks into uncompressed Float32 PCM buffers via WebAudio `decodeAudioData`, scans rolling RMS energy windows to cut silent dead-air automatically or apply peak loudness normalization with click-free fade-in/out ramps, then writes a lossless 16-bit RIFF WAV file locally.",
    deepKo: "WebAudio API로 오디오를 32-bit Float PCM으로 디코딩한 뒤 구간별 RMS 에너지 분석으로 무음 구간을 자동 컷하거나 피크 볼륨 정규화·부드러운 페이드를 적용해 무손실 16-bit WAV로 출력합니다.",
    faqEn: [
      { q: "Can I extract and trim audio straight from an MP4 video file?", a: "Yes. Drop an MP4/WebM file and the browser's WebAudio decoder extracts and processes the audio track locally without uploading the video." },
      { q: "Does loudness normalization prevent distortion/clipping?", a: "Yes — peak normalization scales the waveform safely to -1 dBFS ceiling so dialogue sounds fuller without digital clipping." },
    ],
    faqKo: [
      { q: "MP4 동영상 파일에서 바로 음성만 뽑아 편집할 수 있나요?", a: "네. MP4/WebM 영상을 그대로 넣으면 브라우저 WebAudio 디코더가 오디오 트랙만 추출해 로컬에서 편집합니다." },
      { q: "음량 정규화(노멀라이즈) 시 소리가 찢어지지 않나요?", a: "클리핑 방지 상한선 내에서 안전하게 증폭하므로 대사가 또렷해지면서도 디지털 깨짐이 발생하지 않습니다." },
    ],
  },
  "zip-studio": {
    engine: "fflate v0.8.2 Pure-JS High-Speed DEFLATE Archiver",
    formats: "Any .zip archive ↔ Individual Extracted Files / Multi-File .zip Bundle",
    bestForEn: "Opening ZIP attachments on locked-down corporate laptops or Chromebooks without WinRAR/7-Zip, or bundling project deliverables privately.",
    bestForKo: "압축 프로그램 설치가 막힌 회사 PC·크롬북·모바일에서 ZIP 파일을 즉시 풀거나 여러 파일을 하나로 묶을 때.",
    deepEn: "Uses the ultra-fast self-hosted fflate DEFLATE engine to inflate ZIP entries in browser RAM with individual file previews and downloads, or compress multiple dropped files into a clean standards-compliant archive without sending corporate attachments to cloud unzippers.",
    deepKo: "초고속 순수 JS fflate DEFLATE 엔진으로 외부 클라우드 압축 해제 사이트에 사내 첨부파일을 올리지 않고도 즉시 ZIP 내부 파일 목록 확인·개별 다운로드·다중 파일 압축을 처리합니다.",
    faqEn: [
      { q: "Can I inspect what is inside a ZIP before extracting everything?", a: "Yes. VaultFile lists every file path and byte size locally so you can download only the exact file you need." },
      { q: "Is there any risk of cloud unzip sites storing my archive?", a: "Zero risk here — decompression runs strictly inside your local browser tab." },
    ],
    faqKo: [
      { q: "ZIP 전체를 풀기 전에 안에 어떤 파일이 있는지 미리 볼 수 있나요?", a: "네. 내부 파일 목록과 크기를 로컬에서 바로 확인하고 필요한 파일만 골라 저장할 수 있습니다." },
      { q: "회사 보안 문서를 압축 해제해도 외부로 나가지 않나요?", a: "외부 통신 0바이트 로컬 실행이므로 사내 보안 환경에서도 안전합니다." },
    ],
  },
  "data-csv": {
    engine: "Charset Auto-Repair (EUC-KR / Shift-JIS / Win-1252) & JSON↔CSV/SQL/MD Transformer",
    formats: "JSON, CSV, TSV → Excel UTF-8 BOM .csv, SQL INSERT, GitHub Markdown Table",
    bestForEn: "Fixing garbled Korean/Japanese/European characters in Excel CSVs, deduplicating CRM exports, and turning API JSON payloads into spreadsheets or SQL seed scripts.",
    bestForKo: "엑셀에서 한글·일본어가 외계어로 깨지는 CSV(EUC-KR/Shift-JIS) 원클릭 복구, 중복 행 제거, API JSON의 엑셀/SQL/마크다운 변환.",
    deepEn: "Solves Excel's notorious UTF-8 encoding bug by prepending the exact 3-byte UTF-8 BOM (`EF BB BF`) after re-decoding legacy EUC-KR, Shift-JIS, or Windows-1252 bytes via native `TextDecoder`. Nested JSON arrays are flattened safely with RFC 4180 quote escaping.",
    deepKo: "EUC-KR·Shift-JIS·Windows-1252 인코딩을 자동 복구한 뒤 엑셀이 한글/일어를 깨뜨리지 않도록 UTF-8 BOM(EF BB BF)을 자동 부여하며, 중첩 JSON도 RFC 4180 표준 이스케이프로 안전하게 평탄화합니다.",
    faqEn: [
      { q: "Why does Microsoft Excel show garbled text when opening valid UTF-8 CSV files?", a: "Desktop Excel defaults to legacy system codepages (CP949/Shift-JIS/Windows-1252) unless the CSV starts with a UTF-8 Byte Order Mark (BOM). VaultFile adds this automatically." },
      { q: "Can I safely clean customer CRM CSVs containing emails and phone numbers?", a: "Yes — 0 rows are ever transmitted to any remote server." },
    ],
    faqKo: [
      { q: "정상 UTF-8 CSV인데도 엑셀로 열면 한글이 깨지는 이유는?", a: "엑셀은 파일 맨 앞에 UTF-8 BOM 표식이 없으면 구형 CP949로 잘못 해석하기 때문입니다. VaultFile이 자동으로 BOM을 추가해 해결합니다." },
      { q: "고객 연락처가 담긴 CRM 엑셀 파일을 넣어도 안전한가요?", a: "네. 단 1행도 외부 서버로 전송되지 않고 내 컴퓨터 메모리에서만 정리됩니다." },
    ],
  },
  "qr-vcard": {
    engine: "ISO/IEC 18004 Reed-Solomon GF(256) Pure-JS QR & vCard 3.0 Generator",
    formats: "URL / Wi-Fi / Contact Info → Infinite Vector .svg, 1024px .png, & Apple/Android .vcf",
    bestForEn: "Print brochures, restaurant menus, trade-show business cards, and Wi-Fi signs requiring permanent direct QR codes that never expire or hijack traffic with subscription paywalls.",
    bestForKo: "인쇄물·명함·전시회 배너·매장 와이파이 안내판에 평생 만료되지 않고 구독 결제 유도가 없는 영구 QR코드와 디지털 명함(.vcf)을 만들 때.",
    deepEn: "Many 'free' QR generators secretly wrap your URL inside their own redirect shortlink and disable your printed QR codes after 14 days unless you pay $15/month. VaultFile encodes your exact destination URL or vCard 3.0 payload directly into an ISO/IEC 18004 Reed-Solomon error-corrected matrix—making your SVG/PNG QR codes mathematically permanent forever.",
    deepKo: "많은 무료 QR 사이트가 자사 단축 URL로 우회시킨 뒤 2주 후 유료 구독을 요구해 인쇄물을 망가뜨립니다. VaultFile은 원본 URL·연락처를 ISO/IEC 18004 리드-솔로몬 매트릭스에 직접 인코딩하므로 인쇄 후 평생 만료되지 않습니다.",
    faqEn: [
      { q: "Will these QR codes ever expire or show ads after scanning?", a: "Never. Your exact URL or contact payload is encoded directly inside the QR dots with zero middleman redirect servers." },
      { q: "SVG vs PNG — which should I give my print shop?", a: "Send Vector SVG for banners, packaging, and business cards (infinite sharpness at any size); use 1024×1024 PNG for web pages and documents." },
    ],
    faqKo: [
      { q: "생성한 QR코드가 나중에 만료되거나 스캔 시 광고가 뜨나요?", a: "절대 그렇지 않습니다. 중간 리다이렉트 서버 없이 원본 주소가 코드 자체에 직접 기록되므로 영구 작동합니다." },
      { q: "인쇄소에 넘길 때는 SVG와 PNG 중 무엇이 좋나요?", a: "명함·현수막·패키지 인쇄는 확대해도 절대 깨지지 않는 벡터 SVG를, 웹·문서 삽입용은 1024px PNG를 권장합니다." },
    ],
  },
  checksum: {
    engine: "WebCrypto Hardware SubtleCrypto.digest (SHA-256 / SHA-512) + MD5",
    formats: "Any Local File (ISO, DMG, EXE, Contract PDF) → Cryptographic Hex Digest + Match Check",
    bestForEn: "Verifying downloaded Linux ISOs, crypto wallets, software releases, forensic evidence, and immutable contract snapshots without uploading gigabytes.",
    bestForKo: "OS 설치 파일(ISO)·소프트웨어 배포본·법적 증거 파일·계약서 원본의 위변조 여부를 SHA-256/512로 즉시 대조할 때.",
    deepEn: "Streams local file bytes directly into your CPU's hardware-accelerated WebCrypto SHA-256 and SHA-512 routines (plus pure-JS MD5 for legacy compatibility) and optionally performs constant-case comparison against a publisher's official checksum string.",
    deepKo: "브라우저 하드웨어 가속 WebCrypto SHA-256·SHA-512와 MD5를 동시에 계산하며, 공식 배포 해시값을 붙여넣으면 일치 여부를 즉시 판정합니다.",
    faqEn: [
      { q: "Can I verify a 500MB installer file without waiting for an upload?", a: "Yes. Hashing runs directly against local memory at hundreds of MB/s with zero network transfer." },
      { q: "Which hash algorithm is safest for security verification?", a: "Always prefer SHA-256 or SHA-512; MD5 is included solely for verifying legacy software checksums." },
    ],
    faqKo: [
      { q: "수백 MB짜리 설치 파일도 업로드 없이 바로 검증되나요?", a: "네. 네트워크 전송 없이 로컬 메모리에서 초당 수백 MB 속도로 즉시 해시를 계산합니다." },
      { q: "보안 무결성 검증에는 어떤 해시를 써야 하나요?", a: "SHA-256 또는 SHA-512를 권장하며, MD5는 구형 배포본 호환 확인 용도로 함께 제공됩니다." },
    ],
  },
  base64: {
    engine: "RFC 4648 Local Binary ↔ Base64 / CSS & HTML Data URI Encoder",
    formats: "Any Binary File ↔ Base64 String / `data:<mime>;base64,...` URI",
    bestForEn: "Inlining small SVG/PNG icons or fonts directly into HTML/CSS to eliminate HTTP requests, or decoding Base64 payloads from API logs back into downloadable files.",
    bestForKo: "소형 아이콘·폰트를 HTML/CSS 인라인 Data URI로 변환하거나 API 로그 속 Base64 문자열을 원본 파일로 복원할 때.",
    deepEn: "Converts local ArrayBuffers into clean RFC 4648 Base64 strings with MIME-typed Data URIs, or decodes Base64 strings straight back into downloadable binary Blobs without sending proprietary API payloads or private certificates online.",
    deepKo: "로컬 ArrayBuffer를 정확한 MIME 타입의 Data URI로 인코딩하거나, 민감한 API 응답·인증서 Base64 문자열을 외부 유출 없이 원본 바이너리 파일로 복원합니다.",
    faqEn: [
      { q: "When should I inline images as Base64 Data URIs?", a: "Best for tiny icons (<4KB) and single-file email/HTML templates; larger photos should stay as external WebP files for better browser caching." },
      { q: "Can I decode Base64 strings containing private keys or PDFs safely?", a: "Yes — decoding executes 100% locally in JavaScript with 0 bytes transmitted." },
    ],
    faqKo: [
      { q: "Base64 Data URI 인라인은 언제 쓰는 것이 좋나요?", a: "4KB 미만의 작은 아이콘이나 단독 HTML 이메일 템플릿에 유용하며, 큰 이미지는 외부 WebP 파일로 두는 편이 캐싱에 유리합니다." },
      { q: "민감한 PDF나 인증서 Base64 문자열을 디코딩해도 안전한가요?", a: "네. 100% 브라우저 내부 메모리에서만 디코딩됩니다." },
    ],
  },
  "markdown-export": {
    engine: "Offline Markdown Parser → Executive PDF & Standalone HTML5 Exporter",
    formats: ".md, .markdown, .txt → Print-Ready .pdf or Self-Contained .html",
    bestForEn: "Turning GitHub READMEs, RFC engineering specs, AI research summaries, and SOP playbooks into clean shareable PDFs or portable single-file HTML docs.",
    bestForKo: "GitHub README, 개발 기획서(RFC), AI 리서치 요약본을 깔끔한 PDF 문서나 단독 HTML5 파일로 즉시 변환할 때.",
    deepEn: "Parses Markdown headings, lists, blockquotes, tables, and code fences locally into clean typographic layouts—letting teams export confidential internal documentation without pasting proprietary specs into cloud Markdown converters.",
    deepKo: "마크다운 제목·목록·표·코드 블록을 로컬에서 깔끔한 타이포그래피 PDF와 독립 HTML5로 변환하므로 사내 기술 문서를 외부 변환 사이트에 올릴 필요가 없습니다.",
    faqEn: [
      { q: "Does the exported HTML work without an internet connection?", a: "Yes — all CSS styling is embedded inline inside the single standalone `.html` file." },
      { q: "Can I export internal architecture docs safely?", a: "Yes — zero characters of your Markdown ever leave your browser." },
    ],
    faqKo: [
      { q: "내보낸 HTML 파일은 인터넷이 없어도 스타일이 유지되나요?", a: "네. CSS 스타일이 파일 내부에 함께 내장된 단독 HTML5 문서로 저장됩니다." },
      { q: "사내 기술 기획서나 보안 문서를 변환해도 되나요?", a: "네. 텍스트가 외부 서버로 단 1바이트도 전송되지 않습니다." },
    ],
  },
  "pii-redact": {
    engine: "1ms Local Regex + Luhn Card + ISO 13616 Mod-97 EU IBAN + Cloud API-Key Tokenizer",
    formats: "Raw Text, Logs, Contracts, CSVs → Context-Preserving `[EMAIL_1]` / Solid-Block Sanitized Text",
    bestForEn: "Sanitizing production error logs, customer spreadsheets, HR records, and legal contracts before pasting into ChatGPT, Claude, or Gemini.",
    bestForKo: "ChatGPT·Claude에 업무 로그·고객 엑셀·계약서를 붙여넣기 전 이메일·주민번호/SSN·카드번호·IBAN·AWS/OpenAI API 키를 1ms 만에 로컬 익명화할 때.",
    deepEn: "Naive find-and-replace misses valid credit cards or corrupts numbers like order IDs. VaultFile runs mathematical Luhn validation for 13–19 digit payment cards, ISO 13616 Mod-97 validation for European IBANs (preserving trailing currency tags like EUR), US SSN patterns, phone numbers, and OpenAI/AWS/Stripe/GitHub secret prefixes—mapping identical entities to consistent `[EMAIL_1]` tokens so AI models retain full reasoning accuracy without ever seeing raw PII. Also available locally in Claude Code/Cursor via our Glama Grade-A `vaultfile-mcp` server.",
    deepKo: "단순 치환과 달리 신용카드는 Luhn 수학 검증, 유럽 계좌(IBAN)는 ISO 13616 Mod-97 검증을 거쳐 오탐을 줄이고 OpenAI·AWS·Stripe·GitHub API 키까지 정밀 탐지합니다. 동일 개체를 `[EMAIL_1]`처럼 일관 치환해 AI 분석 품질은 유지하면서 원본 개인정보는 100% 차단합니다(Claude Code·Cursor용 Glama A등급 `vaultfile-mcp` 서버로도 로컬 연동 가능).",
    faqEn: [
      { q: "Why use `[EMAIL_1]` placeholder tokens instead of `****` stars?", a: "Consistent numbered tokens let ChatGPT or Claude track that `[EMAIL_1]` appears in both paragraph 1 and paragraph 5 without ever exposing the real person's address." },
      { q: "Can my AI coding agent run this automatically on local files?", a: "Yes — install our MIT open-source `vaultfile-mcp` server (Glama Rated A) in Claude Code or Cursor to run read-only `redact_pii` locally via stdio." },
    ],
    faqKo: [
      { q: "별표(****) 대신 `[EMAIL_1]` 토큰으로 치환하는 이유는?", a: "동일 인물이 여러 문단에 걸쳐 등장할 때 번호 토큰을 유지해야 ChatGPT·Claude가 문맥 관계를 정확히 파악하면서도 실제 개인정보는 전혀 보지 못하기 때문입니다." },
      { q: "Claude Code나 Cursor에서 로컬 파일에 자동 실행할 수도 있나요?", a: "네. Glama A등급 오픈소스 `vaultfile-mcp` 서버를 연결하면 터미널·에디터에서 읽기 전용 `redact_pii`를 로컬 stdio로 바로 실행할 수 있습니다." },
    ],
  },
  "pdf-compare": {
    engine: "Dual PDF.js Canvas Synchronized Pixel-Diff Overlay Engine",
    formats: "Original .pdf + Revised .pdf → Vivid Red Pixel-Diff Comparison Report",
    bestForEn: "Spotting silent last-minute changes to payment amounts, liability caps, dates, or fine print between two contract revisions without paying for Adobe Acrobat Pro.",
    bestForKo: "계약서 초안과 수정본 사이에 몰래 바뀐 금액·날짜·특약 문구를 유료 Adobe Acrobat Pro 없이 빨간색 픽셀 오버레이로 1초 만에 찾아낼 때.",
    deepEn: "Renders both PDF versions locally at identical scale into parallel pixel buffers and performs fast channel-delta differencing—highlighting every shifted digit, altered comma, or edited clause in vivid crimson while keeping confidential M&A or NDA drafts 100% offline.",
    deepKo: "두 PDF를 동일 해상도 픽셀 버퍼로 렌더링한 뒤 픽셀 단위 채널 차이를 계산해 바뀐 숫자·오타·문구 수정 위치를 선명한 빨간색으로 겹쳐 표시합니다.",
    faqEn: [
      { q: "Does this detect visual changes inside scanned PDFs too?", a: "Yes — because it compares rendered pixels rather than relying solely on embedded text streams, it catches altered stamps, signatures, and scanned figures too." },
      { q: "How does it compare to Adobe Acrobat Pro's Compare Files tool?", a: "Acrobat Pro requires a recurring subscription and desktop install; VaultFile runs instantly for free in your browser with zero uploads." },
    ],
    faqKo: [
      { q: "텍스트 복사가 안 되는 스캔본 PDF 두 개도 비교되나요?", a: "네. 텍스트 추출이 아니라 렌더링된 픽셀 자체를 비교하므로 스캔본의 도장·서명·숫자 변경까지 정확히 잡아냅니다." },
      { q: "유료 Adobe Acrobat Pro의 파일 비교 기능과 차이점은?", a: "구독 결제나 설치 없이 브라우저에서 즉시 무료로 0바이트 로컬 비교를 수행할 수 있습니다." },
    ],
  },
  "pdf-redact-visual": {
    engine: "True Pixel-Flattened Permanent Blackout Redaction Engine",
    formats: ".pdf → Text-Layer-Destroyed Permanently Redacted .pdf",
    bestForEn: "Permanently redacting bank account numbers, patient names, SSNs, or proprietary pricing from legal discovery, FOIA responses, and public filings.",
    bestForKo: "법원 제출·정보공개·외부 공유 PDF에서 주민번호·계좌번호·단가를 드래그 복사조차 불가능하게 영구 마스킹할 때.",
    deepEn: "Drawing a black box in macOS Preview or Word is notoriously insecure because selectable text remains hidden underneath. VaultFile rasterizes each page to a raw bitmap, burns permanent solid blackout bars directly over the target pixels, strips PDF metadata, and rebuilds a brand-new PDF with zero recoverable underlying text layer.",
    deepKo: "일반 뷰어에서 검은 네모만 얹은 PDF는 Ctrl+A 복사로 원문이 그대로 유출됩니다. VaultFile은 페이지를 비트맵으로 변환해 검정 바를 픽셀에 영구 소각하고 새 PDF로 구워 원문 복원을 물리적으로 불가능하게 만듭니다.",
    faqEn: [
      { q: "Can anyone copy-paste or extract text from under the black boxes?", a: "Mathematically impossible — the original PDF text objects are destroyed and replaced by flattened pixels." },
      { q: "Are hidden PDF author and edit-history tags wiped too?", a: "Yes — the rebuilt PDF starts with a clean metadata dictionary." },
    ],
    faqKo: [
      { q: "검은 막대 아래에 숨은 글자를 드래그하거나 파이썬으로 추출할 수 있나요?", a: "물리적으로 불가능합니다. 원본 텍스트 레이어 객체가 완전히 소멸하고 평탄화된 픽셀만 남습니다." },
      { q: "파일 속성의 작성자·수정 기록도 함께 지워지나요?", a: "네. 새 PDF 컨테이너로 재조립하면서 기존 메타데이터가 함께 초기화됩니다." },
    ],
  },
  "bank-csv": {
    engine: "Local SGML/XML OFX · QFX · QBO Parser (Single-Pass Entity Decode) → Accounting CSV",
    formats: ".ofx, .qfx, .qbo → Excel UTF-8 BOM CSV, QuickBooks 3-Column CSV, or Xero CSV",
    bestForEn: "Bookkeepers, CPAs, freelancers, and small businesses importing bank/credit-card exports into QuickBooks Online, Xero, or Excel without exposing financial ledgers to cloud converters.",
    bestForKo: "해외 은행·법인카드 OFX/QFX/QBO 거래내역을 외부 회계 변환 사이트에 올리지 않고 엑셀·QuickBooks·Xero 표준 CSV로 변환할 때.",
    deepEn: "Parses both legacy SGML-style OFX 1.x and strict XML OFX 2.x `<STMTTRN>` transaction blocks directly in browser memory, normalizes ISO dates (`YYYY-MM-DD`), decodes XML entities in a single safe pass, preserves signed debit/credit amounts, and exports import-ready Excel, QuickBooks, or Xero CSVs with 0 financial bytes transmitted.",
    deepKo: "OFX 1.x(SGML)와 2.x(XML) `<STMTTRN>` 거래 블록을 로컬에서 파싱해 ISO 날짜, 단일 패스 XML 엔티티 디코딩, 입출금 부호를 정밀 정규화하여 엑셀·QuickBooks·Xero 즉시 업로드용 CSV로 생성합니다.",
    faqEn: [
      { q: "Why shouldn't I upload OFX/QBO bank statements to free online converters?", a: "Bank exports contain account numbers, payroll amounts, vendor names, and spending patterns. Local browser parsing keeps 100% of your financial ledger private." },
      { q: "Does it work with QuickBooks Online and Xero import templates?", a: "Yes — pick the QuickBooks or Xero preset to emit exact column headers expected by their bank-feed importers." },
    ],
    faqKo: [
      { q: "은행 OFX/QBO 파일을 무료 온라인 변환 사이트에 올리면 위험한 이유는?", a: "계좌번호·급여·거래처·현금흐름이 고스란히 담겨 있기 때문입니다. 로컬 브라우저 파싱으로 금융 데이터를 100% 기기 안에 보호할 수 있습니다." },
      { q: "QuickBooks Online과 Xero CSV 양식을 바로 지원하나요?", a: "네. 프리셋 선택만으로 각 회계 플랫폼이 요구하는 표준 열 헤더에 맞춰 출력됩니다." },
    ],
  },
  "bg-chroma": {
    engine: "Edge-Aware Euclidean Chroma Flood-Fill Background Remover",
    formats: "JPG, PNG, WebP → Transparent .png, Shopify Pure White `#FFFFFF`, or Passport Light-Blue",
    bestForEn: "Isolating studio product shots for Amazon/Shopify pure-white guidelines, cleaning ID/passport backdrops, and extracting logos on solid backgrounds offline.",
    bestForKo: "쇼핑몰 상품 사진의 순백(#FFFFFF) 배경 처리, 증명사진 배경 교체, 단색 배경 로고 누끼(투명 PNG) 오프라인 처리.",
    deepEn: "Samples corner backdrop pixels and runs edge-aware Euclidean RGB distance flood-fill with soft anti-aliased edge feathering directly on Canvas pixel buffers—producing instant transparent PNGs or pure `#FFFFFF` e-commerce backdrops without 100MB AI model downloads or paid credits.",
    deepKo: "모서리 배경색을 자동 샘플링한 뒤 유클리드 RGB 거리 기반 에지 인식 플러드필과 페더링으로 100MB AI 모델 다운로드나 유료 크레딧 없이 즉시 투명 PNG·쇼핑몰 순백(#FFFFFF)·증명사진 배경으로 교체합니다.",
    faqEn: [
      { q: "What kind of photos work best with edge-aware chroma removal?", a: "Product photos, portraits, logos, and signatures shot against solid or evenly lit studio/wall backdrops deliver razor-sharp cutouts." },
      { q: "Can I tune tolerance if shadows remain around edges?", a: "Yes — adjust the tolerance slider in real time before downloading to dial in clean edge feathering." },
    ],
    faqKo: [
      { q: "어떤 사진에서 가장 깔끔하게 배경이 제거되나요?", a: "단색 배경·스튜디오 배경·흰 벽 앞 상품/인물 사진이나 로고에서 매우 선명한 누끼 결과를 얻을 수 있습니다." },
      { q: "테두리에 그림자가 조금 남으면 조절할 수 있나요?", a: "네. 상단 허용 오차(Tolerance) 값을 실시간 조절해 경계를 깔끔하게 다듬을 수 있습니다." },
    ],
  },
  "color-palette": {
    engine: "Local Color Quantizer + WCAG 2.1 AA/AAA Contrast Auditor + CSS/Tailwind Exporter",
    formats: "Any Logo or Photo → 6 Dominant Hex Codes, WCAG Contrast Matrix, CSS/Tailwind Variables & Swatch PNG",
    bestForEn: "Designers, frontend engineers, and brand teams building accessible design tokens directly from client logos or moodboard photography.",
    bestForKo: "로고·레퍼런스 이미지에서 브랜드 핵심 6색 추출, 웹 접근성 WCAG 2.1 AA 명암비 검증, CSS/Tailwind 변수 즉시 복사.",
    deepEn: "Clusters image pixel distributions in Canvas memory to extract 6 harmonized dominant brand colors, computes exact W3C relative luminance ratios against white and dark surfaces for WCAG 2.1 AA (4.5:1) accessibility compliance, and outputs copy-ready `:root` CSS variables plus a shareable PNG swatch card.",
    deepKo: "이미지 픽셀 분포를 로컬 분석해 대표 브랜드 컬러 6종을 추출하고, W3C 상대 휘도 공식으로 WCAG 2.1 AA(4.5:1) 명암비를 자동 감사해 복사 가능한 CSS 변수와 컬러칩 PNG를 생성합니다.",
    faqEn: [
      { q: "How is WCAG 2.1 AA contrast calculated?", a: "Using the official W3C relative luminance formula `(L1 + 0.05) / (L2 + 0.05)` to flag which brand colors are safe for body text (≥ 4.5:1) vs large headings (≥ 3.0:1)." },
      { q: "Can I paste the output directly into Tailwind or CSS?", a: "Yes — ready-to-paste CSS custom properties (`--brand-1` .. `--brand-6`) are generated automatically." },
    ],
    faqKo: [
      { q: "WCAG 2.1 AA 명암비 판정 기준은 무엇인가요?", a: "W3C 공식 상대 휘도 공식을 적용해 일반 본문 텍스트(4.5:1 이상)와 대형 제목(3.0:1 이상) 적합 여부를 즉시 판정합니다." },
      { q: "추출한 색상을 CSS나 Tailwind에 바로 붙여넣을 수 있나요?", a: "네. `:root` CSS 변수 코드와 컬러 스와치 PNG가 동시에 생성됩니다." },
    ],
  },
  subtitles: {
    engine: "SRT ↔ WebVTT Cue Parser, ±ms Timestamp Shifter & Transcript Extractor",
    formats: ".srt, .vtt → Shifted .vtt, .srt, or Clean Plain-Text .txt Transcript",
    bestForEn: "Fixing out-of-sync video captions by ±milliseconds, converting YouTube SRTs to HTML5 WebVTT, or stripping timecodes into clean readable transcripts.",
    bestForKo: "싱크가 어긋난 자막의 ±밀리초 일괄 보정, SRT↔WebVTT 상호 변환, 타임코드 제거 순수 텍스트 대본 추출.",
    deepEn: "Parses SRT comma-millisecond (`00:01:02,500`) and WebVTT dot-millisecond (`00:01:02.500`) cue blocks locally, applies positive or negative millisecond offsets with safe zero-clamping, optionally strips `<i>`/`<font>` styling tags, and outputs clean captions or plain-text transcripts.",
    deepKo: "SRT와 WebVTT 타임코드 블록을 정확히 파싱해 ±밀리초 싱크 일괄 이동(0초 미만 안전 클램핑), HTML 스타일 태그 제거, 순수 대본(.txt) 추출까지 로컬에서 즉시 수행합니다.",
    faqEn: [
      { q: "What happens if a negative shift pushes the first subtitle below 00:00:00?", a: "Timestamps are safely clamped at `00:00:00.000` so output files remain 100% valid in VLC, Premiere, and HTML5 players." },
      { q: "Can I extract just the spoken text without timestamps?", a: "Yes — pick the Plain Text (`.txt`) output format to generate a clean transcript." },
    ],
    faqKo: [
      { q: "음수(-) 시간 이동 시 첫 자막이 0초보다 작아지면 파일이 깨지나요?", a: "아니요. 00:00:00.000으로 안전하게 클램핑되어 모든 플레이어와 편집기에서 정상 재생됩니다." },
      { q: "타임코드를 뺀 순수 대사 텍스트만 뽑을 수 있나요?", a: "네. 출력 포맷을 순수 텍스트(.txt)로 선택하면 자막 대본만 깔끔하게 추출됩니다." },
    ],
  },
  "ics-gen": {
    engine: "RFC 5545 VCALENDAR / VEVENT Standards-Compliant .ICS Builder",
    formats: "Event Details + Zoom/Meet Link → Universal `.ics` (Apple / Google / Outlook)",
    bestForEn: "Event organizers, SaaS newsletters, webinar hosts, and recruiters attaching universal 'Add to Calendar' invites directly to emails without paid calendar tools.",
    bestForKo: "웨비나·면접·클라이언트 미팅 안내 메일에 Apple·Google·Outlook 캘린더 모두 호환되는 표준 `.ics` 초대장을 첨부할 때.",
    deepEn: "Synthesizes strict RFC 5545 CRLF-terminated `VCALENDAR` / `VEVENT` payloads with proper TEXT escaping (`\\,`, `\\;`, `\\\\`, `\\n`), UTC ISO timestamps, and a 15-minute `VALARM` reminder—tested across Apple Calendar, Google Calendar, and Microsoft Outlook.",
    deepKo: "RFC 5545 표준 CRLF 줄바꿈·특수문자 이스케이프·UTC 시간 변환·15분 전 알림(VALARM)을 정확히 준수해 Apple·Google·Outlook 캘린더 어디서나 오류 없이 등록됩니다.",
    faqEn: [
      { q: "Will special characters like commas or semicolons break Outlook imports?", a: "No. VaultFile escapes commas, semicolons, backslashes, and newlines strictly per RFC 5545 Section 3.3.11." },
      { q: "Can I include a Zoom or Google Meet URL inside the invite?", a: "Yes — paste your meeting link into Location or Description so attendees can join in one tap." },
    ],
    faqKo: [
      { q: "제목이나 설명에 쉼표(,)·세미콜론(;)이 들어가도 Outlook에서 깨지지 않나요?", a: "네. RFC 5545 표준 TEXT 이스케이프를 적용해 특수문자와 줄바꿈이 깨지지 않습니다." },
      { q: "Zoom이나 Google Meet 화상회의 링크도 넣을 수 있나요?", a: "네. 장소나 설명란에 링크를 입력하면 참석자가 캘린더에서 원클릭으로 입장할 수 있습니다." },
    ],
  },
  "og-card": {
    engine: "Local 1200×630 OpenGraph & 1280×720 Social Cover PNG Compositor",
    formats: "Title, Subtitle, Brand Accent → Crisp 1200×630 or 1280×720 .png",
    bestForEn: "Developers, indie hackers, technical bloggers, and newsletters generating clean Twitter/LinkedIn/Substack OG banners locally with zero Canva signup.",
    bestForKo: "블로그·뉴스레터·깃허브·링크드인 공유용 1200×630 OG 배너와 1280×720 커버 이미지를 Canva 가입 없이 즉시 생성할 때.",
    deepEn: "Renders crisp typographic layouts, balanced contrast gradients, and clean brand badges directly on an offscreen 1200×630 or 1280×720 HTML5 Canvas—exporting sharp lossless PNGs instantly with zero account walls or watermarks.",
    deepKo: "1200×630(OpenGraph 표준) 및 1280×720 캔버스에 고대비 그라데이션과 깔끔한 타이포그래피를 로컬 렌더링해 워터마크 없는 무손실 PNG로 바로 저장합니다.",
    faqEn: [
      { q: "Why is 1200×630 the recommended OpenGraph size?", a: "1200×630 (1.91:1 ratio) renders sharply across X/Twitter summary_large_image, LinkedIn, Facebook, Slack, and Discord previews without awkward cropping." },
      { q: "Are any watermarks added to exported banners?", a: "Zero watermarks — every generated PNG is 100% clean for commercial publishing." },
    ],
    faqKo: [
      { q: "OpenGraph 배너 표준 크기가 1200×630인 이유는?", a: "1.91:1 비율인 1200×630이 X(트위터)·링크드인·카카오톡·슬랙·디스코드 미리보기에서 잘림 없이 가장 선명하게 표시되기 때문입니다." },
      { q: "생성된 배너에 워터마크가 포함되나요?", a: "워터마크가 전혀 없어 상업용 블로그·뉴스레터에 바로 사용하실 수 있습니다." },
    ],
  },
  "batch-rename": {
    engine: "Local Regex / Pattern Renamer, URL Slug Cleaner & fflate ZIP Packager",
    formats: "Up to 25 (500 Pro) Files of Any Type → Standardized Filenames Inside 1 Clean .ZIP",
    bestForEn: "Cleaning messy smartphone/camera filenames (`IMG_4821.JPG`), normalizing spaces/special characters into SEO-friendly lowercase URL slugs, and date-stamping project deliveries.",
    bestForKo: "카메라 원본 파일명(`IMG_4821.JPG`)이나 띄어쓰기·특수문자가 섞인 파일 수십 개를 SEO용 소문자 슬러그·날짜·일련번호 규칙으로 일괄 정리해 ZIP으로 받을 때.",
    deepEn: "Applies deterministic find/replace patterns, zero-padded sequential counters (`001`, `002`), optional ISO date prefixes, and web-safe lowercase slug sanitization across every file while leaving original file bytes completely untouched—bundling the renamed set into one instant fflate ZIP.",
    deepKo: "원본 파일 내용은 1바이트도 건드리지 않은 채 찾기/바꾸기, 날짜 접두사, 0채움 일련번호(001, 002), 웹 안전 소문자 슬러그 규칙을 일괄 적용해 깔끔한 단일 ZIP으로 묶어줍니다.",
    faqEn: [
      { q: "Does batch renaming alter or re-compress my files?", a: "No. File contents are copied byte-for-byte; only the filenames inside the output ZIP are standardized." },
      { q: "Why normalize filenames into lowercase URL slugs?", a: "Removing spaces and uppercase/special characters prevents broken links on CDNs, Linux servers, S3 buckets, and static site generators." },
    ],
    faqKo: [
      { q: "파일명을 일괄 변경할 때 원본 파일 내용이 재압축되나요?", a: "아니요. 원본 바이트는 그대로 보존되며 ZIP 내부 파일명만 규칙에 맞게 변경됩니다." },
      { q: "파일명을 소문자 URL 슬러그로 정리하면 어떤 장점이 있나요?", a: "공백·한글·특수문자로 인한 리눅스 서버·CDN·정적 사이트 URL 인코딩 깨짐을 예방합니다." },
    ],
  },
  "json-yaml-jwt": {
    engine: "Offline JSON/YAML Serializer & RFC 7519 Base64URL JWT Decoder",
    formats: "JSON, YAML, Production JWT (`header.payload.signature`) → Pretty JSON, YAML, Decoded Claims & Expiry",
    bestForEn: "Backend/security engineers debugging live OAuth/OIDC access tokens, Kubernetes YAML manifests, and sensitive API payloads without leaking bearer tokens to cloud jwt.io.",
    bestForKo: "운영 서버 JWT 인증 토큰·OAuth 페이로드·민감 JSON/YAML 설정을 외부 클라우드(jwt.io 등)에 노출하지 않고 100% 오프라인으로 분석·변환할 때.",
    deepEn: "Pasting a live production JWT into an online web debugger can leak active session credentials into third-party analytics or server logs. VaultFile decodes Base64URL header/payload segments, formats human-readable `iat`/`exp` timestamps, and converts JSON ↔ YAML strictly inside local browser memory with zero network calls.",
    deepKo: "실운영 JWT 토큰을 외부 웹 디코더에 붙여넣으면 세션 탈취 위험이 생깁니다. VaultFile은 100% 로컬 메모리에서 Base64URL 헤더·페이로드와 만료시각(exp)을 디코딩하고 JSON↔YAML 상호 변환까지 안전하게 처리합니다.",
    faqEn: [
      { q: "Why is decoding production JWTs locally safer than cloud sites?", a: "Even unverified JWT payloads often contain user IDs, scopes, tenant IDs, and active bearer tokens that should never leave your workstation." },
      { q: "Does it check whether the JWT is already expired?", a: "Yes — `exp`, `iat`, and `nbf` UNIX timestamps are decoded automatically into readable ISO dates with live expiration status." },
    ],
    faqKo: [
      { q: "운영 환경 JWT를 로컬에서 디코딩해야 하는 이유는?", a: "JWT 토큰 자체가 활성 인증 자격 증명이며 페이로드에 사용자 ID·권한·테넌트 정보가 포함되므로 외부 사이트로 전송되면 보안 사고로 이어질 수 있습니다." },
      { q: "토큰 만료(exp) 여부도 자동으로 계산해 주나요?", a: "네. `exp`·`iat` 유닉스 타임스탬프를 읽기 쉬운 날짜와 만료 상태로 즉시 표시합니다." },
    ],
  },
  "text-code-diff": {
    engine: "Pure-JS LCS Line-by-Line Diff Engine + Color-Coded HTML & Unified `.diff` Exporter",
    formats: "Any Two Texts, Contracts, `.env` Configs, SQL Queries, or Code Snippets → Visual HTML Report + `.diff`",
    bestForEn: "Reviewing NDA redlines, comparing staging vs production `.env` variables, auditing SQL migrations, and inspecting prompt revisions completely offline.",
    bestForKo: "계약서(NDA) 문구 변경점 대조, 개발/운영 `.env` 환경변수 비교, SQL·코드 수정 내역을 외부 유출 없이 색상 리포트로 확인할 때.",
    deepEn: "Computes exact Longest Common Subsequence (LCS) line alignments directly in browser RAM with optional whitespace-trimming and case-insensitive modes—exporting both standard unified `.diff` patches and standalone color-coded HTML review reports for stakeholders.",
    deepKo: "브라우저 메모리에서 LCS(최장 공통 부분 수열) 알고리즘으로 줄 단위 추가/삭제를 정확히 산출하며, 공백·대소문자 무시 옵션과 함께 표준 `.diff` 패치 및 공유용 컬러 HTML 리포트를 즉시 생성합니다.",
    faqEn: [
      { q: "Is it safe to compare production `.env` secrets or NDA clauses here?", a: "Yes — 0 characters are transmitted over the network, verifiable in Chrome DevTools Offline Mode." },
      { q: "Can I share the visual diff with a colleague who doesn't use Git?", a: "Yes — download the standalone color-coded `.html` diff report and open it in any browser." },
    ],
    faqKo: [
      { q: "운영 `.env` 비밀번호 설정이나 비밀유지계약서(NDA)를 비교해도 안전한가요?", a: "네. 단 1글자도 서버로 나가지 않으며 개발자도구 오프라인 모드에서도 동일하게 동작합니다." },
      { q: "Git을 쓰지 않는 동료에게 비교 결과를 공유할 수 있나요?", a: "네. 단독 컬러 HTML 리포트 파일을 다운로드해 이메일이나 메신저로 바로 공유할 수 있습니다." },
    ],
  },
  "word-byte-token": {
    engine: "UTF-8 TextEncoder Byte Counter + KR/JP 2-Byte Resume Metric + LLM Token Estimator",
    formats: "Essays, Resumes (자소서/ES), SEO Articles, AI Prompts → Exact Chars, Bytes, Words, Reading Time & Tokens",
    bestForEn: "Korean/Japanese job applicants hitting exact character & byte limits, SEO writers checking keyword density, and AI developers budgeting GPT/Claude prompt token windows.",
    bestForKo: "자기소개서·일본 ES 글자수/바이트 제한 점검, 블로그 SEO 키워드 밀도 분석, ChatGPT·Claude 프롬프트 토큰 비용 사전 계산.",
    deepEn: "Measures exact characters (with and without spaces), UTF-8 exact byte length via native `TextEncoder`, legacy 2-byte CJK resume byte budgets, word count, estimated reading duration, top keyword density, and GPT/Claude LLM token estimates instantaneously offline.",
    deepKo: "공백 포함/제외 글자수, `TextEncoder` 기반 정확한 UTF-8 바이트, 구형 자소서 2바이트 기준, 단어 수, 읽기 시간, 상위 키워드 밀도, ChatGPT·Claude 예상 토큰 수까지 100% 오프라인으로 계산합니다.",
    faqEn: [
      { q: "Why do UTF-8 bytes and legacy 2-byte resume counters give different numbers for Korean/Japanese?", a: "UTF-8 uses 3 bytes per Korean/Japanese character, while older HR systems (EUC-KR / Shift-JIS) count 2 bytes per CJK character. VaultFile shows both simultaneously." },
      { q: "How accurate is the ChatGPT / Claude token count?", a: "It provides a fast offline BPE-calibrated estimate across English prose, code, and CJK scripts so you can budget context windows before calling paid APIs." },
    ],
    faqKo: [
      { q: "한글·일본어에서 UTF-8 바이트와 자소서 2바이트 수치가 다른 이유는?", a: "UTF-8은 한글 1글자를 3바이트로 계산하는 반면 구형 채용 사이트(EUC-KR)는 2바이트로 계산합니다. VaultFile은 두 기준을 동시에 보여줍니다." },
      { q: "ChatGPT/Claude 토큰 계산은 오프라인에서도 정확한가요?", a: "영문·코드·한중일 문자 비율을 반영한 BPE 보정 추정치로 유료 API 호출 전 컨텍스트 길이를 빠르게 가늠할 수 있습니다." },
    ],
  },
  "secret-key-gen": {
    engine: "Hardware-Backed WebCrypto CSPRNG (`crypto.getRandomValues`) + RFC 9562 UUID v7",
    formats: "Instant Output → High-Entropy Passwords, Diceware Passphrases, 256-Bit `.env` Hex/Base64URL Keys, UUID v4/v7",
    bestForEn: "DevOps engineers provisioning JWT signing secrets, database encryption keys, webhook tokens, and time-sortable RFC 9562 UUID v7 primary keys offline.",
    bestForKo: "JWT 서명 키·DB 암호화 키·`.env` 256-bit API 시크릿·시간순 정렬 UUID v7과 고엔트로피 비밀번호를 외부 노출 없이 오프라인 생성할 때.",
    deepEn: "Never generate production secrets on a remote web server that could log outputs. VaultFile draws cryptographic randomness exclusively from your OS entropy pool via `window.crypto.getRandomValues()` with unbiased rejection sampling—producing auditable entropy-bit scores, 256-bit `.env` pairs, and monotonic RFC 9562 UUID v7 identifiers completely offline.",
    deepKo: "운영용 시크릿 키를 외부 서버에서 생성하면 로그 유출 위험이 남습니다. VaultFile은 OS 엔트로피 기반 `window.crypto.getRandomValues()`만 사용해 편향 없는 256-bit `.env` 시크릿, 고강도 비밀번호, DB 인덱싱에 최적화된 RFC 9562 UUID v7을 오프라인 생성합니다.",
    faqEn: [
      { q: "Why prefer UUID v7 over UUID v4 for SQL databases?", a: "UUID v7 embeds a 48-bit millisecond timestamp prefix so inserts stay chronologically ordered, dramatically reducing B-tree index fragmentation in PostgreSQL and MySQL." },
      { q: "Are generated passwords or 256-bit keys ever sent over the network?", a: "Never — generation happens strictly inside local WebCrypto memory even with Wi-Fi turned off." },
    ],
    faqKo: [
      { q: "SQL 데이터베이스 기본키로 UUID v4보다 UUID v7이 좋은 이유는?", a: "UUID v7은 앞 48비트에 밀리초 타임스탬프가 포함되어 시간순 정렬되므로 PostgreSQL·MySQL B-tree 인덱스 단편화를 크게 줄여줍니다." },
      { q: "생성된 256-bit API 키나 비밀번호가 서버로 전송되나요?", a: "절대 전송되지 않습니다. 와이파이를 끈 완전 오프라인 상태에서도 로컬 WebCrypto로 즉시 생성됩니다." },
    ],
  },
  "bates-stamp": {
    engine: "pdf-lib Multi-Document Continuous Bates Vector Stamper + UTF-8 BOM Discovery Index CSV",
    formats: "Multiple Legal .pdf Exhibits → Continuous Bates-Stamped .pdf Files + bates-discovery-index.csv",
    bestForEn: "US/UK/EU litigators, paralegals, compliance officers, and pro se litigants applying continuous Bates numbers (CONF-000001) and protective-order legends across discovery bundles without paying $239/yr for Adobe Acrobat Pro.",
    bestForKo: "법무법인·사내 법무팀·소송 대리인이 다수의 증거 PDF에 연속 베이츠 번호(CONF-000001~)와 대외비 보호명령 문구를 서버 유출 없이 일괄 부여하고 증거목록 CSV를 생성할 때.",
    deepEn: "Applies continuous zero-padded Bates identifiers across multiple PDFs in one deterministic local pass, automatically carrying the sequential counter across document boundaries (e.g., Exhibit A 000001–000014, Exhibit B 000015–000032) and placing an optional protective-order legend in the opposite corner on a crisp white backing box. Non-Latin prefixes (Korean/Japanese/Chinese) render seamlessly via high-DPI Canvas stamps, and a court-ready Bates Discovery Index CSV downloads automatically alongside your stamped PDFs.",
    deepKo: "여러 PDF 문서를 한 번에 처리하면서 문서 경계를 넘어 연속 번호(예: 증거A 000001~000014, 증거B 000015~000032)를 자동으로 이어 붙이고, 반대쪽 모서리에 대외비·보호명령 문구를 흰 배경 박스 위에 선명하게 배치합니다. 한글·일본어 접두어도 고해상도 캔버스 스탬프로 깨짐 없이 지원하며 증거목록 CSV까지 함께 생성됩니다.",
    faqEn: [
      { q: "Does Bates numbering continue automatically across multiple PDF files?", a: "Yes. Drop multiple discovery PDFs in order and VaultFile increments the Bates counter continuously across every page of every document, outputting a matching Bates Discovery Index CSV log." },
      { q: "Can I Bates stamp privileged attorney-client documents without violating confidentiality?", a: "Yes — VaultFile executes 100% locally in browser RAM with 0 bytes uploaded, even with Airplane Mode enabled, eliminating third-party cloud waiver risks." },
    ],
    faqKo: [
      { q: "PDF 여러 개를 넣으면 번호가 다음 파일로 자연스럽게 이어지나요?", a: "네. 여러 증거 PDF를 한 번에 넣으면 첫 문서 마지막 페이지 다음 번호부터 두 번째 문서가 자동 연속 부여되며, 파일별 시작·끝 번호가 기록된 증거목록 CSV가 함께 생성됩니다." },
      { q: "소송 기밀 증거 PDF를 외부 서버에 올리지 않고 베이츠 번호를 매길 수 있나요?", a: "네. 서버 전송 0바이트 브라우저 RAM 로컬 실행이므로 비행기 모드에서도 안전하게 소송 증거를 처리할 수 있습니다." },
    ],
  },
  "csv-pii-anonymizer": {
    engine: "RFC 4180 Column-Aware CSV Parser + WebCrypto Salted SHA-256 Pseudonymizer & Local Re-ID JSON",
    formats: ".csv / .tsv / Pasted Tables → Anonymized Excel UTF-8 BOM .csv + Local-Only Re-ID Map .json",
    bestForEn: "Data analysts, DPOs, healthcare teams, and SaaS engineers anonymizing customer CRM, HR payroll, or patient CSV exports before sharing with ChatGPT/Claude, BI vendors, or staging databases under GDPR Art. 4(5) & HIPAA Safe Harbor.",
    bestForKo: "데이터 분석가·개인정보보호 담당자·개발팀이 고객 CRM·인사·환자 CSV를 AI(ChatGPT/Claude)·외주사·테스트 DB에 넘기기 전 GDPR/개인정보보호법 기준에 맞게 열 단위로 가명·익명처리할 때.",
    deepEn: "Automatically detects sensitive PII headers (email, name, phone, SSN, IBAN, credit card, address, IP, DOB) and sniffs row values even when headers are unlabeled. Supports five compliance-grade transformations locally in browser RAM: consistent entity tokens ([EMAIL_1]) for AI prompts, deterministic salted SHA-256 hashes for cross-table SQL/BI joins, partial readability masks, realistic synthetic QA mock values, or irreversible column dropping — plus an optional strictly local Re-ID key map JSON.",
    deepKo: "열 이름(email, name, phone, 주민번호, 계좌 등)과 실제 셀 패턴을 자동 감지해 ① AI 분석용 일관 토큰([EMAIL_1]), ② SQL/BI 테이블 조인이 유지되는 솔트 SHA-256 가명 해시, ③ 부분 마스킹, ④ QA용 가상 목업 데이터, ⑤ 열 완전 삭제 5가지 모드를 0바이트 로컬에서 실행하며 필요 시 로컬 복원 매핑 JSON을 함께 생성합니다.",
    faqEn: [
      { q: "How do I preserve customer join relationships across multiple CSVs without exposing real emails?", a: "Choose Salted SHA-256 Pseudonym mode and use the same private salt key across all CSVs. Identical emails deterministically hash to the exact same token so SQL and BI joins stay intact with zero PII exposed." },
      { q: "Does the Re-Identification Key Map JSON get uploaded anywhere?", a: "Never. Both the anonymized CSV and the optional reid-key-map.local.json are generated purely in browser memory and never leave your machine." },
    ],
    faqKo: [
      { q: "여러 CSV 파일 간 고객 ID 연결(JOIN)을 유지하면서 이메일을 가명처리하려면?", a: "솔트 SHA-256 가명처리 모드에서 동일한 비밀 솔트 키를 지정하면 같은 이메일이 항상 같은 해시로 변환되어 실제 개인정보 없이도 SQL·BI 조인이 완벽히 유지됩니다." },
      { q: "함께 생성되는 복원 매핑표(.json)는 외부로 전송되지 않나요?", a: "네. 익명화 CSV와 로컬 복원 키 매핑 JSON 모두 브라우저 RAM에서만 생성되며 외부 서버로 단 1바이트도 전송되지 않습니다." },
    ],
  },
  "har-sanitizer": {
    engine: "HAR 1.2 Structural AST Scrubber + .env / JWT / Bearer / Cookie Secret Redactor",
    formats: "Chrome / Firefox / Edge .har Network Captures & .env / .yaml Configs → Sanitized .har / .env.example",
    bestForEn: "DevOps, SRE, security engineers, and support teams stripping live session cookies, Authorization Bearer headers, JWTs, OAuth tokens, and API keys from .HAR captures before sending tickets to Cloudflare, AWS, Datadog, Okta, or Zendesk.",
    bestForKo: "개발자·인프라·보안팀이 AWS·Cloudflare·Datadog·고객지원 티켓에 Chrome .HAR 네트워크 로그나 .env 파일을 첨부하기 전 세션 쿠키·Authorization·JWT·API 시크릿만 로컬에서 안전하게 제거할 때.",
    deepEn: "Browser DevTools .HAR exports routinely capture active session cookies, Authorization headers, Set-Cookie tokens, OAuth query params, and plaintext login passwords — making them a prime credential-hijack vector when attached to vendor support tickets. VaultFile walks the entire HAR 1.2 JSON tree locally in RAM, redacting sensitive request/response headers, wiping cookie arrays, sanitizing sensitive URL query params, and scrubbing embedded JWTs/API keys while preserving exact HTTP status codes, timings, and waterfall diagnostics.",
    deepKo: "브라우저 개발자도구로 저장한 .HAR 파일에는 현재 로그인 세션 쿠키, Authorization 헤더, OAuth 쿼리 토큰, 비밀번호 POST 본문이 그대로 담겨 있어 외부 기술지원에 그대로 보내면 계정 탈취 위험이 큽니다. VaultFile은 HTTP 상태코드와 타이밍 분석 정보는 100% 보존하면서 민감 헤더·쿠키·쿼리 파라미터·JWT·API 키만 브라우저 RAM에서 정밀 세탁합니다.",
    faqEn: [
      { q: "Will Cloudflare, AWS, or Datadog Support still be able to debug my sanitized .HAR file?", a: "Yes. Every HTTP entry, URL path, status code, timing waterfall, and non-sensitive diagnostic header remains completely valid HAR 1.2 JSON — only credentials, cookies, and secret tokens are replaced with [REDACTED]." },
      { q: "Can I also generate a safe .env.example from my production .env file?", a: "Yes — drop or paste a .env file and non-secret keys like NODE_ENV or PORT stay intact while DATABASE_URL, API keys, secrets, and passwords become clean placeholders." },
    ],
    faqKo: [
      { q: "세탁된 .HAR 파일을 Cloudflare·AWS·Datadog 지원팀에 보내도 장애 분석이 되나요?", a: "네. 모든 HTTP 요청 경로, 상태 코드, 타이밍 워터폴, 일반 진단 헤더는 유효한 HAR 1.2 규격 그대로 유지되고 인증 쿠키·토큰·비밀번호만 [REDACTED]로 치환됩니다." },
      { q: "운영용 .env 파일에서 안전한 .env.example 템플릿을 만드는 용도로도 쓸 수 있나요?", a: "네. NODE_ENV·PORT 같은 일반 설정은 유지하면서 DATABASE_URL·SECRET·API_KEY·PASSWORD 값만 자동으로 마스킹해 .env.example로 출력합니다." },
    ],
  },
  "ecom-photo": {
    engine: "Border Flood-Fill Pure-White (#FFFFFF) Canvas Whitener + Tight BBox 85% Marketplace Auto-Framer",
    formats: "Batch Product Photos (JPG, PNG, WebP, HEIC) → Amazon 2000×2000, Shopify 2048 WebP, Etsy 4:3, eBay 1600, SmartStore 1000",
    bestForEn: "Amazon FBA sellers, Shopify merchants, Etsy shops, eBay resellers, and Naver SmartStore operators preparing strict pure-white (#FFFFFF) 85%-fill catalog photos in bulk without $144/yr Photoroom or Canva subscriptions.",
    bestForKo: "아마존 FBA·쇼피파이·Etsy·eBay·네이버 스마트스토어 셀러가 월 구독료 없이 상품 사진 수십 장을 순백(#FFFFFF)·85% 중앙 채움·자연 그림자·SKU 파일명 규격으로 일괄 완성할 때.",
    deepEn: "Automates every technical requirement that causes Amazon Seller Central and marketplace main-image rejections: performs border-seeded flood-fill background whitening to neutralize gray/cream studio tabletops to pure #FFFFFF (RGB 255,255,255), calculates the tight opaque product bounding box to scale and center the item to the exact 85% frame rule, optionally renders a soft grounded contact shadow, strips camera EXIF/GPS metadata, and exports SKU-numbered JPG or fast-loading WebP files in one local batch.",
    deepKo: "아마존·스마트스토어 대표이미지 심사 거절의 주원인인 미색·회색 배경과 여백 불균형을 한 번에 해결합니다. 외곽 시드 플러드필 보정으로 배경을 순백(#FFFFFF) 처리한 뒤 상품 실제 외곽 박스(Bounding Box)를 계산해 정확히 85% 비율로 중앙 배치하고, 부드러운 접촉 그림자·EXIF 제거·SKU 순번 파일명까지 로컬에서 일괄 출력합니다.",
    faqEn: [
      { q: "Does this meet Amazon's Main Image 2000×2000 pure-white #FFFFFF and 85% fill guidelines?", a: "Yes — the Amazon preset outputs 2000×2000px sRGB JPG on strict #FFFFFF (RGB 255,255,255) background with automatic bounding-box centering calibrated to 85% fill so Zoom activates automatically." },
      { q: "Can I format 25 to 500 SKU photos at once without uploading unreleased product lines?", a: "Yes — drop up to 25 product shots free (or 500 with VaultFile Pro) and download SKU-named files or a single ZIP archive completely locally." },
    ],
    faqKo: [
      { q: "아마존 대표 이미지(2000×2000 · 순백 #FFFFFF · 85% 채움) 규격을 충족하나요?", a: "네. 아마존 프리셋은 확대(Zoom) 기능이 활성화되는 2000×2000px 순백(#FFFFFF) 배경에 상품 외곽을 자동 감지해 85% 비율로 중앙 정렬합니다." },
      { q: "미공개 신상품 사진을 외부 AI 사이트에 올리지 않고 대량 작업할 수 있나요?", a: "네. 무료 25장(Pro 500장)까지 브라우저 RAM에서만 처리되어 신상품 디자인 유출 걱정 없이 SKU 파일명으로 일괄 저장됩니다." },
    ],
  },
};

const PRIVACY_VALUES = {
  en: "0 bytes (100% Local Browser RAM)",
  ko: "0 바이트 (100% 브라우저 RAM 로컬 실행)",
  ja: "0バイト（ブラウザ内RAM完全ローカル実行）",
  "zh-tw": "0 位元組（100% 瀏覽器本機 RAM 執行）",
  de: "0 Bytes (100 % lokal im Browser-RAM · DSGVO)",
  fr: "0 octet (100 % local en RAM navigateur · RGPD)",
  it: "0 byte (100% locale in RAM browser · GDPR)",
  pl: "0 bajtów (100% lokalnie w RAM przeglądarki · RODO)",
  es: "0 bytes (100 % local en RAM del navegador)",
  pt: "0 bytes (100% local na RAM do navegador)",
};

const SLUG_TO_SPEC_KEY = {
  "resize-crop-image": "resize-crop",
  "passport-photo-resizer": "resize-crop",
  "svg-to-png": "svg-to-png",
  "watermark-images": "watermark-images",
};

const ENGINE_TO_SPEC_KEY = {
  pipeline: "pipeline",
  "merge-pdf": "merge-pdf",
  "compress-pdf": "compress-pdf",
  "split-pdf": "split-pdf",
  "pdf-to-jpg": "pdf-to-jpg",
  "images-to-pdf": "images-to-pdf",
  "sign-watermark-pdf": "sign-watermark-pdf",
  "redact-sanitize-pdf": "redact-sanitize-pdf",
  "rotate-reorder-pdf": "rotate-reorder-pdf",
  "invoice-pdf": "invoice-pdf",
  "remove-exif": "remove-exif",
  "heic-convert": "image-convert",
  "image-convert": "image-convert",
  "image-target-kb": "image-target-kb",
  "resize-crop": "resize-crop",
  "svg-to-png": "svg-to-png",
  "watermark-images": "watermark-images",
  "video-to-gif": "video-to-gif",
  "video-frames": "video-to-gif",
  "audio-trim": "audio-studio",
  "audio-silence": "audio-studio",
  "zip-tool": "zip-studio",
  "zip-studio": "zip-studio",
  "data-convert": "data-csv",
  "json-csv": "data-csv",
  "csv-fix": "data-csv",
  "qr-generator": "qr-vcard",
  "vcard-qr": "qr-vcard",
  checksum: "checksum",
  base64: "base64",
  "markdown-export": "markdown-export",
  "pii-redactor": "pii-redact",
  "pii-redact": "pii-redact",
  "pdf-compare": "pdf-compare",
  "pdf-redact-visual": "pdf-redact-visual",
  "bank-ofx": "bank-csv",
  "bank-csv": "bank-csv",
  "bg-remover": "bg-chroma",
  "bg-chroma": "bg-chroma",
  "color-palette": "color-palette",
  "subtitle-sync": "subtitles",
  subtitles: "subtitles",
  "ics-calendar": "ics-gen",
  "ics-gen": "ics-gen",
  "social-og-card": "og-card",
  "og-card": "og-card",
  "bulk-rename": "batch-rename",
  "batch-rename": "batch-rename",
  "json-jwt-formatter": "json-yaml-jwt",
  "json-yaml-jwt": "json-yaml-jwt",
  "text-code-diff": "text-code-diff",
  "word-byte-token": "word-byte-token",
  "secret-key-gen": "secret-key-gen",
  "bates-stamp": "bates-stamp",
  "csv-pii-anonymizer": "csv-pii-anonymizer",
  "har-sanitizer": "har-sanitizer",
  "ecom-photo": "ecom-photo",
};

const NATIVE_ENGINE_FAQ = {
  ja: (name, engine, formats) => ({
    q: `${name}のローカル処理エンジンと対応フォーマットは？`,
    a: `ブラウザ内で「${engine}」を直接実行し、${formats} をサーバー送信0バイトで処理します。`,
  }),
  "zh-tw": (name, engine, formats) => ({
    q: `「${name}」採用哪種本機處理引擎與支援格式？`,
    a: `全程於瀏覽器內執行「${engine}」，支援 ${formats}，無須任何外部上傳。`,
  }),
  de: (name, engine, formats) => ({
    q: `Welche lokale Engine und Formate nutzt ${name}?`,
    a: `Ausführung direkt im Browser via „${engine}“ für ${formats} — mit exakt 0 Bytes Server-Upload.`,
  }),
  fr: (name, engine, formats) => ({
    q: `Quel moteur local et quels formats prend en charge ${name} ?`,
    a: `Traitement direct dans le navigateur via « ${engine} » pour ${formats}, sans aucun envoi serveur.`,
  }),
  it: (name, engine, formats) => ({
    q: `Quale motore locale e quali formati supporta ${name}?`,
    a: `Esegue direttamente nel browser "${engine}" supportando ${formats} con 0 byte inviati in rete.`,
  }),
  pl: (name, engine, formats) => ({
    q: `Z jakiego lokalnego silnika i formatów korzysta ${name}?`,
    a: `Działa lokalnie w przeglądarce w oparciu o „${engine}” dla formatów ${formats} (0 bajtów wysyłki).`,
  }),
  es: (name, engine, formats) => ({
    q: `¿Qué motor local y formatos admite ${name}?`,
    a: `Ejecuta "${engine}" directamente en la RAM del navegador para ${formats}, con 0 bytes subidos.`,
  }),
  pt: (name, engine, formats) => ({
    q: `Qual motor local e formatos o ${name} suporta?`,
    a: `Executa "${engine}" diretamente na memória do navegador para ${formats}, com 0 bytes enviados.`,
  }),
};

export function getToolDeepSpec(tool, localeCode = "en") {
  const key = SLUG_TO_SPEC_KEY[tool.slug] || ENGINE_TO_SPEC_KEY[tool.engine] || "pipeline";
  const spec = ENGINE_SPECS[key] || ENGINE_SPECS.pipeline;
  const labels = SPEC_LABELS[localeCode] || SPEC_LABELS.en;
  const isKo = localeCode === "ko";
  return {
    key,
    labels,
    engine: spec.engine,
    formats: spec.formats,
    privacy: PRIVACY_VALUES[localeCode] || PRIVACY_VALUES.en,
    bestFor: isKo ? spec.bestForKo : spec.bestForEn,
    deepParagraph: isKo ? spec.deepKo : spec.deepEn,
    uniqueFaqs: isKo ? spec.faqKo : spec.faqEn,
    nativeEngineFaq: NATIVE_ENGINE_FAQ[localeCode] || null,
  };
}
