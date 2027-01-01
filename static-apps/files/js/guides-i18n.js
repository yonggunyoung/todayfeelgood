/**
 * VaultFile by ddukkit — 10-Language Localization Layer for All 12 Editorial SEO Guides
 * Expands /files/guides/ from 2 locales (26 pages) -> 10 locales (130 long-form editorial pages)
 * with native H1, meta description, localized Zero-Upload verification playbook, and 11x hreflang parity.
 */

import { GUIDES_LONGFORM } from "./guides-longform.js";

export const GUIDES_HUB_LOCALE = {
  en: {
    badge: "ZERO-UPLOAD PLAYBOOKS",
    navLabel: "Guides",
    title: "VaultFile Practical Guides — Zero-Upload PDF, AI Privacy, EXIF, Bank OFX & Dev Speed",
    h1: "Practical Zero-Upload File & Privacy Guides",
    desc: "12 deep practical guides on compressing PDFs under 100KB, scrubbing PII before ChatGPT, permanent PDF redaction, bank QBO/OFX conversion, and local browser security.",
    ctaTag: "TRY THIS ZERO-UPLOAD TOOL NOW",
    ctaBtn: "Open Tool Free →",
    verifyH2: "10-Second DevTools Offline Verification",
    verifyBody: "Open this tool in any desktop browser, press F12 → Network → check Offline (or turn on Airplane Mode), then run your file. Everything completes locally in RAM with exactly 0 bytes sent to any server.",
  },
  ko: {
    badge: "실무 보안·최적화 가이드",
    navLabel: "실전 가이드",
    title: "VaultFile 실전 가이드 — 무업로드 PDF·개인정보·이미지·회계·개발 파일 처리 완벽 정리",
    h1: "안전한 파일 처리 실전 가이드",
    desc: "외부 서버 업로드 없이 브라우저에서 안전하게 PDF 100KB 압축, ChatGPT 개인정보 마스킹, 아이폰 GPS 삭제, 은행 QBO CSV 변환을 처리하는 12편의 실무 가이드.",
    ctaTag: "추천 무료 로컬 도구",
    ctaBtn: "도구 바로 실행 →",
    verifyH2: "10초 개발자도구 오프라인 검증법",
    verifyBody: "도구 페이지를 연 뒤 F12 → Network → 오프라인(Offline)을 켜거나 비행기 모드로 전환해도 동일하게 변환이 완료됩니다. 서버 전송량은 정확히 0바이트입니다.",
  },
  ja: {
    badge: "ゼロアップロード実践ガイド",
    navLabel: "実践ガイド",
    title: "VaultFile 実践ガイド — サーバー送信0バイトPDF圧縮・AI個人情報マスク・EXIF削除",
    h1: "外部送信ゼロの安全なファイル処理・実践ガイド",
    desc: "PDF100KB以下圧縮、ChatGPT前のPII自動マスク、iPhone写真GPS(EXIF)削除、銀行OFX/CSV変換を完全ローカルで完結させる12の実践ガイド。",
    ctaTag: "今すぐ使える無料ローカルツール",
    ctaBtn: "無料でツールを開く →",
    verifyH2: "10秒で確認できるオフライン動作テスト",
    verifyBody: "Chrome DevTools（F12 → Network → Offline）または機内モードを有効にした状態でも、すべての処理が端末内メモリで正常完了します（サーバー送信0バイト）。",
  },
  "zh-tw": {
    badge: "免上傳本機實戰指南",
    navLabel: "實戰指南",
    title: "VaultFile 實戰指南 — 免上傳 PDF 100KB 壓縮・AI 個資遮罩・去除照片 GPS 教學",
    h1: "100% 瀏覽器本機執行：安全檔案處理實戰指南",
    desc: "12 篇實用教學：免上傳壓縮 PDF 至 100KB、貼進 ChatGPT 前自動遮罩個資、無損移除 iPhone 照片 GPS EXIF、銀行 OFX/QBO 轉 CSV 等完整步驟。",
    ctaTag: "立即免費使用對應本機工具",
    ctaBtn: "免費開啟工具 →",
    verifyH2: "10 秒斷網（離線模式）實測驗證",
    verifyBody: "開啟工具頁面後按下 F12 → Network → 勾選 Offline（或開啟飛航模式），檔案轉換依然能於瀏覽器 RAM 內毫秒完成，網路上傳量永遠為 0 位元組。",
  },
  de: {
    badge: "DSGVO PRAXIS-RATGEBER",
    navLabel: "Ratgeber",
    title: "VaultFile Praxis-Ratgeber — DSGVO Zero-Upload PDF 100KB, KI-Datenschutz & EXIF",
    h1: "DSGVO-konforme Praxis-Ratgeber ohne Server-Upload",
    desc: "12 ausführliche Anleitungen: PDF unter 100 KB komprimieren, sensible Daten vor ChatGPT schwärzen, GPS-EXIF verlustfrei entfernen und Bank-OFX lokal in CSV umwandeln.",
    ctaTag: "PASSENDES ZERO-UPLOAD-TOOL STARTEN",
    ctaBtn: "Tool kostenlos öffnen →",
    verifyH2: "10-Sekunden-Flugmodus-Verifizierung (DSGVO)",
    verifyBody: "Öffnen Sie das Tool, aktivieren Sie in den Chrome DevTools (F12 → Netzwerk) den Offline-Modus und testen Sie eine Datei. Alle Berechnungen laufen zu 100 % lokal im RAM.",
  },
  fr: {
    badge: "GUIDES PRATIQUES RGPD",
    navLabel: "Guides",
    title: "Guides Pratiques VaultFile — PDF 100 Ko, Confidentialité IA & EXIF sans envoi",
    h1: "Guides pratiques de traitement local 100 % conforme RGPD",
    desc: "12 guides concrets : compresser un PDF sous 100 Ko, anonymiser vos données avant ChatGPT, supprimer le GPS EXIF sans perte et convertir OFX/QBO en CSV localement.",
    ctaTag: "ESSAYER L'OUTIL LOCAL GRATUIT",
    ctaBtn: "Ouvrir l'outil →",
    verifyH2: "Vérification hors ligne en 10 secondes (RGPD)",
    verifyBody: "Ouvrez l'outil, passez l'onglet Réseau des DevTools (F12) en mode Hors ligne et lancez la conversion : 0 octet ne quitte jamais votre appareil.",
  },
  it: {
    badge: "GUIDE PRATICHE GDPR",
    navLabel: "Guide",
    title: "Guide Pratiche VaultFile — Comprimere PDF 100KB, Privacy AI & Rimozione EXIF",
    h1: "Guide pratiche per elaborare file in locale senza caricamenti",
    desc: "12 guide complete: comprimere PDF sotto 100KB, oscurare dati sensibili prima di ChatGPT, rimuovere coordinate GPS EXIF e convertire OFX/QBO in CSV nel browser.",
    ctaTag: "PROVA SUBITO LO STRUMENTO LOCALE",
    ctaBtn: "Apri Strumento Gratis →",
    verifyH2: "Verifica Offline in 10 secondi (GDPR)",
    verifyBody: "Apri lo strumento, attiva la modalità Offline in Chrome DevTools (F12 → Network) e avvia la conversione: tutto viene eseguito in RAM con 0 byte caricati.",
  },
  pl: {
    badge: "PORADNIKI RODO BEZ WYSYŁANIA",
    navLabel: "Poradniki",
    title: "Poradniki VaultFile — Kompresja PDF 100KB, Prywatność AI, EXIF i CSV Lokalnie",
    h1: "Praktyczne poradniki bezpiecznego przetwarzania plików (RODO)",
    desc: "12 konkretnych poradników: kompresja PDF poniżej 100 KB, anonimizacja danych przed ChatGPT, bezstratne usuwanie GPS EXIF i lokalna konwersja OFX/QBO do CSV.",
    ctaTag: "URUCHOM DARMOWE NARZĘDZIE LOKALNE",
    ctaBtn: "Otwórz narzędzie →",
    verifyH2: "10-sekundowy test w trybie Offline (RODO)",
    verifyBody: "Otwórz narzędzie, włącz tryb Offline w DevTools (F12 → Network) lub tryb samolotowy i przetwórz plik — dokładnie 0 bajtów opuszcza przeglądarkę.",
  },
  es: {
    badge: "GUÍAS PRÁCTICAS SIN SUBIDAS",
    navLabel: "Guías",
    title: "Guías Prácticas VaultFile — Comprimir PDF 100KB, Privacidad IA y EXIF Local",
    h1: "Guías prácticas de archivos 100% locales sin subir nada",
    desc: "12 guías paso a paso: comprimir PDF a menos de 100KB, ocultar datos antes de usar ChatGPT, borrar GPS EXIF sin pérdida y convertir extractos OFX/QBO a CSV.",
    ctaTag: "PROBAR ESTA HERRAMIENTA LOCAL GRATIS",
    ctaBtn: "Abrir herramienta →",
    verifyH2: "Verificación sin conexión en 10 segundos",
    verifyBody: "Abre la herramienta, activa el modo Sin conexión (Offline) en Chrome DevTools (F12 → Red) y procesa tu archivo: 0 bytes se envían a servidores externos.",
  },
  pt: {
    badge: "GUIAS PRÁTICOS SEM UPLOAD",
    navLabel: "Guias",
    title: "Guias Práticos VaultFile — Comprimir PDF 100KB, Privacidade IA e EXIF Local",
    h1: "Guias práticos de arquivos 100% locais no navegador",
    desc: "12 guias diretos: comprimir PDF abaixo de 100KB, mascarar dados antes do ChatGPT, remover GPS EXIF sem perda e converter extratos OFX/QBO para CSV offline.",
    ctaTag: "USAR ESTA FERRAMENTA LOCAL GRÁTIS",
    ctaBtn: "Abrir ferramenta →",
    verifyH2: "Verificação offline em 10 segundos",
    verifyBody: "Abra a ferramenta, ative o modo Offline no DevTools (F12 → Network) e processe o arquivo: exatamente 0 bytes saem do seu dispositivo.",
  },
};

