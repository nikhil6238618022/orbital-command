/**
 * PORTFOLIO APPLICATION CONTROLLER
 * Hydrates verified content, drives real-time astrodynamics & propulsion calculators,
 * scroll-reveal animations, and interactive mission modal.
 */

(function () {
  const { profile, journey, showcase, physics, facilities } = PORTFOLIO_DATA;

  // 1. Hydrate Profile & Journey
  document.getElementById("brandName").textContent = profile.brand;
  document.getElementById("footerBrand").textContent = profile.brand;
  document.getElementById("statusText").textContent = profile.status;
  document.getElementById("heroTitle").textContent = profile.heroTitle;
  document.getElementById("heroSubtitle").textContent = profile.heroSubtitle;

  document.getElementById("journeyTop").textContent = journey.headingTop;
  document.getElementById("journeyBottom").textContent = journey.headingBottom;
  document.getElementById("journeyLead").textContent = journey.lead;
  document.getElementById("journeySublead").textContent = journey.sublead;
  document.getElementById("cardTitle").textContent = journey.cardTitle;
  document.getElementById("cardSub").textContent = journey.cardSub;
  document.getElementById("cardBody").textContent = journey.cardBody;

  const contactEmail = document.getElementById("contactEmail");
  contactEmail.textContent = profile.email;
  contactEmail.href = `mailto:${profile.email}`;

  // 2. Render Reference Missions (Interactive -> opens Modal)
  const worksGrid = document.getElementById("worksGrid");
  worksGrid.innerHTML = showcase
    .map(
      (item, idx) => `
      <article class="work-card scroll-reveal" data-work-index="${idx}" tabindex="0" role="button" aria-label="Inspect ${item.title}" style="transition-delay: ${idx * 100}ms">
        <div class="work-img-wrap">
          <img src="${item.image}" alt="${item.title}" class="work-img" loading="lazy" />
        </div>
        <div class="work-body">
          <div class="work-meta">
            <span>${item.tag}</span>
            <span>${item.year}</span>
          </div>
          <h3 class="work-title">${item.title}</h3>
          <p class="work-metric">${item.metric}</p>
          <p class="work-summary">${item.summary}</p>
          <div class="work-footer-row">
            <div class="work-tags">
              ${item.stack.map((t) => `<span class="work-tag">${t}</span>`).join("")}
            </div>
            <span class="inspect-hint">View Brief →</span>
          </div>
        </div>
      </article>`
    )
    .join("");

  // Interactive Mission Modal
  const modal = document.getElementById("missionModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");

  function openMissionModal(item) {
    document.getElementById("modalImg").src = item.image;
    document.getElementById("modalImg").alt = item.title;
    document.getElementById("modalTag").textContent = item.tag;
    document.getElementById("modalYear").textContent = item.year;
    document.getElementById("modalTitle").textContent = item.title;
    document.getElementById("modalMetric").textContent = item.metric;
    document.getElementById("modalSummary").textContent = item.summary;
    document.getElementById("modalDetails").innerHTML = (item.details || [])
      .map((d) => `<li>${d}</li>`)
      .join("");
    document.getElementById("modalStack").innerHTML = item.stack
      .map((t) => `<span class="work-tag">${t}</span>`)
      .join("");
    modal.hidden = false;
  }

  function closeMissionModal() {
    modal.hidden = true;
  }

  worksGrid.querySelectorAll("[data-work-index]").forEach((card) => {
    const idx = Number(card.getAttribute("data-work-index"));
    card.addEventListener("click", () => openMissionModal(showcase[idx]));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMissionModal(showcase[idx]);
      }
    });
  });

  modalCloseBtn.addEventListener("click", closeMissionModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeMissionModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeMissionModal();
  });

  // 3. REAL ORBITAL MECHANICS CALCULATOR (Vis-Viva)
  const hpInput = document.getElementById("hpInput");
  const haInput = document.getElementById("haInput");
  const orbitResults = document.getElementById("orbitResults");
  const orbitPresetsEl = document.getElementById("orbitPresets");

  orbitPresetsEl.innerHTML = physics.orbitPresets
    .map(
      (p, idx) =>
        `<button type="button" class="preset-btn ${idx === 0 ? "active" : ""}" data-hp="${p.hp}" data-ha="${p.ha}">${p.label}</button>`
    )
    .join("");

  function computeOrbit() {
    const mu = physics.earthMu;
    const Re = physics.earthRadiusKm;
    const hp = Math.max(120, Number(hpInput.value) || 420);
    const ha = Math.max(hp, Number(haInput.value) || hp);

    const rp = Re + hp;
    const ra = Re + ha;
    const a = (rp + ra) / 2;
    const e = (ra - rp) / (ra + rp);

    // Vis-Viva: v = sqrt(mu * (2/r - 1/a))
    const vp = Math.sqrt(mu * (2 / rp - 1 / a));
    const va = Math.sqrt(mu * (2 / ra - 1 / a));

    // Orbital period: T = 2 * pi * sqrt(a^3 / mu)
    const periodMin = (2 * Math.PI * Math.sqrt(Math.pow(a, 3) / mu)) / 60;
    const periodStr =
      periodMin >= 180 ? `${(periodMin / 60).toFixed(2)} hrs` : `${periodMin.toFixed(1)} min`;

    // Hohmann transfer delta-v from 200 km circular parking orbit
    const r0 = Re + 200;
    const v0 = Math.sqrt(mu / r0);
    const aTrans = (r0 + ra) / 2;
    const dv1 = Math.abs(Math.sqrt(mu * (2 / r0 - 1 / aTrans)) - v0);
    const vFinal = Math.sqrt(mu * (2 / ra - 1 / a));
    const dv2 = Math.abs(vFinal - Math.sqrt(mu * (2 / ra - 1 / aTrans)));
    const totalDv = dv1 + dv2;

    orbitResults.innerHTML = `
      <div>
        <div class="calc-stat-label">Perigee Velocity</div>
        <div class="calc-stat-val">${vp.toFixed(2)} km/s</div>
      </div>
      <div>
        <div class="calc-stat-label">Apogee Velocity</div>
        <div class="calc-stat-val">${va.toFixed(2)} km/s</div>
      </div>
      <div>
        <div class="calc-stat-label">Orbital Period</div>
        <div class="calc-stat-val">${periodStr}</div>
      </div>
      <div>
        <div class="calc-stat-label">Eccentricity / Δv (from 200 km)</div>
        <div class="calc-stat-val">${e.toFixed(3)} · ${totalDv.toFixed(2)} km/s</div>
      </div>
    `;
  }

  orbitPresetsEl.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      orbitPresetsEl.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      hpInput.value = btn.getAttribute("data-hp");
      haInput.value = btn.getAttribute("data-ha");
      computeOrbit();
    });
  });

  hpInput.addEventListener("input", computeOrbit);
  haInput.addEventListener("input", computeOrbit);
  computeOrbit();

  // 4. REAL TSIOLKOVSKY ROCKET EQUATION CALCULATOR
  const engineSelect = document.getElementById("engineSelect");
  const dryMassInput = document.getElementById("dryMassInput");
  const propMassInput = document.getElementById("propMassInput");
  const rocketResults = document.getElementById("rocketResults");

  engineSelect.innerHTML = physics.engines
    .map((eng) => `<option value="${eng.isp}">${eng.name} — ${eng.isp} s</option>`)
    .join("");

  function computeRocket() {
    const isp = Number(engineSelect.value) || 442;
    const rawDry = Number(dryMassInput.value);
    const mDry = Number.isFinite(rawDry) && rawDry >= 10 ? rawDry : 4500;
    const rawProp = Number(propMassInput.value);
    const mProp = Number.isFinite(rawProp) && rawProp >= 0 ? rawProp : 28000;
    const m0 = mDry + mProp;
    const ve = isp * physics.g0; // m/s
    const massRatio = m0 / mDry;
    const dvKmS = (ve * Math.log(massRatio)) / 1000;
    const propFrac = (mProp / m0) * 100;

    rocketResults.innerHTML = `
      <div>
        <div class="calc-stat-label">Stage Δv</div>
        <div class="calc-stat-val">${dvKmS.toFixed(2)} km/s</div>
      </div>
      <div>
        <div class="calc-stat-label">Exhaust Velocity (ve)</div>
        <div class="calc-stat-val">${(ve / 1000).toFixed(2)} km/s</div>
      </div>
      <div>
        <div class="calc-stat-label">Mass Ratio (m₀ / mf)</div>
        <div class="calc-stat-val">${massRatio.toFixed(2)}×</div>
      </div>
      <div>
        <div class="calc-stat-label">Propellant Mass Fraction</div>
        <div class="calc-stat-val">${propFrac.toFixed(1)}%</div>
      </div>
    `;
  }

  engineSelect.addEventListener("change", computeRocket);
  dryMassInput.addEventListener("input", computeRocket);
  propMassInput.addEventListener("input", computeRocket);
  computeRocket();

  // 4B. REAL LAUNCH AZIMUTH & ROTATION ASSIST (ISRO SDSC / NASA KSC)
  const launchSiteSelect = document.getElementById("launchSiteSelect");
  const inclinationInput = document.getElementById("inclinationInput");
  const azimuthResults = document.getElementById("azimuthResults");

  launchSiteSelect.innerHTML = physics.launchSites
    .map((s) => `<option value="${s.lat}">${s.name}</option>`)
    .join("");

  function computeAzimuth() {
    const latDeg = Number(launchSiteSelect.value) || 13.7199;
    const incDeg = Math.min(180, Math.max(0, Number(inclinationInput.value) || 0));
    const phi = (latDeg * Math.PI) / 180;
    const inc = (incDeg * Math.PI) / 180;

    const sinBeta = Math.cos(inc) / Math.cos(phi);
    const localRot = 465.101 * Math.cos(phi); // m/s eastward at pad latitude

    if (Math.abs(sinBeta) > 1) {
      const minInc = Math.abs(latDeg).toFixed(2);
      azimuthResults.innerHTML = `
        <div>
          <div class="calc-stat-label">Inertial Launch Azimuth</div>
          <div class="calc-stat-val">Dogleg Burn Req.</div>
        </div>
        <div>
          <div class="calc-stat-label">Min Direct Inclination</div>
          <div class="calc-stat-val">${minInc}°</div>
        </div>
        <div>
          <div class="calc-stat-label">Pad Surface Velocity</div>
          <div class="calc-stat-val">${localRot.toFixed(1)} m/s</div>
        </div>
        <div>
          <div class="calc-stat-label">Direct Insertion Status</div>
          <div class="calc-stat-val">i &lt; |φ| Plane Change</div>
        </div>
      `;
      return;
    }

    const betaRad = Math.asin(sinBeta);
    const betaDeg = (betaRad * 180) / Math.PI;
    const azimuthNorth = betaDeg >= 0 ? betaDeg : 360 + betaDeg;
    const rotAssist = localRot * Math.sin(betaRad);
    const dirLabel = incDeg > 90 ? "Retrograde" : Math.abs(incDeg - Math.abs(latDeg)) < 0.2 ? "Due East" : "Prograde";

    azimuthResults.innerHTML = `
      <div>
        <div class="calc-stat-label">Inertial Launch Azimuth</div>
        <div class="calc-stat-val">${azimuthNorth.toFixed(2)}° E of N</div>
      </div>
      <div>
        <div class="calc-stat-label">Earth Rotation Δv Assist</div>
        <div class="calc-stat-val">+${rotAssist.toFixed(1)} m/s</div>
      </div>
      <div>
        <div class="calc-stat-label">Min Direct Inclination</div>
        <div class="calc-stat-val">${Math.abs(latDeg).toFixed(2)}°</div>
      </div>
      <div>
        <div class="calc-stat-label">Orbit Regime</div>
        <div class="calc-stat-val">${dirLabel}</div>
      </div>
    `;
  }

  launchSiteSelect.addEventListener("change", computeAzimuth);
  inclinationInput.addEventListener("input", computeAzimuth);
  computeAzimuth();

  // 4C. REAL DEEP-SPACE SIGNAL LATENCY & RF PATH LOSS (IDSN / DSN)
  const dsTargetSelect = document.getElementById("dsTargetSelect");
  const rfBandSelect = document.getElementById("rfBandSelect");
  const linkResults = document.getElementById("linkResults");

  dsTargetSelect.innerHTML = physics.deepSpaceTargets
    .map((t, idx) => `<option value="${t.distKm}" ${idx === 2 ? "selected" : ""}>${t.name}</option>`)
    .join("");

  rfBandSelect.innerHTML = physics.rfBands
    .map((b, idx) => `<option value="${b.freqGHz}" ${idx === 1 ? "selected" : ""}>${b.name}</option>`)
    .join("");

  function formatLightTime(sec) {
    if (sec < 1) return `${(sec * 1000).toFixed(1)} ms`;
    if (sec < 120) return `${sec.toFixed(2)} s`;
    return `${(sec / 60).toFixed(2)} min`;
  }

  function computeLink() {
    const distKm = Number(dsTargetSelect.value) || 384400;
    const freqGHz = Number(rfBandSelect.value) || 8.4;
    const cKmS = 299792.458;

    const oneWaySec = distKm / cKmS;
    const roundTripSec = oneWaySec * 2;
    const fsplDb = 20 * Math.log10(distKm) + 20 * Math.log10(freqGHz) + 92.45;
    const au = distKm / 149597870.7;

    linkResults.innerHTML = `
      <div>
        <div class="calc-stat-label">One-Way Light Time</div>
        <div class="calc-stat-val">${formatLightTime(oneWaySec)}</div>
      </div>
      <div>
        <div class="calc-stat-label">Round-Trip Latency</div>
        <div class="calc-stat-val">${formatLightTime(roundTripSec)}</div>
      </div>
      <div>
        <div class="calc-stat-label">Free-Space Path Loss</div>
        <div class="calc-stat-val">${fsplDb.toFixed(1)} dB</div>
      </div>
      <div>
        <div class="calc-stat-label">Range (AU)</div>
        <div class="calc-stat-val">${au < 0.01 ? distKm.toLocaleString() + " km" : au.toFixed(3) + " AU"}</div>
      </div>
    `;
  }

  dsTargetSelect.addEventListener("change", computeLink);
  rfBandSelect.addEventListener("change", computeLink);
  computeLink();

  // 4D. ATMOSPHERIC RE-ENTRY & HEATING (GAGANYAAN / ORION)
  const reentryPresetSelect = document.getElementById("reentryPresetSelect");
  const reentryVelInput = document.getElementById("reentryVelInput");
  const reentryDiamInput = document.getElementById("reentryDiamInput");
  const reentryResults = document.getElementById("reentryResults");

  reentryPresetSelect.innerHTML = physics.reentryPresets
    .map((p, idx) => `<option value="${idx}">${p.name}</option>`)
    .join("");

  function computeReentry() {
    const preset = physics.reentryPresets[Number(reentryPresetSelect.value) || 0];
    const vKmS = Math.max(1, Number(reentryVelInput.value) || preset.velKmS);
    const diamM = Math.max(0.5, Number(reentryDiamInput.value) || preset.diamM);
    const massKg = preset.massKg;
    const cd = 1.2; // Blunt capsule hypersonic Cd
    const area = Math.PI * Math.pow(diamM / 2, 2);
    const beta = massKg / (cd * area);
    const vMS = vKmS * 1000;
    const specEnergyMJ = (0.5 * vMS * vMS) / 1e6;

    // Sutton-Graves convective peak heat flux estimate (W/cm^2)
    const rhoPeak = 3.8e-4;
    const rn = 0.6 * diamM;
    const kEarth = 1.7415e-4;
    const qPeakWCm2 = (kEarth * Math.sqrt(rhoPeak / rn) * Math.pow(vMS, 3)) / 1e4;
    const regime = vKmS >= 10.0 ? "Lunar Return (Ablative)" : "LEO Return";

    reentryResults.innerHTML = `
      <div>
        <div class="calc-stat-label">Ballistic Coefficient (β)</div>
        <div class="calc-stat-val">${beta.toFixed(0)} kg/m²</div>
      </div>
      <div>
        <div class="calc-stat-label">Peak Convective Flux</div>
        <div class="calc-stat-val">${qPeakWCm2.toFixed(0)} W/cm²</div>
      </div>
      <div>
        <div class="calc-stat-label">Specific Kinetic Energy</div>
        <div class="calc-stat-val">${specEnergyMJ.toFixed(1)} MJ/kg</div>
      </div>
      <div>
        <div class="calc-stat-label">Thermal Regime</div>
        <div class="calc-stat-val">${regime}</div>
      </div>
    `;
  }

  reentryPresetSelect.addEventListener("change", () => {
    const p = physics.reentryPresets[Number(reentryPresetSelect.value) || 0];
    reentryVelInput.value = p.velKmS;
    reentryDiamInput.value = p.diamM;
    computeReentry();
  });
  reentryVelInput.addEventListener("input", computeReentry);
  reentryDiamInput.addEventListener("input", computeReentry);
  computeReentry();

  // 4E. SOLAR ARRAY & ECLIPSE BATTERY SIZING
  const solarAltInput = document.getElementById("solarAltInput");
  const solarLoadInput = document.getElementById("solarLoadInput");
  const solarEffInput = document.getElementById("solarEffInput");
  const solarResults = document.getElementById("solarResults");

  function computeSolar() {
    const altKm = Math.max(160, Number(solarAltInput.value) || 550);
    const loadW = Math.max(10, Number(solarLoadInput.value) || 1200);
    const eff = Math.min(50, Math.max(5, Number(solarEffInput.value) || 30)) / 100;

    const a = physics.earthRadiusKm + altKm;
    const periodMin = (2 * Math.PI * Math.sqrt(Math.pow(a, 3) / physics.earthMu)) / 60;
    const eclipseAngle = 2 * Math.asin(physics.earthRadiusKm / a);
    const eclipseMin = periodMin * (eclipseAngle / (2 * Math.PI));
    const sunMin = Math.max(1, periodMin - eclipseMin);
    const sunlitPct = (sunMin / periodMin) * 100;

    const arrayPowerW = (loadW * (sunMin + eclipseMin / 0.85)) / sunMin;
    const arrayAreaM2 = arrayPowerW / (1361 * eff * 0.85);
    const batteryWh = (loadW * (eclipseMin / 60)) / 0.8;

    solarResults.innerHTML = `
      <div>
        <div class="calc-stat-label">Max Eclipse / Orbit</div>
        <div class="calc-stat-val">${eclipseMin.toFixed(1)} min (${sunlitPct.toFixed(0)}% sun)</div>
      </div>
      <div>
        <div class="calc-stat-label">Required Array Power</div>
        <div class="calc-stat-val">${(arrayPowerW / 1000).toFixed(2)} kW</div>
      </div>
      <div>
        <div class="calc-stat-label">Solar Array Area</div>
        <div class="calc-stat-val">${arrayAreaM2.toFixed(2)} m²</div>
      </div>
      <div>
        <div class="calc-stat-label">Battery Sizing (80% DoD)</div>
        <div class="calc-stat-val">${batteryWh.toFixed(0)} Wh</div>
      </div>
    `;
  }

  solarAltInput.addEventListener("input", computeSolar);
  solarLoadInput.addEventListener("input", computeSolar);
  solarEffInput.addEventListener("input", computeSolar);
  computeSolar();

  // 4F. SPACE RADIATION & SHIELDING
  const radEnvSelect = document.getElementById("radEnvSelect");
  const radDaysInput = document.getElementById("radDaysInput");
  const radShieldInput = document.getElementById("radShieldInput");
  const radResults = document.getElementById("radResults");

  radEnvSelect.innerHTML = physics.radiationEnvs
    .map((env, idx) => `<option value="${idx}">${env.name}</option>`)
    .join("");

  function computeRadiation() {
    const env = physics.radiationEnvs[Number(radEnvSelect.value) || 0];
    const days = Math.max(1, Number(radDaysInput.value) || 180);
    const shieldMm = Math.max(0.5, Number(radShieldInput.value) || 5);

    const atten = Math.exp(-0.085 * (shieldMm - 5));
    const dailyMSv = env.baseMSvDay * atten;
    const totalMSv = dailyMSv * days;
    const careerPct = (totalMSv / 600) * 100;

    radResults.innerHTML = `
      <div>
        <div class="calc-stat-label">Daily Dose Rate</div>
        <div class="calc-stat-val">${dailyMSv.toFixed(2)} mSv/day</div>
      </div>
      <div>
        <div class="calc-stat-label">Total Mission Dose</div>
        <div class="calc-stat-val">${totalMSv.toFixed(1)} mSv</div>
      </div>
      <div>
        <div class="calc-stat-label">NASA 600 mSv Limit</div>
        <div class="calc-stat-val">${careerPct.toFixed(1)}%</div>
      </div>
      <div>
        <div class="calc-stat-label">Avionics Grade</div>
        <div class="calc-stat-val">${env.grade}</div>
      </div>
    `;
  }

  radEnvSelect.addEventListener("change", computeRadiation);
  radDaysInput.addEventListener("input", computeRadiation);
  radShieldInput.addEventListener("input", computeRadiation);
  computeRadiation();

  // 4G. CCSDS GROUND PASS DOWNLINK PLANNER
  const ccsdsCodeSelect = document.getElementById("ccsdsCodeSelect");
  const ccsdsRateInput = document.getElementById("ccsdsRateInput");
  const ccsdsPassMinInput = document.getElementById("ccsdsPassMinInput");
  const ccsdsResults = document.getElementById("ccsdsResults");

  ccsdsCodeSelect.innerHTML = physics.ccsdsRates
    .map((r) => `<option value="${r.eff}">${r.name}</option>`)
    .join("");

  function computeCcsds() {
    const eff = Number(ccsdsCodeSelect.value) || 0.875;
    const rawMbps = Math.max(0.01, Number(ccsdsRateInput.value) || 105);
    const passMin = Math.max(1, Number(ccsdsPassMinInput.value) || 12);

    const netMbps = rawMbps * eff;
    const passGB = (netMbps * passMin * 60) / 8000;
    const dailyGB = passGB * 3;
    const framesPerSec = (netMbps * 1e6) / (1115 * 8); // CCSDS TM frame ~1115 bytes

    ccsdsResults.innerHTML = `
      <div>
        <div class="calc-stat-label">Net Science Bitrate</div>
        <div class="calc-stat-val">${netMbps.toFixed(1)} Mbps</div>
      </div>
      <div>
        <div class="calc-stat-label">Data Volume / Pass</div>
        <div class="calc-stat-val">${passGB >= 1 ? passGB.toFixed(2) + " GB" : (passGB * 1000).toFixed(0) + " MB"}</div>
      </div>
      <div>
        <div class="calc-stat-label">Daily (3 Passes)</div>
        <div class="calc-stat-val">${dailyGB.toFixed(2)} GB/day</div>
      </div>
      <div>
        <div class="calc-stat-label">CCSDS Frames / Sec</div>
        <div class="calc-stat-val">${Math.round(framesPerSec).toLocaleString()} fps</div>
      </div>
    `;
  }

  ccsdsCodeSelect.addEventListener("change", computeCcsds);
  ccsdsRateInput.addEventListener("input", computeCcsds);
  ccsdsPassMinInput.addEventListener("input", computeCcsds);
  computeCcsds();

  // 5. Render ISRO & NASA Facilities Directory
  document.getElementById("facilitiesGrid").innerHTML = facilities
    .map(
      (f) => `
      <div class="facility-box">
        <div class="facility-top">
          <span class="facility-code">${f.code}</span>
          <span class="agency-pill ${f.agency.toLowerCase()}">${f.agency}</span>
        </div>
        <div class="facility-name">${f.name}</div>
        <div class="facility-role">${f.role}</div>
      </div>`
    )
    .join("");

  // 6. Copy Email Button
  const copyBtn = document.getElementById("copyEmailBtn");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = "Copy Email";
      }, 2000);
    } catch {
      copyBtn.textContent = profile.email;
    }
  });

  // 7. Contact Form
  const form = document.getElementById("appointForm");
  const formNote = document.getElementById("formNote");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const lead = document.getElementById("leadName").value.trim();
    const facility = document.getElementById("facilitySelect").value;
    const role = document.getElementById("roleTitle").value.trim();
    const msg = document.getElementById("briefMsg").value.trim();

    const subject = encodeURIComponent(`${facility} — ${role}`);
    const body = encodeURIComponent(`From: ${lead}\nFacility: ${facility}\nRole: ${role}\n\n${msg}`);
    formNote.textContent = `Opening your mail client for ${facility}...`;
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  });

  // 8. Scroll Reveal Observer
  const revealEls = document.querySelectorAll(".scroll-reveal");
  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 9. Active Floating Bottom Pill Nav + Top Launch Bar + Scroll Parallax
  const sections = document.querySelectorAll("main > section[id]");
  const pillLinks = document.querySelectorAll(".pill-link");
  const parallaxEls = document.querySelectorAll(".scroll-parallax");
  const launchBar = document.getElementById("launchBar");
  const heroContent = document.querySelector(".hero-content");

  function onScroll() {
    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (launchBar) {
      launchBar.style.width = `${Math.min(100, Math.max(0, (scrollY / maxScroll) * 100))}%`;
    }

    if (heroContent) {
      const heroProgress = Math.min(1, scrollY / 520);
      heroContent.style.transform = `translate3d(0, ${-heroProgress * 64}px, 0) scale(${1 + heroProgress * 0.04})`;
      heroContent.style.opacity = `${Math.max(0, 1 - heroProgress * 1.15)}`;
    }

    const mid = scrollY + window.innerHeight * 0.45;

    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (mid >= top && mid < top + height) {
        const id = sec.getAttribute("id");
        pillLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("data-section") === id);
        });
      }
    });

    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.getAttribute("data-speed") || "0");
      const rect = el.getBoundingClientRect();
      const offset = (rect.top - window.innerHeight * 0.5) * speed;
      el.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
