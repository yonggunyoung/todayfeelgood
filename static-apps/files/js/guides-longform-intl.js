/**
 * VaultFile Tier-1 International High-CPC Longform Pillars (Japan & Germany)
 * Targets highest non-English AdSense RPM & Gumroad Pro Lifetime buyer markets (JP & DACH)
 * across AI Privacy / DLP and Financial OFX/QBO Accounting verticals.
 */

export const GUIDES_LONGFORM_INTL = {
  "compress-pdf-under-100kb-without-uploading": {
    fr: {
      metaTitle: "Compresser un PDF à 100 Ko sans l'envoyer en ligne — RGPD 100 % Local (Guide 2027)",
      title: "Comment compresser un PDF sous 100 Ko sans jamais le téléverser (Impôts, CAF, Préfecture ANTS & RGPD)",
      desc: "Réduisez vos justificatifs d'identité, fiches de paie et contrats PDF exactement sous 100 Ko ou 200 Ko dans la RAM de votre navigateur (0 octet envoyé). Comparatif technique contre les compresseurs cloud, vérification en mode Hors ligne et bonnes pratiques CNIL/RGPD.",
      readMin: 10,
      dateModified: "2027-01-02",
      toolLabel: "Compresser un PDF exactement sous 100 Ko (0 octet envoyé)",
      toolDesc: "Recherche binaire DPI/JPEG locale dans la mémoire du navigateur pour atteindre 85–98 Ko tout en conservant un texte net et lisible.",
      blocks: [
        {
          h2: "Pourquoi les portails français (Impôts.gouv, CAF, ANTS, Ameli) bloquent vos PDF et pourquoi le cloud est risqué",
          paragraphs: [
            "En France, les démarches administratives numériques (ANTS pour passeport et titre de séjour, CAF, Impôts.gouv.fr, Ameli, dossiers locatifs DossierFacile ou candidatures publiques) imposent fréquemment des plafonds stricts de 100 Ko, 200 Ko ou 500 Ko par pièce justificative. Or un simple scan smartphone de carte d'identité, de livret de famille ou d'avis d'imposition pèse généralement entre 1,8 Mo et 4,5 Mo.",
            "Le réflexe courant consiste à envoyer ce PDF sur un site gratuit de compression en ligne. Le problème majeur au regard du RGPD (Règlement UE 2016/679) et des recommandations de la CNIL est double : d'une part votre pièce d'identité ou bulletin de salaire transite par des serveurs tiers souvent hébergés hors UE sans aucun contrôle technique de suppression réelle ; d'autre part les préréglages vagues (« Moyen » / « Extrême ») renvoient soit un fichier trop lourd (380 Ko, refusé), soit un document flou et illisible.",
            "VaultFile exécute 100 % du traitement localement dans la RAM de votre navigateur (pdf-lib + PDF.js hébergés en local) avec exactement 0 octet transmis sur Internet. Vous pouvez même activer le mode Hors ligne (F12 → Réseau → Hors connexion) ou le mode Avion avant de déposer votre fichier."
          ],
          subsections: [
            {
              h3: "Pourquoi la recherche binaire cible-Ko bat les préréglages « Bas / Moyen / Haut »",
              paragraphs: [
                "Un document vectoriel pur (facture exportée depuis Word ou LibreOffice) ne nécessite souvent qu'une réécriture sans perte des flux d'objets PDF et la suppression des métadonnées cachées. À l'inverse, un justificatif scanné à 300 DPI contient une image bitmap pesant plusieurs mégaoctets.",
                "VaultFile teste d'abord une optimisation vectorielle sans perte ; si le PDF dépasse toujours 100 Ko, son algorithme de recherche binaire ajuste progressivement la résolution DPI (de 150 vers 72 DPI) et la qualité JPEG jusqu'à converger dans la zone optimale de 85 à 98 Ko — juste sous le plafond administratif tout en maximisant la lisibilité des tampons, signatures et numéros fiscaux."
              ]
            },
            {
              h3: "Vérification indépendante 0 octet pour DPO, avocats et cabinets comptables (RGPD Art. 28 & 32)",
              paragraphs: [
                "Puisque aucun fichier ne quitte le poste de l'utilisateur, il n'y a aucune sous-traitance de données personnelles au sens de l'article 28 du RGPD : aucun accord de traitement des données (DPA) n'est requis pour l'outil lui-même. Un responsable sécurité ou DPO peut auditer le comportement en 10 secondes via l'onglet Réseau des outils développeur."
              ]
            }
          ]
        },
        {
          h2: "Comparatif technique : Distillation locale VaultFile vs Compresseurs PDF Cloud",
          paragraphs: [
            "Comparaison concrète sur un scan couleur A4 de 2,4 Mo (justificatif de domicile + pièce d'identité) destiné à un téléservice plafonné à 100 Ko :"
          ],
          table: {
            headers: [
              "Critère d'évaluation",
              "VaultFile (100 % Local Navigateur)",
              "Compresseur Cloud « Moyen »",
              "Compresseur Cloud « Extrême »"
            ],
            rows: [
              ["Envoi vers un serveur externe", "0 octet (vérifiable en mode Avion)", "100 % téléversé sur serveur tiers", "100 % téléversé sur serveur tiers"],
              ["Taille finale obtenue", "92 Ko (passe sous 100 Ko + texte net)", "420 Ko (rejeté par le portail)", "38 Ko (chiffres flous/illisibles)"],
              ["Temps total d'exécution", "~1,4 seconde en RAM locale", "12 à 30 s (upload + file + download)", "10 à 25 s (souvent paywallé)"],
              ["Limite quotidienne / Filigrane", "Illimité · 0 filigrane · 0 compte", "1 à 2 fichiers/jour puis abonnement", "Abonnement $84 à $239/an requis"],
              ["Conformité RGPD / Secret pro", "Totale (aucune transmission réseau)", "Exposition serveur + logs proxy", "Exposition serveur + logs proxy"]
            ]
          },
          bullets: [
            "Précision garantie : choisissez 100 Ko, 200 Ko ou 500 Ko directement avant le dépôt grâce à la barre de paramètres visible.",
            "Zéro fuite de métadonnées : l'outil peut être combiné avec notre nettoyeur de métadonnées PDF pour effacer le nom d'auteur, le modèle de scanner et l'historique d'édition.",
            "Traitement par lot : jusqu'à 25 fichiers gratuits par lot, ou 500 fichiers/lot sans publicité avec le Pass Pro à vie à $29 (paiement unique sans abonnement)."
          ]
        }
      ],
      howToHeading: "Compresser un PDF sous 100 Ko en 5 étapes locales (RGPD 0 octet)",
      howToSteps: [
        "Ouvrez l'outil VaultFile « Compresser PDF à 100 Ko » dans Chrome, Firefox, Edge ou Safari.",
        "Vérifiez que la taille cible maximale indique 100 Ko (ou ajustez à 200 Ko / 500 Ko selon votre portail).",
        "Facultatif : ouvrez F12 → Réseau → cochez « Hors connexion » pour prouver que 0 octet ne quitte votre appareil.",
        "Glissez-déposez votre PDF scanné ou cliquez sur « Sélectionner des fichiers » — la recherche binaire démarre instantanément.",
        "Contrôlez la taille finale affichée (ex. 92 Ko) et téléchargez immédiatement votre PDF prêt pour Impôts, CAF ou ANTS."
      ],
      faqHeading: "Questions fréquentes (Compression PDF 100 Ko & RGPD)",
      faqs: [
        { q: "Mes pièces d'identité ou bulletins de paie sont-ils vraiment jamais envoyés sur un serveur ?", a: "Jamais. L'intégralité de la lecture PDF et de la compression s'exécute dans votre onglet via WebAssembly/Canvas. Vous pouvez couper le Wi-Fi après ouverture de la page et tout fonctionne à l'identique." },
        { q: "Pourquoi mon PDF de 8 pages a-t-il du mal à descendre sous 100 Ko ?", a: "100 Ko répartis sur 8 pages ne laissent que ~12 Ko par page. Commencez par extraire uniquement les pages exigées via notre outil « Diviser un PDF » avant de compresser." },
        { q: "Le texte reste-t-il lisible pour les vérifications automatiques (OCR) des administrations ?", a: "Oui : grâce à la recherche binaire qui vise la borne haute (85–98 Ko) plutôt qu'une destruction aveugle à 30 Ko, le contraste noir/blanc des caractères reste maximal." },
        { q: "Puis-je aussi masquer définitivement mon numéro fiscal ou IBAN sur le PDF ?", a: "Oui. Utilisez notre outil « Biffure permanente PDF » qui permet de tracer des rectangles noirs directement sur la page et d'aplatir le texte sous-jacent en pixels." },
        { q: "Existe-t-il un abonnement caché après quelques compressions ?", a: "Non. Les 52 outils restent gratuits sans limite quotidienne (jusqu'à 25 fichiers/lot). Un Pass Pro optionnel à $29 paiement unique (ou Pack Équipe 10 postes à $199) débloque 500 fichiers/lot et le mode sans publicité." }
      ],
      internalToolsHeading: "Outils PDF & Confidentialité complémentaires (100 % locaux)",
      internalTools: [
        { name: "Compresser PDF exactement à 100 Ko", url: "https://ddukkit.com/files/fr/compress-pdf-to-100kb/", desc: "Distillation locale pour Impôts, CAF, ANTS & portails RH." },
        { name: "Compresser PDF à 200 Ko / 500 Ko", url: "https://ddukkit.com/files/fr/compress-pdf-to-200kb/", desc: "Plafond idéal pour dossiers de location et justificatifs multi-pages." },
        { name: "Diviser & extraire des pages PDF", url: "https://ddukkit.com/files/fr/split-pdf/", desc: "Gardez uniquement les pages nécessaires avant compression." },
        { name: "Biffure noire permanente PDF (glisser-déposer)", url: "https://ddukkit.com/files/fr/pdf-editor-annotate/", desc: "Tracez vos zones noires et détruisez la couche texte cachée." },
        { name: "Comparer 2 contrats PDF visuellement", url: "https://ddukkit.com/files/fr/pdf-compare-diff/", desc: "Surlignage rouge instantané des clauses modifiées." },
        { name: "Tarifs VaultFile Pro ($29 à vie vs Adobe)", url: "https://ddukkit.com/files/fr/pro/", desc: "Calculateur d'économies sur 3 ans sans abonnement mensuel." }
      ],
      referencesHeading: "Normes officielles & références RGPD",
      references: [
        { label: "CNIL — Sécurité des données personnelles et chiffrement local", url: "https://www.cnil.fr/fr/securite-des-donnees" },
        { label: "EUR-Lex — Règlement Général sur la Protection des Données (RGPD 2016/679)", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj" },
        { label: "ISO 32000-2 — Spécification officielle du format PDF 2.0", url: "https://www.iso.org/standard/75839.html" }
      ]
    },
    "zh-tw": {
      metaTitle: "免上傳將 PDF 精準壓縮至 100KB 以下（瀏覽器本機 RAM 執行・2027 實戰指南）",
      title: "如何免上傳伺服器，將身分證件、履歷與標案 PDF 精準壓縮至 100KB／200KB 以下？",
      desc: "台灣報稅、政府電子採購網、銀行開戶、104／公職報名表單常嚴格限制 PDF 不超過 100KB。本文詳解為何不該將敏感證件上傳雲端壓縮網站、瀏覽器本機二分搜尋壓縮原理、飛航模式 0 上傳驗證步驟，以及清晰度最佳化技巧。",
      readMin: 10,
      dateModified: "2027-01-02",
      toolLabel: "PDF 精準壓縮至 100KB（本機 0 上傳）",
      toolDesc: "100% 在瀏覽器本機記憶體內透過 DPI／JPEG 二分搜尋將 PDF 精準壓縮至 85–98KB，免註冊、無浮水印、可斷網驗證。",
      blocks: [
        {
          h2: "為何政府機關、銀行與求職入口限制 100KB，以及雲端 PDF 壓縮網站的資安風險",
          paragraphs: [
            "無論是申報綜合所得稅附件、辦理銀行／證券線上開戶、上傳公職／證照報名文件、或是遞交政府採購標案與合約影本，系統經常硬性規定單一 PDF 檔案不得超過 100KB、200KB 或 500KB。然而用手機或事務機以 300 DPI 掃描一頁 A4 身分證件或財力證明，原始檔案動輒 1.8MB 至 4MB，遠超上限。",
            "多數人會直接搜尋免費線上 PDF 壓縮網站並上傳檔案，但這對機密文件存在兩大風險：第一，您的身分證字號、戶籍謄本、薪資單或客戶合約會透過 HTTPS 傳送至不受控的海外雲端伺服器與快取節點，無法驗證伺服器是否真的立即刪除；第二，傳統雲端工具只提供籠統的「低／中／高」三段壓縮，經常要不是壓完仍有 400KB 無法上傳，就是被過度壓爛成 35KB 導致印章與字跡模糊退件。",
            "VaultFile 將完整的 `pdf-lib` 與 `PDF.js` 引擎直接自架於瀏覽器端執行，整個壓縮過程 100% 在您的裝置記憶體（RAM）內完成，對外傳輸精準為 0 位元組。您甚至可以在開啟頁面後直接切換至飛航模式或 Chrome DevTools 離線模式（Offline），依然能秒速完成壓縮。"
          ],
          subsections: [
            {
              h3: "二分搜尋目標容量（Target-KB Binary Search）為何能同時兼顧小容量與高清晰度",
              paragraphs: [
                "針對純文字與向量表格 PDF（例如 Word／Google 文件直接匯出的履歷），VaultFile 會優先執行無損物件流重打包並清除隱藏編輯紀錄與縮圖快取，完全不影響文字銳利度。若是高解析度彩色掃描檔，系統會自動啟動自適應 DPI 與 JPEG 畫質二分搜尋，在數百毫秒內精準鎖定 85KB 至 98KB 區間——既能穩穩通過 100KB 入口門檻，又能保留最高可讀性。"
              ]
            },
            {
              h3: "多頁掃描檔壓不進 100KB 時的 3 個專業處理技巧",
              paragraphs: [
                "若原始 PDF 高達 6～10 頁彩色掃描，平均每頁僅剩不到 12KB，強行壓縮必然影響辨識度。建議先使用本機「PDF 分割與抽頁」工具剔除空白頁與非必要附錄；若為多張手機拍攝照片，也可先用「工作流程 Pipeline」將長邊統一縮放至 1400px 並自動清除隱藏的 GPS EXIF 座標，再合併成乾淨精簡的 PDF。"
              ]
            }
          ]
        },
        {
          h2: "實測比較：VaultFile 本機精準壓縮 vs 傳統雲端壓縮網站",
          paragraphs: [
            "以一份 2.4MB 的 300 DPI A4 彩色證件掃描 PDF 為基準，對比三種常見壓縮方案在資安、精準度、耗時與費用上的表現："
          ],
          table: {
            headers: [
              "比較項目",
              "VaultFile（100% 瀏覽器本機）",
              "一般雲端網站「中度壓縮」",
              "一般雲端網站「極致壓縮」"
            ],
            rows: [
              ["檔案外傳風險", "0 位元組（可斷網／飛航模式驗證）", "100% 上傳至第三方雲端主機", "100% 上傳至第三方雲端主機"],
              ["壓縮後容量", "92 KB（完美通過 100KB 且字跡清晰）", "420 KB（超過上限遭系統退件）", "38 KB（文字與印章嚴重模糊）"],
              ["處理速度", "本機 RAM 約 1.4 秒完成", "約 12–30 秒（上傳＋排隊＋下載）", "約 10–25 秒（常需付費解鎖）"],
              ["免費額度與浮水印", "無每日次數限制・0 浮水印・免註冊", "每日限 1–2 次後強制跳轉月費", "需訂閱每年 $84–$239 方案"],
              ["企業個資法合規", "完全合規（檔案不離本機）", "存在第三方伺服器留存疑慮", "存在第三方伺服器留存疑慮"]
            ]
          },
          bullets: [
            "先選容量再拖放檔案：頁面頂部直接顯示 100KB／200KB／500KB 目標上限設定，無須反覆試錯。",
            "搭配本機 PDF 永久塗黑工具：送件前可直接在第 1 頁預覽畫面拖曳繪製黑框，將機密資訊點陣平坦化徹底銷毀。",
            "大量批次需求：免費版單次可處理 25 檔；企業與重度用戶可選擇一次買斷 $29 終身版（無月費訂閱）解鎖 500 檔批次與純淨無廣告介面。"
          ]
        },
        {
          h2: "台灣常見 100KB／200KB PDF 申報場景與除錯檢查清單（報稅・政府標案・銀行開戶・求職）",
          paragraphs: [
            "在台灣實際填寫公部門與金融系統時，即使檔案容量已經小於 100KB，仍有幾個細節會導致退件或辨識失敗。送件前建議花 20 秒確認以下四個關鍵條件：第一，確認檔名避免全形符號或過長空白，以純英數字或簡潔中文命名（例如 `id-card-2027.pdf`）；第二，確認原始掃描檔沒有設定開啟密碼加密（受密碼保護的 PDF 必須先解密才能進行本機最佳化）；第三，若是銀行存摺封面與身分證正反面同頁合併，先用本機「圖片轉 PDF」調整為標準 A4 縱向邊界，再執行 100KB 二分搜尋壓縮，可避免系統裁切掉帳號末四碼；第四，送出敏感文件前可順手搭配「PDF 互動拖曳塗黑」把不需要揭露的發證流水號或聯絡資訊永久點陣化覆蓋，確保隱私與合規一步到位。"
          ]
        }
      ],
      howToHeading: "5 步驟在本機免上傳將 PDF 精準壓縮至 100KB 以下",
      howToSteps: [
        "開啟 VaultFile「PDF 精準壓縮至 100KB」工具頁（支援電腦與手機 Chrome、Safari、Edge）。",
        "確認控制列的「目標上限容量 (KB)」設定為 100（或依入口規定微調為 200／500）。",
        "進階驗證（選填）：按 F12 → Network → 勾選 Offline 離線模式，確認 100% 無網路外傳。",
        "拖放您的 PDF 檔案或點擊「選擇檔案」，瀏覽器 RAM 立即啟動二分搜尋精準壓縮。",
        "確認輸出卡片顯示低於 100KB 與節省比例後，一鍵下載並安心上傳至報稅、銀行或求職系統。"
      ],
      faqHeading: "常見問題（FAQ：免上傳 PDF 100KB 壓縮）",
      faqs: [
        { q: "壓縮身分證或合約 PDF 時，檔案真的完全不會傳到你們的伺服器嗎？", a: "絕對不會。所有解析與影像重編碼均在您的瀏覽器分頁記憶體中執行，伺服器接收量恆為 0 位元組，關閉網路一樣可正常運作。" },
        { q: "手機拍的 HEIC 或 JPG 證件照也能直接做成 100KB 以下的 PDF 嗎？", a: "可以！先透過「圖片轉 PDF」或「HEIC 轉 JPG」處理，再直接點擊結果列的「串接至壓縮／Pipeline」即可無縫完成。" },
        { q: "壓縮完之後需要註冊會員、輸入信用卡或忍受強制浮水印嗎？", a: "完全不需要。全站 52 款本機工具永久免註冊、無浮水印且無每日次數上限。" },
        { q: "如果壓縮後的檔案還是略高於 100KB 怎麼辦？", a: "通常代表頁數過多或內含大量彩色滿版底圖。建議先用「PDF 分割」移除非必要頁面，或將目標設定微調至 95KB 重跑一次。" },
        { q: "團隊或事務所想要一次買斷、不要每個月扣訂閱費有方案嗎？", a: "有的。VaultFile Pro 終身通行證僅需 Gumroad 一次付費 $29（10 席團隊包 $199），立即解鎖 500 檔批次、工作流範本儲存與全站無廣告。" }
      ],
      internalToolsHeading: "推薦搭配使用的本機免上傳 PDF 與證件工具",
      internalTools: [
        { name: "PDF 精準壓縮至 100KB", url: "https://ddukkit.com/files/zh-tw/compress-pdf-to-100kb/", desc: "二分搜尋鎖定 85–98KB，報稅與銀行送件首選。" },
        { name: "PDF 精準壓縮至 200KB / 500KB", url: "https://ddukkit.com/files/zh-tw/compress-pdf-to-200kb/", desc: "適合多頁履歷、標案與合約影本壓縮。" },
        { name: "PDF 分割與擷取指定頁", url: "https://ddukkit.com/files/zh-tw/split-pdf/", desc: "先抽出必要頁數再壓縮，畫質大幅提升。" },
        { name: "PDF 互動拖曳永久塗黑平坦化", url: "https://ddukkit.com/files/zh-tw/pdf-editor-annotate/", desc: "滑鼠直接拉黑框永久燒毀底層機密文字。" },
        { name: "雙份合約 PDF 視覺差異比對", url: "https://ddukkit.com/files/zh-tw/pdf-compare-diff/", desc: "一秒紅字標出修改條款與金額變動。" },
        { name: "VaultFile Pro 買斷定價（$29 終身）", url: "https://ddukkit.com/files/zh-tw/pro/", desc: "無月費訂閱：與 Adobe／Smallpdf 3 年省錢試算。" }
      ],
      referencesHeading: "官方文件標準與資安參考資料",
      references: [
        { label: "ISO 32000-2 — PDF 2.0 國際標準規格", url: "https://www.iso.org/standard/75839.html" },
        { label: "台灣個人資料保護法（全國法規資料庫）", url: "https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021" },
        { label: "OWASP Client-Side Security & Privacy Guidelines", url: "https://owasp.org/" }
      ]
    }
  },
  "scrub-pii-ssn-api-keys-before-chatgpt": {
    ja: {
      metaTitle: "ChatGPT・Claudeに貼る前に個人情報・IBAN・APIキーを1msローカル自動マスク (2027実践ガイド)",
      title: "ChatGPT・Claudeへ業務ログや顧客データを入力する前に、個人情報・カード番号・APIキーを外部送信ゼロで自動マスクする方法",
      desc: "生成AIへの情報漏洩（シャドーAI）をコスト0円で防止。単純な伏せ字(****)より[EMAIL_1]の一貫トークン化がAI回答精度を保つ理由、Luhn・Mod-97検証、そしてGlama A評価のvaultfile-mcpローカル連携まで徹底解説します。",
      readMin: 10,
      dateModified: "2027-01-02",
      toolLabel: "AIプロンプト個人情報マスク（1msローカル実行）",
      toolDesc: "メール・SSN・Luhn検証クレジットカード・欧州IBAN・電話・AWS/OpenAI/Stripe/GitHub APIキーをサーバー送信0バイトで即時トークン化します。",
      blocks: [
        {
          h2: "なぜChatGPT・Claude業務利用で個人情報・APIキー漏洩が止まらないのか",
          paragraphs: [
            "エンジニアが障害調査を急ぐあまりAWSキー（`AKIA...`）、Stripe本番キー（`sk_live_...`）、顧客メールアドレス混在の本番ログをそのままChatGPTやClaudeへ貼り付けたり、法務・経理・営業担当者が取引先情報や請求明細CSVを丸ごとAIへ投入してしまう事例が急増しています。",
            "有料の法人プランや学習オプトアウト設定を使っていても、生データが外部APIゲートウェイやチーム共有履歴・ブラウザ拡張機能を経由するリスク自体は消えません。機密テキストをAIへ渡す直前に、自分の端末メモリ（ブラウザRAMまたはローカルMCP）の中で個人識別子と認証キーだけを無害化しておく運用が、個人情報保護法および社内情報セキュリティ規程を守る最も確実な防波堤になります。"
          ],
          subsections: [
            {
              h3: "伏せ字（****）ではなく `[EMAIL_1]` トークン化を使うべき技術的理由",
              paragraphs: [
                "すべての個人情報を画一的な `****` や `[REDACTED]` に置き換えてしまうと、200行のログ解析や契約書レビューでAIが「1行目の顧客と150行目の決済エラーが同一人物か別人か」を追跡できなくなり、回答精度が大幅に落ちます。VaultFileは同一のメールアドレスを常に `[EMAIL_1]`、2人目を `[EMAIL_2]` へ一貫変換するため、AIの推論品質を100%保ったまま生データの露出だけをゼロにできます。"
              ]
            },
            {
              h3: "Luhn検証＋ISO 13616 Mod-97検証で注文番号などの誤検知を防止",
              paragraphs: [
                "単純な正規表現スクリプトは注文番号やタイムスタンプまでカード番号と誤認してログを壊してしまいます。VaultFileは13〜19桁数字にLuhnチェックサム検証、欧州IBANにはISO 13616 Mod-97検証をブラウザ内で実行し、隣接する通貨表記（`EUR`等）を壊さず高精度にマスクします。"
              ]
            }
          ]
        },
        {
          h2: "AI個人情報対策3方式の比較（ローカル実行＋MCP vs クラウドDLP vs 手作業）",
          paragraphs: [
            "開発チーム・フリーランス・法人部門がすぐ導入できる3つの対策を、情報漏洩リスク・速度・コストで比較しました。"
          ],
          table: {
            headers: [
              "評価項目",
              "VaultFile Web + vaultfile-mcp（ローカル）",
              "法人向けクラウドAI DLPプロキシ",
              "メモ帳での手作業置換"
            ],
            rows: [
              ["外部ベンダーへの生データ送信", "0バイト（ブラウザRAM / ローカルstdio）", "100%クラウドプロキシ経由", "見落としが発生するまで0バイト"],
              ["100KBログの処理速度", "約1〜4ミリ秒", "150〜800ミリ秒の通信往復", "5〜15分の人的工数＋見落としリスク"],
              ["文脈維持トークン（`[EMAIL_1]`）", "標準対応（同一対象を自動採番）", "上位法人プランのみ対応", "手動維持は困難"],
              ["Claude Code / Cursor自動連携", "MIT公開MCPサーバー（Glama A評価）", "社内VPN・プロキシ導入が必須", "不可"],
              ["コスト", "Web 52種・MCP無料（買い切り$29 Pro選択可）", "1ユーザー月額$15〜$45の継続課金", "エンジニア人件費の浪費"]
            ]
          }
        },
        {
          h2: "Claude Code・Cursor・AntigravityへGlama A評価 `vaultfile-mcp` を直結する",
          paragraphs: [
            "毎回ブラウザにログをコピペする手間を省きたい開発者向けに、VaultFileは外部npm依存ゼロ・非root Docker検証済み・Glama品質評価Aの公式MITオープンソースMCPサーバー（`vaultfile-mcp`）を提供しています。`redact_pii` にローカルの `filePath` を渡しても元ファイルは一切上書きされない読み取り専用設計のため安全に自動化できます。"
          ]
        }
      ],
      howToHeading: "ChatGPT・Claude投入前10秒ローカル自動マスクの5ステップ",
      howToSteps: [
        "ブラウザで VaultFile「AIプロンプト個人情報マスク」を開く（F12→Offlineモードでも完全動作）。",
        "機密メール・契約文・エラーログを貼り付けるか、`.txt`/`.log`/`.csv` ファイルをドロップ領域へ投入する。",
        "AI分析用途なら「一貫トークン（`[EMAIL_1]`、`[API_KEY_1]`）」、外部公開用なら黒塗りバーを選択する。",
        "即座に表示される件数サマリーで、検出・無害化されたAPIキー・メール・カード・IBAN数を確認する。",
        "「📋 Copy」ボタンで全文をワンクリックコピーし、安心してChatGPTやClaudeへ貼り付ける。"
      ],
      faqHeading: "よくある質問（FAQ：生成AI前の個人情報・APIキーマスク）",
      faqs: [
        { q: "個人情報を検出するために別のクラウドAIへテキストを送っていませんか？", a: "一切送っていません。100%端末内のJavaScriptパターン照合とLuhn・Mod-97数学検証のみで約1ミリ秒で完結し、外部通信は0バイトです。" },
        { q: "どのクラウドサービスのAPIキーに対応していますか？", a: "OpenAI（`sk-` / `sk-proj-`）、Anthropic（`sk-ant-`）、Stripe（`sk_live_` / `sk_test_`）、AWS（`AKIA` / `ASIA`）、GitHub（`ghp_` / `github_pat_`）、Slack、Google APIキーを自動検出します。" },
        { q: "すでに誤ってChatGPTへ本番APIキーを貼ってしまった場合は？", a: "直ちに該当管理画面でそのキーを無効化（Revoke）し、VaultFileの「WebCrypto 256-bitシークレット生成ツール」で安全な新キーをオフライン発行して差し替えてください。" },
        { q: "PDF契約書の中の個人情報もコピー不能に黒塗りできますか？", a: "はい。VaultFileの「PDF永久黒塗り・ピクセル平坦化」ツールを使えば、テキスト層ごと画像へ焼き付けて復元不能にできます。" },
        { q: "チームで広告なし・500ファイル一括処理を使うには？", a: "月額サブスク不要のVaultFile Pro買い切りパス（$29）または法人10シートパック（$199）で広告非表示と500件バッチ処理を永久アンロックできます。" }
      ],
      internalToolsHeading: "あわせて使えるローカルAIセキュリティ・開発者ツール",
      internalTools: [
        { name: "AIプロンプト個人情報マスク", url: "https://ddukkit.com/files/ja/pii-text-redactor/", desc: "メール・カード・IBAN・APIキーを1msローカル置換。" },
        { name: "VaultFile MCPサーバー（Glama A）", url: "https://ddukkit.com/files/mcp/", desc: "Claude Code・Cursor向け依存ゼロのローカルMCP。" },
        { name: "オフラインJWT・JSON/YAML整形", url: "https://ddukkit.com/files/ja/json-jwt-formatter/", desc: "jwt.ioへ貼らずに本番JWTトークンをローカル解析。" },
        { name: "256-bitシークレット・UUID v7生成", url: "https://ddukkit.com/files/ja/secret-password-key-generator/", desc: "WebCrypto CSPRNGで安全な.envキーをオフライン生成。" },
        { name: "PDF永久黒塗り・平坦化", url: "https://ddukkit.com/files/ja/pdf-editor-annotate/", desc: "PDFから元テキスト層を完全消去するピクセル黒塗り。" },
        { name: "VaultFile Pro 買い切りプラン ($29)", url: "https://ddukkit.com/files/ja/pro/", desc: "年額サブスク不要・500件一括＆広告非表示の料金比較。" }
      ],
      referencesHeading: "公式AIセキュリティ基準・リファレンス",
      references: [
        { label: "OWASP Top 10 for LLM Applications（LLM02: 機密情報漏洩対策）", url: "https://genai.owasp.org/llm-top-10/" },
        { label: "個人情報保護委員会（PPC）— 生成AIサービスの利用に関する注意喚起", url: "https://www.ppc.go.jp/" },
        { label: "Glama MCPサーバー評価ページ（VaultFile MCP：Grade A）", url: "https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp" }
      ]
    },
    de: {
      metaTitle: "DSGVO KI-Datenschutz: PII, IBAN & API-Keys vor ChatGPT/Claude lokal schwärzen (2027)",
      title: "Personenbezogene Daten, EU-IBANs & API-Keys in 1 ms lokal schwärzen — bevor sie in ChatGPT oder Claude landen",
      desc: "Verhindern Sie DSGVO-Verstöße und Shadow-AI-Datenlecks ohne teure Cloud-DLP-Proxys. Warum deterministische [EMAIL_1]-Tokenisierung präziser ist als ****-Maskierung, wie Luhn + ISO-13616 Mod-97 Fehlalarme stoppen und wie vaultfile-mcp (Glama A) in Claude Code & Cursor läuft.",
      readMin: 10,
      dateModified: "2027-01-02",
      toolLabel: "KI-Prompt Datenschutz-Schwärzer (1 ms Lokal)",
      toolDesc: "Erkennt E-Mails, Luhn-Kreditkarten, Mod-97 EU-IBANs, Telefonnummern & AWS/OpenAI/Stripe/GitHub-Keys lokal im RAM mit 0 Bytes Upload.",
      blocks: [
        {
          h2: "Shadow-AI & DSGVO Art. 32: Das größte Sicherheitsrisiko im Entwickler- und Büroalltag",
          paragraphs: [
            "Im täglichen Betrieb kopieren Entwickler Server-Logs mit Live-API-Keys (`sk_live_...`, `AKIA...`, `github_pat_...`), Buchhalter Kunden-CSVs mit DE/AT/CH-IBANs und HR-Teams Vertragsentwürfe direkt in ChatGPT, Claude oder Gemini. Selbst mit deaktiviertem Modelltraining verlassen ungeschwärzte personenbezogene Daten das Unternehmen und lösen bei Fehlbedienung Meldepflichten nach DSGVO Art. 33 aus.",
            "Mit VaultFile anonymisieren Sie Texte, Logs und CSV-Dateien in unter 2 Millisekunden vollständig lokal im Browser-RAM (oder direkt über den Glama-A-bewerteten lokalen stdio-MCP-Server `vaultfile-mcp`). Kein einziges Byte verlässt Ihr Gerät."
          ],
          subsections: [
            {
              h3: "Deterministische Platzhalter (`[EMAIL_1]`, `[IBAN_1]`) statt blinder Sternchen",
              paragraphs: [
                "Wer alle Namen und E-Mails durch `****` ersetzt, zerstört für das LLM den logischen Zusammenhang zwischen mehreren Logzeilen. VaultFile vergibt konsistente Platzhalter (`[EMAIL_1]`, `[EMAIL_2]`, `[IBAN_1]`) und prüft Kreditkarten per Luhn-Algorithmus sowie europäische IBANs per ISO 13616 Mod-97 — angrenzende Währungen wie `EUR` bleiben dabei vollständig erhalten."
              ]
            }
          ]
        },
        {
          h2: "Architekturvergleich: Lokales VaultFile + MCP vs. Cloud-DLP vs. Handarbeit",
          paragraphs: [
            "Der direkte Vergleich für Datenschutzbeauftragte, Kanzleien und Entwicklungsteams:"
          ],
          table: {
            headers: [
              "Kriterium",
              "VaultFile Web + vaultfile-mcp (Lokal)",
              "Cloud-KI-DLP-Proxys",
              "Manuelles Suchen & Ersetzen"
            ],
            rows: [
              ["Datenübertragung an Fremdserver", "0 Bytes (RAM / lokales stdio)", "100 % über Cloud-Proxy", "0 Bytes bis zum ersten Übersehen"],
              ["Latenz (100 KB Log)", "1 – 4 ms lokal", "150 – 800 ms Netzwerk-Hop", "5 – 15 Minuten manuelle Arbeit"],
              ["Luhn + ISO 13616 Mod-97 IBAN", "Ja (erhält `EUR`-Angaben)", "Meist nur Enterprise-Tarife", "Nein"],
              ["Coding-Agent-Integration", "MIT MCP Server (Glama Note A)", "Erfordert Firmen-VPN/Proxy", "Keine"],
              ["Kosten", "Kostenlos (oder einmalig $29 Pro / $199 Team)", "$15 – $45 / Nutzer / Monat", "Hohe Personalkosten"]
            ]
          }
        }
      ],
      howToHeading: "In 5 Schritten vertrauliche Texte DSGVO-konform vor ChatGPT anonymisieren",
      howToSteps: [
        "Öffnen Sie den VaultFile KI-Datenschutz-Schwärzer im Browser (optional DevTools → Offline aktivieren).",
        "Fügen Sie Ihren Text ein oder ziehen Sie `.txt`/`.log`/`.csv`-Dateien in das Drop-Feld.",
        "Wählen Sie deterministische Platzhalter (`[EMAIL_1]`, `[IBAN_1]`, `[API_KEY_1]`) für volle KI-Analysegenauigkeit.",
        "Prüfen Sie die Zusammenfassung der neutralisierten E-Mails, IBANs, Karten und API-Schlüssel.",
        "Klicken Sie auf „📋 Copy“ und fügen Sie den bereinigten Prompt sicher in ChatGPT oder Claude ein."
      ],
      faqHeading: "Häufige Fragen (DSGVO KI-Anonymisierung & MCP)",
      faqs: [
        { q: "Werden meine Daten zur Erkennung an eine KI-API gesendet?", a: "Nein. Die Erkennung nutzt deterministische lokale JavaScript-Prüfungen inkl. Luhn und Mod-97 mit exakt 0 Bytes Netzwerkverkehr." },
        { q: "Welche API-Schlüssel werden zuverlässig erkannt?", a: "OpenAI (`sk-`), Anthropic (`sk-ant-`), Stripe (`sk_live_`/`sk_test_`), AWS (`AKIA`/`ASIA`), GitHub (`ghp_`/`github_pat_`), Slack und Google Keys." },
        { q: "Bleibt das Wort `EUR` direkt hinter einer deutschen IBAN erhalten?", a: "Ja — unser ISO-13616 Mod-97 Validator prüft exakte IBAN-Grenzen und lässt Währungskürzel und Beträge unangetastet." },
        { q: "Wie nutzen Teams VaultFile werbefrei mit 500 Dateien pro Stapel?", a: "Mit dem einmaligen VaultFile Pro Lifetime-Pass ($29) oder dem 10-Plätze Team-Paket ($199 einmalig inkl. Rechnung) — ohne laufendes Monatsabo." }
      ],
      internalToolsHeading: "Weitere DSGVO-konforme Lokal-Tools für KI & Entwicklung",
      internalTools: [
        { name: "KI-Prompt PII & IBAN Schwärzer", url: "https://ddukkit.com/files/de/pii-text-redactor/", desc: "Lokale 1-ms-Anonymisierung vor ChatGPT & Claude." },
        { name: "VaultFile MCP Server (Glama A)", url: "https://ddukkit.com/files/mcp/", desc: "Lokaler stdio MCP-Server für Claude Code & Cursor." },
        { name: "Offline JWT & JSON/YAML Decoder", url: "https://ddukkit.com/files/de/json-jwt-formatter/", desc: "JWTs sicher im RAM prüfen statt bei jwt.io." },
        { name: "PDF dauerhaft schwärzen (Pixel)", url: "https://ddukkit.com/files/de/pdf-editor-annotate/", desc: "Interaktive permanente Schwärzung direkt auf PDF-Seiten." },
        { name: "Kontoauszüge OFX/QBO → CSV", url: "https://ddukkit.com/files/de/bank-statement-csv-cleaner/", desc: "Buchhaltungsdaten 100 % lokal umwandeln." },
        { name: "VaultFile Pro Preise ($29 einmalig)", url: "https://ddukkit.com/files/de/pro/", desc: "Kein Abo: Vergleich gegen Adobe & Smallpdf." }
      ],
      referencesHeading: "Offizielle DSGVO- & KI-Sicherheitsstandards",
      references: [
        { label: "EUR-Lex — DSGVO Art. 32 & 33 (Sicherheit der Verarbeitung)", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj" },
        { label: "OWASP Top 10 for LLM Applications", url: "https://genai.owasp.org/llm-top-10/" },
        { label: "Glama — VaultFile MCP Server Bewertung (Grade A)", url: "https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp" }
      ]
    },
    fr: {
      metaTitle: "Anonymiser PII, IBAN & Clés API en 1 ms avant ChatGPT / Claude — RGPD 100 % Local (2027)",
      title: "Comment anonymiser données personnelles, IBAN FR/UE et clés API localement avant de les coller dans ChatGPT ou Claude",
      desc: "Stoppez le Shadow AI et les fuites de secrets en entreprise (CNIL / RGPD Art. 32) sans proxy DLP payant. Pourquoi la tokenisation cohérente [EMAIL_1] préserve la précision du LLM, comment Luhn + ISO 13616 Mod-97 évitent les faux positifs, et comment brancher vaultfile-mcp (Glama A).",
      readMin: 10,
      dateModified: "2027-01-02",
      toolLabel: "Anonymiseur PII & Clés API pour IA (1 ms Local)",
      toolDesc: "Masque e-mails, cartes bancaires (Luhn), IBAN européens (Mod-97, conserve EUR), téléphones et clés AWS/OpenAI/Stripe/GitHub avec 0 octet envoyé.",
      blocks: [
        {
          h2: "Shadow AI & CNIL : pourquoi coller des logs ou dossiers clients bruts dans un LLM expose votre entreprise",
          paragraphs: [
            "Dans la pratique quotidienne, développeurs, juristes, RH et équipes finance copient régulièrement des traces serveur contenant des clés de production (`sk_live_...`, `AKIA...`, `github_pat_...`), des tableaux clients remplis d'e-mails et d'IBAN français (`FR76...`), ou des contrats confidentiels directement dans ChatGPT, Claude ou Gemini.",
            "Même lorsque l'option d'entraînement est désactivée, la transmission brute vers une API externe constitue un transfert de données personnelles au sens du RGPD et expose vos clés API dans l'historique d'équipe ou les extensions de navigateur. La CNIL recommande explicitement la minimisation et la pseudonymisation préalable sur le poste local avant toute soumission à une IA générative.",
            "VaultFile neutralise instantanément ces identifiants dans la RAM de votre navigateur en 1 à 4 millisecondes — ou directement dans Claude Code et Cursor via notre serveur MCP open-source en lecture seule `vaultfile-mcp` (noté A sur Glama, zéro dépendance npm)."
          ],
          subsections: [
            {
              h3: "Pourquoi `[EMAIL_1]` / `[IBAN_1]` surpasse largement le masquage par étoiles (`****`)",
              paragraphs: [
                "Remplacer toutes les adresses par `****` détruit la structure relationnelle de vos logs ou contrats : l'IA ne sait plus si l'utilisateur de la ligne 12 est le même que celui de la ligne 180. VaultFile attribue des jetons déterministes et cohérents (`[EMAIL_1]`, `[EMAIL_2]`, `[IBAN_1]`, `[API_KEY_1]`), ce qui permet à ChatGPT ou Claude de diagnostiquer un bug ou de résumer un litige avec 100 % de précision tout en exposant exactement 0 donnée réelle."
              ]
            },
            {
              h3: "Validation mathématique Luhn + ISO 13616 Mod-97 (sans casser les montants `EUR`)",
              paragraphs: [
                "Les simples scripts regex détruisent souvent les numéros de commande ou horodatages. VaultFile applique l'algorithme de Luhn sur les numéros de carte bancaire et la vérification modulo-97 ISO 13616 sur les IBAN européens tout en préservant intactes les devises adjacentes comme `EUR` ou `CHF`."
              ]
            }
          ]
        },
        {
          h2: "Comparatif : Anonymisation locale VaultFile + MCP vs Proxy DLP Cloud vs Nettoyage manuel",
          paragraphs: [
            "Comparaison opérationnelle pour RSSI, DPO, développeurs et cabinets conseil :"
          ],
          table: {
            headers: [
              "Critère",
              "VaultFile Web + vaultfile-mcp (Local)",
              "Proxy DLP IA Cloud (SaaS)",
              "Masquage manuel dans un éditeur"
            ],
            rows: [
              ["Fuite vers un intermédiaire", "0 octet (RAM navigateur / stdio local)", "100 % transite par un proxy tiers", "0 octet jusqu'au premier oubli"],
              ["Vitesse sur un log de 100 Ko", "1 à 4 ms en local", "150 à 800 ms de latence réseau", "5 à 15 min de travail répétitif"],
              ["Détection Luhn + IBAN Mod-97", "Intégrée (préserve `EUR`)", "Réservée aux offres Enterprise", "Aucune"],
              ["Intégration agents IA (MCP)", "Serveur MIT open-source (Glama Note A)", "Nécessite VPN/certificat d'entreprise", "Impossible"],
              ["Coût", "Gratuit (ou $29 Pass à vie / $199 Équipe)", "$15 à $45 / utilisateur / mois", "Temps ingénieur gaspillé"]
            ]
          },
          bullets: [
            "Clés cloud détectées automatiquement : OpenAI (`sk-`, `sk-proj-`), Anthropic (`sk-ant-`), Stripe (`sk_live_`, `sk_test_`), AWS (`AKIA`, `ASIA`), GitHub (`ghp_`, `github_pat_`), Slack et Google API.",
            "Mode hybride texte + fichiers : collez votre extrait ou déposez directement un fichier `.log`, `.txt`, `.csv` ou `.json`.",
            "Bouton « 📋 Copy » en un clic pour coller immédiatement le texte assaini dans votre prompt IA."
          ]
        }
      ],
      howToHeading: "Anonymiser un prompt ou log en 5 étapes avant ChatGPT / Claude",
      howToSteps: [
        "Ouvrez l'outil VaultFile « Anonymiseur PII & Clés API » dans votre navigateur (fonctionne même hors ligne).",
        "Collez votre texte confidentiel ou glissez un fichier `.log`/`.txt`/`.csv` dans la zone de dépôt.",
        "Choisissez le mode « Jetons cohérents (`[EMAIL_1]`, `[IBAN_1]`) » pour garder tout le contexte analytique du LLM.",
        "Vérifiez le compteur détaillé des e-mails, IBAN, cartes bancaires et secrets cloud neutralisés.",
        "Cliquez sur « 📋 Copy » et collez votre texte 100 % assaini en toute sérénité dans ChatGPT ou Claude."
      ],
      faqHeading: "Questions fréquentes (RGPD, IA générative & vaultfile-mcp)",
      faqs: [
        { q: "Un autre modèle d'IA est-il appelé pour détecter mes données sensibles ?", a: "Non. La détection repose uniquement sur des expressions déterministes locales + contrôles mathématiques Luhn et ISO 13616 Mod-97 dans votre navigateur (0 appel réseau)." },
        { q: "Le serveur MCP `vaultfile-mcp` modifie-t-il mes fichiers locaux lors de l'analyse ?", a: "Jamais. L'outil `redact_pii` est strictement en lecture seule : il lit le fichier local et renvoie le texte anonymisé sans toucher au fichier source." },
        { q: "Que faire si j'ai déjà collé une vraie clé API Stripe ou AWS dans un chat ?", a: "Révoquez immédiatement la clé dans votre console fournisseur puis générez un nouveau secret 256 bits hors ligne via notre générateur WebCrypto CSPRNG." },
        { q: "Puis-je aussi vérifier un JWT de production sans l'envoyer sur jwt.io ?", a: "Oui. Notre outil « Formateur JSON/YAML & Décodeur JWT hors ligne » inspecte l'en-tête et le payload localement avec 0 octet envoyé." },
        { q: "Comment équiper toute mon équipe sans publicité ni abonnement mensuel ?", a: "Le Pass Pro à vie coûte $29 une seule fois (500 fichiers/lot, sans pub) et le Pack Équipe 10 postes est disponible à $199 une seule fois avec facture." }
      ],
      internalToolsHeading: "Boîte à outils confidentialité IA & développeurs (0 octet envoyé)",
      internalTools: [
        { name: "Anonymiseur PII, IBAN & Clés API", url: "https://ddukkit.com/files/fr/pii-text-redactor/", desc: "Pseudonymisation déterministe en 1 ms avant ChatGPT." },
        { name: "Serveur VaultFile MCP (Glama A)", url: "https://ddukkit.com/files/mcp/", desc: "Installation 1 commande pour Claude Code, Cursor & Antigravity." },
        { name: "Décodeur JWT & JSON/YAML hors ligne", url: "https://ddukkit.com/files/fr/json-jwt-formatter/", desc: "Inspectez vos tokens JWT en RAM sans les exposer en ligne." },
        { name: "Générateur de secrets 256 bits & UUID v7", url: "https://ddukkit.com/files/fr/secret-password-key-generator/", desc: "Clés .env et phrases secrètes via WebCrypto CSPRNG." },
        { name: "Biffure noire permanente sur PDF", url: "https://ddukkit.com/files/fr/pdf-editor-annotate/", desc: "Tracez vos zones noires et aplatissez tout le texte caché." },
        { name: "Tarifs VaultFile Pro ($29 à vie)", url: "https://ddukkit.com/files/fr/pro/", desc: "Comparatif 3 ans & Pack Équipe 10 postes avec facture." }
      ],
      referencesHeading: "Références CNIL, OWASP & Standards IA",
      references: [
        { label: "CNIL — Recommandations pour un déploiement conforme de l'IA générative", url: "https://www.cnil.fr/fr/intelligence-artificielle" },
        { label: "OWASP Top 10 for LLM Applications (LLM02: Sensitive Information Disclosure)", url: "https://genai.owasp.org/llm-top-10/" },
        { label: "Glama — Fiche qualité VaultFile MCP (Note A)", url: "https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp" }
      ]
    },
    "zh-tw": {
      metaTitle: "貼到 ChatGPT／Claude 前 1ms 本機自動遮罩個資、信用卡與 API 金鑰（2027 企業資安指南）",
      title: "在將工作紀錄、客戶名單或程式碼貼進 ChatGPT／Claude 前，如何 0 上傳本機自動遮罩個資與 API 金鑰？",
      desc: "零成本防堵企業影子 AI（Shadow AI）機密外洩！深入解析為何一致代號 `[EMAIL_1]` 比單純星號 `****` 更能維持 AI 分析精準度、Luhn 與 ISO 13616 Mod-97 防誤判機制，以及整合 Glama A 級評等開源本機 MCP 伺服器 `vaultfile-mcp` 的完整流程。",
      readMin: 10,
      dateModified: "2027-01-02",
      toolLabel: "AI 提示詞個資與 API 金鑰遮罩器（1ms 本機）",
      toolDesc: "在瀏覽器 RAM 內 1 毫秒自動替換 Email、SSN、Luhn 信用卡、歐盟 IBAN、電話與 AWS／OpenAI／Stripe／GitHub 金鑰，外部傳輸 0 位元組。",
      blocks: [
        {
          h2: "為何使用 ChatGPT／Claude 辦公時，機密日誌與 API Key 外洩事件頻傳？",
          paragraphs: [
            "工程師趕著排查線上異常時，常直接把夾帶 AWS 金鑰（`AKIA...`）、Stripe 正式環境金鑰（`sk_live_...`）、GitHub PAT 或客戶 Email 的整段 Log 貼入 ChatGPT 與 Claude；而業務、法務與財會人員也經常為了快速整理摘要，把含有客戶電話、銀行帳號與交易明細的 CSV 或合約草稿直接交給雲端生成式 AI。",
            "即便企業已購買付費版並關閉模型訓練，原始未脫敏資料依然會離開公司內網、流經外部 API 閘道與團隊對話紀錄，甚至可能被瀏覽器外掛或截圖外流。最安全且零摩擦的防線，是在文字送出前的最後 1 秒，於自己的電腦本機記憶體內把所有個人識別資訊與系統金鑰替換為安全代號。",
            "VaultFile 提供 100% 瀏覽器本機執行的「AI 提示詞個資遮罩器」，並同步開源零依賴、獲得 Glama A 級品質認證的 MIT 本機 MCP 伺服器（`vaultfile-mcp`），讓一般上班族與 Claude Code／Cursor 開發者都能用 0 成本落地企業級資料防外洩（DLP）。"
          ],
          subsections: [
            {
              h3: "為何一致代號 `[EMAIL_1]`、`[API_KEY_1]` 遠勝過一律改成 `****`？",
              paragraphs: [
                "如果把 200 行除錯日誌或合約裡所有聯絡人都粗暴塗成相同的 `****`，大型語言模型就會失去實體關聯，無法判斷第 12 行報錯的客戶與第 150 行退款異常是否為同一人，導致 AI 回答準確率暴跌。VaultFile 會自動建立一致性映射，同一筆 Email 永遠轉成 `[EMAIL_1]`、第二筆轉成 `[EMAIL_2]`，在 100% 隱藏真實個資的前提下，完整保留 AI 推論所需的上下文邏輯。"
              ]
            },
            {
              h3: "Luhn 信用卡校驗＋ISO 13616 Mod-97 IBAN 驗證，拒絕誤殺訂單編號與金額",
              paragraphs: [
                "市面上粗糙的正則腳本常把 16 碼訂單編號或時間戳誤判為信用卡號，甚至把緊鄰歐盟 IBAN 後方的幣別 `EUR` 一併切壞。VaultFile 內建 Luhn 校驗和與 ISO 13616 Mod-97 數學驗證，精準鎖定真正的金融帳號與雲端憑證，不破壞正常業務數字與幣別欄位。"
              ]
            }
          ]
        },
        {
          h2: "三大 AI 資料防外洩方案比較：VaultFile 本機＋MCP vs 雲端 DLP vs 人工手動置換",
          paragraphs: [
            "從外洩風險、處理速度、AI 回答精準度與導入成本四個維度，比較目前團隊最常見的作法："
          ],
          table: {
            headers: [
              "評估指標",
              "VaultFile Web + vaultfile-mcp（本機）",
              "企業雲端 AI DLP 代理伺服器",
              "記事本人工尋找與取代"
            ],
            rows: [
              ["原始機密外傳量", "0 位元組（瀏覽器 RAM／本機 stdio）", "100% 經由第三方代理主機", "人工漏看前為 0，一旦漏看即外洩"],
              ["100KB 日誌處理耗時", "約 1–4 毫秒即時完成", "150–800 毫秒網路來回延遲", "需耗時 5–15 分鐘人工檢視"],
              ["維持 AI 語意一致性", "自動編號 `[EMAIL_1]`／`[API_KEY_1]`", "多數僅高階企業版支援", "極難手動維護編號對應"],
              ["整合 Claude Code / Cursor", "內建 MIT 開源 MCP（Glama A 評等）", "需架設公司 VPN 與憑證", "無法自動化"],
              ["導入費用", "網頁 52 工具與 MCP 免費（$29 買斷 Pro 選配）", "每人每月 $15–$45 持續訂閱", "浪費大量工程與法務工時"]
            ]
          },
          bullets: [
            "完整支援主流雲端金鑰偵測：OpenAI（`sk-`／`sk-proj-`）、Anthropic（`sk-ant-`）、Stripe（`sk_live_`／`sk_test_`）、AWS（`AKIA`／`ASIA`）、GitHub（`ghp_`／`github_pat_`）、Slack 與 Google API 金鑰。",
            "文字貼上＋檔案拖放雙模式：可直接貼上整段訊息，或把 `.log`、`.txt`、`.csv`、`.json` 拖進工作區一次淨化。",
            "一鍵「📋 Copy」全文複製：點擊後立即將脫敏結果貼入 ChatGPT、Claude 或 Gemini，順暢不中斷工作流。"
          ]
        },
        {
          h2: "企業與工程團隊導入本機 AI 防外洩（DLP）SOP：從瀏覽器到 Claude Code / Cursor 自動化",
          paragraphs: [
            "對台灣新創、軟體接案公司與法務／會計事務所而言，全面禁止員工使用 ChatGPT 與 Claude 不切實際，反而會讓同仁改用私人手機拍照輸入造成更嚴重的影子 AI 風險。最務實的做法是建立「先本機脫敏、再送 AI 分析」的 10 秒標準流程：非工程部門將 VaultFile 個資遮罩頁加入瀏覽器書籤（免安裝軟體、免 IT 開通權限，斷網離線也可用）；研發團隊則透過一行 `npx` 指令將通過 Glama A 級評等的開源唯讀 MCP 伺服器 `vaultfile-mcp` 接進 Claude Code、Cursor 或 Antigravity，讓 AI 代理在讀取本地錯誤日誌前自動執行 `redact_pii` 遮罩。若整個部門需要純淨無廣告環境與單次 500 檔大規模工作流處理，直接採用 10 席團隊買斷包（一次付費 $199，附正式發票與 0 上傳架構合規說明）即可徹底取代昂貴的月費雲端 DLP。"
          ]
        }
      ],
      howToHeading: "10 秒完成 ChatGPT／Claude 貼文前本機個資遮罩的 5 步驟",
      howToSteps: [
        "開啟 VaultFile「AI 提示詞個資與金鑰遮罩器」（支援 F12 離線模式驗證 0 上傳）。",
        "將機密郵件、客戶紀錄或系統 Log 直接貼進輸入框，或拖放 `.txt`／`.log`／`.csv` 檔案。",
        "若要交給 AI 除錯分析，請選擇「一致代號（`[EMAIL_1]`、`[API_KEY_1]`）」模式；若要對外公開則可選實心黑條。",
        "立即查看系統回報的偵測總數（Email、信用卡、IBAN、電話、雲端 API 金鑰）確認無遺漏。",
        "按下「📋 Copy」一鍵複製完整脫敏文字，安心貼到 ChatGPT 或 Claude 開始提問。"
      ],
      faqHeading: "常見問題（FAQ：AI 個資去識別化與本機 MCP）",
      faqs: [
        { q: "你們偵測個資時，會不會反而把我的文字送到另一個雲端 AI 模型？", a: "絕對不會。本工具 100% 採用本機 JavaScript 規則引擎搭配 Luhn 與 Mod-97 數學演算法，全程在您的裝置 RAM 中於 1 毫秒內完成，網路請求為 0。" },
        { q: "在 Claude Code 或 Cursor 使用 `vaultfile-mcp` 的 `redact_pii` 會覆蓋我的原始檔案嗎？", a: "不會。`vaultfile-mcp` 採嚴格唯讀設計，讀取指定 `filePath` 後僅回傳脫敏後的 `redactedText`，絕不修改或破壞原檔。" },
        { q: "如果不小心已經把正式環境的 API Key 貼進 ChatGPT 怎麼辦？", a: "請立刻前往對應平台後台註銷（Revoke）該金鑰，接著使用 VaultFile「WebCrypto 256-bit 金鑰產生器」在本機離線生成安全新金鑰替換。" },
        { q: "PDF 合約裡的機密段落也能徹底塗黑，讓對方無法複製底層文字嗎？", a: "可以！使用 VaultFile「PDF 互動拖曳永久塗黑平坦化」工具，直接拉出黑框並將整頁燒錄為不可逆像素，底層文字會完全消失。" },
        { q: "團隊需要無廣告介面與 500 檔批次處理，有沒有免月費的買斷方案？", a: "有的。VaultFile Pro 終身通行證一次買斷 $29（10 席團隊合規包 $199 附正式發票），完全無需每月重複扣款。" }
      ],
      internalToolsHeading: "延伸閱讀與搭配使用的本機資安／開發工具",
      internalTools: [
        { name: "AI 提示詞個資與金鑰遮罩器", url: "https://ddukkit.com/files/zh-tw/pii-text-redactor/", desc: "1ms 本機替換 Email、信用卡、IBAN 與 API 金鑰。" },
        { name: "VaultFile MCP 伺服器（Glama A）", url: "https://ddukkit.com/files/mcp/", desc: "一行指令接上 Claude Code、Cursor 與 Antigravity。" },
        { name: "離線 JWT 解碼與 JSON／YAML 格式化", url: "https://ddukkit.com/files/zh-tw/json-jwt-formatter/", desc: "不必再把正式環境 Token 貼到外部 jwt.io 網站。" },
        { name: "WebCrypto 256-bit 金鑰與 UUID v7 產生器", url: "https://ddukkit.com/files/zh-tw/secret-password-key-generator/", desc: "離線產生高強度 .env 密碼與單調遞增 UUID v7。" },
        { name: "PDF 互動拖曳永久塗黑平坦化", url: "https://ddukkit.com/files/zh-tw/pdf-editor-annotate/", desc: "直接拖曳黑框並銷毀 PDF 隱藏底層文字。" },
        { name: "VaultFile Pro 終身買斷定價（$29）", url: "https://ddukkit.com/files/zh-tw/pro/", desc: "500 檔批次、範本儲存與 3 年訂閱省錢試算表。" }
      ],
      referencesHeading: "國際 AI 資安與個資法規參考",
      references: [
        { label: "OWASP Top 10 for LLM Applications（LLM02 敏感資訊洩露防護）", url: "https://genai.owasp.org/llm-top-10/" },
        { label: "台灣個人資料保護法（全國法規資料庫）", url: "https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021" },
        { label: "Glama MCP 伺服器品質評測（VaultFile MCP：Grade A）", url: "https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp" }
      ]
    }
  },

  "convert-qbo-ofx-bank-statements-to-csv": {
    ja: {
      metaTitle: "銀行明細OFX・QBO・QFXを外部送信ゼロでExcel/会計用CSVへローカル変換 (2027ガイド)",
      title: "銀行明細（OFX・QFX・QBO）をクラウドへ送信せずExcel・QuickBooks・Xero用CSVへローカル変換する方法",
      desc: "法人口座・クレジットカードの入出金明細を不明な変換サイトへアップロードしていませんか？OFX 1.x(SGML)/2.x(XML)の自動解析、Excel文字化けを防ぐUTF-8 BOM付与、QuickBooks/Xero/入出金分割CSVの使い分けを100%ローカルで実践する完全ガイド。",
      readMin: 9,
      dateModified: "2027-01-02",
      toolLabel: "銀行明細OFX/QBO → 会計CSV変換（送信0バイト）",
      toolDesc: "OFX・QFX・QBO・乱れた銀行CSVをブラウザRAM内で即座にExcel UTF-8 BOM・QuickBooks・Xero標準CSVへ変換します。",
      blocks: [
        {
          h2: "なぜ銀行明細（OFX・QBO・QFX）を無料オンライン変換サイトに上げてはいけないのか",
          paragraphs: [
            "毎月の経理締め・確定申告・外貨口座管理で銀行ポータルからダウンロードした `.OFX`・`.QBO`・`.QFX` 明細をExcelや会計ソフトへ取り込む際、検索上位の無料クラウド変換ツールへそのままアップロードしてしまうケースが後を絶ちません。銀行明細ファイルには口座識別子、取引先名、給与支払額、売掛入金パターン、顧問先への振込記録がそのまま平文で含まれています。",
            "一般的なクラウド変換サービスでは、ブラウザから送信されたファイルが海外リージョンのS3バケットやワーカーサーバーの一時領域を経由するため、「本当に1時間後に削除されているか」を利用者側から技術的に検証することができません。税理士事務所・経理担当・フリーランスが顧客や自社の取引履歴を第三者サーバーに送信してしまうリスクは、情報セキュリティ管理規程や秘密保持契約（NDA）違反に直結します。",
            "VaultFileのローカル変換エンジンは、旧式のSGML形式OFX 1.x（閉じタグなし）と厳密なXML形式OFX 2.x（`&amp;`エンティティ含む）を単一パスで安全に解析し、会計括弧マイナス表記 `($250.00)` や桁区切りカンマ `$1,234.56`、さらに欧州の小数点カンマ `-120,50` も正確に正規化したままブラウザRAM内だけでCSVへ変換します。"
          ],
          subsections: [
            {
              h3: "freee・マネーフォワード・弥生会計・Excelで文字化け・桁ズレが起きる3大原因と対処法",
              paragraphs: [
                "海外銀行（Wise、Payoneer、Stripe、米国・欧州法人口座など）のOFXやCSVを日本のExcelへ直接読み込むと、① UTF-8にBOM（Byte Order Mark）が無いため日本語・欧州文字が文字化けする、② 取引先名の中に含まれるカンマ（例：`\"ACME, INC.\"`）や金額の桁区切りカンマ（`\"$1,234.56\"`）で列が右へズレる、③ XMLエスケープ文字（`AT&amp;T`）がそのまま残って仕訳ルールに一致しない、という3つのトラブルが頻発します。",
                "VaultFileはRFC 4180準拠のステートマシンCSVパーサーと単一パスXMLエンティティ復号を組み合わせ、出力CSVの先頭に必ずUTF-8 BOM（`0xEF 0xBB 0xBF`）を付与します。その結果、ダウンロードしたCSVをWindows版・Mac版Microsoft Excelでダブルクリックするだけで文字化けゼロ・列ズレゼロの状態で開き、freeeやマネーフォワード クラウド会計、弥生会計の汎用明細インポートへスムーズに流し込めます。"
              ]
            },
            {
              h3: "オフライン動作検証（F12 → Offlineモード）と `vaultfile-mcp` による自動仕訳前処理",
              paragraphs: [
                "本当に1バイトも外部送信していないかを確認するには、ページを開いたあとにChrome DevTools（F12 → Network → Offline）または端末の機内モードをオンにしてから `.OFX` ファイルをドロップしてみてください。通信が完全に遮断された状態でも総入金額・総出金額・純増減と整形済みCSVが数ミリ秒で生成されます。また、毎月の経理ファイル整形をClaude CodeやCursorから自動化したいエンジニア・経理DXチームは、Glama品質評価AのオープンソースMCPサーバー（`vaultfile-mcp` の `parse_ofx_to_csv` ツール）をローカル実行することでブラウザ操作すら不要にできます。"
              ]
            }
          ]
        },
        {
          h2: "出力プリセット別フォーマット比較（Excel・QuickBooks・Xero・国内クラウド会計）",
          paragraphs: [
            "利用する会計ソフトやスプレッドシートに合わせて最適な列構造を選べます。さらに、変換後のプレビュー画面で総入金（Total Credits）・総出金（Total Debits）・取引件数を即時突合できるため、インポート前の検算ミスを防ぎます。"
          ],
          table: {
            headers: [
              "出力プリセット",
              "生成される列構造",
              "解決できるトラブル・適用先"
            ],
            rows: [
              ["Excel 入出金分割CSV（UTF-8 BOM）", "`Date, Description, Memo, Debit, Credit`", "日本語・欧州取引先名のExcel文字化けをUTF-8 BOMで根絶。freee・マネーフォワード・弥生会計の汎用CSV取込に最適"],
              ["QuickBooks Online 3列標準", "`Date, Description, Amount`（符号付き）", "通貨記号エラーや借方/貸方の符号反転を防止。米国・海外法人経理向け"],
              ["Xero 銀行明細インポートCSV", "`Date, Amount, Payee, Description, Reference`", "照合用Reference列（FITID）を維持して同一明細の二重取込を防止"]
            ]
          },
          bullets: [
            "日付正規化：`YYYYMMDDHHMMSS` 形式のOFXタイムスタンプをすべて `YYYY-MM-DD` のISO 8601日付へ自動統一し、Excelの日付シリアル誤変換を防止します。",
            "会計括弧・通貨記号クリーニング：`($250.00)` は `-250.00`、`\"$1,234.56\"` は `1234.56`、`-120,50` は `-120.50` へ誤差なく数値正規化します。",
            "単一パスXML復号：`AT&amp;T` や `&quot;` などのOFX XML文字参照を二重展開リスクゼロで安全に復元します。",
            "ワンクリック全文コピー＆即ダウンロード：スプレッドシートへ直接貼り付けたい場合は「📋 Copy」ボタン、ファイル取込は「⬇️ Download」ボタンを1回押すだけで完了します。"
          ]
        }
      ],
      howToHeading: "銀行明細OFX・QBOを安全にCSV化する5ステップ",
      howToSteps: [
        "銀行・カード会社の管理画面から `.OFX`・`.QBO`・`.QFX`（または銀行CSV）をダウンロードする。",
        "VaultFile「銀行明細OFX/QBO→CSV変換」を開く（機内モード・Offlineモードでも完全動作）。",
        "出力先に合わせて QuickBooks / Xero / Excel入出金分割プリセットを選ぶ。",
        "ファイルをドロップすると即座にブラウザRAM内で集計（総入金・総出金・取引件数）とプレビューが表示される。",
        "UTF-8 BOM付きCSVをダウンロードし、Excelまたは会計ソフトへそのまま取り込む。"
      ],
      faqHeading: "よくある質問（銀行明細OFX/QBOローカル変換）",
      faqs: [
        { q: "法人口座の明細データが外部サーバーへ送信されることはありませんか？", a: "1バイトも送信されません。ページ読み込み後にネット接続を切断しても同一の結果が出力されます。" },
        { q: "既存のCSVファイルで `$1,234.56` や日本語が文字化けしている場合は？", a: "RFC 4180準拠の引用符パーサーとUTF-8 BOM自動付与により桁ズレ・文字化けを防ぎます。Shift-JIS修復には専用「CSV文字化け修復」ツールも併用できます。" },
        { q: "フリーランス向けの英語インボイスPDFも無料で作成できますか？", a: "はい。USD/EUR/GBP/JPY対応・透かしなしの「フリーランスPDF請求書ジェネレーター」もローカルで利用できます。" },
        { q: "複数の会計ファイルを広告なしで処理するには？", a: "買い切り$29のVaultFile Proパスまたは10シート法人パック（$199）で広告非表示・500件バッチ処理を永久に解放できます。" }
      ],
      internalToolsHeading: "経理・フリーランス向けローカル会計＆PDFツール",
      internalTools: [
        { name: "銀行明細OFX/QBO → CSV変換", url: "https://ddukkit.com/files/ja/bank-statement-csv-cleaner/", desc: "外部送信0バイトでExcel/QuickBooks/Xero形式へ整形。" },
        { name: "CSV文字化け修復・重複削除", url: "https://ddukkit.com/files/ja/csv-encoding-fixer/", desc: "Shift-JIS/UTF-8 BOM自動修復と重複行クリーンアップ。" },
        { name: "フリーランス請求書PDF作成", url: "https://ddukkit.com/files/ja/invoice-pdf-generator/", desc: "USD/EUR/JPY対応・透かしなしのローカルPDF請求書。" },
        { name: "契約書PDF 2ファイル視覚比較", url: "https://ddukkit.com/files/ja/pdf-compare-diff/", desc: "金額や支払条件の差分を赤ハイライトで即発見。" },
        { name: "VaultFile MCP（`parse_ofx_to_csv`）", url: "https://ddukkit.com/files/mcp/", desc: "AIエージェントからローカルOFX変換を直接実行。" },
        { name: "VaultFile Pro 買い切りプラン ($29)", url: "https://ddukkit.com/files/ja/pro/", desc: "月額サブスク不要の買い切りプラン詳細。" }
      ],
      referencesHeading: "公式金融データ・CSV仕様リファレンス",
      references: [
        { label: "Financial Data Exchange (FDX) — OFX公式仕様アーカイブ", url: "https://financialdataexchange.org/" },
        { label: "IETF RFC 4180 — CSV標準フォーマット仕様", url: "https://datatracker.ietf.org/doc/html/rfc4180" }
      ]
    },
    de: {
      metaTitle: "Kontoauszüge OFX, QBO & QFX DSGVO-konform lokal in Excel/Buchhaltungs-CSV wandeln (2027)",
      title: "Kontoauszüge (OFX, QFX, QBO & Bank-CSV) zu 100 % lokal und DSGVO-konform in saubere Excel-, Xero- & QuickBooks-CSVs umwandeln",
      desc: "Laden Sie niemals Firmenkontoauszüge auf Cloud-Konverter hoch. Vollständige Anleitung für europäische Komma-Beträge (-120,50), Semikolon-CSVs, UTF-8 BOM für Excel-Umlaute sowie QuickBooks/Xero-Import — mit exakt 0 Bytes Server-Upload.",
      readMin: 9,
      dateModified: "2027-01-02",
      toolLabel: "Kontoauszug OFX/QBO → CSV Konverter (DSGVO Lokal)",
      toolDesc: "Parst OFX 1.x SGML, OFX 2.x XML, QBO, QFX und fehlerhafte Bank-CSVs inklusive europäischer Dezimalkommas vollständig lokal im Browser-RAM.",
      blocks: [
        {
          h2: "Warum Online-OFX-Konverter für Buchhaltung & Steuerberater ein DSGVO-No-Go sind",
          paragraphs: [
            "Bankexporte im Format `.OFX`, `.QBO` oder `.QFX` enthalten vollständige Gehaltszahlungen, Lieferantenpreise, Kunden-IBANs und Kontobewegungen. Wer diese Dateien auf einen Cloud-Konverter hochlädt, übermittelt hochsensible Finanzdaten an einen ungeprüften Drittanbieter außerhalb der eigenen Kontrolle — ohne Auftragsverarbeitungsvertrag (AVV nach DSGVO Art. 28) und ohne überprüfbare Löschung.",
            "VaultFile verarbeitet sowohl OFX 1.x (SGML ohne schließende Tags) als auch OFX 2.x (XML inkl. sauberer Single-Pass-`&amp;`-Entitätsdekodierung) sowie europäische Komma-Dezimalwerte (`-120,50`) und Buchhaltungsklammern (`($250.00)`) direkt im Arbeitsspeicher Ihres Browsers und fügt automatisch ein UTF-8 BOM hinzu, damit deutsche Umlaute (`ä, ö, ü, ß`) in Microsoft Excel, DATEV-Vorläufen, Lexoffice und sevDesk sofort korrekt öffnen."
          ],
          subsections: [
            {
              h3: "Typische Excel- & Buchhaltungsfehler bei Bank-CSVs (und wie VaultFile sie lokal behebt)",
              paragraphs: [
                "Beim Import aus internationalen Geschäftskonten (Wise, Stripe, PayPal, US- oder Schweizer Banken) scheitern Standard-Imports regelmäßig an drei Stellen: fehlendes UTF-8 BOM zerschießt Umlaute (`Müller` wird zu `MÃ¼ller`), Tausenderkommas in Anführungszeichen (`\"$1,234.56\"`) verschieben ganze Spalten und unbereinigte XML-Entitäten (`AT&amp;T`) verhindern automatische Buchungsregeln.",
                "Unser RFC-4180-konformer Parser bereinigt alle Beträge verlustfrei auf exakte Dezimalzahlen, normiert OFX-Zeitstempel auf `YYYY-MM-DD`, berechnet direkt im RAM die Kontrollsummen (Einnahmen, Ausgaben, Saldo) und lässt sich sogar im Flugmodus testen — ein nachweisbarer 0-Byte-Nachweis für Datenschutzbeauftragte und Steuerkanzleien."
              ]
            }
          ]
        },
        {
          h2: "Vergleich: Lokales VaultFile vs. teure Abo-Konverter",
          paragraphs: [
            "Spezialisierte OFX-Tools verlangen häufig $59–$199 pro Jahr für simples Text-Parsing — oder verarbeiten Ihre Kontoauszüge auf fremden Servern:"
          ],
          table: {
            headers: [
              "Kriterium",
              "VaultFile (Browser + MCP Lokal)",
              "Cloud-OFX-Webseiten",
              "Kostenpflichtige Desktop-Abo-Tools"
            ],
            rows: [
              ["DSGVO-Finanzdatenschutz", "0 Bytes Upload (Flugmodus-fähig, kein AVV nötig)", "100 % Upload auf Fremdserver", "Lokal, aber geschlossene Software"],
              ["Europäische Komma-Werte & Umlaute", "Ja — UTF-8 BOM + Komma-Erkennung (`-120,50`)", "Häufig fehlerhafte Beträge & Spaltenversatz", "Abhängig vom Anbieter"],
              ["Automatisierung für Entwickler/Teams", "MIT MCP Server (`parse_ofx_to_csv`, Glama A)", "Keine lokale CLI/MCP", "Manuelle Desktop-GUI"],
              ["Kosten", "Kostenlos (oder einmalig $29 Pro / $199 Team)", "$19 – $49 / Monat Abo", "$59 – $199 / Jahr pro PC"]
            ]
          },
          bullets: [
            "Excel Soll/Haben-Export (`Date, Description, Memo, Debit, Credit`) mit automatischem UTF-8 BOM für fehlerfreie Umlaute in Microsoft Excel.",
            "QuickBooks 3-Spalten- & Xero-Import-Presets inklusive FITID-Referenzspalte gegen doppelte Buchungen.",
            "Sofortige Kontrollsummen-Vorschau (Anzahl Buchungen, Gesamteinnahmen, Gesamtausgaben) vor dem Download."
          ]
        }
      ],
      howToHeading: "In 5 Schritten Kontoauszüge DSGVO-sicher in Excel/Buchhaltungs-CSV wandeln",
      howToSteps: [
        "Exportieren Sie Ihren Kontoauszug als `.OFX`, `.QBO`, `.QFX` oder `.CSV` aus dem Online-Banking.",
        "Öffnen Sie den VaultFile Kontoauszug-Konverter (optional Offline-Modus in DevTools aktivieren).",
        "Wählen Sie das gewünschte Zielformat: QuickBooks 3-Spalten, Xero oder Excel Soll/Haben-Spalten.",
        "Ziehen Sie die Datei hinein und prüfen Sie Summen für Einnahmen/Ausgaben direkt in der Vorschau.",
        "Laden Sie die saubere UTF-8-BOM-CSV herunter und öffnen Sie sie fehlerfrei in Excel oder Ihrer Buchhaltung."
      ],
      faqHeading: "Häufige Fragen (Lokale OFX/QBO-Konvertierung)",
      faqs: [
        { q: "Werden meine deutschen Umlaute (ä, ö, ü, ß) in Excel sauber dargestellt?", a: "Ja — VaultFile fügt automatisch den UTF-8 Byte Order Mark (BOM) hinzu, sodass Excel alle Sonderzeichen beim Doppelklick korrekt lädt." },
        { q: "Funktionieren Beträge wie `-120,50` oder `\"$1,234.56\"` korrekt?", a: "Ja — unser RFC-4180-CSV- und OFX-Parser erkennt sowohl US-Tausenderkommas als auch europäische Dezimalkommas fehlerfrei." },
        { q: "Gibt es auch ein Tool für kostenlose EUR-Rechnungen als PDF?", a: "Ja — direkt daneben steht unser kostenloser PDF-Rechnungsgenerator (EUR/USD/GBP mit MwSt.) ohne Wasserzeichen bereit." },
        { q: "Können Steuerkanzleien und Teams VaultFile werbefrei einsetzen?", a: "Ja — über den einmaligen Pro Lifetime-Pass ($29) oder das 10-Plätze Team-Paket ($199 einmalig inkl. Firmenrechnung)." }
      ],
      internalToolsHeading: "Weitere lokale Buchhaltungs- & Finanz-Tools",
      internalTools: [
        { name: "Kontoauszüge OFX/QBO → CSV", url: "https://ddukkit.com/files/de/bank-statement-csv-cleaner/", desc: "DSGVO-konformer Parser für Excel, QuickBooks & Xero." },
        { name: "Excel CSV-Umlaute reparieren", url: "https://ddukkit.com/files/de/csv-encoding-fixer/", desc: "Windows-1252 / UTF-8 BOM Reparatur & Duplikate entfernen." },
        { name: "PDF-Rechnung (EUR/MwSt.) erstellen", url: "https://ddukkit.com/files/de/invoice-pdf-generator/", desc: "Professionelle PDF-Rechnungen lokal ohne Wasserzeichen." },
        { name: "Zwei PDF-Verträge visuell vergleichen", url: "https://ddukkit.com/files/de/pdf-compare-diff/", desc: "Geänderte Beträge & Klauseln sofort rot markieren." },
        { name: "VaultFile MCP (`parse_ofx_to_csv`)", url: "https://ddukkit.com/files/mcp/", desc: "Lokale OFX-Verarbeitung direkt in KI-Coding-Agenten." },
        { name: "VaultFile Pro & Team-Preise", url: "https://ddukkit.com/files/de/pro/", desc: "Einmalig $29 (oder $199 für 10 Plätze) statt Abo." }
      ],
      referencesHeading: "Offizielle Finanz- & CSV-Standards",
      references: [
        { label: "Financial Data Exchange (FDX) — OFX Spezifikation", url: "https://financialdataexchange.org/" },
        { label: "IETF RFC 4180 — CSV Format Standard", url: "https://datatracker.ietf.org/doc/html/rfc4180" },
        { label: "EUR-Lex — DSGVO (Verordnung (EU) 2016/679)", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj" }
      ]
    }
  }
};
