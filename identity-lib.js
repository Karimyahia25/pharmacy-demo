/* هوية الصيدلية ← إعدادات الموقع (بورت JavaScript لـ template-build/site/identity.py + blocks.py).
   بيشتغل في المتصفح (لوحة «هوية الموقع») وفي node للاختبار (check_identity_js.mjs يقارنه بالحرف ببايثون).
   أي تعديل هنا لازم يتعمل في identity.py كمان، والعكس. */
(function (root) {
  "use strict";
  const HOURS_ALL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const PAY = {
    cash: '`<div class="pm">${icon("cash")}<span>${t("cash")}</span></div>`',
    visa: '`<div class="pm"><img src="img/pay/visa.svg" alt="Visa" width="86" height="28"></div>`',
    mastercard: '`<div class="pm"><img src="img/pay/mastercard.svg" alt="Mastercard" width="45" height="28"></div>`',
    vodafone: '`<div class="pm"><img src="img/pay/vodafone.svg" alt="Vodafone" width="113" height="28"><span class="vc">${t("vfcash")}</span></div>`',
    instapay: '`<div class="pm"><img class="ip" src="img/pay/instapay.png" alt="InstaPay" width="63" height="40"></div>`',
  };
  const PAY_WORDS = { cash: ["كاش", "cash"], visa: ["فيزا", "card"], mastercard: ["فيزا", "card"], vodafone: ["فودافون كاش", "Vodafone Cash"], instapay: ["إنستاباي", "InstaPay"] };
  const PAY_EN = { cash: "Cash", visa: "Visa", mastercard: "Mastercard", vodafone: "Vodafone Cash", instapay: "InstaPay" };
  const PAY_OPTIONS = ["cash", "visa", "mastercard", "vodafone", "instapay"];
  const PAY_LABEL = { cash: "كاش", visa: "فيزا", mastercard: "ماستركارد", vodafone: "فودافون كاش", instapay: "إنستاباي" };

  const digits = (s) => String(s == null ? "" : s).replace(/\D/g, "");
  function normMobile(s) {
    const m = /^(?:0020|20|0)?(1[0125]\d{8})$/.exec(digits(s));
    return m ? ["0" + m[1], "20" + m[1]] : null;
  }
  function normPhone(s) {
    let d = digits(s);
    if (d.startsWith("0020")) d = "0" + d.slice(4);
    const mob = normMobile(d);
    if (mob) return [mob[0], mob[0]];
    if (/^0[2-9]\d{7,8}$/.test(d)) return [d, d.slice(0, 2) + " " + d.slice(2)];
    return null;
  }

  const F = (k, label, type, req, ex, extra) => Object.assign({ k, label, type, req, ex }, extra || {});
  const SCHEMA = [
    { group: "الاسم والهوية", fields: [
      F("slug", "اسم قصير بالإنجليزي (بيتكتب في الملفات)", "slug", true, "alnoor"),
      F("name_ar", "اسم الصيدلية بالعربي", "text", true, "صيدلية د. أحمد النور"),
      F("name_en", "اسم الصيدلية بالإنجليزي", "text", true, "Dr. Ahmed El Nour Pharmacy"),
      F("short_ar", "الاسم المختصر (في الهيدر)", "text", true, "د. أحمد النور"),
      F("short_en", "الاسم المختصر EN", "text", true, "Dr. Ahmed"),
      F("legal_footer", "سطر الفوتر القانوني (اسم المالك + السجل التجاري)", "text", false, ""),
    ] },
    { group: "التواصل والعنوان", fields: [
      F("whatsapp", "رقم الواتساب (موبايل مصري)", "mobile", true, "01012345678"),
      F("phone1", "تليفون 1 (أرضي أو موبايل)", "phone", true, "0223456789"),
      F("phone2", "تليفون 2 (اختياري — لو فاضي بيتكرر الأول)", "phone", false, ""),
      F("facebook", "لينك فيسبوك", "url", false, "https://www.facebook.com/…"),
      F("instagram", "لينك إنستجرام", "url", false, ""),
      F("tiktok", "لينك تيك توك", "url", false, ""),
      F("area_ar", "اسم المنطقة", "text", true, "مدينة نصر"),
      F("area_en", "اسم المنطقة EN", "text", true, "Nasr City"),
      F("city_ar", "المحافظة/المدينة", "text", true, "القاهرة"),
      F("address_ar", "العنوان بالتفصيل (حط الأهم بين ** **)", "text", true, "شارع عباس العقاد، **برج السلام**، مدينة نصر"),
      F("address_en", "العنوان EN", "text", true, "Abbas El Akkad St, **El Salam Tower**, Nasr City"),
      F("maps_url", "لينك الخريطة (Google Maps)", "url", false, ""),
    ] },
    { group: "التوصيل والمواعيد والدفع", fields: [
      F("eta_minutes", "وعد التوصيل (بالدقايق)", "int", true, 45, { min: 10, max: 180 }),
      F("areas_ar", "مناطق التوصيل (جملة)", "text", true, "مدينة نصر والمناطق القريبة"),
      F("areas_en", "مناطق التوصيل EN", "text", true, "Nasr City and nearby areas"),
      F("open_24h", "فاتحين 24 ساعة؟", "bool", true, true),
      F("open_hour", "بنفتح الساعة (0–23)", "int", false, 9, { min: 0, max: 23 }),
      F("close_hour", "بنقفل الساعة (0–23، بعد نص الليل مسموح)", "int", false, 2, { min: 0, max: 23 }),
      F("payments", "طرق الدفع", "multi", true, ["cash", "visa"], { options: PAY_OPTIONS }),
    ] },
    { group: "الشكل", fields: [F("primary", "اللون الأساسي (من لوجو الصيدلية)", "color", true, "#0781a0")] },
    { group: "الدومين والأدوات", fields: [
      F("domain", "الدومين (بـ / في الآخر)", "url", true, "https://alnoor.example.com/"),
      F("sheet_csv", "لينك شيت العروض (CSV)", "url", true, ""),
      F("indexable", "يظهر في جوجل؟ (سيبه مقفول قبل الإطلاق)", "bool", true, false),
      F("ga_id", "Google Analytics ID", "ga", false, "G-XXXXXXXXXX"),
      F("pixel_id", "Meta Pixel ID (أرقام)", "digits", false, ""),
      F("google_verify", "كود توثيق Search Console", "text", false, ""),
      F("facebook_verify", "كود توثيق الدومين في فيسبوك", "text", false, ""),
      F("lead_url", "رابط تسجيل طلبات الموقع (Worker الصيدلية) — اختياري", "url", false, ""),
    ] },
  ];
  const FIELDS = {}; SCHEMA.forEach((g) => g.fields.forEach((f) => { FIELDS[f.k] = f; }));
  const empty = (v) => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);

  function validate(idn) {
    const errs = [];
    for (const [k, f] of Object.entries(FIELDS)) {
      const v = idn[k];
      const e = empty(v);
      if (f.req && e && !((k === "open_hour" || k === "close_hour") && (idn.open_24h === undefined ? true : idn.open_24h))) { errs.push(`«${f.label}» مطلوب`); continue; }
      if (e) continue;
      const t = f.type;
      if (t === "slug" && !/^[a-z][a-z0-9-]{1,23}$/.test(String(v))) errs.push(`«${f.label}»: حروف إنجليزي صغيرة وأرقام وشرطة بس (2–24)`);
      else if (t === "text" && (typeof v !== "string" || [...v].length > 300)) errs.push(`«${f.label}»: نص لحد 300 حرف`);
      else if (t === "mobile" && !normMobile(v)) errs.push(`«${f.label}»: رقم موبايل مصري صحيح (01012345678)`);
      else if (t === "phone" && !normPhone(v)) errs.push(`«${f.label}»: رقم تليفون صحيح (أرضي بكود المحافظة أو موبايل)`);
      else if (t === "url" && !(/^https:\/\/[^\s"'<>]{4,300}$/.test(String(v)) || (k === "sheet_csv" && /^[\w.-]+\.csv$/.test(String(v))))) errs.push(`«${f.label}»: لينك يبدأ بـ https://`);
      else if (t === "int" && (!Number.isInteger(v) || v < f.min || v > f.max)) errs.push(`«${f.label}»: رقم من ${f.min} لـ ${f.max}`);
      else if (t === "color" && !/^#[0-9a-fA-F]{6}$/.test(String(v))) errs.push(`«${f.label}»: لون بصيغة #rrggbb`);
      else if (t === "ga" && !/^G-[A-Z0-9]{6,14}$/.test(String(v))) errs.push(`«${f.label}»: بصيغة G-XXXXXXXXXX`);
      else if (t === "digits" && !/^\d{8,20}$/.test(String(v))) errs.push(`«${f.label}»: أرقام بس`);
      else if (t === "multi" && (!Array.isArray(v) || !v.length || v.some((x) => !f.options.includes(x)))) errs.push(`«${f.label}»: اختار من ${f.options.join(", ")}`);
      else if (t === "bool" && typeof v !== "boolean") errs.push(`«${f.label}»: نعم/لا`);
    }
    const is24 = idn.open_24h === undefined ? true : idn.open_24h;
    if (idn.open_24h === false && idn.open_hour === undefined && idn.close_hour === undefined) errs.push("مواعيد الشغل: حدد ساعة الفتح والقفل");
    if (idn.open_24h === false && idn.open_hour === idn.close_hour) errs.push("ساعة الفتح والقفل لازم يختلفوا (أو اختار 24 ساعة)");
    if (idn.domain && !String(idn.domain).endsWith("/")) errs.push("«الدومين»: لازم يخلص بـ /");
    void is24;
    return errs;
  }

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const hex2 = (x) => Math.round(x * 255).toString(16).padStart(2, "0");
  function rgbToHls(r, g, b) {                       // = colorsys.rgb_to_hls
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mn + mx) / 2;
    if (mx === mn) return [0, l, 0];
    const d = mx - mn, s = l <= 0.5 ? d / (mx + mn) : d / (2 - mx - mn);
    const rc = (mx - r) / d, gc = (mx - g) / d, bc = (mx - b) / d;
    let h = r === mx ? bc - gc : g === mx ? 2 + rc - bc : 4 + gc - rc;
    h = (h / 6) % 1; if (h < 0) h += 1;
    return [h, l, s];
  }
  function hlsToRgb(h, l, s) {                       // = colorsys.hls_to_rgb
    if (s === 0) return [l, l, l];
    const m2 = l <= 0.5 ? l * (1 + s) : l + s - l * s, m1 = 2 * l - m2;
    const v = (m1, m2, hue) => { hue = hue % 1; if (hue < 0) hue += 1; if (hue < 1 / 6) return m1 + (m2 - m1) * hue * 6; if (hue < 0.5) return m2; if (hue < 2 / 3) return m1 + (m2 - m1) * (2 / 3 - hue) * 6; return m1; };
    return [v(m1, m2, h + 1 / 3), v(m1, m2, h), v(m1, m2, h - 1 / 3)];
  }
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const mk = (h, l, s) => { const [r, g, b] = hlsToRgb(((h % 1) + 1) % 1, clamp01(l), clamp01(s)); return "#" + hex2(r) + hex2(g) + hex2(b); };
  function palette(primary) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(primary.slice(i, i + 2), 16) / 255);
    const [h, l, s] = rgbToHls(r, g, b);
    return { g600: mk(h, l, s), g900: mk(h, l * 0.42, s), g800: mk(h, l * 0.62, s), g500: mk(h, Math.min(l * 1.28, 0.62), Math.min(s * 1.1, 1)), g50: mk(h, 0.95, Math.min(s, 0.6)), leaf: mk(h + 0.33, 0.5, 0.45) };
  }
  function rootCss(primary) {
    const p = palette(primary);
    return [":root{\r\n  --g-900:" + p.g900 + "; --g-800:" + p.g800 + "; --g-600:" + p.g600 + "; --g-500:" + p.g500 + "; --g-50:" + p.g50 + "; --leaf:" + p.leaf + ";\r\n" +
      "  --red:#d42f25; --red-hot:#ff3b2f; --red-dk:#c22a21;\r\n  --yel:#ffd23f; --yel-lt:#fff4c7;\r\n  --ink:#0f1b16; --ink-2:#44524c; --muted:#5e6a65;\r\n" +
      "  --line:#e7e9e4; --bg:#f5f6f1; --card:#fff;\r\n  --wa:#14803f;\r\n  --r:18px;\r\n  --sh-1:0 1px 2px rgba(15,27,22,.06),0 2px 8px rgba(15,27,22,.05);\r\n" +
      "  --sh-2:0 14px 34px -12px rgba(15,27,22,.3);\r\n  --eo:cubic-bezier(.22,1,.36,1);\r\n  --spring:cubic-bezier(.34,1.56,.64,1);\r\n  --fh:'Alexandria',system-ui,sans-serif;\r\n" +
      "  --fb:'IBM Plex Sans Arabic',system-ui,sans-serif;\r\n}", p.g900];
  }
  const logoMark = (c) => '<span class="mk"><svg viewBox="0 0 100 100" aria-hidden="true"><rect x="38" y="12" width="24" height="76" rx="6" fill="' + c + '"/><rect x="12" y="38" width="76" height="24" rx="6" fill="' + c + '"/></svg></span>';
  function gaBlock(id, slug) {
    if (!id) return "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}</script>\r\n";
    return "<!-- Google Analytics -->\r\n<script async src=\"https://www.googletagmanager.com/gtag/js?id=" + id + "\"></script>\r\n<script>\r\n" +
      "window.dataLayer = window.dataLayer || [];\r\nfunction gtag(){dataLayer.push(arguments);}\r\ngtag('js', new Date());\r\n(function(){\r\n" +
      "  var src = new URLSearchParams(location.search).get(\"src\");\r\n  if(src) gtag('set', 'user_properties', {ad_src: src});\r\n" +
      "  // أجهزة الصيدلية: افتح الموقع مرة بـ ?internal=1 يتعلّم ويتستبعد من الإحصائيات — ?internal=0 يلغيه\r\n  var internal = false;\r\n  try{\r\n" +
      "    var q = new URLSearchParams(location.search).get(\"internal\");\r\n    if(q === \"1\") localStorage.setItem(\"" + slug + "_internal\", \"1\");\r\n" +
      "    if(q === \"0\") localStorage.removeItem(\"" + slug + "_internal\");\r\n    internal = localStorage.getItem(\"" + slug + "_internal\") === \"1\";\r\n  }catch(e){}\r\n" +
      "  if(internal) gtag('set', {traffic_type: 'internal'});\r\n})();\r\ngtag('config', '" + id + "');\r\n</script>\r\n";
  }
  function pixelBlock(pid, slug) {
    if (!pid) return "";
    return "<!-- Meta Pixel -->\r\n<script>\r\n!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};" +
      "if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];" +
      "s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');\r\n(function(){\r\n  var internal = false;\r\n" +
      "  try{ internal = localStorage.getItem(\"" + slug + "_internal\") === \"1\"; }catch(e){}\r\n  if(internal){ window.fbq = function(){}; return; }\r\n" +
      "  fbq('init', '" + pid + "');\r\n  fbq('track', 'PageView');\r\n})();\r\n</script>\r\n";
  }
  const hourAr = (h) => (h % 12 || 12) + " " + (h < 5 || h >= 18 ? "بالليل" : h < 12 ? "الصبح" : "الضهر");
  const hourEn = (h) => (h % 12 || 12) + " " + (h < 12 ? "AM" : "PM");
  const payItems = (ms) => ms.map((m) => "    " + PAY[m]).join(",\r\n");
  function payRot(ms) {
    const ar = [], en = [];
    ms.forEach((m) => { const [a, e] = PAY_WORDS[m]; if (!ar.includes(a)) ar.push(a); if (!en.includes(e)) en.push(e); });
    const j = (xs, w) => (xs.length === 1 ? xs[0] : xs.slice(0, -1).join(", ") + " " + w + " " + xs[xs.length - 1]);
    return ["ادفع " + ar.join(" أو "), "Pay " + j(en, "or")];
  }
  function hoursJs(o, c) {
    const h12 = (h, en) => { const x = h % 12 || 12; return en ? x + " " + (h < 12 ? "AM" : "PM") : x + " " + (h < 12 ? "الصبح" : h >= 18 ? "بالليل" : "الضهر"); };
    return "(function(){var O=" + o + ",C=" + c + ";function f(){var d=new Date(new Date().toLocaleString('en-US',{timeZone:'Africa/Cairo'}))," +
      "h=d.getHours()+d.getMinutes()/60,op=C>O?(h>=O&&h<C):(h>=O||h<C),el=document.querySelector('[data-t=openNow]');" +
      "if(!el)return;var en=document.documentElement.lang==='en';" +
      "el.textContent=op?(en?'Open now':'فاتحين دلوقتي'):(en?'Closed now, opens " + h12(o, true) + "':'مقفولين دلوقتي، بنفتح " + h12(o, false) + "');" +
      "var dt=el.parentNode.querySelector('.dot');if(dt)dt.style.background=op?'':'#9aa3a0';}" +
      "f();setInterval(f,60000);var b=document.getElementById('langBtn');if(b)b.addEventListener('click',function(){setTimeout(f,50)});})();\r\n";
  }
  function jsonld(i, phones) {
    const h24 = i.open_24h === undefined ? true : i.open_24h;
    const spec = h24 ? { "@type": "OpeningHoursSpecification", dayOfWeek: HOURS_ALL, opens: "00:00", closes: "23:59" }
      : { "@type": "OpeningHoursSpecification", dayOfWeek: HOURS_ALL, opens: String(i.open_hour).padStart(2, "0") + ":00", closes: String(i.close_hour).padStart(2, "0") + ":00" };
    const d = { "@context": "https://schema.org", "@type": "Pharmacy", name: i.name_ar, alternateName: [i.name_en], url: i.domain,
      image: i.domain + "img/storefront-1400.jpg", logo: i.domain + "img/og.jpg", telephone: phones,
      address: { "@type": "PostalAddress", streetAddress: i.address_ar.replace(/\*\*/g, ""), addressLocality: i.city_ar, addressRegion: i.city_ar, addressCountry: "EG" },
      openingHoursSpecification: spec, areaServed: [i.areas_ar], paymentAccepted: i.payments.map((p) => PAY_EN[p]).join(", "), currenciesAccepted: "EGP" };
    const same = ["facebook", "instagram", "tiktok"].map((k) => i[k]).filter(Boolean);
    if (same.length) d.sameAs = same;
    return '<script type="application/ld+json">\r\n' + JSON.stringify(d, null, 1).replace(/\n/g, "\r\n") + "\r\n</script>";
  }

  function expand(idn) {
    const errs = validate(idn);
    if (errs.length) throw new Error(errs.join("\n"));
    const i = Object.assign({}, idn);
    const [waLocal, waIntl] = normMobile(i.whatsapp);
    const [p1, p1s] = normPhone(i.phone1);
    const [p2, p2s] = i.phone2 ? normPhone(i.phone2) : [p1, p1s];
    const [css, theme] = rootCss(i.primary);
    const base = i.domain, slug = i.slug, m = i.eta_minutes, name = i.name_ar, pays = i.payments;
    const h24 = i.open_24h === undefined ? true : i.open_24h;
    const rot = payRot(pays);
    const cfg = {
      ga_block: gaBlock(i.ga_id, slug), pixel_block: pixelBlock(i.pixel_id, slug),
      verify_google: i.google_verify ? '<meta name="google-site-verification" content="' + esc(i.google_verify) + '">' : "",
      verify_facebook: i.facebook_verify ? '<meta name="facebook-domain-verification" content="' + esc(i.facebook_verify) + '">' : "",
      robots: i.indexable ? '<meta name="robots" content="index,follow,max-image-preview:large">' : '<meta name="robots" content="noindex,nofollow">',
      jsonld: jsonld(i, ["+2" + p1, "+" + waIntl]),
      seo_desc_ar: name + " في " + i.area_ar + "، " + i.city_ar + ". عروض وخصومات على التجميل والعناية والأطفال، اطلب على واتساب ونوصلك لحد باب بيتك.",
      og_title: name + " | " + i.area_ar,
      og_desc: "عروض وخصومات على التجميل والعناية، ونوصلك لحد باب بيتك في " + m + " دقيقة. اطلب على واتساب.",
      root_css: css, theme_color: theme, logo_mark: logoMark(i.primary),
      maps_url: i.maps_url || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(name + " " + i.area_ar),
      legal_footer: i.legal_footer || name, sheet_csv: i.sheet_csv,
      title_ar: name + " | صيدلية في " + i.area_ar + "، " + i.city_ar, title_en: i.name_en + " | Pharmacy in " + i.area_en,
      hero_alt_ar: "واجهة " + name, hero_alt_en: i.name_en + " storefront",
      hello_ar: i.area_ar, hello_en: i.area_en, addr_ar: bold(i.address_ar), addr_en: bold(i.address_en),
      areas_ar: 'areas:["' + i.areas_ar + '"]', areas_en: 'areas:["' + i.areas_en + '"]',
      eta_rot_ar: "التوصيل في " + m + " دقيقة", eta_rot_en: "Delivered in " + m + " minutes",
      eta_step_ar: 's3h:"عندك في ' + m + ' دقيقة"', eta_step_en: 's3h:"At your door in ' + m + ' min"',
      brand_full_ar: name, brand_full_en: i.name_en, brand_ar: i.short_ar, brand_en: i.short_en,
      facebook: i.facebook || "https://www.facebook.com/", instagram: i.instagram || "https://www.instagram.com/", tiktok: i.tiktok || "https://www.tiktok.com/",
      tel1: p1, tel1_show: p1s, tel2: p2, tel2_show: p2s, wa_intl: waIntl, wa_show: waLocal,
      vcf_file: slug + "-pharmacy.vcf", storage: slug + "_", base_url: base,
      lead_url: i.lead_url ? 'const LEAD_URL = "' + i.lead_url + '";' : 'const LEAD_URL = "";',
      area_ar: i.area_ar,
      hero_p_ar: h24 ? 'heroP:"فاتحين 24 ساعة ونوصلك لحد باب بيتك. ابعت طلبك واتساب."' : 'heroP:"فاتحين من ' + hourAr(i.open_hour) + " لـ " + hourAr(i.close_hour) + ' ونوصلك لحد باب بيتك. ابعت طلبك واتساب."',
      hero_p_en: h24 ? 'heroP:"Open 24 hours, delivered to your door. Send your order on WhatsApp."' : 'heroP:"Open ' + hourEn(i.open_hour) + " to " + hourEn(i.close_hour) + ', delivered to your door. Send your order on WhatsApp."',
      pay_rot_ar: rot[0], pay_rot_en: rot[1], pay_items: payItems(pays),
      dia_banner_pct: "const DIA_BANNER_PCT = 0;", hours_js: h24 ? "" : hoursJs(i.open_hour, i.close_hour),
      sub_diapers_desc: "عروض الحفاضات كل المقاسات. اطلب على واتساب من " + name + ".", sub_diapers_og: "عروض الحفاضات كل المقاسات. اطلب على واتساب.", sub_diapers_img: base + "img/og.jpg",
      sub_milk_desc: "عروض ألبان الأطفال كل المراحل. اطلب على واتساب من " + name + ".", sub_milk_og: "عروض ألبان الأطفال كل المراحل. اطلب على واتساب.", sub_milk_img: base + "img/og.jpg",
      sub_perfumes_desc: "عروض البودي ميست والبودي سبراي ومزيلات العرق. اطلب على واتساب من " + name + ".", sub_perfumes_og: "عروض البودي ميست والبودي سبراي ومزيلات العرق. اطلب على واتساب.", sub_perfumes_img: base + "img/og.jpg",
    };
    return Object.assign(cfg, i.advanced || {});
  }
  /* نفس build_site.render: {{مفتاح}} ← القيمة. مفتاح ناقص = خطأ (علشان محدش ينشر موقع بقيمة فاضية غلط). */
  function render(tpl, cfg) {
    return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in cfg)) throw new Error("إعداد ناقص: " + k); return cfg[k]; });
  }
  const api = { SCHEMA, FIELDS, PAY_OPTIONS, PAY_LABEL, validate, expand, render, normMobile, normPhone, palette };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.IdentityLib = api;
})(typeof window !== "undefined" ? window : globalThis);
