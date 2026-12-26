import { config } from "dotenv";
config({ path: ".env.local" });

import {
  siteProfile,
  services,
  projects,
  posts,
  engagements,
  achievements,
  features,
} from "./schema";

async function seed() {
  const { db } = await import("./index");

  console.log("Seeding Adornado Cabalbag's portfolio database...");

    // Clear existing rows so the seed script is safe to re-run
    await db.delete(siteProfile);
    await db.delete(services);
    await db.delete(projects);
    await db.delete(posts);
    await db.delete(engagements);
    await db.delete(achievements);
    await db.delete(features);

    /* -------------------------------------------------------------------------- */
    /* 1. SITE PROFILE (HERO, ABOUT & METRICS)                                    */
    /* -------------------------------------------------------------------------- */
    await db.insert(siteProfile).values({
        brandMonogram: "ADOR",
        fullName: "Adornado Cabalbag",
        roleTitle: "IT Graduate • Full-Stack Developer • Youth Advocate",
        heroHeadlinePrefix: "Hi, I am",
        heroTagline:
            "I engineer offline-first apps, civic tech platforms, and IoT solutions for disaster resilience and community impact—bridging software development with youth-led advocacy across the Bicol Region and beyond.",
        aboutSummary:
            "IT graduate from Bicol University and full-stack software developer combining a decade of grassroots youth advocacy with hands-on systems engineering. From FloodTech IoT telemetry and offline-first community passbooks to university advocacy portals and Web-GIS hazard dashboards, I build accessible, RA 10173-conscious software that turns local challenges into resilient digital tools.",
        availabilityText: "OPEN FOR ROLES & CIVIC TECH",
        isAvailable: true,
        cvUrl: "#contact", // Replace with your uploaded CV URL once the /admin media uploader is live
        metrics: [
            { label: "Apps & Platforms", value: "08+", accent: "goldenrod" },
            { label: "Years in Advocacy", value: "10+", accent: "purple" },
            { label: "Core Tech Stacks", value: "05", accent: "mint" },
        ],
        heroBadges: [
            {
                title: "Full-Stack & IoT Dev",
                subtitle: "Laravel • Flutter • Next.js • ESP32",
                accent: "goldenrod",
            },
            {
                title: "Civic Tech & Advocacy",
                subtitle: "UN ESCAP Speaker • BU MADYA",
                accent: "purple",
            },
        ],
        socialLinks: {
            github: "https://github.com/itsyxngshin",
            linkedin: "https://linkedin.com/in/adorrr-cabalbag", // Update with your exact LinkedIn profile URL
            email: "mailto:adorrrcabalbag.comms@gmail.com", // Update with your preferred contact email
        },
    });

    /* -------------------------------------------------------------------------- */
    /* 2. SERVICES OFFERED                                                        */
    /* -------------------------------------------------------------------------- */
    await db.insert(services).values([
        {
            title: "Full-Stack Web & Org Systems",
            description:
                "End-to-end web platforms, custom CMS dashboards, and financial/event management portals engineered for schools, NGOs, and startups.",
            iconName: "layout",
            accent: "purple",
            features: [
                "Laravel (TALL / VILT) & Next.js",
                "Role-Based Access Control (RBAC)",
                "Automated DOCX, XLSX & PDF Exports",
            ],
            sortOrder: 1,
            isActive: true,
        },
        {
            title: "Offline-First Mobile & Civic Tech",
            description:
                "Cross-platform Flutter and React Native apps built to work reliably in low-connectivity communities with seamless cloud synchronization.",
            iconName: "smartphone",
            accent: "goldenrod",
            features: [
                "Flutter, React Native & SQLite / WatermelonDB",
                "Supabase / PostgreSQL Cloud Sync",
                "Data Privacy Act (RA 10173) Ready",
            ],
            sortOrder: 2,
            isActive: true,
        },
        {
            title: "IoT Telemetry, Web-GIS & Prototyping",
            description:
                "Hardware-to-cloud monitoring pipelines, spatial hazard dashboards, and rapid AI-assisted product prototyping and workshops.",
            iconName: "server",
            accent: "mint",
            features: [
                "ESP32, Raspberry Pi, MQTT & LoRaWAN",
                "PostGIS & MapLibre GL JS Mapping",
                "AI Prototyping & Ethical Design Talks",
            ],
            sortOrder: 3,
            isActive: true,
        },
    ]);

    /* -------------------------------------------------------------------------- */
    /* 3. PROJECTS                                                                */
    /* -------------------------------------------------------------------------- */
    await db.insert(projects).values([
        {
            title: "BAHA: Banta ng Agos Flood Height Assessment",
            slug: "baha-flood-height-assessment",
            summary:
                "Hybrid IoT and localized FloodTech navigation platform (by TGC Systems Solutions) translating street-level water telemetry into human-scale passability alerts for daily commuters in Naga City.",
            techStack: [
                "Flutter",
                "Laravel",
                "PostgreSQL + PostGIS",
                "TimescaleDB",
                "ESP32 / LoRaWAN",
                "MapLibre",
            ],
            keyFeatures: [
                "Human-scale flood tags (e.g., 'Abot Tuhod') from solar-powered ultrasonic sensors",
                "Fixed-route safe passage detours built for jeepneys and trimobiles",
                "Resilient MQTT/LoRaWAN telemetry with offline maps and CDRRMO dashboard",
            ],
            featured: true,
            status: "published",
        },
        {
            title: "KISLAP: Household Energy & Bill Tracker",
            slug: "kislap-energy-bill-tracker",
            summary:
                "Offline-first, cross-platform electricity monitoring and budget optimization app featuring 160+ PEC 2017 appliance presets and bilingual EN/PH support.",
            techStack: ["Flutter", "Riverpod", "SQLite", "Supabase", "Vercel"],
            keyFeatures: [
                "On-device budget-cap schedule optimizer with essential appliance locking",
                "Guest Mode (SQLite) & Supabase RLS cloud sync with merge/discard conflict handling",
                "Excel (.xlsx) report exports and RA 10173 Data Privacy consent auditing",
            ],
            liveUrl: "https://kislap-app.vercel.app",
            featured: true,
            status: "published",
        },
        {
            title: "BU MADYA Web & eLucida Financials",
            slug: "bu-madya-web-elucida",
            summary:
                "Unified advocacy management platform for Bicol University MADYA powering membership workflows, hackathon mentorship scheduling, evaluations, and double-entry financial reporting.",
            techStack: ["Laravel", "Livewire", "Alpine.js", "Tailwind CSS", "MySQL"],
            keyFeatures: [
                "eLucida ledger board, liquidation terminal, sales register & multi-signatory workflows",
                "Multi-tenant hackathon mentorship scheduler and dynamic certificate generator",
                "Native PHP streaming exports to formatted Word (.doc), Excel (.xls), and PDF",
            ],
            liveUrl: "https://bu-madya.com",
            featured: true,
            status: "published",
        },
        {
            title: "eCOMSCA: Digital Community Savings & Credit",
            slug: "ecomsca-community-savings",
            summary:
                "Hybrid offline-read / online-write digital passbook digitizing community savings and credit rituals while preserving strict in-person governance and 3-Key Holder accountability.",
            techStack: [
                "React Native",
                "WatermelonDB",
                "Laravel 12",
                "TALL Stack",
                "PostgreSQL",
            ],
            keyFeatures: [
                "Sequential Meeting Lifecycle Wizard unlocked via 3-Key Holder PINs",
                "Tactile 1–5 share block passbook UI with synchronous e-wallet verification",
                "Pessimistic DB locking (lockForUpdate) for loan quorums & automated cycle share-outs",
            ],
            repoUrl: "https://github.com/itsyxngshin/eCOMSCA",
            featured: true,
            status: "published",
        },
        {
            title: "Pio Duran DRR Monitoring & Hazard Map",
            slug: "pio-duran-drr-hazard-map",
            summary:
                "Open-source Web-GIS disaster monitoring dashboard and ground-truth reporting center aggregating municipal boundaries, topography, and live weather telemetry for Pio Duran, Albay.",
            techStack: [
                "React",
                "FastAPI",
                "Python",
                "Supabase PostGIS",
                "MapLibre GL JS",
            ],
            keyFeatures: [
                "Integrates OpenStreetMap boundaries, UP NOAH PMTiles, LiPAD DEMs & PAGASA feeds",
                "PostGIS spatial intersections for exposed schools, clinics, and evacuation centers",
                "Geo-tagged barangay incident reporting cross-checked with Sentinel-2 imagery",
            ],
            featured: false,
            status: "published",
        },
        {
            title: "BUGKOS: Organization Development Platform",
            slug: "bugkos-org-dev-platform",
            summary:
                "Multi-tier student and community organization ecosystem tailored for Bicolano campuses with normalized RBAC, member perks, and anti-fraud event check-in kiosks.",
            techStack: [
                "Laravel",
                "Livewire Volt",
                "Alpine.js",
                "Tailwind CSS",
                "PostgreSQL",
            ],
            keyFeatures: [
                "Normalized multi-tier access control separating platform, org, and member roles",
                "Rotating TOTP QR self-check-in kiosks and officer ID scanning audit trails",
                "Custom event theming, partner collaborations, and exclusive member perks",
            ],
            featured: false,
            status: "published",
        },
        {
            title: "ESP32 Smart Irrigation & Telemetry Controller",
            slug: "esp32-smart-irrigation-iot",
            summary:
                "Commissioned full-stack IoT smart sprinkler system combining capacitive soil moisture sensing, temperature tracking, local failsafe scheduling, and a real-time web dashboard.",
            techStack: ["ESP32 (C++)", "LittleFS / NVS", "MQTT", "Laravel", "TypeScript"],
            keyFeatures: [
                "Non-blocking millis() firmware with moisture hysteresis and local max-runtime shutoffs",
                "Offline NVS schedule storage so irrigation runs safely even during Wi-Fi outages",
                "Live multi-zone valve controls, sensor telemetry history, and rain-skip safeguards",
            ],
            featured: false,
            status: "published",
        },
        {
            title: "Màrka: Unified Cultural Mapping Platform",
            slug: "marka-cultural-mapping",
            summary:
                "Offline-first heritage documentation tool digitizing NCCA tangible and intangible cultural property registry forms for LGUs and field cultural workers.",
            techStack: [
                "Flutter / React Native",
                "SQLite / PowerSync",
                "PostgreSQL + PostGIS",
                "Cloudflare R2",
            ],
            keyFeatures: [
                "Progressive-disclosure wizards aligned with NCCA registry forms",
                "Filipino vernacular typography and outdoor-legible HCI layout for remote fieldwork",
                "Geotagged offline draft autosaving with background media and e-signature sync",
            ],
            featured: false,
            status: "published",
        },
    ]);

    /* -------------------------------------------------------------------------- */
    /* 4. BLOG POSTS                                                              */
    /* -------------------------------------------------------------------------- */
    await db.insert(posts).values([
        {
            title: "Designing Offline-First Community Apps for Low-Connectivity Areas",
            slug: "offline-first-community-apps-sync",
            excerpt:
                "Architectural lessons from building KISLAP, eCOMSCA, and Màrka—covering SQLite, WatermelonDB, UUIDs, and conflict resolution when users go offline.",
            tags: ["Offline-First", "SQLite", "Mobile Architecture"],
            readingTimeMin: 6,
            status: "published",
            publishedAt: new Date("2026-12-10"),
        },
        {
            title: "From Raw Ultrasonic Centimeters to 'Abot Tuhod': Human-Scale FloodTech",
            slug: "human-scale-flood-telemetry-iot-postgis",
            excerpt:
                "Why millimeter weather advisories leave daily wage commuters stranded—and how pairing ESP32/LoRaWAN sensors with PostGIS enables actionable detour routing.",
            tags: ["Civic Tech", "IoT", "PostGIS", "DRR"],
            readingTimeMin: 7,
            status: "published",
            publishedAt: new Date("2026-11-28"),
        },
        {
            title: "AI as Co-Pilot, Not Auto-Pilot: Stress-Testing Prototypes for Bias",
            slug: "mitigating-bias-ai-rapid-prototyping",
            excerpt:
                "Highlights from my 'Build It: From Idea to Prototype with AI' workshop on countering synthetic empathy, algorithmic design exclusion, and automation bias.",
            tags: ["AI Ethics", "Design Thinking", "Prototyping"],
            readingTimeMin: 5,
            status: "published",
            publishedAt: new Date("2026-10-25"),
        },
        {
            title: "Building a Glassmorphic Portfolio & Custom CMS on Next.js and Neon",
            slug: "glassmorphic-portfolio-cms-nextjs-neon",
            excerpt:
                "Combining Tailwind CSS v4 semantic tokens, quirky folder-tab navigation, and Drizzle ORM on Neon PostgreSQL—all hosted on Vercel's Hobby tier.",
            tags: ["Next.js", "Tailwind v4", "Drizzle ORM", "Neon"],
            readingTimeMin: 5,
            status: "published",
            publishedAt: new Date("2026-12-25"),
        },
    ]);

    /* -------------------------------------------------------------------------- */
    /* 5. ENGAGEMENTS (SPEAKING, ADVOCACY & COMMUNITY)                            */
    /* -------------------------------------------------------------------------- */
    await db.insert(engagements).values([
        {
            title:
                "Children and Youth Statement — 3rd Asia-Pacific CRVS Ministerial Conference (MCCRVS)",
            organization: "UN ESCAP",
            role: "Youth Delegate & Ministerial Speaker",
            eventDate: "2025",
            location: "Asia-Pacific (UN ESCAP)",
            description:
                "Delivered the Children and Youth Statement during the Day 3 Ministerial Segment and co-presented a Joint Video Statement advocating for every child's right to legal identity and inclusive civil registration.",
            proofUrl: "https://www.youtube.com/live/-yDq9hGwIbY?si=K0MBt37BXnVeOvBj",
        },
        {
            title:
                "Build It: From Idea to Prototype with AI & Hands-On Prototype Development",
            organization: "Ideathon & Tech Community Workshop",
            role: "Workshop Speaker & Facilitator",
            eventDate: "Oct 2026",
            location: "Bicol Region",
            description:
                "Led a conceptual and hands-on AI prototyping session blending Design Thinking, rapid UI/code generation, and a live 'Bias Stress-Test' addressing algorithmic and automation bias.",
        },
        {
            title: "Bicol University - Movement for the Advancement of Youth-led Advocacy",
            organization: "BU MADYA",
            role: "Spearhead & Web Platform Architect",
            eventDate: "Ongoing",
            location: "Legazpi City, Albay",
            description:
                "Championed youth-led SDG advocacy across education, science & technology, heritage, and digital communications—organizing capacity-building sessions, hackathons, and developing BU MADYA Web.",
            proofUrl: "https://bu-madya.com",
        },
        {
            title: "Grassroots Youth Representation & Community Resilience Program",
            organization: "World Vision Philippines",
            role: "Youth Advocate (10+ Years)",
            eventDate: "2016 – 2026",
            location: "Albay / National",
            description:
                "Represented children and youth across local, regional, and national dialogues spanning Disaster Risk Reduction (DRR), child rights, digital safety, climate stewardship, and inclusive governance.",
            proofUrl:
                "https://www.wvi.org/newsroom/asia-pacific/children-and-youth-voices-echo-3rd-asia-pacific-crvs-ministerial-conference",
        },
        {
            title: "Regional Developer & Startup Ecosystem Collaborations",
            organization: "DEVCON Legazpi • BICOURSE • SILI DELI",
            role: "Community Collaborator & Civic Tech Builder",
            eventDate: "2025 – 2026",
            location: "Bicol Region",
            description:
                "Partnered with regional tech communities and startup enablers to empower young developers in building climate advocacy, DRR, and community-focused digital solutions.",
        },
    ]);

    /* -------------------------------------------------------------------------- */
    /* 6. ACHIEVEMENTS & MILESTONES                                               */
    /* -------------------------------------------------------------------------- */
    await db.insert(achievements).values([
        {
            title: "UN ESCAP 3rd MCCRVS Youth Statement Speaker (OneNews & WVI Featured)",
            issuer: "UN ESCAP / World Vision International",
            dateEarned: "2025",
            category: "International Advocacy",
            credentialUrl:
                "https://www.onenews.ph/articles/youth-ask-governments-to-respect-children-s-rights-to-legal-identity",
        },
        {
            title: "Bachelor of Science in Information Technology",
            issuer: "Bicol University",
            dateEarned: "2026",
            category: "Academic",
        },
        {
            title: "Co-Builder, BAHA FloodTech Startup Initiative",
            issuer: "The Gastos Committee (TGC) Systems Solutions",
            dateEarned: "2026",
            category: "Civic Tech Startup",
        },
        {
            title: "KISLAP App Production Web & Google Play Bundle Architecture",
            issuer: "RA 10173 DPA-Aligned Cross-Platform Release",
            dateEarned: "2026",
            category: "Software Release",
            credentialUrl: "https://kislap-app.vercel.app",
        },
        {
            title: "Barangay Information System (BIS) Policy Alignment Initiative",
            issuer: "Legazpi Smart City Roadmap (2026–2030)",
            dateEarned: "2026",
            category: "Civic Governance",
        },
    ]);

    await db.insert(features).values([
    {
        title: "Youth Ask Governments to Respect Children's Rights to Legal Identity",
        slug: "un-escap-mccrvs-press-feature",
        category: "press",
        publication: "OneNews / PhilStar & World Vision",
        publishedLabel: "2025",
        summary:
        "Regional media coverage highlighting the Children and Youth Statement delivered during the Day 3 Ministerial Segment of the 3rd Asia-Pacific CRVS Ministerial Conference (UN ESCAP).",
        highlights: [
        "Delivered the Children and Youth Statement during the Ministerial Segment",
        "Co-presented the regional Joint Video Statement on universal civil registration",
        "Featured by OneNews/PhilStar and World Vision International",
        ],
        externalUrl:
        "https://www.onenews.ph/articles/youth-ask-governments-to-respect-children-s-rights-to-legal-identity",
        externalLabel: "Read Article",
        accent: "goldenrod",
        mediaGallery: [
        // Example format — swap with your uploaded image URLs or /images/*.jpg in public/
        // {
        //   url: "/images/mccrvs-plenary.jpg",
        //   alt: "Delivering the Youth Statement at UN ESCAP",
        //   type: "image",
        //   contextTag: "Day 3 Plenary",
        //   caption: "Speaking on behalf of Asia-Pacific children and youth delegates on universal birth registration.",
        // },
        ],
        featured: true,
        sortOrder: 1,
        status: "published",
    },
    {
        title: "BAHA: Turning Street-Level Flood Telemetry into Human-Scale Foresight",
        slug: "baha-floodtech-spotlight",
        category: "spotlight",
        publication: "TGC Systems Solutions",
        publishedLabel: "2026",
        summary:
        "How our FloodTech team pairs ultrasonic IoT sensors, LoRaWAN gateways, and PostGIS routing to protect daily wage commuters in Naga City from sudden flood traps.",
        highlights: [
        "Translates raw cm depth into 'Abot Tuhod' visual passability tags",
        "Fixed-route safe detours tailored for jeepneys and trimobiles",
        "Designed for offline resilience during severe Bicol typhoons",
        ],
        accent: "purple",
        mediaGallery: [],
        featured: true,
        sortOrder: 2,
        status: "published",
    },
    {
        title: "Build It: From Idea to Prototype with AI & Ethical Bias Stress-Testing",
        slug: "build-it-ai-prototyping-talk",
        category: "talk",
        publication: "Tech Community & Ideathon Workshop",
        publishedLabel: "Oct 2026",
        summary:
        "Hands-on workshop guiding builders from prompt-driven ideation to interactive prototypes while stress-testing designs against synthetic empathy and automation bias.",
        highlights: [
        "Design Thinking integrated with rapid AI wireframing & code generation",
        "Live 'Bias Stress-Test' exercise using underrepresented user personas",
        "Practical guardrails for data privacy and prototype-to-MVP handoff",
        ],
        accent: "mint",
        mediaGallery: [],
        featured: true,
        sortOrder: 3,
        status: "published",
    },
    ]);

    console.log("Seed complete!");
    process.exit(0);
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});