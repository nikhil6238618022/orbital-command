/**
 * PORTFOLIO DATA — NIKHIL KRISHNAN U
 * Only verified personal details and factually accurate public ISRO & NASA mission references.
 * Add your own real GitHub/LinkedIn URLs or personal projects below when ready.
 */

const PORTFOLIO_DATA = {
  profile: {
    brand: "NIKHIL KRISHNAN U",
    status: "AVAILABLE",
    heroTitle: "ENGINEERING FOR SPACEFLIGHT",
    heroSubtitle:
      "Portfolio of Nikhil Krishnan U. Explore ISRO and NASA reference missions, run live orbital and propulsion calculations in the Flight Lab, or connect directly.",
    email: "mr.nikhilkrishnan@gmail.com"
  },

  journey: {
    headingTop: "THE PHYSICS",
    headingBottom: "BEHIND THE JOURNEY",
    lead: "Every orbit is governed by math.",
    sublead: "From Sriharikota to Pasadena, precision turns equations into flight.",
    cardTitle: "REAL-TIME ASTRODYNAMICS",
    cardSub: "Orbital, propulsion, re-entry & link solvers.",
    cardBody:
      "Live engineering calculators built on exact Earth gravitational parameters, Sutton-Graves aerothermal correlations, and real ISRO / NASA propulsion and link-budget constants."
  },

  // Factually accurate public ISRO & NASA reference missions
  showcase: [
    {
      id: "chandrayaan",
      tag: "ISRO • Lunar South Pole",
      year: "2023",
      title: "Chandrayaan-3 Powered Descent",
      metric: "69.37° S • Soft Landing Achieved",
      summary:
        "Autonomous hazard detection and avoidance during powered descent near the lunar south pole, executed via closed-loop throttling of four 800 N engines.",
      details: [
        "Launched on LVM3-M4 from Satish Dhawan Space Centre (SDSC), Sriharikota.",
        "Laser Doppler Velocimeter & Hazard Detection Camera guided autonomous touchdown.",
        "Made India the first nation to soft-land near the lunar south pole."
      ],
      image: "assets/lunar-lander-3d.jpg",
      stack: ["LVM3", "GNC", "LDV", "Autonomous Landing"]
    },
    {
      id: "artemis-iss",
      tag: "NASA • Deep Space & LEO",
      year: "2022–Present",
      title: "Artemis & Orbital Flight",
      metric: "400–420 km LEO / Cislunar",
      summary:
        "Human-rated orbital rendezvous and deep-space cislunar navigation architectures built around CCSDS telemetry and fault-tolerant avionics.",
      details: [
        "ISS maintains ~420 km mean altitude at ~7.66 km/s orbital velocity.",
        "Artemis I Orion completed a 25.5-day distant retrograde lunar orbit mission.",
        "CCSDS space packet protocols standardize deep-space telemetry across DSN & IDSN."
      ],
      image: "assets/earth-orbit-3d.jpg",
      stack: ["CCSDS", "Cislunar", "GNC", "Telemetry"]
    },
    {
      id: "cryo-stages",
      tag: "ISRO CE-20 & NASA RS-25",
      year: "Cryogenic",
      title: "Cryogenic Propulsion",
      metric: "Isp 442 s (CE-20) / 452 s (RS-25)",
      summary:
        "Liquid Hydrogen / Liquid Oxygen (LH2/LOX) staged-combustion and gas-generator cycles delivering the highest chemical specific impulse for upper stages.",
      details: [
        "ISRO CE-20 powers the C25 cryogenic upper stage of LVM3 (~200 kN vacuum thrust).",
        "NASA RS-25 powers the SLS core stage with ~2,279 kN vacuum thrust per engine.",
        "High Isp directly reduces propellant mass fraction under the Tsiolkovsky equation."
      ],
      image: "assets/cryo-engine-3d.jpg",
      stack: ["LH2 / LOX", "CE-20", "RS-25", "Thermodynamics"]
    }
  ],

  // Real physical constants & engine presets for the interactive Engineering Lab
  physics: {
    earthMu: 398600.4418, // km^3 / s^2
    earthRadiusKm: 6371.0, // km
    g0: 9.80665, // m / s^2
    orbitPresets: [
      { label: "ISS (420 km Circular)", hp: 420, ha: 420 },
      { label: "GTO (200 × 35,786 km)", hp: 200, ha: 35786 },
      { label: "Lunar Transfer (185 × 384,400 km)", hp: 185, ha: 384400 }
    ],
    engines: [
      { name: "ISRO CE-20 (LH2/LOX Cryogenic)", isp: 442 },
      { name: "ISRO Vikas (N2O4/UDMH)", isp: 295 },
      { name: "NASA RS-25 (LH2/LOX Vacuum)", isp: 452 },
      { name: "Methane/LOX (Methalox Vacuum)", isp: 355 }
    ],
    launchSites: [
      { name: "ISRO — SDSC Sriharikota (13.72° N)", lat: 13.7199 },
      { name: "ISRO — Kulasekharapatnam (8.37° N)", lat: 8.3667 },
      { name: "NASA — KSC Pad 39A, Florida (28.61° N)", lat: 28.6084 },
      { name: "ESA — Kourou Spaceport (5.24° N)", lat: 5.236 }
    ],
    deepSpaceTargets: [
      { name: "LEO — ISS / Gaganyaan (420 km)", distKm: 420 },
      { name: "GEO — Communication Belt (35,786 km)", distKm: 35786 },
      { name: "Moon — Chandrayaan-3 / Artemis (384,400 km)", distKm: 384400 },
      { name: "Sun-Earth L1 — Aditya-L1 (1,500,000 km)", distKm: 1500000 },
      { name: "Mars — Closest Approach (54,600,000 km)", distKm: 54600000 },
      { name: "Mars — Solar Conjunction (401,000,000 km)", distKm: 401000000 }
    ],
    rfBands: [
      { name: "S-Band (2.25 GHz)", freqGHz: 2.25 },
      { name: "X-Band (8.40 GHz)", freqGHz: 8.4 },
      { name: "Ka-Band (32.0 GHz)", freqGHz: 32.0 }
    ],
    reentryPresets: [
      { name: "ISRO Gaganyaan / LEO Crew Return (7.8 km/s)", velKmS: 7.8, massKg: 5300, diamM: 3.5 },
      { name: "NASA Orion / Lunar Return (11.1 km/s)", velKmS: 11.1, massKg: 10400, diamM: 5.0 },
      { name: "Mars Direct Entry (5.9 km/s)", velKmS: 5.9, massKg: 3200, diamM: 4.5 }
    ],
    radiationEnvs: [
      { name: "LEO — ISS / Gaganyaan (400 km, 51.6°)", baseMSvDay: 0.65, grade: "Rad-Tolerant / COTS + TMR" },
      { name: "Sun-Synchronous Polar (700 km, 98°)", baseMSvDay: 1.45, grade: "Rad-Tolerant + EDAC" },
      { name: "Cislunar / Artemis Deep Space", baseMSvDay: 2.1, grade: "Rad-Hardened (RHBD)" },
      { name: "Van Allen Belt Transit (MEO)", baseMSvDay: 18.0, grade: "Heavy Rad-Hard + Spot Shield" }
    ],
    ccsdsRates: [
      { name: "LDPC 7/8 + Reed-Solomon (0.875)", eff: 0.875 },
      { name: "Turbo 1/2 Deep-Space (0.500)", eff: 0.5 },
      { name: "Convolutional 1/3 (0.333)", eff: 0.333 },
      { name: "Uncoded Raw Frame (1.000)", eff: 1.0 }
    ]
  },

  facilities: [
    { agency: "ISRO", code: "VSSC", name: "Vikram Sarabhai Space Centre", role: "Thiruvananthapuram — Launch Vehicles & GNC" },
    { agency: "ISRO", code: "URSC", name: "U R Rao Satellite Centre", role: "Bengaluru — Spacecraft Design & Avionics" },
    { agency: "ISRO", code: "SDSC", name: "Satish Dhawan Space Centre", role: "Sriharikota — Launch Operations & Telemetry" },
    { agency: "ISRO", code: "SAC", name: "Space Applications Centre", role: "Ahmedabad — Payloads & Optical Systems" },
    { agency: "NASA", code: "JPL", name: "Jet Propulsion Laboratory", role: "Pasadena — Deep Space & Autonomous Rovers" },
    { agency: "NASA", code: "JSC", name: "Johnson Space Center", role: "Houston — Human Spaceflight & Mission Control" },
    { agency: "NASA", code: "KSC", name: "Kennedy Space Center", role: "Florida — Launch Complex & Ground Systems" },
    { agency: "NASA", code: "ARC", name: "Ames Research Center", role: "California — Entry Physics & Intelligent Systems" }
  ]
};