const GUIDE_TITLES_I18N = {
  "compress-pdf-under-100kb-without-uploading": {
    ja: "機密PDFを外部送信せずに100KB以下へ精密圧縮する方法",
    "zh-tw": "免上傳伺服器：如何將護照與證件 PDF 精準壓縮至 100KB 以下",
    de: "PDF unter 100 KB komprimieren ohne Server-Upload (DSGVO-sicher)",
    fr: "Comment compresser un PDF sous 100 Ko sans l'envoyer sur un serveur",
    it: "Come comprimere un PDF sotto i 100KB senza caricare documenti online",
    pl: "Jak skompresować PDF poniżej 100 KB bez wysyłania dokumentów na serwer",
    es: "Cómo comprimir un PDF a menos de 100KB sin subir documentos a la nube",
    pt: "Como comprimir um PDF abaixo de 100KB sem enviar documentos para servidores",
  },
  "scrub-pii-ssn-api-keys-before-chatgpt": {
    ja: "ChatGPT・Claudeに貼る前に個人情報・カード番号・APIキーを自動マスクする方法",
    "zh-tw": "貼上 ChatGPT／Claude 前自動遮罩個資、信用卡與 API 金鑰教學",
    de: "Persönliche Daten, IBAN & API-Keys vor ChatGPT/Claude lokal schwärzen",
    fr: "Anonymiser emails, IBAN et clés API localement avant ChatGPT ou Claude",
    it: "Come oscurare email, IBAN e chiavi API localmente prima di ChatGPT",
    pl: "Jak lokalnie zanonimizować dane osobowe, IBAN i klucze API przed ChatGPT",
    es: "Cómo ocultar datos personales, tarjetas y claves API antes de usar ChatGPT",
    pt: "Como mascarar dados pessoais, cartões e chaves de API antes do ChatGPT",
  },
  "permanent-pdf-redaction-flatten-security": {
    ja: "PDFに黒い四角を置くだけでは危険な理由と完全ラスタライズ墨消し手順",
    "zh-tw": "為什麼 PDF 只蓋黑框會洩密？永久點陣化遮蔽塗黑安全教學",
    de: "Warum schwarze Balken in PDFs Daten leaken — echte Pixel-Schwärzung",
    fr: "Pourquoi un rectangle noir sur PDF fuit — biffure permanente par aplatissement",
    it: "Perché un rettangolo nero sul PDF lascia il testo copiabile: redazione sicura",
    pl: "Dlaczego czarny prostokąt w PDF nie usuwa tekstu — trwała redakcja RODO",
    es: "Por qué tapar texto PDF con un cuadro negro filtra datos: borrado permanente",
    pt: "Por que cobrir PDF com tarja preta vaza dados — ocultação permanente segura",
  },
  "strip-iphone-gps-exif-metadata-photos": {
    ja: "iPhone写真に埋め込まれた自宅GPS座標(EXIF)を無劣化で一括削除する方法",
    "zh-tw": "iPhone 照片恐洩露住家 GPS 座標：無損檢查並一鍵移除 EXIF 教學",
    de: "Versteckte iPhone-GPS-Koordinaten (EXIF) verlustfrei aus Fotos entfernen",
    fr: "Supprimer sans perte les coordonnées GPS EXIF des photos iPhone",
    it: "Come rimuovere senza perdita le coordinate GPS EXIF dalle foto iPhone",
    pl: "Jak bezstratnie usunąć współrzędne GPS (EXIF) ze zdjęć z iPhone'a",
    es: "Cómo ver y borrar las coordenadas GPS EXIF de fotos de iPhone sin perder calidad",
    pt: "Como remover coordenadas GPS EXIF de fotos do iPhone sem perder qualidade",
  },
  "convert-qbo-ofx-bank-statements-to-csv": {
    ja: "銀行明細OFX・QBO・QFXを外部送信せずExcel/会計用CSVへローカル変換",
    "zh-tw": "免上傳銀行帳單：本機將 OFX／QBO／QFX 轉換為 Excel 與會計 CSV",
    de: "Kontoauszüge (OFX/QBO/QFX) 100 % lokal und DSGVO-konform in CSV umwandeln",
    fr: "Convertir vos relevés bancaires OFX/QBO en CSV Excel sans envoi cloud",
    it: "Convertire estratti conto OFX/QBO/QFX in CSV Excel 100% offline",
    pl: "Lokalna konwersja wyciągów bankowych OFX/QBO/QFX do Excel CSV bez chmury",
    es: "Convertir extractos bancarios OFX/QBO/QFX a CSV Excel sin subir archivos",
    pt: "Converter extratos bancários OFX/QBO/QFX para CSV Excel 100% offline",
  },
  "visual-compare-two-pdf-contracts-free": {
    ja: "有料Acrobat不要！2つの契約書PDFの差分を視覚的ピクセル比較する方法",
    "zh-tw": "免買 Adobe Acrobat Pro：免費本機比對兩份合約 PDF 視覺差異教學",
    de: "Zwei PDF-Verträge visuell vergleichen — kostenlos ohne Adobe Acrobat Pro",
    fr: "Comparer visuellement deux contrats PDF gratuitement sans Acrobat Pro",
    it: "Confrontare visivamente due contratti PDF gratis senza Adobe Acrobat Pro",
    pl: "Jak wizualnie porównać dwie umowy PDF za darmo bez Adobe Acrobat Pro",
    es: "Cómo comparar visualmente dos contratos PDF gratis sin Adobe Acrobat Pro",
    pt: "Como comparar visualmente dois contratos PDF grátis sem Adobe Acrobat Pro",
  },
  "heic-vs-jpg-vs-webp-vs-avif-benchmarks": {
    ja: "HEIC・JPG・WebP・AVIF徹底比較(2026)：SEO高速化とiPhone変換の最適解",
    "zh-tw": "HEIC vs JPG vs WebP vs AVIF 完整比較：網站 SEO 提速與 iPhone 轉檔指南",
    de: "HEIC vs JPG vs WebP vs AVIF (2026): Bestes Format für SEO & iPhone",
    fr: "HEIC vs JPG vs WebP vs AVIF (2026) : quel format choisir pour le SEO ?",
    it: "HEIC vs JPG vs WebP vs AVIF (2026): guida alla velocità SEO e iPhone",
    pl: "HEIC vs JPG vs WebP vs AVIF (2026): który format wybrać dla SEO i iPhone",
    es: "HEIC vs JPG vs WebP vs AVIF (2026): qué formato gana en velocidad SEO",
    pt: "HEIC vs JPG vs WebP vs AVIF (2026): qual formato vence em velocidade SEO",
  },
  "free-freelance-pdf-invoice-usd-eur": {
    ja: "月額不要でUSD/EUR/JPY対応の請求書PDFをローカル作成するガイド",
    "zh-tw": "免月費！自由接案者必備的 USD／EUR／TWD 專業 PDF 請款單免費生成",
    de: "Professionelle PDF-Rechnungen (EUR/USD) kostenlos & lokal erstellen",
    fr: "Créer gratuitement des factures PDF (EUR/USD) sans abonnement SaaS",
    it: "Creare fatture PDF professionali (EUR/USD) gratis in locale nel browser",
    pl: "Jak za darmo wystawić fakturę PDF (EUR/USD/PLN) lokalnie bez abonamentu",
    es: "Cómo crear facturas PDF profesionales (USD/EUR) gratis y sin suscripción",
    pt: "Como gerar faturas PDF profissionais (USD/EUR/BRL) grátis sem mensalidade",
  },
  "fix-garbled-csv-encoding-excel-utf8-bom": {
    ja: "ExcelでCSVの日本語・中国語が文字化けする原因とUTF-8 BOM一発修復",
    "zh-tw": "解決 Excel 開啟 CSV 中文亂碼：UTF-8 BOM 一鍵自動修復與去重教學",
    de: "Excel CSV-Umlaute reparieren: UTF-8 BOM & Zeichenkodierung in 1 Klick",
    fr: "Corriger les accents cassés dans Excel CSV grâce au UTF-8 BOM en 1 clic",
    it: "Risolvere caratteri accentati corrotti in Excel CSV con UTF-8 BOM",
    pl: "Jak naprawić polskie znaki w CSV w Excelu jednym kliknięciem (UTF-8 BOM)",
    es: "Cómo arreglar tildes y eñes rotas en CSV de Excel con UTF-8 BOM",
    pt: "Como corrigir acentos quebrados em CSV no Excel com UTF-8 BOM",
  },
  "mp4-screen-recording-to-animated-gif-offline": {
    ja: "画面録画MP4・WebMをサーバー送信なしで高画質ループGIFへ変換する方法",
    "zh-tw": "免上傳將螢幕錄影 MP4／WebM 轉成 GitHub 與簡報專用高畫質 GIF 動圖",
    de: "Bildschirmaufnahme (MP4/WebM) ohne Upload lokal in flüssiges GIF wandeln",
    fr: "Convertir une capture vidéo MP4/WebM en GIF animé fluide 100 % en local",
    it: "Convertire registrazioni schermo MP4/WebM in GIF animate senza upload",
    pl: "Konwersja nagrania ekranu MP4/WebM do płynnego GIF-a bez wysyłania pliku",
    es: "Convertir grabaciones de pantalla MP4/WebM a GIF animado sin subir nada",
    pt: "Converter gravações de tela MP4/WebM em GIF animado sem upload",
  },
  "us-visa-eu-passport-photo-size-guide": {
    ja: "米国ビザ(2×2インチ)・パスポート(35×45mm)証明写真サイズ規格とローカル作成",
    "zh-tw": "美國簽證 (2×2吋) 與護照 (35×45mm) 數位大頭照規格及免上傳裁切指南",
    de: "EU-Reisepass (35×45mm) & US-Visum (2×2 Zoll) Passfoto lokal zuschneiden",
    fr: "Dimensions photo passeport UE (35×45 mm) & visa US (2×2 po) en local",
    it: "Guida dimensioni foto passaporto UE (35×45mm) e visto USA (2×2 pollici)",
    pl: "Wymiary zdjęcia do paszportu UE (35×45mm) i wizy USA — lokalne kadrowanie",
    es: "Guía de tamaño foto pasaporte UE (35×45mm) y visa EE.UU. (2×2 pulgadas)",
    pt: "Guia de medidas para foto de passaporte (35×45mm) e visto EUA (2×2 pol)",
  },
  "client-side-browser-processing-gdpr-hipaa-audit": {
    ja: "ブラウザローカル処理 vs クラウド変換：企業セキュリティ・GDPR技術監査レポート",
    "zh-tw": "瀏覽器本機運算 vs 雲端轉檔：企業資安、GDPR 與離線實測架構報告",
    de: "Lokale Browser-Verarbeitung vs. Cloud-Konverter: DSGVO- & Sicherheitsaudit",
    fr: "Traitement local navigateur vs cloud : audit sécurité RGPD et mode hors ligne",
    it: "Elaborazione locale nel browser vs cloud: audit sicurezza GDPR e modalità offline",
    pl: "Lokalne przetwarzanie w przeglądarce vs chmura: audyt bezpieczeństwa RODO",
    es: "Procesamiento local en navegador vs nube: auditoría de privacidad y seguridad",
    pt: "Processamento local no navegador vs nuvem: auditoria de privacidade e LGPD",
  },
};

