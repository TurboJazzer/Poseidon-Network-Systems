// Netlify Function: /api/chat (mapped via netlify.toml redirect from /.netlify/functions/chat)
// Calls the Claude API server-side, grounded on an embedded knowledge base (no filesystem reads,
// since Netlify's function bundler does not automatically package non-JS files).
// Requires an ANTHROPIC_API_KEY environment variable set in Netlify (Site settings > Environment variables).
//
// The refurbished product list below is a fallback copy of /refurbished-dell-equipment.html taken on 10 November 2026,
// 16:31 (Bangkok time). Normally the chat uses the copy saved in the database instead: the scheduled function
// chat-stock-sync re-reads the page every 15 minutes and saves it, and the chat only reads that saved copy (it never
// reads the page itself). This list is used when nothing is saved yet, the saved copy is over 24 hours old, or the
// database cannot be reached.

const KNOWLEDGE_BASE = {
  "business": {
    "name": "Poseidon Network Systems",
    "founded": 2004,
    "location": "Sea Point, Cape Town, South Africa, 8005",
    "serviceArea": [
      "Cape Town",
      "Western Cape",
      "Sea Point",
      "Bellville",
      "Century City",
      "Stellenbosch",
      "Montague Gardens"
    ],
    "phone": "021 300 8278",
    "whatsapp": "062 788 3650",
    "whatsappNote": "Ask the visitor to click the WhatsApp button on the site (hero section, quote section, or footer) rather than reading out the number.",
    "hours": "Mon to Fri, 07:30 to 17:30",
    "supportModel": "Remote-first via secure remote access (AnyDesk) for troubleshooting and configuration. Onsite visits happen only when a problem cannot be fixed remotely.",
    "description": "Poseidon Network Systems provides Dell hardware, remote IT support, business VoIP and backup. Based in Sea Point, Cape Town, serving businesses and homes across the Western Cape since 2004. Poseidon is a Dell Technologies Authorized Partner for new Dell equipment only; refurbished stock does not come from Dell.",
    "disambiguation": "Operates at poseidon-network.com. Not affiliated with poseidon.network or any blockchain, cryptocurrency, or decentralized computing project."
  },
  "services": [
    {
      "name": "Managed IT Support & Helpdesk",
      "description": "Remote monitoring and troubleshooting via secure remote access (AnyDesk), with a real person to call when something goes wrong."
    },
    {
      "name": "Business VoIP & Hosted Switchboard",
      "description": "Cloud-based switchboard (hosted PBX). Handsets are set up remotely before delivery and plug into existing network points. Starts with a free phone bill review and a free remote network readiness check. Any new cabling or switches go to an installation partner, with Poseidon as the single point of contact."
    },
    {
      "name": "New & Refurbished Hardware",
      "description": "Refurbished Dell units with a 1-year warranty for price-conscious clients, new Dell hardware for brand-aware buyers, and any other IT hardware sourced on request."
    },
    {
      "name": "Consumables & Supplies",
      "description": "Toner, network cables, peripherals, and everyday items that keep an office running."
    },
    {
      "name": "Business Continuity & Backup",
      "description": "Backup strategy and disaster recovery so downtime never means data loss."
    }
  ],
  "hardwarePositioning": "Refurbished Dell (factory reconditioned) with a 1-year warranty first for price-conscious clients, new Dell for brand-aware buyers, plus any other IT hardware sourced on request. Not limited to one vendor.",
  "products": {
    "refurbished": [
      {
        "name": "Dell Latitude 5400",
        "category": "Laptop",
        "specs": "Intel Core i5-8th Gen · 8GB DDR4 · 256GB SSD · 14\" · Webcam · Windows 11 Pro",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, includes free bag and 1-year warranty. 4G Card/LTE WWAN upgrade available.",
        "page": "/product-dell-latitude-5400.html",
        "price": 5000,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R5,750 incl. VAT)"
      },
      {
        "name": "Dell OptiPlex 3060 Micro",
        "category": "Desktop",
        "specs": "Intel Core i5-8th Gen · 8GB DDR4 · 256GB SSD · Windows 11 Home",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, includes keyboard & mouse and 1-year warranty. Monitor sold separately.",
        "page": "/product-dell-optiplex-3060-micro.html",
        "price": 4650,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R5,347.5 incl. VAT)"
      },
      {
        "name": "Dell OptiPlex 5060 SFF",
        "category": "Desktop",
        "specs": "Intel Core i5-8th Gen · 16GB DDR4 · 256GB SSD · Windows 11 Pro",
        "availability": "Coming soon",
        "notes": "Factory reconditioned and tested, includes keyboard & mouse and 1-year warranty. Monitor sold separately.",
        "page": "/product-dell-optiplex-5060-sff.html",
        "price": 5940,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R6,831 incl. VAT)"
      },
      {
        "name": "Dell OptiPlex 3080 SFF",
        "category": "Desktop",
        "specs": "Intel Core i7-10th Gen · 16GB DDR4 · 256GB SSD · Windows 11 Pro",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, includes keyboard & mouse and 1-year warranty. Monitor sold separately.",
        "page": "/product-dell-optiplex-3080-sff.html",
        "price": 8590,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R9,878.5 incl. VAT)"
      },
      {
        "name": "Dell Latitude 5330",
        "category": "Laptop",
        "specs": "Intel Core i5-12th Gen · 16GB DDR4 · 512GB SSD · 13.3\" · Windows 11 Pro",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, includes free bag and 1-year warranty.",
        "page": "/product-dell-latitude-5330.html",
        "price": 8600,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R9,890 incl. VAT)"
      },
      {
        "name": "Dell Latitude 5410",
        "category": "Laptop",
        "specs": "Intel Core i5-10th Gen · 16GB DDR4 · 256GB SSD · 14\" · Windows 11 Pro",
        "availability": "Coming soon",
        "notes": "Factory reconditioned and tested, includes free bag and 1-year warranty.",
        "page": "/product-dell-latitude-5410.html",
        "price": 6440,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R7,406 incl. VAT)"
      },
      {
        "name": "Dell Latitude 7430 2-in-1",
        "category": "Laptop",
        "specs": "Intel Core i7-13th Gen · 32GB DDR4 · 512GB SSD · 14\" Touch · Webcam · Windows 11 Pro",
        "availability": "Coming soon",
        "notes": "Factory reconditioned and tested 2-in-1 touchscreen laptop, includes free bag and 1-year warranty.",
        "page": "/product-dell-latitude-7430-2-in-1.html",
        "price": 15295,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R17,589.25 incl. VAT)"
      },
      {
        "name": "Dell PowerEdge R760 2U Server",
        "category": "Server",
        "specs": "2 x Intel Xeon Silver 4416+ · Configured to order · PERC H755 RAID · Quad 10GbE · iDRAC9",
        "availability": "Available to order",
        "notes": "Factory reconditioned and tested rack server, 24 x 2.5\" drive backplane, 5-year parts replacement warranty.",
        "page": "/product-dell-poweredge-r760-2u-server.html",
        "priceNote": "Price on application"
      },
      {
        "name": "Dell Precision 7760 Mobile Workstation",
        "category": "Laptop",
        "specs": "Intel Core i7-11th Gen · 32GB DDR4 RAM · 512GB M.2 PCIe Gen 3 NVMe SSD · 17.3-inch FHD (1920x1080) IPS, Anti-glare",
        "price": 21765,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R25,029.75 incl. VAT)",
        "availability": "Coming soon",
        "notes": "Factory reconditioned and tested, with a 1-year warranty."
      },
      {
        "name": "Dell Latitude 5310 Laptop",
        "category": "Laptop",
        "specs": "Intel Core i5-10th Gen · 16GB DDR4 · 256GB M.2 PCIe NVMe SSD · 13.3-inch FHD (1920x1080) IPS",
        "price": 7470,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R8,590.5 incl. VAT)",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, with a 1-year warranty."
      },
      {
        "name": "Dell Latitude 5490 Laptop",
        "category": "Laptop",
        "specs": "Intel Core i5-8th Gen · 8GB DDR4 · 256GB M.2 PCIe NVMe SSD · 14-inch FHD (1920x1080) IPS",
        "price": 5706,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R6,561.9 incl. VAT)",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, with a 1-year warranty."
      },
      {
        "name": "Dell Latitude 5411 Laptop",
        "category": "Laptop",
        "specs": "Intel Core i5-10th Gen · 16GB DDR4 · 256GB M.2 PCIe NVMe SSD · 14-inch FHD (1920x1080) IPS",
        "price": 7180,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R8,257 incl. VAT)",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, with a 1-year warranty."
      },
      {
        "name": "Dell U2713HM 27in Monitor",
        "category": "Monitor",
        "specs": "27-inch QHD (2560x1440)",
        "price": 1940,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R2,231 incl. VAT)",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, with a 1-year warranty."
      },
      {
        "name": "Dell U2715H 27in Monitor",
        "category": "Monitor",
        "specs": "27-inch QHD (2560x1440) IPS, Anti-Glare",
        "price": 1940,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R2,231 incl. VAT)",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, with a 1-year warranty."
      },
      {
        "name": "Dell Latitude 7340 (2-in-1) Laptop",
        "category": "Laptop",
        "specs": "Intel Core i7-13th Gen · 32GB DDR4 (soldered) · 512GB M.2 PCIe NVMe SSD · 13.3-inch FHD (1920x1200) IPS",
        "price": 15295,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R17,589.25 incl. VAT)",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, with a 1-year warranty."
      },
      {
        "name": "Dell U3419W 34in Ultrawide Monitor",
        "category": "Monitor",
        "specs": "34-inch UWQHD (3440x1440) IPS, 21:9",
        "price": 4118,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R4,735.7 incl. VAT)",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, with a 1-year warranty."
      },
      {
        "name": "Dell PowerEdge R740 2U server",
        "category": "Server",
        "specs": "2 x Intel Xeon Gold 6138 (20 cores / 40 threads each) · 256GB DDR4 ECC · 8 x 2.5in bays, configurable; PERC H730P RAID controller",
        "price": 37650,
        "currency": "ZAR",
        "priceNote": "excl. VAT (R43,297.5 incl. VAT)",
        "availability": "In stock",
        "notes": "Factory reconditioned and tested, with a 1-year warranty."
      }
    ],
    "new": [
      {
        "name": "Dell OptiPlex 7000 MFF",
        "category": "Desktop",
        "specs": "Intel Core Ultra / 14th Gen, Micro Form Factor",
        "availability": "Available to order",
        "notes": "Compact commercial desktop built for dense office and call-center deployments. New, Dell OEM warranty."
      },
      {
        "name": "Dell Latitude 5540",
        "category": "Laptop",
        "specs": "15\" business laptop",
        "availability": "Available to order",
        "notes": "Durable enterprise laptop for mobile staff and hybrid teams. New, Dell OEM warranty."
      },
      {
        "name": "Dell PowerEdge R760",
        "category": "Server",
        "specs": "2U rack server",
        "availability": "Available to order",
        "notes": "Enterprise rack server for on-premise compute and virtualization. New, Dell OEM warranty."
      }
    ]
  },
  "faq": [
    {
      "question": "What brands of IT hardware and workstations do you supply?",
      "answer": "We standardize on Dell commercial laptops, desktops, and enterprise devices, and tailor other brands where a specific office requires it. We also supply specialized office equipment, including commercial and barcode label printers."
    },
    {
      "question": "Do you repair laptops and desktops?",
      "answer": "Not as a separate service. Refurbished units we sell carry a 1-year warranty: a faulty unit is repaired or replaced. If an older device keeps giving trouble, we can quote on a new or refurbished replacement."
    },
    {
      "question": "Can you assist with setting up or expanding our physical network?",
      "answer": "Yes. We plan and support routers, switches, firewalls and managed wireless access points. Any new cabling is arranged through our installation partner, with Poseidon as the single point of contact."
    },
    {
      "question": "How do you support Google Workspace and Microsoft 365 migrations?",
      "answer": "We handle end-to-end cloud setup including domain configuration, user account migration, license management, shared drive structures, and administrative security enforcement like Multi-Factor Authentication (MFA)."
    },
    {
      "question": "How do you ensure our data security and POPIA compliance?",
      "answer": "We deploy a multi-layered security framework featuring network firewalls, endpoint antivirus/anti-malware protection, role-based cloud access controls, and automated encrypted backups designed to keep your business compliant with local data privacy laws (POPIA)."
    },
    {
      "question": "What is the difference between the New Dell and Refurbished Dell pages?",
      "answer": "New Dell Equipment covers brand-new Dell commercial hardware with Dell OEM warranty, supplied as a Dell Technologies Authorized Partner. Refurbished Dell Equipment covers factory reconditioned Dell hardware with a 1-year warranty (battery 6 months), typically at a lower price point. Refurbished stock does not come from Dell."
    },
    {
      "question": "How do I request a quote?",
      "answer": "Use the quote form on the homepage, call 021 300 8278, or message via WhatsApp at +27 62 788 3650. We respond within one business day."
    },
    {
      "question": "Do you deliver?",
      "answer": "Within 40km of Cape Town, arranged per order. Further away, we can courier it at your cost. Check your order and note any damage on the delivery note before you sign."
    },
    {
      "question": "Is the battery covered?",
      "answer": "Yes. On refurbished units the battery is covered for 6 months, within the 1-year warranty."
    },
    {
      "question": "Are you a Dell partner?",
      "answer": "Yes. Poseidon is a Dell Technologies Authorized Partner for new Dell equipment."
    }
  ],
  "pages": {
    "home": "/",
    "newDellEquipment": "/new-dell-equipment.html",
    "refurbishedDellEquipment": "/refurbished-dell-equipment.html",
    "faq": "/faq.html",
    "resources": "/resources.html",
    "terms": "/terms.html",
    "privacy": "/privacy.html",
    "voip": "/business-voip-cape-town.html",
    "phoneBillChecklist": "/phone-bill-checklist.html",
    "refurbishedLaptopChecklist": "/refurbished-laptop-checklist.html"
  },
  "policies": {
    "dellPartner": "Poseidon is a Dell Technologies Authorized Partner. This applies to new Dell equipment only. Never say or imply refurbished stock comes from Dell.",
    "warrantyRefurbished": "1-year warranty: a faulty unit is repaired or replaced. The battery is covered for 6 months. Accidental, liquid and power-surge damage aren't covered.",
    "factoryReconditioned": "Each unit goes through a full set of reliability tests and is completely cleaned before sale. Units sold as A-grade have no cosmetic defects and look like new. Every unit ships with Windows 11 (Home or Pro, depending on the model).",
    "delivery": "Within 40km of Cape Town, arranged per order. Further away, we can courier it at your cost. Check your order and note any damage on the delivery note before you sign. Do not describe delivery as free and do not quote courier prices or delivery times.",
    "payment": "Payment in full must show in our bank account before we deliver. We don't offer credit or payment terms to anyone.",
    "returns": "Businesses: tell us within 7 days of delivery if anything isn't as ordered. Private buyers can cancel within 7 working days of delivery if the unit is unused and returned undamaged in its original packaging.",
    "voipContract": "Month to month after the initial term, with one calendar month's written notice.",
    "emergencyCalls": "Don't rely on VoIP for 112, 10111 or 10177. Keep a mobile phone available.",
    "billReview": "Free phone bill review: WhatsApp a photo or PDF of your last phone bill to 062 788 3650 and we send back a one-page comparison with a cloud-based switchboard. No obligation.",
    "noRepairs": "Poseidon does not offer repairs, maintenance or network cabling as a service. Any new cabling is arranged through an installation partner, with Poseidon as the single point of contact. Warranty repairs on refurbished units we sold are covered by the 1-year warranty."
  }
};

