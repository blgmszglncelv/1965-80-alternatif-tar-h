/* ============================================================================
   CHP: Alternatif Bir Tarih (1965–1980) — Oyun Motoru & Arayüz
   ============================================================================ */

(function () {
  "use strict";

  const D = window.CHP_DATA;
  const V = window.CHP_VISUALS || null;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const round1 = (v) => Math.round(v * 10) / 10;
  const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

  function partyLogo(key) {
    return V && V.LOGOS && V.LOGOS[key] ? V.LOGOS[key] : "";
  }

  function renderPortraitHtml(leaderId, large) {
    if (!V || !V.PORTRAITS) return "";
    const cls = large ? "portrait-img lg" : "portrait-img";
    if (leaderId === "inonu_ecevit") {
      return `<div class="portrait-stack">
        <img class="${cls}" src="${V.PORTRAITS.inonu}" alt="İsmet İnönü" />
        <img class="${cls} duo-second" src="${V.PORTRAITS.ecevit}" alt="Bülent Ecevit" />
      </div>`;
    }
    const src = V.PORTRAITS[leaderId] || V.PORTRAITS.ecevit;
    const alt = D.LEADERS[leaderId] ? D.LEADERS[leaderId].name : "Lider";
    return `<div class="portrait-stack"><img class="${cls}" src="${src}" alt="${alt}" /></div>`;
  }

  function renderEventBannerHtml(bannerKey, customCap) {
    if (!V || !V.getEventBanner) return "";
    const b = V.getEventBanner(bannerKey);
    if (!b) return "";
    return `
      <figure class="event-banner-wrap">
        <img class="event-banner-img" src="${b.img}" alt="${customCap || b.cap}" />
        <figcaption class="event-banner-cap">
          <span>${customCap || b.cap}</span>
          <span>1965–1980 Arşivi</span>
        </figcaption>
      </figure>
    `;
  }

  function getActiveTimeline(s) {
    return D.getTimeline(s || state);
  }

  function getMaxTurns(s) {
    return getActiveTimeline(s).length;
  }

  function formatTurnDate(turn, s) {
    const tl = getActiveTimeline(s);
    const idx = clamp(turn, 0, tl.length - 1);
    return tl[idx] ? tl[idx].date : "12 Eylül 1980";
  }

  function getTurnYear(turn, s) {
    const m = formatTurnDate(turn, s).match(/\d{4}/);
    return m ? parseInt(m[0], 10) : 1965;
  }

  function computeBirlik(s) {
    const ecevit = s.factions && s.factions.sol ? s.factions.sol.loyalty : 50;
    const gelenek = s.factions && s.factions.merkez ? s.factions.merkez.loyalty : 50;
    const sol = s.factions && s.factions.genclik ? s.factions.genclik.loyalty : 50;
    const enAz = Math.min(ecevit, gelenek, sol);
    return clamp(Math.round(100 - Math.abs(ecevit - gelenek) / 2 - Math.max(0, 40 - enAz)), 0, 100);
  }

  function getPartiIciKriz(s) {
    const birlik = computeBirlik(s);
    const gelenek = s.factions && s.factions.merkez ? s.factions.merkez.loyalty : 50;
    const sol = s.factions && s.factions.genclik ? s.factions.genclik.loyalty : 50;
    const orgut = typeof s.orgut === "number" ? s.orgut : 55;
    if (birlik < 35) return "Olağanüstü kurultay için imza toplanıyor!";
    if (gelenek < 20) return "Gelenekçiler kopmanın eşiğinde.";
    if (sol < 20) return "Sol kanat ve gençlik partiden uzaklaşıyor.";
    if (orgut < 25) return "İl örgütleri çalışmayı bıraktı.";
    return null;
  }

  function isCoupTriggered(s) {
    return s.coupRisk >= 65 || (!s.presidentResolved && s.coupRisk >= 58);
  }

  // --------------------------------------------------------------------------
  // STATE & DEMOGRAPHICS MATH
  // --------------------------------------------------------------------------
  let state = { screen: "start", difficulty: "standart" };
  let undoStack = [];

  function normalizeDemoRow(row) {
    if (typeof row.dsp !== "number") row.dsp = 0;
    const baseKeys = ["chp", "ap", "msp", "mhp", "other"];
    baseKeys.forEach((k) => {
      row[k] = clamp(row[k], 1, 88);
    });
    row.dsp = clamp(row.dsp, 0, 70);
    const allKeys = row.dsp > 0 ? ["chp", "dsp", "ap", "msp", "mhp", "other"] : baseKeys;
    const sum = allKeys.reduce((acc, k) => acc + row[k], 0);
    allKeys.forEach((k) => {
      row[k] = round1((row[k] / sum) * 100);
    });
    // Fix rounding drift on other
    const sum2 = allKeys.reduce((acc, k) => acc + row[k], 0);
    row.other = clamp(round1(row.other + (100 - sum2)), 1, 88);
  }

  function getChpSoftCap(s) {
    // Historical benchmarks: 1969 = 27.4%, 1973 = 33.3%, 1977 = 41.4% -> allow max ~+3% to +5% above history!
    const year = getTurnYear(s.turn);
    if (s.leader === "inonu_ecevit") return 30.5;
    if (s.leader === "inonu") return 29.5;
    if (s.leader === "feyzioglu") {
      if (year < 1972) return 34.5;
      if (year <= 1974) return 38.0;
      return 40.5;
    }
    // Bülent Ecevit (1972-1980)
    if (year <= 1974) return 37.8; // 1973 election: real 33.3% -> max ~37.8% (+4.5%)
    return 45.8; // 1977 election & 1980: real 41.4% -> max ~45.8% (+4.4%, enough for 226+ single-party!)
  }

  function enforceChpCap(s) {
    const softCap = getChpSoftCap(s);
    const current = computePolls(s).chp;
    if (current <= softCap) return;
    const ratio = softCap / current;
    Object.keys(s.demo).forEach((k) => {
      const row = s.demo[k];
      const oldChp = row.chp;
      const newChp = clamp(round1(oldChp * ratio), 3, 58);
      const excess = oldChp - newChp;
      row.chp = newChp;
      row.ap = clamp(round1(row.ap + excess * 0.58), 4, 82);
      row.msp = clamp(round1(row.msp + excess * 0.17), 2, 40);
      row.other = clamp(round1(row.other + excess * 0.25), 2, 70);
      normalizeDemoRow(row);
    });
  }

  function shiftDemo(s, shifts) {
    if (!shifts) return;
    const softCap = getChpSoftCap(s);

    Object.keys(shifts).forEach((demoId) => {
      let delta = shifts[demoId];
      const row = s.demo[demoId];
      if (!row || !delta) return;

      if (delta > 0) {
        const currentChp = computePolls(s).chp;
        if (currentChp >= softCap) return;
        // Smooth diminishing returns as CHP approaches the historical +3–5% ceiling
        const capFactor = clamp((softCap - currentChp) / 7.5, 0.1, 1);
        delta = round1(delta * capFactor);
        if (delta <= 0) return;

        row.chp = clamp(row.chp + delta, 3, 58);
        const apShare = s.leader === "feyzioglu" ? 0.72 : 0.55;
        row.ap = clamp(row.ap - delta * apShare, 4, 82);
        row.other = clamp(row.other - delta * (1 - apShare), 2, 70);
      } else {
        row.chp = clamp(row.chp + delta, 3, 58);
        const loss = Math.abs(delta);
        if (s.leader === "inonu") {
          row.ap += loss * 0.52;
          row.other += loss * 0.38;
          row.msp += loss * 0.1;
        } else if (s.leader === "feyzioglu") {
          if (s.dspActive) {
            row.dsp = clamp((row.dsp || 0) + loss * 0.45, 0, 70);
            row.other += loss * 0.25;
            row.ap += loss * 0.30;
          } else {
            row.other += loss * 0.65;
            row.ap += loss * 0.35;
          }
        } else {
          row.ap += loss * 0.45;
          row.msp += loss * 0.2;
          row.other += loss * 0.35;
        }
      }
      normalizeDemoRow(row);
    });

    enforceChpCap(s);
  }

  function computePolls(s) {
    const totals = { chp: 0, dsp: 0, ap: 0, msp: 0, mhp: 0, other: 0 };
    D.DEMOGRAPHICS.forEach((dm) => {
      const w = dm.weight / 100;
      const row = s.demo[dm.id];
      totals.chp += row.chp * w;
      totals.dsp += (row.dsp || 0) * w;
      totals.ap += row.ap * w;
      totals.msp += row.msp * w;
      totals.mhp += row.mhp * w;
      totals.other += row.other * w;
    });
    Object.keys(totals).forEach((k) => {
      totals[k] = round1(totals[k]);
    });
    return totals;
  }

  function computeSeats(polls) {
    // 1970s Turkish D'Hondt calibration: 1973 CHP 33.3% -> ~184, MSP 11.8% -> ~45-48; 1977 CHP 41.4% -> ~207-212, 44.8%+ -> 226+
    const wChp = Math.pow(polls.chp, 1.12);
    const wDsp = polls.dsp > 0 ? Math.pow(polls.dsp, 1.06) : 0;
    const wAp = Math.pow(polls.ap, 1.12);
    const wMsp = Math.pow(polls.msp, 1.02);
    const wMhp = Math.pow(polls.mhp, 0.88);
    const wOth = Math.pow(polls.other, 0.84);
    const tot = wChp + wDsp + wAp + wMsp + wMhp + wOth;

    const chp = Math.round((wChp / tot) * 450);
    const dsp = wDsp > 0 ? Math.round((wDsp / tot) * 450) : 0;
    const ap = Math.round((wAp / tot) * 450);
    const msp = Math.round((wMsp / tot) * 450);
    const mhp = Math.round((wMhp / tot) * 450);
    let other = 450 - (chp + dsp + ap + msp + mhp);
    let apAdj = ap;
    if (other < 0) {
      apAdj += other;
      other = 0;
    }
    return { chp, dsp, ap: apAdj, msp, mhp, other };
  }

  function createGame(leaderId, diffId) {
    const L = D.LEADERS[leaderId];
    const diff = D.DIFFICULTIES[diffId || "standart"];
    const demo = deepClone(L.init.demo);
    Object.keys(demo).forEach((k) => normalizeDemoRow(demo[k]));

    const s = {
      screen: "play", // "start" | "play" | "election" | "ministries" | "ending"
      difficulty: diff.id,
      leader: leaderId,
      startLeader: leaderId,
      turn: 0,
      budget: L.init.budget + diff.startBudgetBonus,
      inflation: L.init.inflation,
      economy: L.init.economy,
      violence: L.init.violence,
      tskTrust: L.init.tskTrust,
      coupRisk: L.init.coupRisk,
      dissent: L.init.dissent,
      orgut: typeof L.init.orgut === "number" ? L.init.orgut : 55,
      relations: deepClone(L.init.relations),
      factions: deepClone(L.init.factions),
      foreign: leaderId === "feyzioglu" ? { usa: 64, eu: 56, ussr: 18 } : { usa: 52, eu: 52, ussr: 34 },
      diplomacyCooldown: 0,
      pendingForeignCrisis: null,
      foreignCrisisCooldowns: { ussr: 0, usa: 0, eu: 0 },
      demo,
      advisors: [...L.advisors],
      advisorCooldowns: {},
      govStatus: "opposition", // "opposition" | "coalition" | "grand_coalition" | "single"
      govLabel: "Ana Muhalefet",
      ministries: [],
      everInPower: false,
      turnsInPower: 0,
      presidentResolved: false,
      finalStance: null,
      dspActive: false,
      dspReunited: false,
      kontrgerillaHeat: 0,
      pendingKgEvent: null,
      kgStagesSeen: { supheli: false, suikast: false },
      mcActive: false,
      pendingMuhtira: null,
      muhtiraDefiances: 0,
      muhtiraCooldown: 0,
      immediateCoupReason: null,
      selectedDeck: "party", // "party" | "gov"
      activeCardId: null,
      sideTab: "status", // "status" | "polls" | "party" | "foreign" | "advisors"
      lastOutcome: null,
      pendingElection: null,
      pendingCoalition: null,
      pickedMinistries: [],
      seats: { chp: 134, ap: 240, msp: 0, mhp: 11, other: 65 },
      log: [
        {
          date: leaderId === "feyzioglu" ? "1967 Kurultayı" : "1965 Başlangıç",
          text: `${L.name} ile yola çıkıldı (${L.routeName}).`
        }
      ],
      ending: null
    };
    return s;
  }

  // --------------------------------------------------------------------------
  // APPLY EFFECTS & TURN DRIFT
  // --------------------------------------------------------------------------
  function applyDelta(s, res) {
    const beforePolls = computePolls(s);
    if (!s.foreign) s.foreign = { usa: 52, eu: 52, ussr: 34 };
    if (typeof s.orgut !== "number") s.orgut = 55;
    const before = {
      chp: beforePolls.chp,
      dsp: beforePolls.dsp || 0,
      budget: s.budget,
      economy: s.economy,
      inflation: s.inflation,
      violence: s.violence,
      tskTrust: s.tskTrust,
      coupRisk: s.coupRisk,
      dissent: s.dissent,
      orgut: s.orgut,
      kg: s.kontrgerillaHeat || 0,
      apRel: s.relations.ap,
      usa: s.foreign.usa,
      eu: s.foreign.eu,
      ussr: s.foreign.ussr
    };

    if (res.budget) s.budget = clamp(s.budget + res.budget, 0, 15);
    if (res.economy) s.economy = clamp(Math.round(s.economy + res.economy), 0, 100);
    if (res.inflation) s.inflation = clamp(Math.round(s.inflation + res.inflation), 4, 120);
    if (res.violence) s.violence = clamp(Math.round(s.violence + res.violence), 0, 100);
    if (res.tskTrust) s.tskTrust = clamp(Math.round(s.tskTrust + res.tskTrust), 0, 100);
    if (res.coupRisk) s.coupRisk = clamp(Math.round(s.coupRisk + res.coupRisk), 0, 100);
    if (res.dissent) s.dissent = clamp(Math.round(s.dissent + res.dissent), 0, 100);
    if (res.orgut) s.orgut = clamp(Math.round(s.orgut + res.orgut), 0, 100);
    if (typeof res.kontrgerillaHeat === "number") {
      s.kontrgerillaHeat = clamp(Math.round((s.kontrgerillaHeat || 0) + res.kontrgerillaHeat), 0, 100);
    }
    if (typeof res.setMc === "boolean") {
      s.mcActive = res.setMc;
    }
    if (res.triggerMuhtira) {
      s.pendingMuhtira = res.triggerMuhtira;
    }
    if (res.muhtiraDefiance) {
      s.muhtiraDefiances = (s.muhtiraDefiances || 0) + 1;
    }
    if (res.immediateCoup) {
      s.immediateCoupReason = res.coupReason || "Genelkurmay Muhtırası'na diklenmen üzerine ordu anında yönetime el koydu!";
      s.coupRisk = 100;
    }

    if (res.relations) {
      Object.keys(res.relations).forEach((p) => {
        if (typeof s.relations[p] === "number") {
          s.relations[p] = clamp(Math.round(s.relations[p] + res.relations[p]), 0, 100);
        }
      });
    }

    if (res.foreign) {
      ["usa", "eu", "ussr"].forEach((k) => {
        if (typeof res.foreign[k] === "number") {
          s.foreign[k] = clamp(Math.round(s.foreign[k] + res.foreign[k]), 0, 100);
        }
      });
    }

    if (res.factionLoyalty) {
      Object.keys(s.factions).forEach((fk) => {
        s.factions[fk].loyalty = clamp(s.factions[fk].loyalty + res.factionLoyalty, 0, 100);
      });
    }

    if (res.factionDeltas) {
      Object.keys(res.factionDeltas).forEach((fk) => {
        if (s.factions[fk] && typeof res.factionDeltas[fk] === "number") {
          s.factions[fk].loyalty = clamp(Math.round(s.factions[fk].loyalty + res.factionDeltas[fk]), 0, 100);
        }
      });
    }

    if (res.rightSplit) {
      // Authentic 1970-1973 Turkish Right Fragmentation: AP loses votes to DP (other) & Erbakan's MSP!
      const splits = {
        dp_1970: {
          farmers: { ap: -5, other: 4, msp: 1 },
          business: { ap: -6, other: 4.5, msp: 1.5 },
          conservative: { ap: -5, other: 3, msp: 2 }
        },
        msp_1972: {
          farmers: { ap: -4, msp: 3, other: 1 },
          business: { ap: -4, msp: 3, other: 1 },
          conservative: { ap: -9, msp: 8, other: 1 },
          workers: { ap: -2, msp: 2 }
        },
        msp_1973: {
          farmers: { ap: -4, msp: 3, other: 1 },
          business: { ap: -4, msp: 2.5, other: 1.5 },
          conservative: { ap: -8, msp: 7, other: 1 },
          middle: { ap: -2, msp: 1.5, other: 0.5 }
        }
      }[res.rightSplit];
      if (splits) {
        Object.keys(splits).forEach((dk) => {
          const row = s.demo[dk];
          const sp = splits[dk];
          if (!row) return;
          if (sp.ap) row.ap = clamp(row.ap + sp.ap, 8, 82);
          if (sp.msp) row.msp = clamp(row.msp + sp.msp, 2, 48);
          if (sp.other) row.other = clamp(row.other + sp.other, 2, 65);
          normalizeDemoRow(row);
        });
      }
    }

    if (res.demoShift) {
      shiftDemo(s, res.demoShift);
    }

    if (res.foundDsp && !s.dspActive) {
      // DSP is founded by Bülent Ecevit and takes ~HALF of CHP's votes!
      s.dspActive = true;
      const frac = typeof res.foundDsp === "number" ? res.foundDsp : 0.5;
      Object.keys(s.demo).forEach((k) => {
        const row = s.demo[k];
        const weightMod = (k === "workers" || k === "youth") ? 1.12 : (k === "business" || k === "conservative") ? 0.86 : 1.0;
        const taken = round1(clamp(row.chp * frac * weightMod, 1, Math.max(1, row.chp - 2)));
        row.chp = round1(row.chp - taken);
        row.dsp = round1((row.dsp || 0) + taken);
        normalizeDemoRow(row);
      });
    }

    if (res.dspBoost && s.dspActive) {
      const frac = typeof res.dspBoost === "number" ? res.dspBoost : 0.15;
      Object.keys(s.demo).forEach((k) => {
        const row = s.demo[k];
        const taken = round1(clamp(row.chp * frac, 0.5, Math.max(0.5, row.chp - 2)));
        row.chp = round1(row.chp - taken);
        row.dsp = round1((row.dsp || 0) + taken);
        normalizeDemoRow(row);
      });
    }

    if (res.reclaimChp) {
      // Pro-Ecevit Extraordinary Congress succeeds! Ecevit's allies retake CHP and reunite DSP votes back into CHP!
      s.leader = "ecevit";
      s.advisors = [...D.LEADERS.ecevit.advisors];
      s.factions = deepClone(D.LEADERS.ecevit.init.factions);
      s.advisorCooldowns = {};
      if (s.dspActive) {
        Object.keys(s.demo).forEach((k) => {
          const row = s.demo[k];
          if ((row.dsp || 0) > 0) {
            row.chp = clamp(round1(row.chp + row.dsp), 3, 58);
            row.dsp = 0;
            normalizeDemoRow(row);
          }
        });
        s.dspActive = false;
        s.dspReunited = true;
        enforceChpCap(s);
      }
      if (s.startLeader === "feyzioglu") {
        s.startLeader = "inonu_ecevit";
        const targetIdx = D.getTimeline(s).findIndex((t) => t.id === "universite_isgalleri");
        if (targetIdx > 0) s.turn = targetIdx - 1;
      }
    }

    if (res.switchLeader && D.LEADERS[res.switchLeader]) {
      s.leader = res.switchLeader;
      s.advisors = [...D.LEADERS[res.switchLeader].advisors];
      s.factions = deepClone(D.LEADERS[res.switchLeader].init.factions);
      s.advisorCooldowns = {};
    }

    if (res.leaveGovernment) {
      s.govStatus = "opposition";
      s.govLabel = "Ana Muhalefet";
      s.ministries = [];
    }

    if (res.forceCoalition === "gunes_motel") {
      s.govStatus = "coalition";
      s.govLabel = "CHP + 11 Bağımsız Hükümeti";
      s.ministries = ["interior", "economy", "labor", "foreign"];
      s.everInPower = true;
    } else if (res.forceCoalition === "msp") {
      s.govStatus = "coalition";
      s.govLabel = "CHP–MSP Koalisyonu";
      s.ministries = ["interior", "economy", "foreign"];
      s.everInPower = true;
    } else if (res.forceCoalition === "minority") {
      s.govStatus = "coalition";
      s.govLabel = "CHP Azınlık Hükümeti";
      s.ministries = ["interior", "economy", "foreign"];
      s.everInPower = true;
    } else if (res.forceCoalition === "mc") {
      s.govStatus = "coalition";
      s.govLabel = "Milliyetçi Cephe + CHP Koalisyonu";
      s.ministries = ["interior", "economy", "defense"];
      s.everInPower = true;
    } else if (res.forceCoalition === "center_jr") {
      s.govStatus = "coalition";
      s.govLabel = "CHP Ortaklı Merkez Hükümeti";
      s.ministries = ["economy", "foreign"];
      s.everInPower = true;
    } else if (res.forceCoalition === "grand") {
      s.govStatus = "grand_coalition";
      s.govLabel = "CHP–AP Büyük Koalisyonu";
      s.ministries = ["interior", "economy", "foreign"];
      s.everInPower = true;
    }

    if (res.resolvePresident) {
      s.presidentResolved = true;
    }

    if (res.finalStance) {
      s.finalStance = res.finalStance;
    }

    const afterPolls = computePolls(s);
    const chips = [];
    const addChip = (label, diff, invert = false, suffix = "") => {
      if (!diff || Math.abs(diff) < 0.1) return;
      const good = invert ? diff < 0 : diff > 0;
      const sign = diff > 0 ? "+" : "";
      chips.push({ text: `${label} ${sign}${diff}${suffix}`, cls: good ? "pos" : "neg" });
    };

    addChip("CHP Oy", round1(afterPolls.chp - before.chp), false, "%");
    if (Math.abs((afterPolls.dsp || 0) - before.dsp) >= 0.1) {
      const dspDiff = round1((afterPolls.dsp || 0) - before.dsp);
      chips.push({ text: `🕊️ DSP ${dspDiff > 0 ? "+" : ""}${dspDiff}%`, cls: dspDiff > 0 ? "neg" : "pos" });
    }
    addChip("Kaynak", s.budget - before.budget);
    addChip("Ekonomi", s.economy - before.economy);
    addChip("Enflasyon", s.inflation - before.inflation, true, "%");
    addChip("Şiddet", s.violence - before.violence, true);
    addChip("TSK", s.tskTrust - before.tskTrust);
    addChip("Darbe Riski", s.coupRisk - before.coupRisk, true, "%");
    addChip("Örgüt", s.orgut - before.orgut);
    addChip("AP İlişkisi", s.relations.ap - before.apRel);
    addChip("İç Gerilim", s.dissent - before.dissent, true);
    addChip("🕵️ Kontrgerilla", (s.kontrgerillaHeat || 0) - before.kg, true);
    addChip("🇺🇸 ABD", s.foreign.usa - before.usa);
    addChip("🇪🇺 AB", s.foreign.eu - before.eu);
    addChip("🚩 SSCB", s.foreign.ussr - before.ussr);

    return chips;
  }

  function checkForeignCrisisTrigger(s) {
    if (!s.foreign || s.pendingForeignCrisis) return;
    if (!s.foreignCrisisCooldowns) s.foreignCrisisCooldowns = { ussr: 0, usa: 0, eu: 0 };
    if (s.foreign.ussr >= 72 && (s.foreignCrisisCooldowns.ussr || 0) <= 0) {
      s.pendingForeignCrisis = "ussr_warning";
      s.foreignCrisisCooldowns.ussr = 5;
    } else if (s.foreign.usa >= 78 && (s.foreignCrisisCooldowns.usa || 0) <= 0) {
      s.pendingForeignCrisis = "usa_revolt";
      s.foreignCrisisCooldowns.usa = 5;
    } else if (s.foreign.eu >= 78 && (s.foreignCrisisCooldowns.eu || 0) <= 0) {
      s.pendingForeignCrisis = "eu_revolt";
      s.foreignCrisisCooldowns.eu = 5;
    }
  }

  function checkKontrgerillaTrigger(s) {
    if (s.pendingKgEvent || s.pendingForeignCrisis) return;
    if (!s.kgStagesSeen) s.kgStagesSeen = { supheli: false, suikast: false };
    const heat = s.kontrgerillaHeat || 0;
    if (heat >= 70 && !s.kgStagesSeen.suikast) {
      s.pendingKgEvent = "kg_suikast_saldiri";
      s.kgStagesSeen.suikast = true;
    } else if (heat >= 35 && !s.kgStagesSeen.supheli) {
      s.pendingKgEvent = "kg_supheli_hareketler";
      s.kgStagesSeen.supheli = true;
    }
  }

  function checkMuhtiraTrigger(s) {
    if (s.pendingMuhtira) return;
    if (getTurnYear(s.turn, s) >= 1971 && s.tskTrust <= 24 && (s.muhtiraCooldown || 0) <= 0) {
      s.pendingMuhtira = "diklesme";
      s.muhtiraCooldown = 6;
    }
  }

  function advanceTurnPassive(s) {
    const diff = D.DIFFICULTIES[s.difficulty];
    const passiveNotes = [];

    // Reduce advisor & diplomacy cooldowns
    Object.keys(s.advisorCooldowns).forEach((k) => {
      if (s.advisorCooldowns[k] > 0) s.advisorCooldowns[k] -= 1;
    });
    if (s.diplomacyCooldown > 0) s.diplomacyCooldown -= 1;
    if (s.muhtiraCooldown > 0) s.muhtiraCooldown -= 1;
    if (s.foreignCrisisCooldowns) {
      ["ussr", "usa", "eu"].forEach((k) => {
        if (s.foreignCrisisCooldowns[k] > 0) s.foreignCrisisCooldowns[k] -= 1;
      });
    }

    // Foreign Policy passive buffs & drawbacks
    if (s.foreign) {
      if (s.foreign.usa >= 62) {
        s.tskTrust = clamp(s.tskTrust + 1, 0, 100);
        s.economy = clamp(s.economy + 1, 0, 100);
        passiveNotes.push("🇺🇸 ABD/NATO desteği (+1 TSK, +1 Ekonomi)");
      } else if (s.foreign.usa <= 25) {
        s.economy = clamp(s.economy - 2, 0, 100);
        passiveNotes.push("🇺🇸 ABD ambargo baskısı (-2 Ekonomi)");
      }
      if (s.foreign.eu >= 62) {
        s.economy = clamp(s.economy + 2, 0, 100);
        s.coupRisk = clamp(s.coupRisk - 1, 0, 100);
        passiveNotes.push("🇪🇺 AET/AB kredisi & kalkanı (+2 Ekonomi, -1 Darbe)");
      } else if (s.foreign.eu <= 25) {
        s.economy = clamp(s.economy - 1, 0, 100);
        s.coupRisk = clamp(s.coupRisk + 1, 0, 100);
        passiveNotes.push("🇪🇺 Avrupa desteği zayıf (-1 Ekonomi, +1 Darbe)");
      }
      if (s.foreign.ussr >= 52) {
        s.economy = clamp(s.economy + 2, 0, 100);
        shiftDemo(s, { workers: 0.25, youth: 0.25 });
        passiveNotes.push("🚩 SSCB ağır sanayi kredisi (+2 Ekonomi)");
      } else if (s.foreign.ussr <= 18) {
        s.dissent = clamp(s.dissent + 1, 0, 100);
      }
    }

    // Leader passive mechanics (calibrated for 67-turn timeline)
    const year = getTurnYear(s.turn);
    if (s.leader === "inonu_ecevit") {
      // 1965-1972 Historical Duo: AP rural dominance + GP split vs Ecevit's urban organizing
      shiftDemo(s, { workers: 0.15, youth: 0.2, farmers: -0.25, conservative: -0.2 });
      if (s.turn % 3 === 0) s.coupRisk -= 1;
      passiveNotes.push("1965–72 İnönü–Ecevit dengesi");
    } else if (s.leader === "ecevit") {
      shiftDemo(s, { workers: 0.16, farmers: 0.12, youth: 0.16 });
      if (s.tskTrust < 40 && s.violence > 58 && s.turn % 2 === 0) {
        s.coupRisk = clamp(s.coupRisk + 1, 0, 100);
      }
      passiveNotes.push("Demokratik Sol ivmesi (Tarihsel tavan dengeli)");
    } else if (s.leader === "inonu") {
      // Explicit user request: heavy vote bleed if İnönü stays after 1972!
      const b = diff.inonuBleed * 0.78;
      shiftDemo(s, {
        workers: -(b * 1.1),
        farmers: -(b * 0.9),
        youth: -(b * 1.4),
        middle: -(b * 0.5)
      });
      if (s.turn % 2 === 0) s.coupRisk -= 1;
      s.tskTrust = clamp(s.tskTrust + 1, 0, 100);
      passiveNotes.push("1972 Sonrası İnönü aşınması (Ağır oy kaybı, TSK kalkanı)");
    } else if (s.leader === "feyzioglu") {
      // Explicit user request: Center-Right CHP steals from AP, strong economy, street tension
      shiftDemo(s, { business: 0.5, conservative: 0.35, farmers: 0.2, workers: -0.5, youth: -0.65 });
      if (s.turn % 2 === 0) s.economy = clamp(s.economy + 1, 0, 100);
      s.violence = clamp(s.violence + 1, 0, 100);
      passiveNotes.push("Merkez Sağ çizgi (+AP'den oy & Ekonomi, +1 Şiddet)");
    }

    // Party-internal crisis check from Olaylar.java
    const kriz = getPartiIciKriz(s);
    if (kriz) {
      s.dissent = clamp(s.dissent + 2, 0, 100);
      passiveNotes.push(`⚠️ Parti Krizi: ${kriz} (+2 Gerilim)`);
    }

    // Power tracking & Coalition stability
    if (s.govStatus !== "opposition") {
      s.everInPower = true;
      s.turnsInPower += 1;
      if (s.govStatus === "grand_coalition") {
        s.coupRisk -= 2;
        s.violence = clamp(s.violence - 1, 0, 100);
      }
      if (s.economy < 44) {
        shiftDemo(s, { workers: -0.7, middle: -0.7 });
        s.dissent = clamp(s.dissent + 2, 0, 100);
      }
    } else if (s.mcActive) {
      if (s.turn % 3 === 0) s.violence = clamp(s.violence + 1, 0, 100);
      passiveNotes.push("⚔️ AP Milliyetçi Cephe iktidarda (MHP baskısı)");
    }

    // 1970s structural crisis & balanced (-50% reduced) coup risk pressure across 67 turns
    let coupPush = 0;
    if (year >= 1971 && year <= 1975) {
      coupPush += 0.45;
      if (s.turn % 4 === 0) s.violence = clamp(s.violence + 1, 0, 100);
    } else if (year >= 1976) {
      coupPush += 0.9;
      if (s.turn % 2 === 0) s.violence = clamp(s.violence + 1, 0, 100);
      if (s.turn % 3 === 0) {
        s.economy = clamp(s.economy - 1, 0, 100);
        s.inflation = clamp(s.inflation + 1, 4, 120);
      }
    }

    if (s.violence > 55) coupPush += (s.violence - 55) * 0.06;
    if (s.economy < 38) coupPush += (38 - s.economy) * 0.06;
    if (s.tskTrust < 40) coupPush += (40 - s.tskTrust) * 0.07;
    if (s.violence < 42 && s.tskTrust >= 52 && s.economy >= 50) {
      coupPush -= 1.4;
    } else if (s.violence < 36 || s.tskTrust >= 64) {
      coupPush -= 0.6;
    }

    s._coupAcc = (s._coupAcc || 0) + coupPush * diff.coupMultiplier;
    const netCoup = s._coupAcc >= 0 ? Math.floor(s._coupAcc) : Math.ceil(s._coupAcc);
    if (netCoup !== 0) {
      s._coupAcc -= netCoup;
      s.coupRisk = clamp(Math.round(s.coupRisk + netCoup), 0, 100);
      if (netCoup > 0) passiveNotes.push(`Dönem buhran baskısı (+${netCoup}% Darbe Riski)`);
      else passiveNotes.push(`İstikrarlı yönetim (${netCoup}% Darbe Riski)`);
    }

    // Passive 1 budget every 5 turns (tighter management across 67 turns)
    if (s.turn > 0 && s.turn % 5 === 0) {
      s.budget = clamp(s.budget + 1, 0, 15);
      passiveNotes.push("Üye aidatı (+1 Kaynak)");
    }

    return passiveNotes;
  }

  function checkLossOrEnding(s) {
    if (s.immediateCoupReason) {
      s.screen = "ending";
      s.ending = {
        grade: "F",
        badge: "MUHTIRA REDDİ — ANINDA ASKERİ DARBE!",
        tone: "danger",
        title: "Orduyla Dikleşme Darbeyi Tetikledi — Tanklar TBMM'yi Kuşattı!",
        text: s.immediateCoupReason,
        note: "İpucu: Genelkurmay sıkıyönetim veya 24 Ocak gibi kritik konularda muhtıra verdiğinde TSK güvenin düşükse veya daha önce bir muhtıraya diklendiysen geri adım atmadan ilerlemek anında darbeye yol açar!"
      };
      return true;
    }

    if (s.dissent >= 95) {
      s.screen = "ending";
      s.ending = {
        grade: "F",
        badge: "KURULTAYDA GÜVENSİZLİK",
        tone: "danger",
        title: "Parti İçi Gerilim Koptu — Genel Başkanlık Düştü!",
        text: "Hizip çatışmaları ve parti içi muhalefet %95 eşiğini aştı. Olağanüstü kurultayda liderliğe güvensizlik oyu verildi ve 1980'e ulaşamadan siyasi yolculuğun sona erdi.",
        note: "İpucu: Parti Kartları'ndan 'Parti Meclisi & Hizipler Dengesi' ve Orhan Eyüboğlu gibi danışmanlarla iç gerilimi %60 altında tut."
      };
      return true;
    }

    if (getTurnYear(s.turn) >= 1971 && s.coupRisk >= 95) {
      s.screen = "ending";
      s.ending = {
        grade: "F",
        badge: "ERKEN ASKERİ MÜDAHALE",
        tone: "danger",
        title: "12 Eylül'ü Beklemeden Tanklar Sokağa Çıktı!",
        text: "Darbe riski %95'e dayanınca komuta kademesi parlamentoyu feshedip tüm partileri kapattı.",
        note: "İpucu: İçişleri ve Milli Savunma bakanlıklarını almak, AP ile diyalog kurmak ve sokak şiddetini %45 altında tutmak darbeyi frenler."
      };
      return true;
    }

    if (s.turn >= getMaxTurns(s)) {
      s.screen = "ending";
      const polls = computePolls(s);
      const inGovNow = s.govStatus !== "opposition";
      const coupHappened = isCoupTriggered(s);

      if (coupHappened) {
        const stanceNote = s.finalStance === "inonu_resist"
          ? "95 yaşındaki İsmet Paşa komutanların yüzüne 'Meclis'e silah çekemezsiniz!' diyerek tarihe geçti, ancak tanklar yine de sokağa çıktı."
          : s.finalStance === "inonu_pact"
          ? "Paşa son ana kadar takvimli sivil çözüm için pazarlık ettiyse de tırmanan kriz nedeniyle MGK yönetime el koydu."
          : s.finalStance === "resist"
          ? "Son anda darbeye açıkça karşı durarak Hamzakoy sürgününü göze aldın; tarih demokratik direnişini unutmadı."
          : s.finalStance === "protect"
          ? "Parti kadrolarını korumaya çalışsan da MGK tüm siyasi partileri kapattı."
          : "Gerçek tarihte de 12 Eylül 1980'de Kenan Evren liderliğindeki MGK yönetime el koydu.";
        s.ending = {
          grade: s.everInPower ? "D" : "F",
          badge: "12 EYLÜL 1980 ASKERİ DARBESİ",
          tone: "danger",
          title: "12 Eylül 1980 Sabahı 04:00: Bayrak Harekâtı Gerçekleşti!",
          text: `Darbe riski %${s.coupRisk} seviyesindeyken sivil siyaset krizi aşamadı. TRT radyolarında Milli Güvenlik Konseyi 1 Numaralı Bildirisi okundu; TBMM feshedildi ve CHP kapatıldı.`,
          note: `${stanceNote} Yeniden deneyip 1980 Cumhurbaşkanlığı kilidini açarak ve sokak şiddetini düşürerek 12 Eylül'ü tarihten silebilirsin!`
        };
      } else if (inGovNow && s.coupRisk < 48 && s.presidentResolved) {
        s.ending = {
          grade: "S",
          badge: "TARİHİ ZAFER — 12 EYLÜL TARİHTEN SİLİNDİ!",
          tone: "good",
          title: `${D.LEADERS[s.leader].name} İktidarında Kesintisiz Demokrasi!`,
          text: `Hem iktidara geldin (${s.govLabel}, %${polls.chp} oy) hem 1980 Cumhurbaşkanlığı kilidini kırdın hem de darbe riskini %${s.coupRisk}'da tutarak 12 Eylül'ü tarihten sildin! Genelkurmay 'Bayrak Harekâtı' dosyasını rafa kaldırdı.`,
          note: "Alternatif Tarih: 1961 Anayasası'nın özgürlükçü temellerini koruyarak 1980'lere kesintisiz demokrasiyle giren Türkiye, çok daha güçlü bir parlamenter sistem inşa etti."
        };
      } else if (s.everInPower) {
        s.ending = {
          grade: inGovNow ? "A" : "B",
          badge: "12 EYLÜL ENGELLENDİ!",
          tone: "good",
          title: "Demokrasi Kurtarıldı — Ordu Kışlasında Kaldı!",
          text: `Zorlu 1965–1980 buhranında darbe riskini %${s.coupRisk} düzeyinde frenledin ve 12 Eylül gerçekleşmedi! CHP bu süreçte ${s.turnsInPower} dönem iktidar sorumluluğu üstlendi.`,
          note: "S-Derece Altın Son için 1980 finalinde iktidarda kalmayı, Cumhurbaşkanını seçtirmeyi ve darbe riskini %48 altına indirmeyi hedefle!"
        };
      } else {
        s.ending = {
          grade: "C",
          badge: "DARBE ÖNLENDİ — İKTİDAR KAÇIRILDI",
          tone: "warn",
          title: "12 Eylül Engellendi, Ancak CHP İktidara Gelemedi",
          text: `Sorumlu muhalefet ve uzlaşma hamlelerin sayesinde 12 Eylül darbesi gerçekleşmedi (Darbe Riski %${s.coupRisk}). Ancak CHP 1965–1980 boyunca iktidara ulaşamadı.`,
          note: "İpucu: Köylüler ve İşçiler demografilerine miting yaparak veya AP/MSP ile koalisyon kurarak iktidar hedefine ulaşabilirsin."
        };
      }
      return true;
    }

    return false;
  }

  // --------------------------------------------------------------------------
  // GAME ACTIONS & CONTROLLER
  // --------------------------------------------------------------------------
  function pushUndo() {
    undoStack.push(deepClone(state));
    if (undoStack.length > 6) undoStack.shift();
  }

  function commitTurn(choiceTitle, res, logTag) {
    pushUndo();
    const dateStr = formatTurnDate(state.turn);
    const chips = applyDelta(state, res);
    const passiveNotes = advanceTurnPassive(state);

    state.log.unshift({
      date: dateStr,
      text: `${logTag ? logTag + ": " : ""}${choiceTitle}`
    });
    if (state.log.length > 50) state.log.pop();

    state.lastOutcome = {
      date: dateStr,
      title: choiceTitle,
      msg: res.msg || "Karar uygulandı.",
      chips,
      passiveNotes
    };

    state.activeCardId = null;
    state.turn += 1;

    // If we reached 12 Eylül 1980 (default branch) and the player PREVENTED the coup, skip the coup passage straight to Victory!
    // (Inonu's "Eylül Sabahı" always plays because commanders come to Paşa's door BEFORE intervening!)
    const activeTl = getActiveTimeline(state);
    const upcomingSlot = activeTl[state.turn];
    if (upcomingSlot && upcomingSlot.id === "oniki_eylul_80" && !isCoupTriggered(state)) {
      state.turn = activeTl.length;
    }

    if (!checkLossOrEnding(state)) {
      checkMuhtiraTrigger(state);
      checkForeignCrisisTrigger(state);
      checkKontrgerillaTrigger(state);
      const nextSlot = getActiveTimeline(state)[state.turn];
      if (!state.pendingMuhtira && nextSlot && nextSlot.type === "election") {
        triggerElection(nextSlot.year);
        return;
      }
    }

    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function triggerElection(year) {
    let polls, seats, isHistorical1969 = false;
    if (year === 1969 && state.leader === "inonu_ecevit") {
      // 12 Ekim 1969 Gerçek Seçim Sonuçları ve 14. Dönem TBMM Birebir Sandalye Dağılımı
      isHistorical1969 = true;
      polls = { chp: 27.4, ap: 46.5, msp: 6.6, mhp: 3.0, other: 16.5 }; // msp slot represents GP (Güven Partisi) in 1969
      seats = { chp: 143, ap: 256, msp: 15, mhp: 1, other: 35 }; // 143 + 256 + 15 + 1 + 35 = 450
      // Sync demographics cleanly to exact 27.4% CHP / 46.5% AP real 1969 baseline
      state.demo = {
        workers:      { chp: 35.5, ap: 44.0, msp: 5.5, mhp: 3.0, other: 12.0 },
        farmers:      { chp: 22.8, ap: 52.0, msp: 7.2, mhp: 3.0, other: 15.0 },
        middle:       { chp: 38.0, ap: 39.0, msp: 7.0, mhp: 2.5, other: 13.5 },
        business:     { chp: 15.0, ap: 60.0, msp: 8.5, mhp: 3.0, other: 13.5 },
        youth:        { chp: 34.0, ap: 24.0, msp: 4.0, mhp: 4.5, other: 33.5 },
        conservative: { chp: 16.2, ap: 51.0, msp: 6.5, mhp: 2.8, other: 23.5 }
      };
    } else {
      polls = computePolls(state);
      seats = computeSeats(polls);
    }
    state.seats = seats;
    state.pendingElection = { year, polls, seats, isHistorical1969 };
    state.screen = "election";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function doForeignAction(powerId, dir) {
    if (state.screen !== "play" || state.diplomacyCooldown > 0 || state.pendingForeignCrisis) return;
    const fp = D.FOREIGN_POWERS.find((p) => p.id === powerId);
    if (!fp) return;
    pushUndo();
    const res = dir === "closer" ? fp.closer(state) : fp.distance(state);
    const chips = applyDelta(state, res);
    state.diplomacyCooldown = 2;
    state.log.unshift({
      date: formatTurnDate(state.turn),
      text: `Dış Politika (${fp.name}): ${dir === "closer" ? fp.closerLabel : fp.distanceLabel}`
    });
    state.lastOutcome = {
      date: formatTurnDate(state.turn),
      title: `Dış Politika Hamlesi — ${fp.flag} ${fp.name}`,
      msg: res.msg,
      chips,
      passiveNotes: ["Dış politika hamlesi dönem harcamaz (2 dönem bekleme süresi)"]
    };
    checkForeignCrisisTrigger(state);
    checkLossOrEnding(state);
    render();
  }

  function resolveForeignCrisis(choiceIdx) {
    if (!state.pendingForeignCrisis) return;
    const ev = D.getForeignCrisisEvent(state.pendingForeignCrisis, state);
    if (!ev || !ev.choices[choiceIdx]) return;
    pushUndo();
    const ch = ev.choices[choiceIdx];
    const res = ch.apply(state);
    const chips = applyDelta(state, res);
    state.log.unshift({
      date: formatTurnDate(state.turn),
      text: `Dış Politika Krizi: ${ch.title}`
    });
    state.lastOutcome = {
      date: formatTurnDate(state.turn),
      title: ch.title,
      msg: res.msg,
      chips,
      passiveNotes: ["Dış politika krizi çözüldü"]
    };
    state.pendingForeignCrisis = null;
    checkLossOrEnding(state);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resolveKontrgerillaEvent(choiceIdx) {
    if (!state.pendingKgEvent) return;
    const ev = D.getKontrgerillaEvent(state.pendingKgEvent, state);
    if (!ev || !ev.choices[choiceIdx]) return;
    pushUndo();
    const ch = ev.choices[choiceIdx];
    const res = ch.apply(state);
    const chips = applyDelta(state, res);
    state.log.unshift({
      date: formatTurnDate(state.turn),
      text: `Kontrgerilla Krizi: ${ch.title}`
    });
    state.lastOutcome = {
      date: formatTurnDate(state.turn),
      title: ch.title,
      msg: res.msg,
      chips,
      passiveNotes: ["Güvenlik / Kontrgerilla krizi yanıtlandı"]
    };
    state.pendingKgEvent = null;
    checkLossOrEnding(state);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resolveMuhtira(choiceIdx) {
    if (!state.pendingMuhtira) return;
    const ev = D.getMuhtiraEvent(state.pendingMuhtira, state);
    if (!ev || !ev.choices[choiceIdx]) return;
    pushUndo();
    const ch = ev.choices[choiceIdx];
    const res = ch.apply(state);
    const chips = applyDelta(state, res);
    state.log.unshift({
      date: formatTurnDate(state.turn),
      text: `Genelkurmay Muhtırası: ${ch.title}`
    });
    state.lastOutcome = {
      date: formatTurnDate(state.turn),
      title: ch.title,
      msg: res.msg,
      chips,
      passiveNotes: ["Genelkurmay Muhtırası yanıtlandı"]
    };
    state.pendingMuhtira = null;
    if (!checkLossOrEnding(state)) {
      const curSlot = getActiveTimeline(state)[state.turn];
      if (curSlot && curSlot.type === "election") {
        triggerElection(curSlot.year);
        return;
      }
    }
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function useAdvisor(advisorId) {
    if (state.screen !== "play") return;
    if ((state.advisorCooldowns[advisorId] || 0) > 0) return;
    const adv = D.ADVISORS[advisorId];
    if (!adv) return;

    pushUndo();
    const res = adv.effect(state);
    const chips = applyDelta(state, res);
    state.advisorCooldowns[advisorId] = adv.cooldown;
    state.log.unshift({
      date: formatTurnDate(state.turn),
      text: `Danışman (${adv.name}): ${adv.abilityName}`
    });
    state.lastOutcome = {
      date: formatTurnDate(state.turn),
      title: `Danışman Hamlesi — ${adv.name}`,
      msg: res.msg,
      chips,
      passiveNotes: ["Danışman hamlesi dönem harcamaz!"]
    };
    render();
  }

  function chooseCoalitionType(type) {
    const pe = state.pendingElection;
    if (!pe) return;
    pushUndo();

    if (type === "single") {
      state.govStatus = "single";
      state.govLabel = "Tek Başına CHP İktidarı";
      state.ministries = ["interior", "economy", "foreign", "labor", "defense"];
      state.everInPower = true;
      finishElection(`${pe.year} Seçimi: Tek Başına CHP İktidarı (${pe.seats.chp} sandalye)!`, {
        dissent: -8,
        coupRisk: -4,
        msg: "CHP tek başına iktidara geldi! Tüm 5 kritik bakanlık elinde ve Hükümet Kartları açıldı!"
      });
    } else if (type === "opposition") {
      state.govStatus = "opposition";
      state.govLabel = "Ana Muhalefet";
      state.ministries = [];
      finishElection(`${pe.year} Seçimi: CHP Ana Muhalefette Kaldı (${pe.seats.chp} sandalye).`, {
        dissent: -4,
        msg: "CHP güçlü bir ana muhalefet olarak Meclis'teki yerini aldı."
      });
    } else {
      // Coalition -> Open SPD-style Ministry Picker!
      // AP Büyük Koalisyonu is historically very hard: Demirel only concedes 2 ministries to CHP!
      const quota = type === "center" ? 4 : type === "grand" ? 2 : 3;
      const labels = {
        grand: "CHP–AP Büyük Koalisyonu",
        msp: "CHP–MSP Koalisyonu",
        center: "CHP–Merkez Koalisyonu"
      };
      state.pendingCoalition = {
        type,
        label: labels[type],
        quota
      };
      state.pickedMinistries = [];
      state.screen = "ministries";
      render();
    }
  }

  function toggleMinistryPick(mId) {
    if (!state.pendingCoalition) return;
    const idx = state.pickedMinistries.indexOf(mId);
    if (idx >= 0) {
      state.pickedMinistries.splice(idx, 1);
    } else if (state.pickedMinistries.length < state.pendingCoalition.quota) {
      state.pickedMinistries.push(mId);
    }
    render();
  }

  function confirmCoalitionMinistries() {
    const pc = state.pendingCoalition;
    const pe = state.pendingElection;
    if (!pc || !pe || state.pickedMinistries.length !== pc.quota) return;

    state.govStatus = pc.type === "grand" ? "grand_coalition" : "coalition";
    state.govLabel = pc.label;
    state.ministries = [...state.pickedMinistries];
    state.everInPower = true;

    const bonus = pc.type === "grand"
      ? { coupRisk: -10, violence: -6, relations: { ap: 6 }, dissent: 14, msg: "Zorlu CHP–AP Büyük Koalisyonu güvenoyu aldı! Tabanda sert tepki (+14 İç Gerilim) ama darbe riski geriledi." }
      : pc.type === "msp"
      ? { relations: { msp: 10 }, tskTrust: -4, economy: 3, msg: "Tarihi 1974 ruhuyla CHP–MSP Koalisyonu güvenoyu aldı! Seçtiğin 3 bakanlığın Hükümet Kartları açıldı." }
      : { economy: 5, tskTrust: 4, relations: { center: 8 }, msg: "CHP–Merkez Koalisyonu güvenoyu aldı! Seçtiğin bakanlıklar senin kontrolünde." };

    finishElection(`${pe.year} Seçimi: ${pc.label} kuruldu (${pe.seats.chp} CHP sandalyesi).`, bonus);
  }

  function finishElection(logText, res) {
    const chips = applyDelta(state, res);
    state.log.unshift({ date: `${state.pendingElection.year} Seçimi`, text: logText });
    state.lastOutcome = {
      date: `${state.pendingElection.year} Seçimi`,
      title: logText,
      msg: res.msg,
      chips,
      passiveNotes: []
    };
    state.pendingElection = null;
    state.pendingCoalition = null;
    state.pickedMinistries = [];
    if (state.govStatus !== "opposition") {
      state.mcActive = false;
    } else if (getTurnYear(state.turn) >= 1975 && state.leader === "ecevit") {
      state.mcActive = true;
    }
    state.screen = "play";
    state.turn += 1;
    state.selectedDeck = state.govStatus !== "opposition" ? "gov" : "party";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // --------------------------------------------------------------------------
  // SAVE / LOAD & UNDO
  // --------------------------------------------------------------------------
  const SAVE_KEY = "chp_alt_history_saves_v1";

  function loadAllSaves() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveToSlot(slot) {
    if (state.screen === "start") return;
    const all = loadAllSaves();
    const polls = computePolls(state);
    all[slot] = {
      savedAt: new Date().toLocaleString("tr-TR"),
      label: `${D.LEADERS[state.leader].name} • ${formatTurnDate(state.turn)} • CHP %${polls.chp} • Darbe %${state.coupRisk}`,
      state: deepClone(state)
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(all));
    renderSaveModal();
  }

  function loadFromSlot(slot) {
    const all = loadAllSaves();
    if (!all[slot]) return;
    state = deepClone(all[slot].state);
    if (!state.foreign) state.foreign = { usa: 52, eu: 52, ussr: 34 };
    if (!state.foreignCrisisCooldowns) state.foreignCrisisCooldowns = { ussr: 0, usa: 0, eu: 0 };
    if (typeof state.diplomacyCooldown !== "number") state.diplomacyCooldown = 0;
    if (typeof state.orgut !== "number") state.orgut = 55;
    state.turn = clamp(state.turn || 0, 0, getMaxTurns(state) - 1);
    enforceChpCap(state);
    undoStack = [];
    closeModal();
    render();
  }

  function deleteSlot(slot) {
    const all = loadAllSaves();
    delete all[slot];
    localStorage.setItem(SAVE_KEY, JSON.stringify(all));
    renderSaveModal();
  }

  function renderSaveModal() {
    const all = loadAllSaves();
    const body = document.getElementById("modal-body");
    body.innerHTML = [1, 2, 3]
      .map((slot) => {
        const entry = all[slot];
        return `
          <div class="slot-row">
            <div>
              <div style="font-weight:700;font-size:0.88rem">Kayıt Yuvası #${slot}</div>
              <div style="font-size:0.78rem;color:var(--ink-muted)">
                ${entry ? `${entry.label} (${entry.savedAt})` : "Boş yuva"}
              </div>
            </div>
            <div style="display:flex;gap:6px">
              ${state.screen !== "start" ? `<button class="top-btn" onclick="window.__game.save(${slot})">Kaydet</button>` : ""}
              ${entry ? `<button class="top-btn" onclick="window.__game.load(${slot})">Yükle</button>` : ""}
              ${entry ? `<button class="top-btn danger-outline" onclick="window.__game.del(${slot})">Sil</button>` : ""}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function openModal() {
    renderSaveModal();
    document.getElementById("modal-backdrop").classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.add("hidden");
  }

  // --------------------------------------------------------------------------
  // SVG HEMICYCLE (450 SEATS)
  // --------------------------------------------------------------------------
  function renderHemicycleSVG(seats) {
    const totalDots = 90;
    const blocs = [
      { color: "#b91c1c", dots: Math.round((seats.chp / 450) * totalDots) },
      { color: "#0284c7", dots: seats.dsp ? Math.round((seats.dsp / 450) * totalDots) : 0 },
      { color: "#6d28d9", dots: Math.round((seats.other / 450) * totalDots) },
      { color: "#15803d", dots: Math.round((seats.msp / 450) * totalDots) },
      { color: "#1d4ed8", dots: Math.round((seats.ap / 450) * totalDots) },
      { color: "#b45309", dots: Math.round((seats.mhp / 450) * totalDots) }
    ];
    let sum = blocs.reduce((a, b) => a + b.dots, 0);
    while (sum < totalDots) { blocs[4].dots++; sum++; }
    while (sum > totalDots) {
      const biggest = blocs.reduce((m, b) => (b.dots > m.dots ? b : m), blocs[0]);
      biggest.dots--;
      sum--;
    }

    const colors = [];
    blocs.forEach((b) => {
      for (let i = 0; i < b.dots; i++) colors.push(b.color);
    });

    const rows = [
      { r: 50, count: 16 },
      { r: 66, count: 21 },
      { r: 82, count: 25 },
      { r: 98, count: 28 }
    ];
    const pts = [];
    rows.forEach((row) => {
      for (let i = 0; i < row.count; i++) {
        const t = i / (row.count - 1);
        const angle = Math.PI - t * Math.PI;
        pts.push({ angle, cx: 120 + row.r * Math.cos(angle), cy: 110 - row.r * Math.sin(angle) });
      }
    });
    pts.sort((a, b) => b.angle - a.angle);

    const dotsHtml = pts
      .map((p, idx) => `<circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="3.4" fill="${colors[idx]}" />`)
      .join("");

    return `
      <svg viewBox="0 0 240 122" style="width:100%;max-width:255px;margin:0 auto;display:block" role="img" aria-label="TBMM 450 Sandalye">
        ${dotsHtml}
        <text x="120" y="95" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)" class="mono">${seats.chp}</text>
        <text x="120" y="111" text-anchor="middle" font-size="11.5" fill="var(--ink-muted)">CHP / 450 (Hedef 226)</text>
      </svg>
    `;
  }

  // --------------------------------------------------------------------------
  // RENDERERS
  // --------------------------------------------------------------------------
  function renderStart() {
    const diffs = Object.values(D.DIFFICULTIES);
    const leaders = [D.LEADERS.inonu_ecevit, D.LEADERS.feyzioglu];

    return `
      <div class="fade-in">
        <div class="hero-box">
          ${V && V.BANNERS ? `<figure class="event-banner-wrap" style="margin-bottom:14px"><img class="event-banner-img" style="max-height:205px" src="${V.BANNERS.kurultay}" alt="CHP Kurultayı 1965–1980" /><figcaption class="event-banner-cap"><span>Cumhuriyet Halk Partisi • Büyük Kurultay &amp; Alternatif Tarih</span><span>1965–1980</span></figcaption></figure>` : ""}
          <div class="tag-badge event">1965–1980 • ALTERNATİF TARİH SİMÜLASYONU</div>
          <h2 class="passage-title" style="margin-top:10px">Ekim 1965: Yenilginin Ertesi Günü ve Büyük Kurultay</h2>
          <div class="passage-body">
            <p>1965 Genel Seçimleri'nde Süleyman Demirel'in Adalet Partisi %52.9 ile tek başına iktidar oldu; Cumhuriyet Halk Partisi ise %28.7'ye geriledi. 1965–1966 Kurultayı'nda <strong>İnönü / Ecevit Ortanın Solu</strong> seçeneğini seçersen <strong>1965–1972 arasında partiyi Genel Başkan İsmet İnönü yönetir</strong> (Genel Sekreter Bülent Ecevit), ardından <strong>Mayıs 1972 5. Olağanüstü Kurultayı'nda</strong> tarihi hesaplaşma gelir: <strong>Ya Bülent Ecevit, ya İsmet İnönü (ağır oy kaybı riski), ya da Turhan Feyzioğlu'nun dönüşü!</strong></p>
            <p>İstersen de doğrudan 1966'da <strong>Turhan Feyzioğlu</strong> ile Merkez Sağ CHP alternatif tarihini başlatabilirsin.</p>
          </div>

          <div class="choices-heading">1. Zorluk Seviyesi Seç:</div>
          <div class="diff-row">
            ${diffs
              .map(
                (df) => `
                <button class="diff-btn ${state.difficulty === df.id ? "active" : ""}" onclick="window.__game.setDiff('${df.id}')">
                  ${df.name}
                </button>`
              )
              .join("")}
          </div>
          <div style="font-size:0.82rem;color:var(--ink-muted);margin-top:6px">
            ${D.DIFFICULTIES[state.difficulty].desc}
          </div>
        </div>

        <div class="choices-heading" style="margin-bottom:10px">2. 1965–1966 Kurultayı — Başlangıç Rotanı Seç:</div>
        <div class="leader-grid">
          ${leaders
            .map(
              (L) => `
              <div class="leader-card ${L.cssClass}">
                <div>
                  <div class="leader-portrait-box" style="margin-bottom:12px">
                    ${renderPortraitHtml(L.id, true)}
                    <div>
                      <div class="tag-badge">${L.routeName}</div>
                      <h3 style="margin:6px 0 0;font-size:1.22rem">${L.name}</h3>
                    </div>
                  </div>
                  <div class="quote-box" style="margin:8px 0 10px;font-size:0.86rem">${L.slogan}</div>
                  <p style="font-size:0.87rem;color:var(--ink-muted);margin:0 0 10px">${L.summary}</p>
                  <ul style="margin:0;padding-left:18px;font-size:0.82rem;color:var(--ink)">
                    ${L.mechanics.map((m) => `<li style="margin-bottom:5px">${m}</li>`).join("")}
                  </ul>
                </div>
                <button class="primary-cta ${L.ctaClass}" onclick="window.__game.start('${L.id}')">
                  ${L.name} ile Başla →
                </button>
              </div>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderSidebar() {
    const L = D.LEADERS[state.leader];
    const polls = computePolls(state);
    const liveSeats = computeSeats(polls);

    const coupColor = state.coupRisk >= 65 ? "var(--crimson)" : state.coupRisk >= 42 ? "var(--amber)" : "var(--green)";
    const violColor = state.violence >= 55 ? "var(--crimson)" : state.violence >= 35 ? "var(--amber)" : "var(--green)";
    const ecoColor = state.economy >= 58 ? "var(--green)" : state.economy >= 42 ? "var(--amber)" : "var(--crimson)";
    const orgutVal = typeof state.orgut === "number" ? state.orgut : 55;
    const birlikVal = computeBirlik(state);
    const partiKriz = getPartiIciKriz(state);
    const kurultayIdx = getActiveTimeline(state).findIndex((t) => t.id === "ya_ben_ya_bulent");
    const kurultayKalan = Math.max(0, kurultayIdx - state.turn);

    let tabBody = "";

    if (state.sideTab === "status") {
      tabBody = `
        <div class="leader-portrait-box">
          ${renderPortraitHtml(state.leader, false)}
          <div style="min-width:0">
            <div style="font-family:Georgia,serif;font-weight:700;font-size:0.95rem;line-height:1.2">${L.name}</div>
            <div style="font-size:0.74rem;color:var(--ink-muted);margin-top:2px">${L.routeName}</div>
            <div style="font-size:0.75rem;font-weight:700;margin-top:3px;color:${state.govStatus !== "opposition" ? "var(--green)" : "var(--ink-muted)"}">${state.govLabel}</div>
          </div>
        </div>
        <div class="kv-row"><span class="kv-label">Parti Kaynağı</span><span class="kv-val mono">${state.budget} Kaynak</span></div>
        <div class="kv-row"><span class="kv-label">${partyLogo("chp")}Tahmini CHP Oyu</span><span class="kv-val mono" style="color:var(--crimson)">%${polls.chp} (${liveSeats.chp} mvk)</span></div>
        ${state.dspActive && polls.dsp > 0 ? `<div class="kv-row"><span class="kv-label">${partyLogo("dsp")}Rakip DSP (Ecevit)</span><span class="kv-val mono" style="color:#0284c7">%${polls.dsp} (${liveSeats.dsp} mvk)</span></div>` : ""}
        ${state.mcActive ? `<div style="margin:6px 0;padding:6px 9px;border-radius:6px;background:rgba(180,83,9,0.12);border:1px solid var(--amber);color:var(--amber);font-size:0.75rem;font-weight:700">⚔️ AP Milliyetçi Cephe (AP+MSP+MHP) İktidarda</div>` : ""}
        ${(state.kontrgerillaHeat || 0) > 0 ? `<div style="margin:6px 0;padding:6px 9px;border-radius:6px;background:rgba(185,28,28,0.08);border:1px solid var(--crimson);color:var(--crimson);font-size:0.75rem;font-weight:700">🕵️ Kontrgerilla Takibi: ${state.kontrgerillaHeat}/100${state.kontrgerillaHeat >= 35 ? " — Binalar önünde şüpheli hareketler!" : ""}</div>` : ""}
        ${(state.muhtiraDefiances || 0) > 0 ? `<div style="margin:6px 0;padding:6px 9px;border-radius:6px;background:rgba(185,28,28,0.14);border:1px solid var(--crimson);color:var(--crimson);font-size:0.75rem;font-weight:700">🪖 Muhtıra Dikleşmesi: ${state.muhtiraDefiances}/2 (Sonraki red = Anında Darbe!)</div>` : ""}

        ${
          state.ministries.length
            ? `<div class="ministry-chips">${state.ministries
                .map((m) => `<span class="ministry-chip">${D.MINISTRIES[m].short}</span>`)
                .join("")}</div>`
            : `<div style="font-size:0.76rem;color:var(--ink-muted);margin-top:4px">Bakanlık yok (Hükümet Kartları iktidara gelince açılır).</div>`
        }

        <div class="stat-section-title">12 Eylül &amp; Ülke Durumu</div>
        <div class="meter-wrap">
          <div class="meter-head">
            <span style="font-weight:700;color:${coupColor}">⚠ 12 Eylül Darbe Riski</span>
            <span class="mono" style="font-weight:700;color:${coupColor}">%${state.coupRisk}</span>
          </div>
          <div class="meter-track">
            <div class="meter-fill" style="width:${state.coupRisk}%;background:${coupColor}"></div>
            <div class="meter-threshold" style="left:65%" title="12 Eylül Eşiği (%65)"></div>
          </div>
        </div>

        <div class="meter-wrap">
          <div class="meter-head"><span>Ekonomi Gücü (Enflasyon %${state.inflation})</span><span class="mono">${state.economy}/100</span></div>
          <div class="meter-track"><div class="meter-fill" style="width:${state.economy}%;background:${ecoColor}"></div></div>
        </div>

        <div class="meter-wrap">
          <div class="meter-head"><span>Sokak Şiddeti / Anarşi</span><span class="mono">${state.violence}/100</span></div>
          <div class="meter-track"><div class="meter-fill" style="width:${state.violence}%;background:${violColor}"></div></div>
        </div>

        <div class="meter-wrap">
          <div class="meter-head"><span>TSK Güveni</span><span class="mono">${state.tskTrust}/100</span></div>
          <div class="meter-track"><div class="meter-fill" style="width:${state.tskTrust}%;background:var(--navy)"></div></div>
        </div>

        <div class="meter-wrap">
          <div class="meter-head"><span>Parti İçi Gerilim</span><span class="mono">${state.dissent}/100</span></div>
          <div class="meter-track"><div class="meter-fill" style="width:${state.dissent}%;background:${state.dissent >= 65 ? "var(--crimson)" : "var(--amber)"}"></div></div>
        </div>

        <div class="meter-wrap">
          <div class="meter-head"><span>Örgüt Gücü / Parti Birliği</span><span class="mono">${orgutVal} / ${birlikVal}</span></div>
          <div class="meter-track"><div class="meter-fill" style="width:${orgutVal}%;background:${orgutVal >= 50 ? "var(--green)" : orgutVal >= 30 ? "var(--amber)" : "var(--crimson)"}"></div></div>
        </div>

        ${partiKriz ? `<div style="margin:8px 0;padding:7px 9px;border-radius:6px;background:rgba(185,28,28,0.1);border:1px solid var(--crimson);color:var(--crimson);font-size:0.76rem;font-weight:600">🚨 ${partiKriz}</div>` : ""}

        <div class="stat-section-title">Zafer Hedefleri (1980)</div>
        ${state.leader === "inonu_ecevit" ? `<div class="goal-check" style="color:var(--amber);font-weight:600">⏳ Mayıs 1972 Kurultayı: İnönü vs Ecevit (${kurultayKalan} dönem)</div>` : ""}
        <div class="goal-check">${state.everInPower ? "✅" : "⬜"} İktidara gel (${state.turnsInPower} dönem)</div>
        <div class="goal-check">${state.presidentResolved ? "✅" : "⬜"} 1980 Cumhurbaşkanı kilidini çöz</div>
        <div class="goal-check">${state.coupRisk < 65 ? "✅" : "⚠️"} Darbe Riskini %65 altında tut (%${state.coupRisk})</div>
      `;
    } else if (state.sideTab === "polls") {
      tabBody = `
        <div class="stat-section-title">Anketlere Göre TBMM (450 Sandalye)</div>
        ${renderHemicycleSVG(liveSeats)}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:8px 0 12px;font-size:0.78rem" class="mono">
          <div>${partyLogo("chp")}<strong style="color:#b91c1c">CHP:</strong> %${polls.chp} (${liveSeats.chp})</div>
          ${polls.dsp > 0 ? `<div>${partyLogo("dsp")}<strong style="color:#0284c7">DSP:</strong> %${polls.dsp} (${liveSeats.dsp})</div>` : ""}
          <div>${partyLogo("ap")}<strong style="color:#1d4ed8">AP:</strong> %${polls.ap} (${liveSeats.ap})</div>
          <div>${partyLogo("msp")}<strong style="color:#15803d">MSP:</strong> %${polls.msp} (${liveSeats.msp})</div>
          <div>${partyLogo("mhp")}<strong style="color:#b45309">MHP:</strong> %${polls.mhp} (${liveSeats.mhp})</div>
          <div style="grid-column:1/-1"><strong style="color:#6d28d9">● Diğer (CGP/DP/Sol):</strong> %${polls.other} (${liveSeats.other})</div>
        </div>

        <div class="stat-section-title">Sınıfsal / Demografik Seçmen Desteği</div>
        ${D.DEMOGRAPHICS.map((dm) => {
          const r = state.demo[dm.id];
          return `
            <div class="demo-row">
              <div class="demo-head">
                <span>${dm.name} <span style="color:var(--ink-muted)">(%${dm.weight})</span></span>
                <span class="mono" style="color:var(--crimson);font-weight:700">CHP %${Math.round(r.chp)}${r.dsp > 0 ? ` <span style="color:#0284c7">/ DSP %${Math.round(r.dsp)}</span>` : ""}</span>
              </div>
              <div class="demo-bar" title="CHP %${r.chp}${r.dsp > 0 ? ` | DSP %${r.dsp}` : ""} | AP %${r.ap} | MSP %${r.msp} | MHP %${r.mhp} | Diğer %${r.other}">
                <div style="width:${r.chp}%;background:#b91c1c"></div>
                ${r.dsp > 0 ? `<div style="width:${r.dsp}%;background:#0284c7"></div>` : ""}
                <div style="width:${r.ap}%;background:#1d4ed8"></div>
                <div style="width:${r.msp}%;background:#15803d"></div>
                <div style="width:${r.mhp}%;background:#b45309"></div>
                <div style="width:${r.other}%;background:#6d28d9"></div>
              </div>
            </div>
          `;
        }).join("")}
      `;
    } else if (state.sideTab === "party") {
      const relLabel = (v) =>
        v >= 65 ? "Dostane" : v >= 48 ? "Ilımlı" : v >= 32 ? "Mesafeli" : "Düşmanca";
      tabBody = `
        <div class="stat-section-title">Teşkilat &amp; Parti Birliği</div>
        <div class="kv-row"><span class="kv-label">Parti Birliği (Kanat Dengesi)</span><span class="kv-val mono" style="color:${birlikVal >= 55 ? "var(--green)" : birlikVal >= 35 ? "var(--amber)" : "var(--crimson)"}">${birlikVal}/100</span></div>
        <div class="kv-row"><span class="kv-label">İl &amp; İlçe Örgüt Gücü</span><span class="kv-val mono" style="color:${orgutVal >= 50 ? "var(--green)" : orgutVal >= 25 ? "var(--amber)" : "var(--crimson)"}">${orgutVal}/100</span></div>
        ${partiKriz ? `<div style="margin:6px 0 8px;padding:7px 9px;border-radius:6px;background:rgba(185,28,28,0.1);border:1px solid var(--crimson);color:var(--crimson);font-size:0.76rem;font-weight:600">🚨 ${partiKriz}</div>` : ""}

        <div class="stat-section-title">Parti İçi Hizipler</div>
        ${Object.values(state.factions)
          .map(
            (f) => `
            <div class="meter-wrap">
              <div class="meter-head">
                <span style="font-weight:600">${f.name}</span>
                <span class="mono" style="font-size:0.76rem">Güç %${f.strength} • Sadakat ${f.loyalty}</span>
              </div>
              <div class="meter-track"><div class="meter-fill" style="width:${f.loyalty}%;background:${f.loyalty >= 60 ? "var(--green)" : f.loyalty >= 40 ? "var(--amber)" : "var(--crimson)"}"></div></div>
            </div>`
          )
          .join("")}

        <div class="stat-section-title">Diğer Partilerle İlişkiler</div>
        ${[
          { k: "ap", name: "Adalet Partisi (Demirel)" },
          { k: "msp", name: "Milli Selamet (Erbakan)" },
          { k: "center", name: "Merkez Partiler (CGP/DP)" },
          { k: "mhp", name: "MHP (Türkeş)" }
        ]
          .map(
            (p) => `
            <div class="kv-row">
              <span class="kv-label">${partyLogo(p.k)}${p.name}</span>
              <span class="kv-val mono">${state.relations[p.k]}/100 (${relLabel(state.relations[p.k])})</span>
            </div>`
          )
          .join("")}
      `;
    } else if (state.sideTab === "foreign") {
      const f = state.foreign || { usa: 52, eu: 52, ussr: 34 };
      const cd = state.diplomacyCooldown || 0;
      tabBody = `
        <div class="stat-section-title">Soğuk Savaş Dış Politika Dengesi</div>
        <div style="font-size:0.76rem;color:var(--ink-muted);margin-bottom:8px">
          Her bloğun <strong>buff</strong>'ı ve kırmızı çizgiyi aşarsan tetiklenen <strong>parti/ordu krizi</strong> vardır. Hamleler dönem harcamaz (${cd > 0 ? `<strong>${cd} dönem beklemede</strong>` : "<strong>Hamle hazır!</strong>"}).
        </div>
        ${D.FOREIGN_POWERS.map((fp) => {
          const val = f[fp.id];
          const isDanger = val >= fp.dangerThreshold - 6;
          const isBuff = val >= fp.buffThreshold;
          const isLow = val <= (fp.id === "ussr" ? 18 : 25);
          const barColor = val >= fp.dangerThreshold
            ? "var(--crimson)"
            : isDanger
            ? "var(--amber)"
            : isBuff
            ? "var(--green)"
            : isLow
            ? "var(--crimson)"
            : "var(--navy)";
          const statusBadge = val >= fp.dangerThreshold
            ? "🚨 KRİZ EŞİĞİ!"
            : isDanger
            ? "⚠️ Eşik Yakın"
            : isBuff
            ? "✅ Buff Aktif"
            : isLow
            ? "⚠️ Soğuk / Baskı"
            : "Dengeli";
          return `
            <div class="fp-card">
              <div class="meter-head" style="margin-bottom:4px">
                <span style="font-weight:700">${fp.flag} ${fp.name}</span>
                <span class="mono" style="font-weight:700;color:${barColor}">${val}/100 • ${statusBadge}</span>
              </div>
              <div class="meter-track">
                <div class="meter-fill" style="width:${val}%;background:${barColor}"></div>
                <div class="meter-threshold" style="left:${fp.dangerThreshold}%" title="Kriz Eşiği (%${fp.dangerThreshold})"></div>
              </div>
              <div style="font-size:0.73rem;color:var(--green);margin-top:5px">✓ ${fp.buffText}</div>
              <div style="font-size:0.73rem;color:var(--crimson);margin-top:2px">⚠ ${fp.dangerText}</div>
              <div style="font-size:0.72rem;color:var(--ink-muted);margin-top:2px">• ${fp.lowText}</div>
              <div class="fp-actions">
                <button class="fp-btn" ${cd > 0 || state.screen !== "play" || state.pendingForeignCrisis ? "disabled" : ""} onclick="window.__game.fp('${fp.id}','closer')">${fp.closerLabel}</button>
                <button class="fp-btn" ${cd > 0 || state.screen !== "play" || state.pendingForeignCrisis ? "disabled" : ""} onclick="window.__game.fp('${fp.id}','distance')">${fp.distanceLabel}</button>
              </div>
            </div>
          `;
        }).join("")}
      `;
    } else {
      tabBody = `
        <div class="stat-section-title">Aktif Kurmay Danışmanlar</div>
        <div style="font-size:0.76rem;color:var(--ink-muted);margin-bottom:8px">
          Danışman yetenekleri <strong>dönem harcamadan</strong> hemen uygulanır!
        </div>
        ${state.advisors
          .map((aid) => {
            const adv = D.ADVISORS[aid];
            const cd = state.advisorCooldowns[aid] || 0;
            return `
              <div class="advisor-card">
                <div class="advisor-head">
                  <span class="advisor-name">${adv.name}</span>
                  <span class="advisor-role">${adv.role}</span>
                </div>
                <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:4px">${adv.desc}</div>
                <button class="advisor-btn" ${cd > 0 || state.screen !== "play" ? "disabled" : ""} onclick="window.__game.advisor('${aid}')">
                  ${cd > 0 ? `Beklemede (${cd} dönem kaldı)` : `▸ ${adv.abilityName}`}
                </button>
              </div>
            `;
          })
          .join("")}

        <div class="stat-section-title">Tarihçe (${state.log.length})</div>
        <div style="max-height:200px;overflow-y:auto">
          ${state.log
            .slice(0, 15)
            .map((item) => `<div class="log-item"><strong class="mono">${item.date}:</strong> ${item.text}</div>`)
            .join("")}
        </div>
      `;
    }

    return `
      <aside class="sidebar-panel">
        <div class="side-tabs">
          <button class="side-tab ${state.sideTab === "status" ? "active" : ""}" onclick="window.__game.sideTab('status')">Durum</button>
          <button class="side-tab ${state.sideTab === "polls" ? "active" : ""}" onclick="window.__game.sideTab('polls')">TBMM</button>
          <button class="side-tab ${state.sideTab === "party" ? "active" : ""}" onclick="window.__game.sideTab('party')">Parti</button>
          <button class="side-tab ${state.sideTab === "foreign" ? "active" : ""}" onclick="window.__game.sideTab('foreign')">Dış</button>
          <button class="side-tab ${state.sideTab === "advisors" ? "active" : ""}" onclick="window.__game.sideTab('advisors')">Kurmay</button>
        </div>
        ${tabBody}
      </aside>
    `;
  }

  function renderOutcomeBanner() {
    if (!state.lastOutcome) return "";
    const o = state.lastOutcome;
    return `
      <div class="outcome-banner fade-in">
        <div style="font-size:0.78rem;font-weight:700;color:var(--ink-muted)">${o.date} • ${o.title}</div>
        <div style="font-size:0.9rem;margin-top:3px">${o.msg}</div>
        <div class="delta-row">
          ${o.chips.map((c) => `<span class="delta-chip ${c.cls} mono">${c.text}</span>`).join("")}
          ${o.passiveNotes.map((n) => `<span class="delta-chip neu">${n}</span>`).join("")}
        </div>
      </div>
    `;
  }

  function renderMainPlay() {
    const activeTl = getActiveTimeline(state);
    const totalTurns = activeTl.length;
    const dateStr = formatTurnDate(state.turn, state);
    const progressPct = Math.round(((state.turn + 1) / totalTurns) * 100);

    // 0a. Triggered Genelkurmay Muhtırası (Highest Priority!)
    if (state.pendingMuhtira) {
      const mEv = D.getMuhtiraEvent(state.pendingMuhtira, state);
      if (mEv) {
        return `
          <div class="panel fade-in" style="border:2px solid var(--crimson)">
            <div class="date-ribbon">
              <span class="date-pill">${dateStr}</span>
              <span class="tag-badge event">${mEv.tag}</span>
              <span class="mono" style="font-size:0.78rem;color:var(--crimson);font-weight:800">GENELKURMAY ÜLTİMATOMU</span>
            </div>

            ${renderOutcomeBanner()}
            ${renderEventBannerHtml("muhtira")}

            <h2 class="passage-title party-emblem-lg" style="color:var(--crimson)">${partyLogo("tsk")}${mEv.title}</h2>
            <div class="passage-body"><p>${mEv.body}</p></div>

            <div class="choices-heading">Muhtıraya Yanıtını Ver:</div>
            <div class="choice-list">
              ${mEv.choices
                .map(
                  (c, i) => `
                  <button class="choice-btn" onclick="window.__game.pickMuhtira(${i})">
                    <div class="choice-top">
                      <span class="choice-title">▸ ${c.title}</span>
                    </div>
                    <p class="choice-desc">${c.desc}</p>
                    <p class="choice-hint">${c.hint}</p>
                  </button>`
                )
                .join("")}
            </div>
          </div>
        `;
      }
    }

    // 0. Triggered Foreign Policy Crisis Event (USA / EU / USSR threshold!)
    if (state.pendingForeignCrisis) {
      const fEv = D.getForeignCrisisEvent(state.pendingForeignCrisis, state);
      if (fEv) {
        return `
          <div class="panel fade-in">
            <div class="date-ribbon">
              <span class="date-pill">${dateStr}</span>
              <span class="tag-badge event">${fEv.tag}</span>
              <span class="mono" style="font-size:0.78rem;color:var(--crimson);font-weight:700">ACİL DIŞ POLİTİKA KRİZİ</span>
            </div>

            ${renderOutcomeBanner()}

            <h2 class="passage-title">${fEv.title}</h2>
            <div class="passage-body"><p>${fEv.body}</p></div>

            <div class="choices-heading">Krize Yanıtını Ver:</div>
            <div class="choice-list">
              ${fEv.choices
                .map(
                  (c, i) => `
                  <button class="choice-btn" onclick="window.__game.pickForeignCrisis(${i})">
                    <div class="choice-top">
                      <span class="choice-title">▸ ${c.title}</span>
                    </div>
                    <p class="choice-desc">${c.desc}</p>
                    <p class="choice-hint">${c.hint}</p>
                  </button>`
                )
                .join("")}
            </div>
          </div>
        `;
      }
    }

    // 0b. Triggered Kontrgerilla / Suspicious Activity Crisis Event (Ecevit route!)
    if (state.pendingKgEvent) {
      const kgEv = D.getKontrgerillaEvent(state.pendingKgEvent, state);
      if (kgEv) {
        return `
          <div class="panel fade-in">
            <div class="date-ribbon">
              <span class="date-pill">${dateStr}</span>
              <span class="tag-badge event">${kgEv.tag}</span>
              <span class="mono" style="font-size:0.78rem;color:var(--crimson);font-weight:700">GÜVENLİK ALARMI</span>
            </div>

            ${renderOutcomeBanner()}
            ${renderEventBannerHtml("kontrgerilla")}

            <h2 class="passage-title party-emblem-lg">${partyLogo("kg")}${kgEv.title}</h2>
            <div class="passage-body"><p>${kgEv.body}</p></div>

            <div class="choices-heading">Acil Kararını Ver:</div>
            <div class="choice-list">
              ${kgEv.choices
                .map(
                  (c, i) => `
                  <button class="choice-btn" onclick="window.__game.pickKg(${i})">
                    <div class="choice-top">
                      <span class="choice-title">▸ ${c.title}</span>
                    </div>
                    <p class="choice-desc">${c.desc}</p>
                    <p class="choice-hint">${c.hint}</p>
                  </button>`
                )
                .join("")}
            </div>
          </div>
        `;
      }
    }

    const slot = activeTl[state.turn];
    const ev = slot && slot.type === "event" ? D.getTimelineEvent(slot.id, state) : null;

    // 1. Historical Event Passage
    if (ev) {
      const inGovNow = state.govStatus !== "opposition";
      return `
        <div class="panel fade-in">
          <div class="date-ribbon">
            <span class="date-pill">${dateStr}</span>
            <span class="tag-badge event">${ev.tag}</span>
            <span class="tag-badge ${inGovNow ? "gov" : "party"}">${inGovNow ? "🏛️ İktidar Konumu" : "🗣️ Ana Muhalefet Konumu"}</span>
            <span class="mono" style="font-size:0.78rem;color:var(--ink-muted)">Dönem ${state.turn + 1} / ${totalTurns} (%${progressPct})</span>
          </div>

          ${renderOutcomeBanner()}
          ${renderEventBannerHtml(slot.id)}

          <h2 class="passage-title">${ev.title}</h2>
          <div class="passage-body"><p>${ev.body}</p></div>

          <div class="choices-heading">${inGovNow ? "Hükümet Kararını Ver:" : "Muhalefet Tavrını / Tavsiyeni Belirle:"}</div>
          <div class="choice-list">
            ${ev.choices
              .map(
                (c, i) => `
                <button class="choice-btn" onclick="window.__game.pickEvent(${i})">
                  <div class="choice-top">
                    <span class="choice-title">▸ ${c.title}</span>
                  </div>
                  <p class="choice-desc">${c.desc}</p>
                  <p class="choice-hint">${c.hint}</p>
                </button>`
              )
              .join("")}
          </div>
        </div>
      `;
    }

    // 2. Inspecting a Selected Card from Hand
    if (state.activeCardId) {
      const allCards = [...D.PARTY_CARDS, ...D.GOV_CARDS];
      const card = allCards.find((c) => c.id === state.activeCardId);
      if (card) {
        return `
          <div class="panel fade-in">
            <div class="date-ribbon">
              <span class="date-pill">${dateStr}</span>
              <span class="tag-badge ${card.deck === "gov" ? "gov" : "party"}">${card.kicker}</span>
              <button class="top-btn" onclick="window.__game.backToHand()">← Başka Kart Seç</button>
            </div>

            <h2 class="passage-title">${card.title}</h2>
            <div class="passage-body"><p>${card.desc}</p></div>

            <div class="choices-heading">Uygulamak İstediğin Seçeneği Seç:</div>
            <div class="choice-list">
              ${card.choices
                .map((c, idx) => {
                  const cantAfford = (c.cost || 0) > state.budget;
                  return `
                    <button class="choice-btn ${card.deck === "gov" ? "gov-choice" : ""}" ${cantAfford ? "disabled" : ""} onclick="window.__game.pickCardChoice('${card.id}', ${idx})">
                      <div class="choice-top">
                        <span class="choice-title">▸ ${c.title}</span>
                        <span class="choice-cost mono">${c.cost ? `${c.cost} Kaynak` : "Ücretsiz"}</span>
                      </div>
                      <p class="choice-desc">${c.desc}</p>
                      <p class="choice-hint">${cantAfford ? "⚠️ Yetersiz Kaynak (Parti Hazinesi kartıyla kaynak topla!)" : c.hint}</p>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </div>
        `;
      }
    }

    // 3. Free Strategy Turn — SPD-Style Card Hand!
    const inGov = state.govStatus !== "opposition";
    const availableGovCards = inGov
      ? D.GOV_CARDS.filter((c) => !c.ministry || state.ministries.includes(c.ministry))
      : [];

    if (!inGov && state.selectedDeck === "gov") {
      state.selectedDeck = "party";
    }

    const shownCards = state.selectedDeck === "gov" ? availableGovCards : D.PARTY_CARDS;

    return `
      <div class="panel fade-in">
        <div class="date-ribbon">
          <span class="date-pill">${dateStr}</span>
          <span class="tag-badge">STRATEJİ DÖNEMİ • KART SEÇ</span>
          <span class="mono" style="font-size:0.78rem;color:var(--ink-muted)">Dönem ${state.turn + 1} / ${totalTurns} (%${progressPct})</span>
        </div>

        ${renderOutcomeBanner()}

        <h2 class="passage-title">Gündem Masası: Bu Dönem Neye Odaklanacağız?</h2>
        <p style="font-size:0.9rem;color:var(--ink-muted);margin:0 0 14px">
          Aşağıdaki destelerden bir kart seçerek hamleni yap. Ayrıca sağdaki <strong>Kurmay</strong> sekmesinden danışman yeteneklerini dönem harcamadan kullanabilirsin.
        </p>

        <div class="deck-tabs">
          <button class="deck-pill ${state.selectedDeck === "party" ? "active" : ""}" onclick="window.__game.deck('party')">
            Parti İşleri Kartları (${D.PARTY_CARDS.length})
          </button>
          <button class="deck-pill gov-tab ${state.selectedDeck === "gov" ? "active" : ""}" ${!inGov ? "disabled" : ""} onclick="window.__game.deck('gov')">
            ${inGov ? `Hükümet & Bakanlık Kartları (${availableGovCards.length})` : "🔒 Hükümet Kartları (İktidarda Açılır)"}
          </button>
        </div>

        <div class="card-hand">
          ${shownCards
            .map(
              (card) => `
              <button class="action-card ${card.deck === "gov" ? "gov-card" : ""}" onclick="window.__game.openCard('${card.id}')">
                <div>
                  <div class="action-card-kicker">${card.kicker}</div>
                  <div class="action-card-title">${card.title}</div>
                  <div class="action-card-desc">${card.desc}</div>
                </div>
                <div style="margin-top:10px;font-size:0.78rem;font-weight:700;color:${card.deck === "gov" ? "var(--navy)" : "var(--crimson)"}">
                  Kartı Aç →
                </div>
              </button>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderElectionMain() {
    const pe = state.pendingElection;
    const s = pe.seats;
    const p = pe.polls;
    const isHist69 = !!pe.isHistorical1969;
    const thirdLabel = isHist69 ? "GP (Güven Partisi)" : "MSP";
    const otherLabel = isHist69 ? "Diğer (Bğmsz 13, BP 8, MP 6, YTP 6, TİP 2)" : "Diğer";
    const canSingle = !isHist69 && s.chp >= 226;
    const canGrand = !isHist69 && s.chp + s.ap >= 226 && state.relations.ap >= 72;
    const canMsp = !isHist69 && s.chp + s.msp >= 214 && s.chp >= 145 && state.relations.msp >= 28;
    const canCenter = !isHist69 && s.chp + s.other >= 218 && s.chp >= 140 && state.relations.center >= 38;

    return `
      <div class="panel fade-in">
        <div class="date-ribbon">
          <span class="date-pill">${isHist69 ? "12 EKİM 1969 GENEL SEÇİMLERİ" : `${pe.year} GENEL SEÇİMLERİ`}</span>
          <span class="tag-badge event">${isHist69 ? "14. DÖNEM TBMM • GERÇEK SEÇİM SONUCU" : "YSK KESİN SONUÇLARI"}</span>
        </div>

        <h2 class="passage-title">
          ${isHist69
            ? "1969 Seçimleri: AP 256 Sandalyeyle Tek Başına İktidar — İsmet İnönü'lü CHP %27.4 (143 Sandalye)"
            : canSingle
            ? `Büyük Zafer! CHP %${p.chp} ile Tek Başına İktidar (${s.chp} Sandalye)!`
            : s.chp >= s.ap
            ? `CHP %${p.chp} ile 1. Parti! Koalisyon Masası Kuruluyor`
            : `AP Önde Bitirdi — CHP %${p.chp} (${s.chp} Sandalye) Aldı`}
        </h2>

        ${isHist69 ? `<p style="font-size:0.9rem;color:var(--ink-muted);margin:0 0 12px">12 Ekim 1969 seçimlerinde Süleyman Demirel'in Adalet Partisi %46.5 oy ve 256 sandalye ile tek başına iktidar oldu. İsmet İnönü liderliğindeki CHP, Turhan Feyzioğlu'nun Güven Partisi kopuşuna rağmen %27.4 oy ile 143 milletvekili çıkararak Ana Muhalefet görevini sürdürdü. Asıl büyük iktidar ve liderlik sınavı 1972 Kurultayı ve 1973 Seçimi olacak!</p>` : ""}

        <div style="margin:14px 0">
          ${renderHemicycleSVG(s)}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:16px;font-size:0.84rem" class="mono">
          <div class="log-item">${partyLogo("chp")}<strong style="color:#b91c1c">CHP:</strong> %${p.chp} (${s.chp} mvk)</div>
          ${p.dsp > 0 ? `<div class="log-item">${partyLogo("dsp")}<strong style="color:#0284c7">DSP (Ecevit):</strong> %${p.dsp} (${s.dsp} mvk)</div>` : ""}
          <div class="log-item">${partyLogo("ap")}<strong style="color:#1d4ed8">AP:</strong> %${p.ap} (${s.ap} mvk)</div>
          <div class="log-item">${partyLogo("msp")}<strong style="color:#15803d">${thirdLabel}:</strong> %${p.msp} (${s.msp} mvk)</div>
          <div class="log-item">${partyLogo("mhp")}<strong style="color:#b45309">MHP:</strong> %${p.mhp} (${s.mhp} mvk)</div>
          <div class="log-item" style="grid-column:1/-1"><strong style="color:#6d28d9">${otherLabel}:</strong> %${p.other} (${s.other} mvk)</div>
        </div>

        <div class="choices-heading">${isHist69 ? "14. Dönem TBMM Açılıyor:" : "Hükümet Formülünü Seç:"}</div>
        <div class="choice-list">
          ${
            isHist69
              ? `<button class="choice-btn" onclick="window.__game.coalition('opposition')">
                  <div class="choice-top"><span class="choice-title">▸ Ana Muhalefet Olarak 14. Dönem TBMM'ye Gir (143 Sandalye)</span><span class="choice-cost">Tarihsel Sonuç</span></div>
                  <p class="choice-desc">AP tek başına 256 sandalye ile hükümeti kurdu. 1970–1972 sürecine ve 5. Olağanüstü Kurultay'a hazırlan!</p>
                </button>`
              : `
          ${
            canSingle
              ? `<button class="choice-btn safe-choice" onclick="window.__game.coalition('single')">
                  <div class="choice-top"><span class="choice-title">▸ Tek Başına CHP Hükümeti Kur! (${s.chp}/450)</span><span class="choice-cost">5 Bakanlık</span></div>
                  <p class="choice-desc">Tüm kritik bakanlıkları al ve kendi programını eksiksiz uygula.</p>
                </button>`
              : ""
          }

          <button class="choice-btn gov-choice" ${!canGrand ? "disabled" : ""} onclick="window.__game.coalition('grand')">
            <div class="choice-top">
              <span class="choice-title">▸ CHP–AP Büyük Koalisyonu (${s.chp + s.ap} Sandalye)</span>
              <span class="choice-cost">${canGrand ? "2 Bakanlık Seç (+14 Gerilim)" : `🔒 Çok Zor: AP İlişkisi ≥ 72 (Şu an ${state.relations.ap})`}</span>
            </div>
            <p class="choice-desc">Demirel ile çok zorlu Büyük Uzlaşma! Darbe riskini düşürür ama sadece 2 bakanlık verir ve parti içinde sert tepki doğurur.</p>
          </button>

          ${
            s.chp + s.msp >= 214
              ? `<button class="choice-btn gov-choice" ${!canMsp ? "disabled" : ""} onclick="window.__game.coalition('msp')">
                  <div class="choice-top">
                    <span class="choice-title">▸ CHP–MSP Koalisyonu (${s.chp + s.msp} Sandalye) — Tarihsel 1973–74 Formülü!</span>
                    <span class="choice-cost">${canMsp ? "3 Bakanlık Seç" : `MSP İlişkisi ≥ 28 (Şu an ${state.relations.msp})`}</span>
                  </div>
                  <p class="choice-desc">Necmettin Erbakan'ın MSP'siyle tarihi koalisyon kurup Başbakanlığı al! Haşhaş ve Kıbrıs dönemini iktidarda yönet.</p>
                </button>`
              : ""
          }

          ${
            s.chp + s.other >= 218
              ? `<button class="choice-btn gov-choice" ${!canCenter ? "disabled" : ""} onclick="window.__game.coalition('center')">
                  <div class="choice-top">
                    <span class="choice-title">▸ CHP + Merkez Partiler / Bağımsızlar Koalisyonu (${s.chp + s.other} Sandalye)</span>
                    <span class="choice-cost">${canCenter ? "4 Bakanlık Seç" : `Merkez İlişkisi ≥ 38 (Şu an ${state.relations.center})`}</span>
                  </div>
                  <p class="choice-desc">CGP/DP ve bağımsızlarla dengeli bir merkez hükümeti kur.</p>
                </button>`
              : ""
          }

          <button class="choice-btn" onclick="window.__game.coalition('opposition')">
            <div class="choice-top"><span class="choice-title">▸ Ana Muhalefette Kal</span><span class="choice-cost">0 Bakanlık</span></div>
            <p class="choice-desc">Hükümet yıpranmasına girmeden parti örgütünü güçlendir ve sonraki seçime hazırlan.</p>
          </button>`
          }
        </div>
      </div>
    `;
  }

  function renderMinistryPicker() {
    const pc = state.pendingCoalition;
    const allM = Object.values(D.MINISTRIES);
    const done = state.pickedMinistries.length === pc.quota;

    return `
      <div class="panel fade-in">
        <div class="date-ribbon">
          <span class="date-pill">BAKANLIK PAZARLIĞI</span>
          <span class="tag-badge gov">${pc.label}</span>
        </div>
        <h2 class="passage-title">CHP Hangi ${pc.quota} Bakanlığı Üstlensin?</h2>
        <p style="font-size:0.9rem;color:var(--ink-muted)">
          Seçtiğin her bakanlık, Hükümet Kartları destende o bakanlığa özel güçlü politika kartını açar.
          (Seçilen: <strong class="mono">${state.pickedMinistries.length} / ${pc.quota}</strong>)
        </p>

        <div class="ministry-grid">
          ${allM
            .map((m) => {
              const sel = state.pickedMinistries.includes(m.id);
              return `
                <button class="ministry-pick ${sel ? "selected" : ""}" onclick="window.__game.toggleMin('${m.id}')">
                  <div style="font-weight:700;font-size:0.95rem">${sel ? "✅ " : ""}${m.name}</div>
                  <div style="font-size:0.8rem;color:var(--ink-muted);margin-top:4px">${m.desc}</div>
                </button>
              `;
            })
            .join("")}
        </div>

        <button class="primary-cta navy" ${!done ? "disabled" : ""} style="${!done ? "opacity:0.45;cursor:not-allowed" : ""}" onclick="window.__game.confirmMin()">
          ${done ? `${pc.label} Kabinesini Kur →` : `Devam etmek için ${pc.quota} bakanlık seç`}
        </button>
      </div>
    `;
  }

  function renderEnding() {
    const E = state.ending;
    const L = D.LEADERS[state.leader];
    const polls = computePolls(state);

    return `
      <div class="panel fade-in" style="max-width:860px;margin:0 auto">
        <div class="date-ribbon">
          <span class="tag-badge ${E.tone === "danger" ? "event" : "gov"}">${E.badge}</span>
          <span class="mono" style="font-size:1.3rem;font-weight:800;color:${E.tone === "danger" ? "var(--crimson)" : "var(--green)"}">NOT: ${E.grade}</span>
        </div>

        ${renderEventBannerHtml(E.tone === "danger" ? "oniki_eylul_80" : "ya_ben_ya_bulent", E.tone === "danger" ? "12 Eylül 1980 • Demokrasi Kesintiye Uğradı" : "1980 • Kesintisiz Parlamenter Demokrasi Zaferi")}
        <div class="leader-portrait-box" style="margin-bottom:14px">
          ${renderPortraitHtml(state.leader, true)}
          <div>
            <h2 class="passage-title" style="margin:0">${E.title}</h2>
            <div style="font-size:0.82rem;color:var(--ink-muted);margin-top:4px">${L.name} • ${L.routeName}</div>
          </div>
        </div>
        <div class="passage-body"><p>${E.text}</p></div>
        <div class="quote-box">${E.note}</div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:16px 0" class="mono">
          <div class="log-item"><strong>Son Lider:</strong><br/>${L.name} (${L.routeName})</div>
          <div class="log-item"><strong>Final CHP Oyu:</strong><br/>%${polls.chp} • ${state.govLabel}</div>
          <div class="log-item"><strong>12 Eylül Darbe Riski:</strong><br/>%${state.coupRisk} (TSK: ${state.tskTrust})</div>
          <div class="log-item"><strong>İktidar Süresi:</strong><br/>${state.turnsInPower} Dönem • Ekonomi: ${state.economy}</div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px">
          <button class="primary-cta" style="width:auto;margin:0;padding:10px 18px" onclick="window.__game.restart()">
            Yeni Kurultay Başlat (Başka Bir Rota Dene!)
          </button>
          <button class="top-btn" onclick="window.__game.start('${state.startLeader || "inonu_ecevit"}')">
            Aynı Başlangıçla Tekrar Oyna
          </button>
        </div>

        <div class="stat-section-title" style="margin-top:22px">Tarih Defterin (1965–1980)</div>
        <div style="max-height:240px;overflow-y:auto">
          ${state.log.map((i) => `<div class="log-item"><strong class="mono">${i.date}:</strong> ${i.text}</div>`).join("")}
        </div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById("game-root");
    const sub = document.getElementById("masthead-sub");
    const undoBtn = document.getElementById("btn-undo");
    if (undoBtn) undoBtn.disabled = undoStack.length === 0 || state.screen === "start";

    if (state.screen === "start") {
      if (sub) sub.textContent = "Türkiye Siyaseti & Demokrasi Simülasyonu • 1965–1980 • v2.9";
      root.innerHTML = renderStart();
      return;
    }

    if (sub) {
      const L = D.LEADERS[state.leader];
      sub.textContent = `${L.name} • ${L.routeName} • ${formatTurnDate(Math.min(state.turn, getMaxTurns(state) - 1), state)}`;
    }

    if (state.screen === "ending") {
      root.innerHTML = renderEnding();
      return;
    }

    const leftHtml =
      state.screen === "election"
        ? renderElectionMain()
        : state.screen === "ministries"
        ? renderMinistryPicker()
        : renderMainPlay();

    root.innerHTML = `
      <div class="spd-layout">
        <div>${leftHtml}</div>
        ${renderSidebar()}
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // GLOBAL WIRE-UP
  // --------------------------------------------------------------------------
  window.__game = {
    setDiff: (id) => {
      state.difficulty = id;
      render();
    },
    start: (leaderId) => {
      const diff = state.difficulty || "standart";
      undoStack = [];
      state = createGame(leaderId, diff);
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    restart: () => {
      undoStack = [];
      state = { screen: "start", difficulty: state.difficulty || "standart" };
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    sideTab: (t) => {
      state.sideTab = t;
      render();
    },
    deck: (d) => {
      state.selectedDeck = d;
      state.activeCardId = null;
      render();
    },
    openCard: (id) => {
      state.activeCardId = id;
      render();
    },
    backToHand: () => {
      state.activeCardId = null;
      render();
    },
    pickCardChoice: (cardId, idx) => {
      const all = [...D.PARTY_CARDS, ...D.GOV_CARDS];
      const card = all.find((c) => c.id === cardId);
      if (!card) return;
      const choice = card.choices[idx];
      if (!choice || (choice.cost || 0) > state.budget) return;
      const res = choice.apply(state);
      commitTurn(choice.title, res, card.title);
    },
    pickEvent: (idx) => {
      const slot = getActiveTimeline(state)[state.turn];
      if (!slot || slot.type !== "event") return;
      const ev = D.getTimelineEvent(slot.id, state);
      if (!ev || !ev.choices || !ev.choices[idx]) return;
      const choice = ev.choices[idx];
      const res = choice.apply(state);
      commitTurn(choice.title, res, ev.tag);
    },
    advisor: (id) => useAdvisor(id),
    fp: (powerId, dir) => doForeignAction(powerId, dir),
    pickForeignCrisis: (idx) => resolveForeignCrisis(idx),
    pickKg: (idx) => resolveKontrgerillaEvent(idx),
    pickMuhtira: (idx) => resolveMuhtira(idx),
    coalition: (type) => chooseCoalitionType(type),
    toggleMin: (mId) => toggleMinistryPick(mId),
    confirmMin: () => confirmCoalitionMinistries(),
    save: (slot) => saveToSlot(slot),
    load: (slot) => loadFromSlot(slot),
    del: (slot) => deleteSlot(slot)
  };

  // Top bar buttons
  document.getElementById("btn-undo").addEventListener("click", () => {
    if (!undoStack.length) return;
    state = undoStack.pop();
    render();
  });
  document.getElementById("btn-save").addEventListener("click", openModal);
  document.getElementById("btn-close-modal").addEventListener("click", closeModal);
  document.getElementById("modal-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "modal-backdrop") closeModal();
  });
  document.getElementById("btn-theme").addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");
  });
  document.getElementById("btn-restart").addEventListener("click", () => {
    window.__game.restart();
  });

  // Hydrate top-left masthead emblem with official CHP logo
  if (V && V.LOGO_SRCS && V.LOGO_SRCS.chp) {
    const oldLogo = document.querySelector(".six-arrows-logo");
    if (oldLogo) {
      const img = document.createElement("img");
      img.className = "masthead-logo-img";
      img.src = V.LOGO_SRCS.chp;
      img.alt = "CHP Resmi Logosu";
      oldLogo.replaceWith(img);
    }
  }

  render();
})();