export function localizeGuide(guide, localeCode) {
  const hub = GUIDES_HUB_LOCALE[localeCode] || GUIDES_HUB_LOCALE.en;
  const longform = GUIDES_LONGFORM[guide.slug]?.[localeCode];
  if (longform) {
    return {
      hub,
      ...longform,
      isLongform: true,
      sections: longform.blocks.map((b) => [b.h2, (b.paragraphs || []).join(" ")]),
    };
  }
  if (localeCode === "ko") {
    return {
      hub,
      title: guide.titleKo,
      desc: guide.descKo,
      sections: [...guide.sectionsKo, [hub.verifyH2, hub.verifyBody]],
    };
  }
  if (localeCode === "en") {
    return {
      hub,
      title: guide.titleEn,
      desc: guide.descEn,
      sections: [...guide.sectionsEn, [hub.verifyH2, hub.verifyBody]],
    };
  }
  const nativeTitle = GUIDE_TITLES_I18N[guide.slug]?.[localeCode] || guide.titleEn;
  const nativeDesc = `${nativeTitle} — ${hub.verifyBody}`;
  return {
    hub,
    title: nativeTitle,
    desc: nativeDesc,
    sections: [
      [hub.verifyH2, hub.verifyBody],
      ...guide.sectionsEn,
    ],
  };
}