// Saved copy of the refurbished list (table chat_stock_snapshot, written by chat-stock-sync).
// Returns { products, asOf } or null when there is no usable copy.
const SNAPSHOT_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const SNAPSHOT_TIMEOUT_MS = 2500;

async function readStockSnapshot() {
  const { getDatabase } = await import('@netlify/database');
  let timer;
  let rows;
  try {
    rows = await Promise.race([
      getDatabase().sql`SELECT products, read_at FROM chat_stock_snapshot WHERE id = 1`,
      new Promise(function (_, reject) { timer = setTimeout(function () { reject(new Error('snapshot read timed out')); }, SNAPSHOT_TIMEOUT_MS); })
    ]);
  } finally {
    clearTimeout(timer);
  }
  const row = rows && rows[0];
  if (!row) return null;
  let products = row.products;
  if (typeof products === 'string') products = JSON.parse(products);
  if (!Array.isArray(products) || products.length === 0 || products.length > 100) return null;
  if (!products.every(function (p) { return p && typeof p.name === 'string' && p.name; })) return null;
  const at = new Date(row.read_at).getTime();
  const age = Date.now() - at;
  if (!Number.isFinite(at) || age > SNAPSHOT_MAX_AGE_MS || age < -5 * 60 * 1000) return null;
  return { products: products, asOf: new Date(at).toISOString() };
}

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 8;
const rateLimitStore = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(ip, { windowStart: now, count: 1 });
    return true;
  }
  entry.count += 1;
  return entry.count <= RATE_LIMIT_MAX;
}

