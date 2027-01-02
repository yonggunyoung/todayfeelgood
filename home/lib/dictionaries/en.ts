/**
 * 홈(허브) 영어 카피 — 해외 유입용 마케팅 영어(기계번역 아님).
 * 글로벌 피치: 진짜 손글씨로 만드는 폰트, 무료, AI 아님. 한글 강점은 "Korean & Latin".
 * 마스코트(너굴이)는 유지하되 "~너굴" 말장난은 영어에서 생략(담백하게).
 */
import type { ko } from "./ko";

export const en: typeof ko = {
  seo: {
    title: "ddukkit — Turn your handwriting into a real font",
    description:
      "Draw your own letters and turn them into a real TTF/WOFF font you actually own, plus 56 zero-upload file tools (823 pages), fancy Instagram fonts, kaomoji & offline games.",
    keywords: [
      "handwriting font generator",
      "make your own font",
      "draw your own font",
      "free handwriting to font",
      "zero upload pdf tools",
    ],
  },
  jsonLd: {
    name: "ddukkit",
    description:
      "56 zero-upload browser file tools (10 languages · 823 pages), handwriting font workshop, fancy text & kaomoji hub, offline indie games, and self-hosted remote desktop suite.",
  },
  // Neutral hub home (root `/`) — landing that gathers the web apps.
  hub: {
    brand: "ddukkit",
    seo: {
      title: "ddukkit — 56 Zero-Upload File Tools, Fancy Fonts, Kaomoji, Offline Games & Remote Hub",
      description:
        "Zero-upload VaultFile 56 browser suite (823 pages across 10 languages: Legal Bates PDF, GDPR CSV Anonymizer, HAR/.env Sanitizer, Amazon Product Photo Studio, PDF 100KB, Word/LLM tokens, Diff, offline JWT, EXIF remover, QBO→CSV), 42 Instagram fancy fonts, 300+ kaomoji, free handwriting TTF maker, offline pixel games & 30fps self-hosted remote desktop.",
      keywords: [
        "zero upload pdf tools",
        "fancy text generator",
        "kaomoji copy paste",
        "invisible text u+3164",
        "handwriting font generator",
        "offline indie games",
      ],
    },
    jsonLd: {
      name: "ddukkit × SummonPet Studio",
      description: "Unified hub for 56 zero-upload browser tools (823 pages), creative font/kaomoji utilities, offline pixel games & remote desktop software.",
    },
    nav: { apps: "Apps", partner: "Partner", partnerCta: "Partner with us" },
    theme: { toLight: "Switch to light", toDark: "Switch to dark" },
    hero: {
      kick: "Web App Studio",
      titleA: "Games, Remote & File Tools,",
      titleB: "all in one hub.",
      lede: "Offline indie games, 30fps remote desktop + AI fleet hub, 56 zero-upload file tools (10 languages · 823 pages), and instant creative web apps.",
      searchPlaceholder: "Search — PDF 100KB, Startrawl Cats, SummonPet, FleetAI Remote, PII …",
    },
    search: {
      feature: "Tools",
      web: "Web",
      webGo: "Search on Google…",
      tools: [
        { name: "VaultFile — 56 Zero-Upload File Tools", href: "/files/", keywords: ["file", "pdf", "convert", "compress", "vaultfile"] },
        { name: "Legal Bates Numbering & Exhibit PDF Stamper (+ CSV)", href: "/files/bates-stamp-pdf/", keywords: ["bates", "legal", "discovery", "exhibit", "pdf stamp"] },
        { name: "GDPR / HIPAA CSV & Excel PII Anonymizer (SHA-256)", href: "/files/csv-pii-anonymizer/", keywords: ["anonymize csv", "gdpr", "hipaa", "pseudonymize", "pii"] },
        { name: "Chrome .HAR Network & .env Secret Sanitizer", href: "/files/har-secret-sanitizer/", keywords: ["har", "sanitize", "cookie", "jwt", "env"] },
        { name: "Amazon / Shopify / Etsy Pure-White Product Photo Studio", href: "/files/ecommerce-product-photo-studio/", keywords: ["amazon", "shopify", "etsy", "product photo", "white background"] },
        { name: "Word, Character, UTF-8 Byte & LLM Token Counter", href: "/files/word-byte-token-counter/", keywords: ["word counter", "character", "byte", "llm", "token", "chatgpt"] },
        { name: "Offline Text, Code & Contract Diff Checker", href: "/files/text-code-diff-checker/", keywords: ["diff", "compare text", "code diff", "contract"] },
        { name: "Offline JSON / YAML Formatter & JWT Decoder", href: "/files/json-jwt-formatter/", keywords: ["json", "yaml", "jwt", "decoder", "formatter"] },
        { name: "Cryptographic Password, .env Secret & UUID v7 Generator", href: "/files/secret-password-key-generator/", keywords: ["password", "secret key", "uuid", "webcrypto"] },
        { name: "VaultFile vs Cloud Converters (iLovePDF · Smallpdf · Adobe)", href: "/files/vs/", keywords: ["compare", "ilovepdf", "smallpdf", "alternative", "vs"] },
        { name: "16 Practical Zero-Upload Guides (10 Languages)", href: "/files/guides/", keywords: ["guides", "tutorial", "privacy", "100kb"] },
        { name: "AI & ChatGPT Prompt Privacy Scrubber (PII)", href: "/files/pii-text-redactor/", keywords: ["pii", "chatgpt", "redact", "ssn", "api key", "privacy"] },
        { name: "Visual PDF Contract Comparator (Diff)", href: "/files/pdf-compare-diff/", keywords: ["compare pdf", "pdf diff", "contract", "redline"] },
        { name: "Bank Statement OFX / QBO to QuickBooks CSV", href: "/files/bank-statement-csv-cleaner/", keywords: ["ofx", "qbo", "qfx", "quickbooks", "xero", "bank"] },
        { name: "Instant Background Remover & White Backdrop", href: "/files/bg-remover-chroma/", keywords: ["remove background", "transparent png", "white background", "shopify"] },
        { name: "SRT ↔ VTT Subtitle Converter & Time-Shifter", href: "/files/subtitle-srt-vtt-converter/", keywords: ["srt", "vtt", "subtitle", "shift", "transcript"] },
        { name: "1-Click File Workflow Pipeline", href: "/files/workflow-pipeline/", keywords: ["pipeline", "batch", "chain", "resize", "zip"] },
        { name: "Merge PDF Files (Zero Upload)", href: "/files/merge-pdf/", keywords: ["merge pdf", "combine pdf", "pdf"] },
        { name: "Compress PDF to 100KB / 200KB", href: "/files/compress-pdf-to-100kb/", keywords: ["compress pdf", "100kb", "200kb", "500kb", "shrink"] },
        { name: "HEIC to JPG / PNG Converter", href: "/files/heic-to-jpg/", keywords: ["heic", "iphone", "jpg", "png", "webp"] },
        { name: "EXIF & GPS Metadata Scrubber", href: "/files/remove-exif-metadata/", keywords: ["exif", "gps", "privacy", "metadata"] },
        { name: "Freelance PDF Invoice Generator", href: "/files/invoice-pdf-generator/", keywords: ["invoice", "billing", "freelance", "usd", "eur"] },
        { name: "Video (MP4/WebM) to Animated GIF", href: "/files/video-to-gif-webp/", keywords: ["gif", "mp4 to gif", "video", "screen recording"] },
        { name: "Audio Trimmer & WAV Normalizer", href: "/files/audio-trimmer-converter/", keywords: ["audio", "trim", "mp3", "wav", "podcast"] },
        { name: "JSON ↔ CSV / SQL / Markdown Converter", href: "/files/json-to-csv/", keywords: ["json", "csv", "sql", "excel", "markdown"] },
        { name: "Font Workshop", href: "/font", keywords: ["font", "handwriting", "type", "ttf", "woff", "폰트"] },
        { name: "Emoticon Workshop", href: "/textmoji", keywords: ["emoji", "emoticon", "kaomoji", "text", "이모티콘"] },
      ],
    },
    rank: { head: "Trending", comingSoon: "Soon", vaultName: "VaultFile · 56 Private Tools", geulName: "Geulkkumi" },
    apps: {
      sectionTitle: "Browse web apps",
      sectionSub: "Drag or use the arrows",
      prev: "Previous",
      next: "Next",
      live: "LIVE",
      soonBadge: "Soon",
      neogul: {
        eyebrow: "A letter in your own handwriting?",
        name: "Neoguri's Tool Workshop",
        desc: "Fonts · Emoji · Free",
        sampleWord: "hello, my hand",
        chips: ["My font", "Emoji"],
      },
      soon: [
        { hook: "Crafting the\nnext studio", name: "Next Studio", note: "Coming soon" },
        { hook: "Your\nweb app?", name: "Partner Slot", note: "Proposals welcome" },
      ],
    },
    partner: {
      title: "Bring your web app here",
      body: "Built a web tool or have a partnership idea? Send a proposal — we review and feature it.",
      cta: "Submit a proposal",
      email: "contact@ddukkit.com",
    },
    footer: {
      copyright: "© 2026 ddukkit · Small web apps, hand-crafted.",
      privacy: "Privacy",
      terms: "Terms",
      partner: "Partner",
    },
  },
  langToggle: { ko: "한국어", en: "English", label: "Choose language" },
  hero: {
    eyebrow: "A little tool workshop, with Neoguri",
    title: "Your own handwriting, turned into a real font",
    lede: "Draw each letter by hand and we bake a font from your real strokes. Use it as images anywhere, or download an actual font file. Korean & Latin supported.",
    cta: "Start drawing in the Font Workshop →",
    sampleAria: "Preview of your handwriting font",
    sampleTape: "Your sample",
    sampleNote: "Your strokes, exactly as your typeface",
  },
  meet: {
    aria: "Meet the mascot",
    mascotLabel: "Neoguri mascot",
    title: "This is Neoguri",
    body: "A raccoon with a brush. Lending a hand is my job.",
  },
  tools: {
    aria: "Available tools",
    title: "Tools you can use right now",
    font: {
      tag: "Flagship · Handwriting font",
      name: "Font Workshop",
      desc: "Draw each letter; we bake a font from your real strokes. Korean & Latin, free WOFF·TTF.",
      cta: "Go draw your own →",
    },
    textmoji: {
      tag: "Text emoticons",
      name: "Emoticon Workshop",
      desc: "Mix eyes, mouths and arms into text emoticons you won't find anywhere. One-tap copy, breakage-safe.",
      cta: "Enter the workshop →",
    },
    sticker: {
      tag: "Stickers",
      name: "Sticker Workshop",
      desc: "Draw one character, get a whole sheet of expressions. Transparent PNGs, ready to use.",
      cta: "Enter the workshop →",
    },
    kit: {
      tag: "Brand kit",
      name: "Kit Workshop",
      desc: "Pick a name, mood and color — get a font + palette + sheet as one ZIP kit.",
      cta: "Enter the workshop →",
    },
    otherSummary: "More workshops",
    sign: {
      tag: "Signature",
      name: "Signature Workshop",
      desc: "Type your name for a flowing signature style. PNG·SVG for docs and email.",
      cta: "Enter the workshop →",
    },
  },
  // About, how-to and FAQ — body content for SEO and AdSense approval.
  guide: {
    linkLabel: "Guide & FAQ",
    seoTitle: "Guide & About — Turn your handwriting into a font",
    seoDescription:
      "ddukkit (Hoek) is a free web tool that turns your own handwriting into a real font (WOFF & TTF). No sign-up, Korean and Latin supported. Here's how to use it and answers to common questions.",
    title: "How it works & About",
    intro:
      "ddukkit (Hoek) is a free web tool that turns the letters you draw into a real font file. No install, no sign-up — right in your browser, for both Korean and Latin. New here? Follow the steps below and you'll have your own handwriting font in about five minutes.",
    sections: [
      {
        heading: "What is ddukkit?",
        body: [
          "It reads the strokes you draw in each cell and bakes them into a font. No AI imitating someone else's hand — the lines you actually draw become the letters.",
          "Download your font as a WOFF or TTF file and use it in documents, design, or your blog. Everything you make is yours, and nothing is stored on our servers.",
        ],
      },
      {
        heading: "How to make one (3 steps)",
        body: [
          "1) Draw the letters you like in the cells, with a mouse or your finger. You don't have to draw them all — empty cells are filled with a default font.",
          "2) Use the refine sliders to smooth out hand jitter and set weight and slant to taste.",
          "3) Check the preview, then download as WOFF or TTF. You can also make an image for KakaoTalk or Instagram, where you can't install fonts.",
        ],
      },
      {
        heading: "Does it support Korean?",
        body: [
          "Yes. Draw the basic jamo (14 consonants + 10 vowels) and we compose Korean syllables from them. Unlike Latin-only tools, Korean is a first-class citizen here.",
          "For Latin you can draw both lowercase a–z and uppercase A–Z, and digits are filled in too.",
        ],
      },
      {
        heading: "Don't feel like drawing?",
        body: [
          "The 'quick-start sample' lets you vary an open font with sliders (weight, slant, and more) without drawing. It's not your real hand, but it's the fastest way to look around.",
        ],
      },
    ],
    faqTitle: "Frequently asked questions",
    faqs: [
      {
        q: "Is it really free?",
        a: "Yes — making and downloading fonts is free, with no sign-up or login required.",
      },
      {
        q: "Can I use the font commercially?",
        a: "What you make from your own strokes is yours to use freely. The 'default font' that fills empty cells is based on open-license fonts (such as OFL), so for commercial use we recommend drawing the letters yourself.",
      },
      {
        q: "Are my drawings or images stored on a server?",
        a: "No. Fonts are generated and handed to your browser on the spot and not stored. See the Privacy Policy for details.",
      },
      {
        q: "Is this made by AI?",
        a: "No. Font generation currently uses no AI — only the strokes you really drew plus traditional font processing. Cells you don't draw are honestly labeled as a default font, not 'your hand'.",
      },
      {
        q: "Does it work on a phone?",
        a: "Yes. You can draw with your finger, so it works well on mobile. You can also export an image for use in KakaoTalk or Instagram.",
      },
    ],
  },
  footer: "ddukkit — hand-crafted privacy tools, fonts & offline games. Everything you make belongs to you.",
  legal: {
    navAria: "Legal & policies",
    backToHome: "← Back to home",
    updatedLabel: "Effective date",
    privacy: {
      linkLabel: "Privacy Policy",
      seoTitle: "Privacy Policy",
      seoDescription:
        "The ddukkit (ddukkit.com) Privacy Policy explains browser storage, data sent to servers, rankings, cookies, third-party services, your choices, and how to contact us.",
      title: "Privacy Policy",
      updated: "December 30, 2026",
      intro:
        "ddukkit (ddukkit.com, operated by SummonPet Studio, the “Service”) respects your privacy and complies with applicable laws. Some features run in your browser, while others send information to a server. You can use the workshops without signing in. Fridge Butler offers optional sign-in to sync your data.",
      sections: [
        {
          heading: "1. What we collect and how",
          body: [
            "Sticker editing and copying text emoticons take place in your browser. Font Workshop, Brand Kit Workshop, and Signature Workshop send typeface settings to a server to preview or generate fonts. Depending on the feature, Font Workshop also sends handwriting strokes and text for composing Hangul. Handwriting image links contain the text, strokes for the letters used, and design settings. Anyone with the link can view the content.",
            "VaultFile processes files for conversion in your browser. Pro purchases take place on Gumroad. To activate a license, the Service sends the key you enter to Gumroad through our server. Your browser stores the activation status.",
            "Fridge Butler saves your fridge records on your device. When you sign in with Google, the app receives your account ID, name, email address, and profile photo URL through Firebase Authentication. Account backup and family sharing store data such as your inventory, shopping list, saved recipes, and settings in Firebase’s Cloud Firestore. Devices using the same family code can view and edit these records.",
            "The store saves your favorites and recent selections in your browser. Selecting a launch, install, or purchase link sends the app ID and a random identifier stored in your browser to the server. The server hashes the identifier with the app ID and date to count one selection per browser identifier per app per day in Korea Standard Time. The seven-day chart measures link selections. It does not indicate completed purchases or installations.",
            "One Bite! connects to the game server by default, including in solo play. Your browser sends a separate random identifier and game controls to the server. In co-op, players in the same room see the generated aliases and game state. The public leaderboard shows the aliases, scores, and peak combos for the top 30 entries in each stage and mode. The public leaderboard data also includes completion times. Practice results are saved only on your device.",
            "As part of normal web server operation, access logs (IP address, browser type, time of access, and requested path) may be recorded automatically. These are standard server records used to keep the Service stable and to prevent abuse.",
            "For advertising and analytics, the third-party tools described below may collect some information via cookies (see sections 2 and 3).",
          ],
        },
        {
          heading: "2. Cookies and third-party advertising (Google AdSense)",
          body: [
            "The Service may display ads served by third-party vendors, including Google. These vendors use cookies to serve ads based on your prior visits.",
            "Google’s use of the DART cookie enables it to serve ads based on your visit to this and other sites. You can opt out of personalized advertising at Google Ads Settings (https://www.google.com/settings/ads), and opt out of third-party advertising cookies at https://www.aboutads.info.",
            "You can refuse or delete cookies in your browser settings. Blocking cookies does not affect the core features of the Service (drawing, generating, and downloading).",
          ],
        },
        {
          heading: "3. Analytics (Google Analytics)",
          body: [
            "To improve the Service, we may use analytics tools such as Google Analytics. These tools use cookies to collect aggregate statistics — such as pages visited, time on page, and approximate region — anonymously, without identifying you personally.",
            "You can opt out of analytics by installing the Google Analytics Opt-out Browser Add-on (https://tools.google.com/dlpage/gaoptout).",
          ],
        },
        {
          heading: "4. Retention",
          body: [
            "The store chart database records the date, app ID, and a hash used to avoid duplicate counts. One Bite! stores the best result for each stage and mode on the server, along with a hashed player or team identifier, aliases, and the time the result was recorded.",
            "Server access logs are kept only as long as needed for operational and security purposes, then deleted.",
            "Information collected by third-party tools (Google) is retained and used according to those vendors’ own policies.",
          ],
        },
        {
          heading: "5. Sharing and processors",
          body: [
            "We do not sell or arbitrarily share your personal information with third parties. Advertising and analytics cookie collection is carried out through the Google services above, and each vendor’s privacy policy (https://policies.google.com/privacy) also applies.",
            "When you request AI analysis in Fridge Butler, it sends receipt or ingredient photos or a YouTube video URL to Google Gemini or Anthropic Claude, depending on the configuration. Voice commands use browser speech recognition. Enabling notifications sends a Firebase messaging token and any configured family code to the notification server.",
          ],
        },
        {
          heading: "6. Your choices",
          body: [
            "Clearing site data in your browser removes locally saved items such as lists and game identifiers. It does not erase leaderboard records or synced Fridge Butler data on the server. You can manage advertising and analytics cookies through the options in sections 2 and 3 and your browser’s cookie settings.",
            "For any privacy-related questions or requests, please use the contact below.",
          ],
        },
        {
          heading: "7. Children’s privacy",
          body: [
            "The Service does not knowingly collect personal information from children under 14. We encourage guardians to ensure children do not provide identifying information.",
          ],
        },
        {
          heading: "8. Changes to this policy",
          body: [
            "This Privacy Policy may be revised as laws or the Service change. When it changes, we will post the updated effective date on this page.",
          ],
        },
        {
          heading: "9. Contact",
          body: [
            "For questions, complaints, or requests regarding the handling of personal information, please contact: contact@ddukkit.com",
          ],
        },
      ],
    },
    terms: {
      linkLabel: "Terms of Service",
      seoTitle: "Terms of Service",
      seoDescription:
        "ddukkit (ddukkit.com) Terms of Service — free web tools, paid external store software, your rights to what you create, prohibited uses, disclaimers, and governing law.",
      title: "Terms of Service",
      updated: "December 25, 2026",
      intro:
        "These Terms govern the conditions for using ddukkit (ddukkit.com, operated by SummonPet Studio, the “Service”) and the rights and obligations of users and the Service. By using the Service, you agree to these Terms.",
      sections: [
        {
          heading: "1. Purpose",
          body: [
            "These Terms set out the conditions for our zero-upload web tools (VaultFile 52), handwriting font & kaomoji/fancy text workshops, browser mini-games, and official store-linked studio software (Microsoft Store, Chrome Web Store, Gumroad).",
          ],
        },
        {
          heading: "2. What the Service provides & Free vs. Paid transparency",
          body: [
            "The Service offers free browser-local tools for file conversion, compression, privacy redaction, font files (WOFF, TTF), images (PNG, SVG), dot art, and text emoticons without requiring registration.",
            "Separately packaged desktop games (Startrawl Cats, SummonPet) and Pro remote utilities (FleetAI Console Pro) are clearly labeled with prices and offered through their respective official storefronts (Microsoft Store, Gumroad) under those storefronts' billing and refund terms.",
          ],
        },
        {
          heading: "3. Your rights to what you create",
          body: [
            "The rights to whatever you create with the Service (fonts, images, emoticons, etc.) belong entirely to you. You are free to use them for personal and commercial purposes.",
            "The Service claims no ownership over your creations and does not arbitrarily retain or reuse them for its operation.",
          ],
        },
        {
          heading: "4. Bundled assets and licenses",
          body: [
            "Some base typefaces used as a foundation for font generation are free-license assets such as those under the SIL Open Font License (OFL). There are no special restrictions on using your generated results, but the Service’s own intellectual property — its logo, design, and source code — belongs to the operator.",
          ],
        },
        {
          heading: "5. User obligations and prohibited conduct",
          body: [
            "You must not: submit input that infringes others’ rights (copyright, likeness, etc.); create content that violates the law or public order and morals; place excessive load on the Service by automated means; or otherwise interfere with the normal operation of the Service.",
            "You are responsible for the legality of the content you input and the results you create.",
          ],
        },
        {
          heading: "6. Advertising",
          body: [
            "To support operation, the Service may display third-party ads such as Google AdSense. Collection and use of data for advertising follow the Privacy Policy.",
          ],
        },
        {
          heading: "7. Disclaimer and limitation of liability",
          body: [
            "The Service is provided “as-is,” without warranty of fitness for a particular purpose or of uninterrupted, error-free operation.",
            "To the extent permitted by applicable law, the Service is not liable for any damages arising from your use of the Service or its results. The same applies to interruptions caused by force majeure such as natural disasters or server failures.",
          ],
        },
        {
          heading: "8. Changes and suspension of the Service",
          body: [
            "The Service may add or change features, or modify or suspend all or part of the Service as needed for operational or technical reasons. We will endeavor to give notice of material changes in advance.",
          ],
        },
        {
          heading: "9. Changes to these Terms",
          body: [
            "These Terms may be revised as laws or the Service change. When they change, we will post the updated effective date on this page. Continuing to use the Service after a change constitutes acceptance of the revised Terms.",
          ],
        },
        {
          heading: "10. Governing law and contact",
          body: [
            "These Terms are interpreted under the laws of the Republic of Korea, and disputes related to the Service follow the procedures set by applicable law.",
            "Questions about these Terms: contact@ddukkit.com",
          ],
        },
      ],
    },
  },
};
