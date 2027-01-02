/**
 * VaultFile Tier-1 International High-CPC Longform Pillars (Japan & Germany)
 * Targets highest non-English AdSense RPM & Gumroad Pro Lifetime buyer markets (JP & DACH)
 * across AI Privacy / DLP and Financial OFX/QBO Accounting verticals.
 */

export const GUIDES_LONGFORM_INTL = {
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