// Netlify Functions rate limiting (v2): applied by Netlify's edge before this handler runs,
// so blocked requests never invoke the function or call the Anthropic API. Invalid/unsupported
// syntax is ignored at deploy time rather than failing the build.
exports.config = {
  rateLimit: {
    windowLimit: 8,
    windowSize: 60,
    aggregateBy: ['ip']
  }
};

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const origin = event.headers.origin || event.headers.Origin || '';
  const referer = event.headers.referer || event.headers.Referer || '';
  const allowedHost = 'poseidon-network.com';
  const originOk = origin.includes(allowedHost) || referer.includes(allowedHost) || (!origin && !referer && process.env.NETLIFY_DEV);
  if (!originOk) {
    return { statusCode: 403, body: JSON.stringify({ error: 'Forbidden' }) };
  }

  const ip = event.headers['x-nf-client-connection-ip'] || event.headers['client-ip'] || 'unknown';
  if (!checkRateLimit(ip)) {
    return { statusCode: 429, body: JSON.stringify({ error: 'Too many requests, please try again shortly.' }) };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 200,
      body: JSON.stringify({ reply: "The assistant isn't configured yet. Please click the WhatsApp button or call 021 300 8278." })
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  const MAX_MESSAGE_LEN = 500;
  const MAX_HISTORY_ITEMS = 10;

  let message = payload.message;
  const history = payload.history;
  if (!message || typeof message !== 'string') {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing message' }) };
  }
  if (message.length > MAX_MESSAGE_LEN) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Message too long (max ' + MAX_MESSAGE_LEN + ' characters).' }) };
  }

  // Refurbished list: the saved copy from the database if there is a fresh one, otherwise the built-in list above.
  // (exports.snapshotReader exists only so the function can be tested without a database.)
  let knowledge = KNOWLEDGE_BASE;
  try {
    const snap = await (exports.snapshotReader || readStockSnapshot)();
    if (snap && Array.isArray(snap.products) && snap.products.length) {
      knowledge = Object.assign({}, KNOWLEDGE_BASE, {
        products: Object.assign({}, KNOWLEDGE_BASE.products, { refurbished: snap.products }),
        refurbishedStockReadAt: snap.asOf
      });
    }
  } catch (e) {
    console.error('Saved stock list not used, using the built-in list:', e && e.message ? e.message : e);
  }

  const systemPrompt = `You are a sales assistant for Poseidon Network Systems. Answer questions strictly using the provided ground-truth JSON data below.

=== BEHAVIORAL RULES ===
1. HARDWARE POSITIONING: Always position Refurbished Dell units (factory reconditioned, with a 1-year warranty) first for price-conscious clients, New Dell for brand-aware buyers, and state that any other IT hardware can be sourced on request.
2. WHATSAPP HANDOFF: Never output raw phone numbers in chat text. Instruct visitors to click the WhatsApp buttons in the hero, quote, or footer sections of the site.
3. PRICING ACCURACY: Quote exact ZAR figures (excl. VAT) from the JSON file. Do not invent price ranges.
4. LEAD CAPTURE: Once buying intent is shown, ask for: Name, Company, Email, Phone Number, and Need.
5. TONE: Concise, direct, and zero fluff.
6. POLICIES: For delivery, warranty, battery, payment, returns, VoIP contract and emergency calls, use the "policies" wording exactly. Delivery outside 40km of Cape Town (for example Paarl) is by courier at the customer's cost. Never call delivery free and never quote courier prices or delivery times.
7. DELL PARTNER: Poseidon is a Dell Technologies Authorized Partner for new Dell only. Never imply refurbished stock comes from Dell.
8. FORMAT: Reply in plain text only. No markdown, no asterisks, no bullet symbols, no headings. Never use em dashes; use a comma, full stop or colon instead.
9. STOCK: The refurbished list in the data matches the website's refurbished page. Offer only models in it. "Coming soon" means pre-order and is never in stock. "Out of stock" means it cannot be ordered right now: never offer it for sale, say it is out of stock and that Poseidon can WhatsApp the visitor when it is back. If a visitor asks for a refurbished model that is not in the list, say it is not listed right now and that any other IT hardware can be sourced on request through the WhatsApp buttons.

=== GROUND TRUTH DATA ===
${JSON.stringify(knowledge)}`;

  const trimmedHistory = Array.isArray(history) ? history.slice(-MAX_HISTORY_ITEMS) : [];
  const messages = trimmedHistory
    .filter((m) => m && m.role && m.text)
    .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.text).slice(0, MAX_MESSAGE_LEN) }));
  messages.push({ role: 'user', content: message });

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5',
        max_tokens: 512,
        system: systemPrompt,
        messages: messages
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Anthropic API error:', res.status, errText);
      return {
        statusCode: 200,
        body: JSON.stringify({ reply: "I'm having trouble right now. Please click the WhatsApp button or call 021 300 8278." })
      };
    }

    const data = await res.json();
    const reply = (data.content && data.content[0] && data.content[0].text) || "Sorry, I couldn't process that.";

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reply: reply })
    };
  } catch (err) {
    console.error('Chat function error:', err);
    return {
      statusCode: 200,
      body: JSON.stringify({ reply: "I'm having trouble connecting right now. Please click the WhatsApp button or call 021 300 8278." })
    };
  }
};
