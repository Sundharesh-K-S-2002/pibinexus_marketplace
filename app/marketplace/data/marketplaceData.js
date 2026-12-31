export const ROLES = ["Buyers", "Sellers", "Investors", "Fundraisers"];

export const HERO_HOTSPOTS = [
  {
    id: "hotspot-1",
    label: "Skyline Residence",
    tooltip: "Skyline Loft · 24 available",
    positionClass: "top-[27%] left-[31.5%]",
  },
  {
    id: "hotspot-2",
    label: "Apex Tower",
    tooltip: "Apex Tower · 12 penthouses",
    positionClass: "top-[18%] left-[52.5%]",
  },
  {
    id: "hotspot-3",
    label: "Westglass Residences",
    tooltip: "Westglass · From $2,400/mo",
    positionClass: "top-[63%] left-[13.5%]",
  },
  {
    id: "hotspot-4",
    label: "Horizon East",
    tooltip: "Horizon East · 94% match",
    positionClass: "top-[43%] left-[86.5%]",
  },
];

export const SECTORS_DATA = [
  { name: "Healthcare", icon: "health", img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80", desc: "Connect with verified hospital networks, specialty clinics, and digital health operators actively seeking strategic acquisitions and growth capital." },
  { name: "Manufacturing", icon: "factory", img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80", desc: "Source high-margin industrial plants, precision fabrication facilities, and automated production lines ready for M&A expansion." },
  { name: "Technology", icon: "cpu", img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80", desc: "Discover scalable tech platforms, enterprise software leaders, and IP-rich engineering teams open to strategic buyouts and investments." },
  { name: "FinTech", icon: "finance", img: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1000&q=80", desc: "Partner with regulated payment processors, digital banking pioneers, and wealth-tech platforms scaling across global markets." },
  { name: "Real Estate", icon: "building", img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80", desc: "Access institutional commercial portfolios, logistics parks, and mixed-use developments curated for private equity and family offices." },
  { name: "Renewable Energy", icon: "leaf", img: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1000&q=80", desc: "Invest in utility-scale solar, wind assets, and clean power developers accelerating the global energy transition." },
  { name: "Logistics", icon: "truck", img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80", desc: "Acquire 3PL freight networks, cold-chain fleets, and smart warehousing operators powering cross-border commerce." },
  { name: "E-Commerce", icon: "cart", img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80", desc: "Evaluate high-retention D2C brands, omnichannel marketplaces, and digital commerce aggregators with proven unit economics." },
  { name: "Biotech", icon: "flask", img: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1000&q=80", desc: "Connect with clinical-stage therapeutics, genomics labs, and life-science innovators raising institutional capital." },
  { name: "Cybersecurity", icon: "shield", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=80", desc: "Back zero-trust security vendors, threat-intelligence platforms, and enterprise compliance leaders in high demand." },
  { name: "Pharmaceuticals", icon: "pill", img: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=1000&q=80", desc: "Explore specialty pharma manufacturers, formulation pipelines, and global distribution partners for strategic M&A." },
  { name: "Retail", icon: "bag", img: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80", desc: "Acquire established multi-location retail chains and modern consumer storefronts with loyal customer bases." },
  { name: "Hospitality", icon: "hotel", img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80", desc: "Discover boutique hotel groups, resort portfolios, and travel-tech operators positioned for post-growth expansion." },
  { name: "Construction", icon: "hammer", img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=80", desc: "Partner with civil engineering firms, specialty contractors, and modular building innovators delivering large-scale projects." },
  { name: "Telecom", icon: "radio", img: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1000&q=80", desc: "Invest in fiber networks, 5G tower infrastructure, and enterprise connectivity providers with recurring cash flows." },
  { name: "Automotive", icon: "car", img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80", desc: "Connect with EV mobility pioneers, Tier-1 component suppliers, and connected-vehicle technology leaders." },
  { name: "Aerospace", icon: "plane", img: "https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=1000&q=80", desc: "Access precision avionics, satellite systems, and commercial aviation MRO providers for strategic consolidation." },
  { name: "Agriculture", icon: "sprout", img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80", desc: "Back precision AgriTech platforms, sustainable farming operations, and global food-supply innovators." },
  { name: "Food & Beverage", icon: "utensils", img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80", desc: "Acquire high-growth CPG food brands, beverage bottlers, and specialty culinary groups scaling nationwide." },
  { name: "Education", icon: "grad", img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=80", desc: "Invest in EdTech platforms, accredited training academies, and enterprise upskilling networks." },
  { name: "Insurance", icon: "shield", img: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1000&q=80", desc: "Partner with specialty MGAs, commercial brokerages, and InsurTech underwriters delivering resilient yields." },
  { name: "Banking", icon: "bank", img: "https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?auto=format&fit=crop&w=1000&q=80", desc: "Connect with regional financial institutions, commercial lenders, and treasury platforms exploring strategic M&A." },
  { name: "Asset Management", icon: "chart", img: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80", desc: "Acquire boutique wealth advisories, institutional fund managers, and multi-asset RIA platforms." },
  { name: "Media", icon: "tv", img: "https://images.unsplash.com/photo-1492724441997-5dc865305da7?auto=format&fit=crop&w=1000&q=80", desc: "Back digital publishing networks, B2B media properties, and high-engagement content platforms." },
  { name: "Entertainment", icon: "film", img: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80", desc: "Explore production studios, gaming IP portfolios, and live-experience ventures seeking growth capital." },
  { name: "Chemicals", icon: "flask", img: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1000&q=80", desc: "Source specialty chemical formulators, industrial coatings producers, and sustainable material innovators." },
  { name: "Oil & Gas", icon: "flame", img: "https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=1000&q=80", desc: "Access midstream energy infrastructure, oilfield service operators, and upstream portfolio divestitures." },
  { name: "Mining", icon: "gem", img: "https://images.unsplash.com/photo-1578319439584-104c94d37305?auto=format&fit=crop&w=1000&q=80", desc: "Invest in critical mineral operations, lithium extraction, and metals processing assets." },
  { name: "CleanTech", icon: "leaf", img: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1000&q=80", desc: "Back carbon-capture innovators, battery recycling leaders, and grid-optimization technologies." },
  { name: "Robotics", icon: "bot", img: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1000&q=80", desc: "Partner with autonomous warehouse robotics, surgical automation, and industrial AI hardware builders." },
  { name: "Semiconductors", icon: "cpu", img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80", desc: "Acquire specialized chip design houses, wafer testing labs, and precision silicon supply-chain firms." },
  { name: "Data Centers", icon: "server", img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80", desc: "Invest in hyperscale colocation facilities, edge compute hubs, and AI-ready cloud infrastructure." },
  { name: "Supply Chain", icon: "truck", img: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=80", desc: "Connect with global procurement platforms, port-logistics operators, and inventory intelligence leaders." },
  { name: "SaaS", icon: "cloud", img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80", desc: "Acquire profitable B2B SaaS businesses with strong ARR, low churn, and clear vertical market dominance." },
  { name: "Artificial Intelligence", icon: "brain", img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80", desc: "Back applied AI platforms, enterprise copilot builders, and proprietary data-model companies." },
  { name: "Consumer Goods", icon: "bag", img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80", desc: "Discover iconic lifestyle brands, personal-care leaders, and household essentials ready for scale." },
  { name: "Transportation", icon: "car", img: "https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1000&q=80", desc: "Invest in commercial transit fleets, maritime shipping operators, and smart mobility networks." },
  { name: "Infrastructure", icon: "building", img: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80", desc: "Partner on public-private utility projects, smart-grid upgrades, and essential civic assets." },
  { name: "Defense", icon: "shield", img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80", desc: "Connect with mission-critical defense contractors, autonomous systems, and aerospace security suppliers." },
  { name: "Consulting", icon: "briefcase", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80", desc: "Acquire specialized M&A advisory practices, strategy consultancies, and enterprise transformation firms." },
];

export const ACQUISITION_STORIES = [
  {
    tag: "Healthcare Acquisition · $420M",
    headline: "Apex Capital Acquired MedCore Health",
    img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1400&q=80",
  },
  {
    tag: "CleanTech Buyout · $280M",
    headline: "Vanguard Ventures Bought VoltGrid Storage",
    img: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1400&q=80",
  },
  {
    tag: "SaaS Acquisition · $195M",
    headline: "Summit Equity Acquired CloudScale SaaS",
    img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80",
  },
  {
    tag: "Energy Deal · $610M",
    headline: "BlackRock Infra Bought NordWind Renewables",
    img: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1400&q=80",
  },
  {
    tag: "FinTech Acquisition · $145M",
    headline: "Horizon Partners Acquired FinPulse AI",
    img: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1400&q=80",
  },
];

export const DEMAND_STORIES_COL1 = [
  {
    img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=700&q=80",
    tag: "Cybersecurity",
    bids: "22 Active Bids",
    title: "CyberShield Pro Leads Enterprise Security Demand",
    desc: "Zero-trust platform attracting multiple institutional buyout offers.",
  },
  {
    img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=700&q=80",
    tag: "Manufacturing",
    bids: "15 Active Bids",
    title: "AeroPrecision Tech Expands Automated CNC Capacity",
    desc: "High-margin industrial supplier in top demand among PE funds.",
  },
];

export const DEMAND_STORIES_COL2 = [
  {
    img: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=700&q=80",
    tag: "Biotech",
    bids: "19 Active Bids",
    title: "BioGenix Labs Opens Majority Stake Acquisition",
    desc: "Clinical genomics & diagnostics leader drawing global strategic interest.",
  },
  {
    img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=700&q=80",
    tag: "Logistics",
    bids: "14 Active Bids",
    title: "LogiFlow 3PL Scales Automated Cold-Chain Fleet",
    desc: "Cross-border freight network seeing strong buy-side momentum.",
  },
];

export const FUNDING_ROWS = [
  {
    title: "AI & Automation Sector",
    sub: "Sequoia invested in QuantumGrid AI",
    stat: "$85M",
  },
  {
    title: "Helios BioLabs (Biotech)",
    sub: "Apex Capital led growth round",
    stat: "$140M",
  },
  {
    title: "Renewable Energy (+38%)",
    sub: "Horizon Partners funded SolarPeak",
    stat: "$210M",
  },
  {
    title: "FinPulse AI (FinTech)",
    sub: "Vanguard Ventures growth investment",
    stat: "$62M",
  },
  {
    title: "CloudScale SaaS (+44%)",
    sub: "Summit Equity strategic capital",
    stat: "$195M",
  },
];

export const FAQ_ITEMS = [
  {
    question: "How does the Deal Network M&A matching process work?",
    answer:
      "Getting started is simple. Sign up as a buyer, seller, investor, or fundraiser, verify your mandate criteria, and connect directly with pre-vetted counterparties matched to your deal goals.",
  },
  {
    question: "What types of deals and sectors are available?",
    answer:
      "We cover 25+ high-growth industry verticals—including Healthcare, Manufacturing, Technology, FinTech, Real Estate, and Renewable Energy—spanning buy-side acquisitions, strategic exits, and institutional fundraising.",
  },
  {
    question: "Are all buyers, sellers, and mandates verified?",
    answer:
      "Yes. Every participant and live deal mandate undergoes thorough verification before gaining access to confidential deal rooms, ensuring you only engage with qualified, high-conviction counterparties.",
  },
  {
    question: "Can I engage an M&A advisor or legal expert on the platform?",
    answer:
      "Yes. You can match directly with vetted M&A investment bankers, valuation specialists, and legal counsel tailored to your transaction size and sector from mandate to close.",
  },
  {
    question: "How is confidentiality maintained during deal discussions?",
    answer:
      "All sensitive financials and company details are protected behind NDA-gated data rooms, giving sellers and fundraisers complete control over who views their mandate.",
  },
];

export const LIVE_DEAL_TABS = [
  { id: "sellers", label: "Sellers" },
  { id: "buyers", label: "Buyers" },
  { id: "fundraisers", label: "Fund Raisers" },
  { id: "investors", label: "Investors" },
  { id: "consultants", label: "Consultants" },
];

export const LIVE_DEAL_CARDS = {
  sellers: [
    {
      id: "seller-1",
      title: "B2B Cloud Revenue & Billing SaaS",
      sector: "Enterprise SaaS",
      img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80",
      description:
        "Profitable multi-tenant billing platform serving 140+ enterprise clients with 94% net retention.",
      priceLabel: "ASKING VALUATION",
      priceValue: "$5.5M – $8.0M",
      dealLabel: "TRANSACTION",
      dealValue: "Majority / Full Exit",
      scope: "Global · Remote",
    },
    {
      id: "seller-2",
      title: "Regional Diagnostic & Pathology Network",
      sector: "Healthcare",
      img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80",
      description:
        "Accredited operator with 11 outpatient imaging centres and recurring hospital contracts.",
      priceLabel: "ASKING VALUATION",
      priceValue: "$12M – $18M",
      dealLabel: "TRANSACTION",
      dealValue: "Strategic Stake",
      scope: "Multi-City",
    },
    {
      id: "seller-3",
      title: "Precision Aerospace & MedTech Supplier",
      sector: "Manufacturing",
      img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80",
      description:
        "ISO 13485 & AS9100 contract manufacturer producing titanium assemblies for Tier-1 OEMs.",
      priceLabel: "ASKING VALUATION",
      priceValue: "$7.5M – $11M",
      dealLabel: "TRANSACTION",
      dealValue: "Full Acquisition",
      scope: "Export · ISO",
    },
  ],
  buyers: [
    {
      id: "buyer-1",
      title: "Vertical SaaS Enterprise HoldCo",
      sector: "Technology",
      img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80",
      description:
        "Permanent-capital acquirer targeting profitable B2B workflow and fintech software ($1.5M–$6M ARR).",
      priceLabel: "TARGET DEAL SIZE",
      priceValue: "$4M – $20M",
      dealLabel: "MANDATE TYPE",
      dealValue: "Control Buyout",
      scope: "Global Mandate",
    },
    {
      id: "buyer-2",
      title: "Industrial Automation Buyout Group",
      sector: "Industrials",
      img: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1000&q=80",
      description:
        "PE-backed group evaluating majority acquisitions in robotics integrators and CNC plants.",
      priceLabel: "TARGET DEAL SIZE",
      priceValue: "$8M – $30M",
      dealLabel: "MANDATE TYPE",
      dealValue: "Majority Stake",
      scope: "Cross-Border",
    },
    {
      id: "buyer-3",
      title: "Outpatient Healthcare Expansion Platform",
      sector: "Healthcare",
      img: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=1000&q=80",
      description:
        "Multi-region clinical operator acquiring profitable dental, eye-care, and surgical centres.",
      priceLabel: "TARGET DEAL SIZE",
      priceValue: "$6M – $22M",
      dealLabel: "MANDATE TYPE",
      dealValue: "Strategic Roll-Up",
      scope: "Multi-Region",
    },
  ],
  fundraisers: [
    {
      id: "fundraiser-1",
      title: "Grid-Scale Energy Storage Developer",
      sector: "CleanTech",
      img: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1000&q=80",
      description:
        "Series B growth raise to deploy 350 MWh of contracted utility and commercial microgrids.",
      priceLabel: "CAPITAL SOUGHT",
      priceValue: "$10M – $16M",
      dealLabel: "ROUND TYPE",
      dealValue: "Series B Equity",
      scope: "Utility Scale",
    },
    {
      id: "fundraiser-2",
      title: "Autonomous Cold-Chain Logistics Network",
      sector: "Supply Chain",
      img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80",
      description:
        "Structured equity and debt raise to commission four automated regional cold-storage hubs.",
      priceLabel: "CAPITAL SOUGHT",
      priceValue: "$6M – $12M",
      dealLabel: "ROUND TYPE",
      dealValue: "Equity & Debt",
      scope: "12 Corridors",
    },
    {
      id: "fundraiser-3",
      title: "Clinical AI & Genomics Workflow SaaS",
      sector: "Life Sciences",
      img: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1000&q=80",
      description:
        "High-growth life-sciences platform partnering with pharma sponsors for global commercial rollout.",
      priceLabel: "CAPITAL SOUGHT",
      priceValue: "$5M – $9M",
      dealLabel: "ROUND TYPE",
      dealValue: "Growth Capital",
      scope: "Global Pharma",
    },
  ],
  investors: [
    {
      id: "investor-1",
      title: "Lower Mid-Market Private Equity Fund",
      sector: "Private Equity",
      img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80",
      description:
        "Deploying flexible growth equity and control buyouts into founder-led cash-flowing firms.",
      priceLabel: "TICKET SIZE",
      priceValue: "$10M – $45M",
      dealLabel: "STRATEGY",
      dealValue: "Control & Growth",
      scope: "Institutional",
    },
    {
      id: "investor-2",
      title: "Direct Single-Family Office Partner",
      sector: "Family Office",
      img: "https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?auto=format&fit=crop&w=1000&q=80",
      description:
        "Long-horizon capital for profitable B2B services with flexible equity and no forced exits.",
      priceLabel: "TICKET SIZE",
      priceValue: "$3M – $15M",
      dealLabel: "STRATEGY",
      dealValue: "Patient Equity",
      scope: "Direct Capital",
    },
    {
      id: "investor-3",
      title: "Private Credit & Venture Debt Fund",
      sector: "Private Credit",
      img: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1000&q=80",
      description:
        "Non-dilutive senior credit and acquisition financing facilities for scaling enterprises.",
      priceLabel: "TICKET SIZE",
      priceValue: "$2M – $12M",
      dealLabel: "STRATEGY",
      dealValue: "Senior Credit",
      scope: "Non-Dilutive",
    },
  ],
  consultants: [
    {
      id: "consultant-1",
      title: "Cross-Border M&A Investment Bank",
      sector: "M&A Advisory",
      img: "/assets/mandates_clean.jpg",
      description:
        "Sell-side representation, valuation modeling, and global strategic buyer outreach.",
      priceLabel: "MANDATE RANGE",
      priceValue: "$10M – $120M",
      dealLabel: "PRACTICE",
      dealValue: "Sell-Side M&A",
      scope: "Global Coverage",
    },
    {
      id: "consultant-2",
      title: "Transaction QoE, Tax & Legal Advisory",
      sector: "Due Diligence",
      img: "/assets/ma_advisor.jpg",
      description:
        "Financial quality of earnings, SPA structuring, and virtual data room readiness.",
      priceLabel: "MANDATE RANGE",
      priceValue: "$5M – $80M",
      dealLabel: "PRACTICE",
      dealValue: "QoE & Legal",
      scope: "Full Diligence",
    },
    {
      id: "consultant-3",
      title: "Institutional Capital Markets Advisor",
      sector: "Capital Advisory",
      img: "/assets/investors_reach.jpg",
      description:
        "Connecting growth enterprises with private equity funds, family offices, and credit desks.",
      priceLabel: "MANDATE RANGE",
      priceValue: "$5M – $50M",
      dealLabel: "PRACTICE",
      dealValue: "Debt & Equity",
      scope: "Syndication",
    },
  ],
};
