/* ============================================================================
   CHP: Alternatif Bir Tarih (1965–1980) — v2.0
   Tüm 45 Tarihsel CHP Olayı (Olaylar.java) + Dünya Olayları + Dış Politika + Kartlar
   ============================================================================ */

window.CHP_DATA = (function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. ZORLUK SEVİYELERİ
  // --------------------------------------------------------------------------
  const DIFFICULTIES = {
    rahat: {
      id: "rahat",
      name: "Rahat / Hikâye Modu",
      desc: "Daha rahat başlangıç kaynağı (+2 Kaynak), daha yumuşak darbe baskısı ve dengeli oy kaybı.",
      startBudgetBonus: 2,
      coupMultiplier: 0.72,
      inonuBleed: 1.0
    },
    standart: {
      id: "standart",
      name: "Standart (Tarihsel & Zorlu)",
      desc: "Gerçekçi 1965–1980 dengesi: Orta hızda artan darbe riski, 45 tarihsel CHP olayı, dünya krizleri ve tarihsel (+%3–5) oy tavanı.",
      startBudgetBonus: 0,
      coupMultiplier: 1.0,
      inonuBleed: 1.7
    },
    zor: {
      id: "zor",
      name: "Tarihsel Buhran (Çok Zor)",
      desc: "Acımasız 1970'ler buhranı: Çok kısıtlı bütçe, hızlı tırmanan sokak şiddeti ve yüksek darbe baskısı.",
      startBudgetBonus: -1,
      coupMultiplier: 1.25,
      inonuBleed: 2.3
    }
  };

  // --------------------------------------------------------------------------
  // 2. DEMOGRAFİK SEÇMEN KİTLELERİ
  // --------------------------------------------------------------------------
  const DEMOGRAPHICS = [
    { id: "workers", name: "İşçiler & Emekçiler", weight: 20 },
    { id: "farmers", name: "Köylüler & Çiftçiler", weight: 32 },
    { id: "middle", name: "Memurlar & Kentli Orta Sınıf", weight: 18 },
    { id: "business", name: "Esnaf & Sanayiciler", weight: 10 },
    { id: "youth", name: "Gençlik & Aydınlar", weight: 8 },
    { id: "conservative", name: "Muhafazakâr / Taşra Tabanı", weight: 12 }
  ];

  // --------------------------------------------------------------------------
  // 3. BAKANLIKLAR
  // --------------------------------------------------------------------------
  const MINISTRIES = {
    interior: {
      id: "interior",
      name: "İçişleri Bakanlığı",
      short: "İçişleri",
      desc: "Emniyet teşkilatı, Pol-Der/Pol-Bir tarafsızlığı ve sokak şiddetini bitirme kartını açar."
    },
    economy: {
      id: "economy",
      name: "Maliye & Ekonomi Bakanlığı",
      short: "Ekonomi",
      desc: "Enflasyon, döviz kıtlığı, KİT reformu ve IMF/Planlı Kalkınma kartını açar."
    },
    foreign: {
      id: "foreign",
      name: "Dışişleri Bakanlığı",
      short: "Dışişleri",
      desc: "AET/AB kredileri, SSCB ağır sanayi anlaşmaları ve çok yönlü diplomasi kartını açar."
    },
    labor: {
      id: "labor",
      name: "Çalışma & Tarım Bakanlığı",
      short: "Tarım & Emek",
      desc: "Toprak reformu, Köykent, taban fiyatları ve işçi/köylü oyu kartını açar."
    },
    defense: {
      id: "defense",
      name: "Milli Savunma Bakanlığı",
      short: "Milli Savunma",
      desc: "TSK sadakati, ASELSAN/savunma sanayii ve darbe riskini doğrudan düşürme kartını açar."
    }
  };

  // --------------------------------------------------------------------------
  // 4. KURULTAY LİDERLERİ / İDEOLOJİK ROTALAR
  // --------------------------------------------------------------------------
  const LEADERS = {
    inonu_ecevit: {
      id: "inonu_ecevit",
      playableAtStart: true,
      name: "İsmet İnönü & Bülent Ecevit",
      routeName: "Ortanın Solu İttifakı (1965–1972)",
      cssClass: "ecevit",
      ctaClass: "",
      slogan: "“Genel Başkan İnönü'nün devlet ağırlığı, Genel Sekreter Ecevit'in Ortanın Solu enerjisi!”",
      summary:
        "TARİHSEL SENARYO: 1965'ten Mayıs 1972'ye kadar partiyi Genel Başkan İsmet İnönü yönetir; 1966'da Ecevit Genel Sekreter olur. 12 Mart sonrası Mayıs 1972 Kurultayı'nda ('Ya Ben, Ya Bülent!') 1972–1980 arasındaki nihai liderini seçersin!",
      mechanics: [
        "1965–1972 Dönemi: İnönü'nün TSK kalkanı + Ecevit'in örgütlenmesi. 1969 seçimi birebir gerçek sonuç (%27.4 / 143 mvk).",
        "Mayıs 1972 Kurultayı: Ya Bülent Ecevit (Demokratik Sol), ya İsmet İnönü (Ağır oy kaybı riski), ya da Feyzioğlu'nun dönüşü!"
      ],
      advisors: ["bulent_ecevit", "kemal_satir", "orhan_eyuboglu"],
      init: {
        budget: 3,
        inflation: 12,
        economy: 56,
        violence: 20,
        tskTrust: 64,
        coupRisk: 14,
        dissent: 22,
        orgut: 55,
        relations: { ap: 40, msp: 34, center: 46, mhp: 16 },
        factions: {
          sol: { name: "Ecevitçiler (Ortanın Solu)", strength: 36, loyalty: 45 },
          merkez: { name: "Gelenekçiler (İnönücüler)", strength: 40, loyalty: 70 },
          sag: { name: "Feyzioğlu / Sağ Kanat", strength: 14, loyalty: 45 },
          genclik: { name: "Sol Kanat & Gençlik", strength: 10, loyalty: 38 }
        },
        demo: {
          workers:      { chp: 31, ap: 48, msp: 4, mhp: 3, other: 14 },
          farmers:      { chp: 24, ap: 58, msp: 5, mhp: 3, other: 10 },
          middle:       { chp: 39, ap: 43, msp: 4, mhp: 3, other: 11 },
          business:     { chp: 16, ap: 68, msp: 5, mhp: 3, other: 8 },
          youth:        { chp: 36, ap: 28, msp: 4, mhp: 6, other: 26 },
          conservative: { chp: 11, ap: 67, msp: 10, mhp: 4, other: 8 }
        }
      }
    },

    ecevit: {
      id: "ecevit",
      playableAtStart: false,
      name: "Bülent Ecevit",
      routeName: "Demokratik Sol Hareketi (1972–1980)",
      cssClass: "ecevit",
      ctaClass: "",
      slogan: "“Ne ezen, ne ezilen — insanca, hakça bir düzen!”",
      summary: "1972 Kurultayı'nı kazanan Bülent Ecevit partiyi halkçı Demokratik Sol harekete dönüştürür.",
      mechanics: [
        "Güçlü Yan: İşçi, Köylü ve Gençlik tabanında güçlü doğal oy yükselişi.",
        "Risk: TSK ve iş dünyası daha mesafeli; enflasyon ve sokak şiddetine dikkat!"
      ],
      advisors: ["turan_gunes", "deniz_baykal", "orhan_eyuboglu"],
      init: {
        budget: 3,
        inflation: 12,
        economy: 56,
        violence: 20,
        tskTrust: 54,
        coupRisk: 16,
        dissent: 24,
        orgut: 65,
        relations: { ap: 30, msp: 38, center: 35, mhp: 15 },
        factions: {
          sol: { name: "Ecevitçiler (Demokratik Sol)", strength: 50, loyalty: 82 },
          merkez: { name: "Gelenekçiler", strength: 24, loyalty: 52 },
          sag: { name: "Merkez / Sağ Kanat", strength: 12, loyalty: 36 },
          genclik: { name: "Sol Kanat & Gençlik", strength: 14, loyalty: 76 }
        },
        demo: {
          workers:      { chp: 36, ap: 42, msp: 5, mhp: 3, other: 14 },
          farmers:      { chp: 26, ap: 56, msp: 7, mhp: 3, other: 8 },
          middle:       { chp: 41, ap: 41, msp: 5, mhp: 4, other: 9 },
          business:     { chp: 16, ap: 68, msp: 6, mhp: 4, other: 6 },
          youth:        { chp: 44, ap: 22, msp: 5, mhp: 7, other: 22 },
          conservative: { chp: 12, ap: 64, msp: 14, mhp: 5, other: 5 }
        }
      }
    },

    inonu: {
      id: "inonu",
      playableAtStart: false,
      name: "İsmet İnönü",
      routeName: "Geleneksel Ortanın Solu — Ağır Oy Kaybı (1972–1980)",
      cssClass: "inonu",
      ctaClass: "amber",
      slogan: "“Ortanın solundayız ama devlet geleneğinden ve Cumhuriyet ilkelerinden şaşmayız.”",
      summary: "1972 Kurultayı'nda Paşa koltuğunu korur, Ecevit tasfiye edilir. TSK güveni çok yüksek ama her dönem ağır oy kaybı yaşanır!",
      mechanics: [
        "Güçlü Yan: Güçlü TSK kalkanı ve devlet tecrübesi.",
        "Ağır Risk: Her dönem yapısal seçmen erimesi!"
      ],
      advisors: ["kemal_satir", "nihat_erim", "orhan_eyuboglu"],
      init: {
        budget: 3,
        inflation: 11,
        economy: 58,
        violence: 18,
        tskTrust: 80,
        coupRisk: 12,
        dissent: 24,
        orgut: 45,
        relations: { ap: 46, msp: 30, center: 55, mhp: 18 },
        factions: {
          sol: { name: "Kalan Ecevitçiler", strength: 16, loyalty: 30 },
          merkez: { name: "Gelenekçiler (İnönücüler)", strength: 56, loyalty: 86 },
          sag: { name: "Devletçi Sağ Kanat", strength: 20, loyalty: 66 },
          genclik: { name: "Sol Kanat & Gençlik", strength: 8, loyalty: 26 }
        },
        demo: {
          workers:      { chp: 31, ap: 45, msp: 5, mhp: 3, other: 16 },
          farmers:      { chp: 25, ap: 58, msp: 7, mhp: 3, other: 7 },
          middle:       { chp: 44, ap: 41, msp: 4, mhp: 4, other: 7 },
          business:     { chp: 22, ap: 63, msp: 5, mhp: 4, other: 6 },
          youth:        { chp: 34, ap: 26, msp: 5, mhp: 7, other: 28 },
          conservative: { chp: 14, ap: 64, msp: 12, mhp: 5, other: 5 }
        }
      }
    },

    feyzioglu: {
      id: "feyzioglu",
      playableAtStart: true,
      name: "Turhan Feyzioğlu",
      routeName: "Merkez Sağ CHP (1966 Alternatif Tarihi)",
      cssClass: "feyzioglu",
      ctaClass: "navy",
      slogan: "“CHP sosyalist değildir; hür teşebbüsçü, milliyetçi ve devletçi merkez sağdır!”",
      summary:
        "ALTERNATİF SENARYO: 1965–66'da 'Ortanın Solu' reddedilir, Turhan Feyzioğlu yönetimi devralarak CHP'yi Merkez Sağ'a dönüştürür. AP tabanından oy çalar ve ekonomiyi güçlendirir; ancak sol kanat kopar ve sokak şiddeti artar!",
      mechanics: [
        "Güçlü Yan: Esnaf, Muhafazakâr ve Çiftçilerde AP'den oy koparır; ekonomi & Batı kredisi güçlü.",
        "Risk: Sol gençlik ve DİSK dışarıda radikalleşir (her dönem +2 Sokak Şiddeti baskısı)."
      ],
      advisors: ["ferit_melen", "coskun_kirca", "kemal_satir"],
      init: {
        budget: 4,
        inflation: 11,
        economy: 63,
        violence: 26,
        tskTrust: 66,
        coupRisk: 16,
        dissent: 28,
        orgut: 52,
        relations: { ap: 56, msp: 42, center: 68, mhp: 30 },
        factions: {
          sol: { name: "Kalan Sol Kanat", strength: 14, loyalty: 24 },
          merkez: { name: "Gelenekçiler (Devletçi Merkez)", strength: 30, loyalty: 66 },
          sag: { name: "Feyzioğlucu Merkez Sağ", strength: 48, loyalty: 88 },
          genclik: { name: "Üniversite Gençliği", strength: 8, loyalty: 22 }
        },
        demo: {
          workers:      { chp: 20, ap: 44, msp: 6, mhp: 4, other: 26 },
          farmers:      { chp: 29, ap: 51, msp: 7, mhp: 4, other: 9 },
          middle:       { chp: 40, ap: 38, msp: 5, mhp: 4, other: 13 },
          business:     { chp: 38, ap: 48, msp: 5, mhp: 4, other: 5 },
          youth:        { chp: 18, ap: 24, msp: 6, mhp: 9, other: 43 },
          conservative: { chp: 24, ap: 52, msp: 14, mhp: 5, other: 5 }
        }
      }
    }
  };

  // --------------------------------------------------------------------------
  // 5. DANIŞMANLAR / KURMAYLAR
  // --------------------------------------------------------------------------
  const ADVISORS = {
    bulent_ecevit: {
      id: "bulent_ecevit",
      name: "Bülent Ecevit",
      role: "Genel Sekreter — Ortanın Solu Mimarı",
      cooldown: 4,
      abilityName: "Anadolu'da 'Ortanın Solu' Seferberliği",
      desc: "Örgütü ve köylü/işçi tabanını canlandırır: +Örgüt, +Oy, +1 Kaynak.",
      effect: () => ({
        budget: 1,
        orgut: 6,
        demoShift: { workers: 1.6, farmers: 1.3, youth: 2 },
        dissent: 2,
        msg: "Genel Sekreter Bülent Ecevit'in Anadolu turu partiye genç bir heyecan ve örgüt gücü kazandırdı!"
      })
    },
    turan_gunes: {
      id: "turan_gunes",
      name: "Turan Güneş",
      role: "Dış Politika & Hukuk Kurmayı",
      cooldown: 4,
      abilityName: "Anayasal Diplomasi & Kredi Teması",
      desc: "Avrupa başkentleri ve Meclis hukukçularıyla temas: +6 Ekonomi, +5 AB, +4 AP, -4 Darbe Riski.",
      effect: () => ({
        economy: 6,
        foreign: { eu: 5 },
        relations: { ap: 4, center: 5 },
        coupRisk: -4,
        msg: "Turan Güneş'in hukuk zekâsı ve Avrupa temasları hem ekonomiye hem Meclis diyaloğuna nefes aldırdı."
      })
    },
    deniz_baykal: {
      id: "deniz_baykal",
      name: "Deniz Baykal",
      role: "Gençlik & Kitle Mobilizasyonu",
      cooldown: 4,
      abilityName: "Halkçı Gençlik & İşçi Seferberliği",
      desc: "Gençlik ve emekçi tabanını ateşler: İşçi/Gençlikte CHP oyu +, +1 Kaynak, +5 Örgüt.",
      effect: () => ({
        budget: 1,
        orgut: 5,
        demoShift: { workers: 1.8, youth: 2.5, farmers: 0.9 },
        dissent: 3,
        msg: "Deniz Baykal'ın ateşli kürsü konuşmaları kentlerdeki işçi ve gençlik örgütlerini ayağa kaldırdı!"
      })
    },
    orhan_eyuboglu: {
      id: "orhan_eyuboglu",
      name: "Orhan Eyüboğlu",
      role: "Genel Sekreter & Örgüt Ustası",
      cooldown: 3,
      abilityName: "Teşkilat Disiplini & Hizip Barışı",
      desc: "İl başkanlıklarını toplar: +10 Örgüt, -10 İç Gerilim, tüm hiziplerde sadakat +8 ve +1 Kaynak.",
      effect: () => ({
        orgut: 10,
        dissent: -10,
        budget: 1,
        factionLoyalty: 8,
        msg: "Orhan Eyüboğlu'nun sabırlı örgüt diplomasisi hizipler arası kavgayı yatıştırdı, teşkilatı güçlendirdi."
      })
    },
    kemal_satir: {
      id: "kemal_satir",
      name: "Kemal Satır",
      role: "Devletçi Merkez & Meclis Köprüsü",
      cooldown: 4,
      abilityName: "Demirel & Merkez Partilerle Diyalog",
      desc: "Sağ-sol kutuplaşmasını yumuşatır: +6 AP, +8 Merkez, -4 Darbe Riski.",
      effect: () => ({
        relations: { ap: 6, center: 8 },
        coupRisk: -4,
        violence: -3,
        msg: "Kemal Satır'ın Ankara kulislerindeki ağırlığı AP ile ortak demokrasi zeminini bir miktar yumuşattı."
      })
    },
    nihat_erim: {
      id: "nihat_erim",
      name: "Nihat Erim",
      role: "Devlet & TSK İlişkileri",
      cooldown: 4,
      abilityName: "Genelkurmay & Bürokrasi Güvencesi",
      desc: "Komuta kademesiyle güven tazeler: +9 TSK Güveni, -6 Darbe Riski, -3 Şiddet.",
      effect: () => ({
        tskTrust: 9,
        coupRisk: -6,
        violence: -3,
        dissent: 4,
        msg: "Nihat Erim'in MGK ve bürokrasi nezdindeki girişimleri komuta kademesinin kaygılarını azalttı."
      })
    },
    ferit_melen: {
      id: "ferit_melen",
      name: "Ferit Melen",
      role: "Maliye & Milli Savunma Uzmanı",
      cooldown: 4,
      abilityName: "Bütçe İstikrarı & Ordu Güveni",
      desc: "Mali disiplini ve TSK uyumunu birlikte sağlar: +8 Ekonomi, +6 TSK Güveni, -5 Darbe Riski.",
      effect: () => ({
        economy: 8,
        inflation: -3,
        tskTrust: 6,
        coupRisk: -5,
        msg: "Ferit Melen'in mali disiplini piyasaları rahatlattı, savunma çevrelerinde büyük saygı uyandırdı."
      })
    },
    coskun_kirca: {
      id: "coskun_kirca",
      name: "Coşkun Kırca",
      role: "Merkez Sağ & Batı Diplomasisi",
      cooldown: 4,
      abilityName: "AP Tabanına Merkez Sağ Hamlesi",
      desc: "Esnaf, orta sınıf ve muhafazakâr seçmenden AP oyu çeker, +1 Kaynak, +4 AB.",
      effect: () => ({
        budget: 1,
        foreign: { eu: 4 },
        demoShift: { business: 3.2, middle: 2.2, conservative: 2.8 },
        economy: 3,
        msg: "Coşkun Kırca'nın Batı standartlarında hür teşebbüs vizyonu AP seçmenini CHP'ye çekti!"
      })
    }
  };

  // --------------------------------------------------------------------------
  // 6. PARTİ KARTLARI (SPD Destesi)
  // --------------------------------------------------------------------------
  const PARTY_CARDS = [
    {
      id: "campaign",
      deck: "party",
      kicker: "Parti Kartı • Seçim Çalışması",
      title: "Anadolu Mitingi & Kitle Kampanyası",
      desc: "Hangi toplumsal kesime odaklanacağını seçerek CHP'nin demografik tabanını büyüt.",
      choices: [
        {
          title: "İşçiler ve Kent Yoksullarına Yönel",
          cost: 1,
          desc: "Sendika salonları, fabrikalar ve gecekondu mahallelerinde eşitlikçi düzeni anlat.",
          hint: "İşçiler ++, Gençlik +, Örgüt +3",
          apply: (s) => ({
            budget: -1,
            orgut: 3,
            demoShift: { workers: s.leader === "feyzioglu" ? 1.4 : 2.3, youth: 1.4 },
            msg: "Sanayi havzalarında ve işçi mahallelerinde CHP rüzgârı güçlendi."
          })
        },
        {
          title: "Köylüler ve Anadolu Kasabalarına Çık",
          cost: 1,
          desc: "Taban fiyatları, kooperatifçilik ve toprak reformu vaadiyle kır seçmenini kazan.",
          hint: "Köylüler ++ (En büyük seçmen grubu!), Örgüt +3",
          apply: (s) => ({
            budget: -1,
            orgut: 3,
            demoShift: { farmers: s.leader === "inonu" ? 1.3 : 2.2, conservative: 0.7 },
            msg: "Trakya'dan Orta Anadolu'ya köy kahvelerinde CHP'ye ilgi belirgin biçimde arttı."
          })
        },
        {
          title: "Orta Sınıf, Memurlar ve Esnafa Güven Ver",
          cost: 1,
          desc: "Enflasyonla mücadele, huzur ve öngörülebilir devlet yönetimi sözü ver.",
          hint: "Orta Sınıf ++, Esnaf ++, AP'den oy çeker",
          apply: (s) => ({
            budget: -1,
            demoShift: { middle: 2, business: s.leader === "feyzioglu" ? 3 : 1.7 },
            relations: { ap: -2 },
            msg: "Şehir merkezlerinde memur ve esnaf kesimi CHP'nin istikrar mesajına kulak verdi."
          })
        },
        {
          title: "Bütçesiz Gönüllü Örgüt & Kapı Kapı Çalışma",
          cost: 0,
          desc: "Kaynak harcamadan gençlik ve kadın kollarıyla mahalle taraması yap.",
          hint: "Ücretsiz • Hafif genel oy artışı + Örgüt +4",
          apply: () => ({
            orgut: 4,
            demoShift: { workers: 0.6, farmers: 0.5, middle: 0.6 },
            msg: "Gönüllü teşkilatların kapı kapı çalışması örgütü ve tabanı diri tuttu."
          })
        }
      ]
    },
    {
      id: "fundraising",
      deck: "party",
      kicker: "Parti Kartı • Mali Kaynak",
      title: "Parti Hazinesi & Aidat Kampanyası",
      desc: "Mitingler, basın ve örgüt çalışmaları için gerekli parti kaynaklarını topla.",
      choices: [
        {
          title: "Üye Aidatları ve Halk Dayanışma Kampanyası",
          cost: 0,
          desc: "İl örgütlerinden ve gönüllülerden düzenli bağış topla.",
          hint: "+2 Kaynak, hafif örgüt yorgunluğu",
          apply: () => ({
            budget: 2,
            dissent: 2,
            msg: "Anadolu'daki il örgütlerinden genel merkeze güçlü bir dayanışma kaynağı aktı (+2 Kaynak)."
          })
        },
        {
          title: "İş Dünyası ve Cumhuriyetçi Sermaye ile Yemek",
          cost: 0,
          desc: "Sanayici ve tüccarlardan yüksek bağış al; karşılığında ılımlı ekonomi sözü ver.",
          hint: "+3 Kaynak, Sol/Gençlik kanadı biraz tepki gösterir",
          apply: (s) => ({
            budget: 3,
            dissent: s.leader === "ecevit" ? 6 : 2,
            demoShift: { workers: -1.5, business: 1.5 },
            msg: "İş çevrelerinden güçlü finansman sağlandı (+3 Kaynak), ancak parti içindeki solcular homurdandı."
          })
        }
      ]
    },
    {
      id: "relations",
      deck: "party",
      kicker: "Parti Kartı • Meclis Diplomasisi",
      title: "Siyasi Partilerle Kulis & Uzlaşma",
      desc: "Koalisyon kurabilmek ve 1980 Cumhurbaşkanlığı kilidini aşmak için diğer partilerle köprü kur.",
      choices: [
        {
          title: "Süleyman Demirel ve AP ile Zorlu Demokrasi Diyaloğu",
          cost: 1,
          desc: "Sert rekabete rağmen rejim ve terör başlıklarında AP ile temas kur (Büyük Koalisyon için AP ≥ 72 gerekir!).",
          hint: "AP İlişkisi +7, Darbe Riski -3, Parti içi tepki (+5 İç Gerilim)",
          apply: (s) => ({
            budget: -1,
            relations: { ap: 7 },
            coupRisk: -3,
            violence: -2,
            dissent: s.leader === "ecevit" ? 6 : 3,
            msg: "CHP ve AP kurmayları soğuk ama zorunlu bir diyalog masasına oturdu; tabanda homurtular yükseldi."
          })
        },
        {
          title: "Necmettin Erbakan ve MSP ile İletişim Kur",
          cost: 0,
          desc: "Anti-tekelci kalkınma, yerli sanayi ve 1973 koalisyon zemini üzerinden MSP ile köprü kur.",
          hint: "MSP İlişkisi +12 (1973 CHP–MSP koalisyonu için ideal!)",
          apply: () => ({
            relations: { msp: 12 },
            demoShift: { conservative: 1.1 },
            tskTrust: -2,
            msg: "Erbakan'ın kurmaylarıyla ağır sanayi ve sosyal adalet başlıklarında sıcak görüşmeler yapıldı."
          })
        },
        {
          title: "Merkez Partiler (CGP / DP) ve Bağımsızlarla Yakınlaş",
          cost: 0,
          desc: "Meclisteki denge partileriyle ılımlı bir uzlaşma hattı ör.",
          hint: "Merkez İlişkisi +12, TSK Güveni +3",
          apply: () => ({
            relations: { center: 12 },
            tskTrust: 3,
            coupRisk: -2,
            msg: "Merkez partilerle parlamenter işbirliği zemini güçlendi."
          })
        }
      ]
    },
    {
      id: "factions",
      deck: "party",
      kicker: "Parti Kartı • İç Denge & Örgüt",
      title: "Parti Meclisi, Hizipler ve İl Örgütleri",
      desc: "Hizip dengesini ve il örgütlerinin çalışma gücünü koru; birlik çökerse olağanüstü kurultay krizi patlar!",
      choices: [
        {
          title: "Tüm Kanatlarla Uzlaşma ve Örgüt Toplantısı Yap",
          cost: 0,
          desc: "Ecevitçi, gelenekçi ve gençlik kanatlarına söz hakkı tanıyarak ortak bildiri çıkar.",
          hint: "Parti Gerilimi --, Örgüt +8, Tüm hiziplerin sadakati +10",
          apply: () => ({
            dissent: -12,
            orgut: 8,
            factionLoyalty: 10,
            msg: "Parti Meclisi'nde hararetli ama yapıcı tartışmalar sonunda birlik bildirisi imzalandı."
          })
        },
        {
          title: "Liderlik Çizgisini Perçinle (Program Yenileme)",
          cost: 1,
          desc: "Mevcut liderin ideolojisini parti tüzüğüne işle; çekirdek tabanı konsolide et.",
          hint: "Çekirdek tabanda oy +, Örgüt +5, muhalif hizipler hafif gerilir",
          apply: (s) => ({
            budget: -1,
            dissent: 4,
            orgut: 5,
            demoShift: s.leader === "ecevit"
              ? { workers: 2, farmers: 1.8, youth: 2.2 }
              : s.leader === "feyzioglu"
              ? { business: 2.8, middle: 2, conservative: 2.2 }
              : { middle: 2, farmers: 1.2 },
            msg: "Yeni parti programı açıklandı; çekirdek seçmen coştu, iç muhalefet temkinli."
          })
        }
      ]
    },
    {
      id: "unions_street",
      deck: "party",
      kicker: "Parti Kartı • Toplumsal Barış",
      title: "Sendikalar, Üniversiteler ve Sokak Barışı",
      desc: "DİSK, Türk-İş ve öğrenci dernekleriyle görüşerek sağ-sol şiddetini düşür.",
      choices: [
        {
          title: "“Şiddete Hayır, Demokratik Mücadele!” Barış İnisiyatifi",
          cost: 1,
          desc: "Sendikalar, barolar ve rektörlerle ortak sivil barış masası kur.",
          hint: "Sokak Şiddeti --, Darbe Riski -, İşçi/Gençlikte güven +",
          apply: () => ({
            budget: -1,
            violence: -9,
            coupRisk: -4,
            demoShift: { workers: 1.2, youth: 1.8 },
            msg: "Sivil toplumun ortak barış çağrısı şehirlerdeki silahlı gerilimi belirgin biçimde düşürdü."
          })
        },
        {
          title: "Sendikal Haklar ve Grev Özgürlüğünü Destekle",
          cost: 0,
          desc: "İşçi örgütlerinin ekonomik taleplerine Meclis'te tam destek ver.",
          hint: "İşçi oyu ++, Sol kanat sadakati +, Esnaf/Ekonomi hafif geriler",
          apply: () => ({
            demoShift: { workers: 2.5, business: -2 },
            factionDeltas: { genclik: 6, sag: -4 },
            economy: -2,
            violence: -3,
            msg: "Sendika tabanında CHP'ye destek büyüdü, işveren çevreleri endişelendi."
          })
        }
      ]
    },
    {
      id: "tsk_contact",
      deck: "party",
      kicker: "Parti Kartı • Devlet & Ordu",
      title: "Genelkurmay & Anayasal Güven Teması",
      desc: "Komuta kademesine sivil siyasetin devleti yönetebileceğini göstererek darbe bahanesini kes.",
      choices: [
        {
          title: "MGK Çerçevesinde Sorumlu Devlet Adamı Diyaloğu",
          cost: 0,
          desc: "Laiklik, ulusal güvenlik ve parlamenter çözüm vurgusuyla TSK ile güven tazele.",
          hint: "TSK Güveni +6, Darbe Riski -4",
          apply: (s) => ({
            tskTrust: 6,
            coupRisk: -4,
            dissent: s.leader === "ecevit" ? 3 : 1,
            msg: "Komuta kademesi, CHP'nin devlet bütünlüğü konusundaki kararlı mesajından memnuniyet duydu."
          })
        },
        {
          title: "Sivil Demokrasi & Parlamento Üstünlüğü Bildirisi",
          cost: 0,
          desc: "“Tek çözüm özgür Meclis'tir” diyerek demokratik kamuoyunu arkana al.",
          hint: "Orta Sınıf & Gençlik +, Darbe Riski -2",
          apply: () => ({
            demoShift: { middle: 1.5, youth: 2 },
            coupRisk: -2,
            tskTrust: -2,
            msg: "Demokratik kamuoyu ve basın CHP'nin parlamenter duruşunu alkışladı."
          })
        }
      ]
    }
  ];

  // --------------------------------------------------------------------------
  // 7. HÜKÜMET KARTLARI (Bakanlık Gerektirir)
  // --------------------------------------------------------------------------
  const GOV_CARDS = [
    {
      id: "gov_interior",
      deck: "gov",
      ministry: "interior",
      kicker: "Hükümet Kartı • İçişleri Bakanlığı",
      title: "Emniyet Reformu & Terörle Mücadele",
      desc: "İçişleri Bakanlığı elinde! Polis teşkilatındaki kutuplaşmayı bitirip sokak şiddetini bastır.",
      choices: [
        {
          title: "Tarafsız Emniyet & Silahlı Örgütlere Eşit Operasyon",
          cost: 0,
          desc: "Pol-Der / Pol-Bir ayrımını kaldır; hem sağ hem sol silahlı militanlara karşı hukuk içinde harekete geç.",
          hint: "Sokak Şiddeti ---, Darbe Riski --, TSK Güveni +",
          apply: () => ({
            violence: -12,
            coupRisk: -6,
            tskTrust: 6,
            demoShift: { middle: 1.8, farmers: 1.2 },
            msg: "İçişleri Bakanlığı'nın tarafsız ve kararlı operasyonları sokaklardaki anarşiye ağır darbe vurdu!"
          })
        },
        {
          title: "Valilikler & Yerel Barış Komiteleri Kur",
          cost: 0,
          desc: "Gerilimli illerde (Maraş, Çorum, Sivas, Fatsa) halkla güvenlik güçlerini buluşturan önleyici ağ kur.",
          hint: "Sokak Şiddeti --, Huzur ve halk desteği +",
          apply: () => ({
            violence: -8,
            coupRisk: -4,
            demoShift: { farmers: 1.8, conservative: 1.2 },
            msg: "Anadolu'daki kritik illerde provokasyonların önü kesildi; vatandaş rahat bir nefes aldı."
          })
        }
      ]
    },
    {
      id: "gov_economy",
      deck: "gov",
      ministry: "economy",
      kicker: "Hükümet Kartı • Maliye & Ekonomi Bakanlığı",
      title: "Ekonomik İstikrar, Döviz & Enflasyon",
      desc: "Ekonomi yönetimi sende! 1970'lerin enflasyon ve kıtlık sarmalını kır.",
      choices: [
        {
          title: "Dengeli İstikrar, İhracat Teşviki ve KİT Reformu",
          cost: 0,
          desc: "Kuyrukları ve karaborsayı bitirmek için üretimi ve döviz girdisini hızlandır.",
          hint: "Ekonomi ++, Enflasyon --, Darbe Riski -",
          apply: () => ({
            economy: 10,
            inflation: -6,
            coupRisk: -4,
            demoShift: { business: 2, middle: 1.2 },
            msg: "Mali disiplin ve üretim hamlesi piyasalara mal akışını artırdı; enflasyon frenlendi!"
          })
        },
        {
          title: "Halkçı Bütçe: Ücret Artışı & Temel Gıda Sübvansiyonu",
          cost: 0,
          desc: "Dar gelirliyi enflasyona ezdirme; ancak bütçe dengesi biraz zorlanır.",
          hint: "İşçi/Köylü Oyu ++, Enflasyon hafif artar",
          apply: () => ({
            demoShift: { workers: 2.8, farmers: 2.2, middle: 1.2 },
            economy: -3,
            inflation: 4,
            msg: "Emekçi ve dar gelirlilerin alım gücü arttı, ancak Hazine üzerindeki baskı hissedildi."
          })
        }
      ]
    },
    {
      id: "gov_labor",
      deck: "gov",
      ministry: "labor",
      kicker: "Hükümet Kartı • Çalışma & Tarım Bakanlığı",
      title: "Köykent, Toprak Reformu ve Sosyal Devlet",
      desc: "Kırsal kalkınma ve çalışma hayatında tarihi reformlar yaparak oy tabanını büyüt.",
      choices: [
        {
          title: "Köykent Projesi & Yüksek Taban Fiyatları",
          cost: 0,
          desc: "Köylüye kooperatif, traktör kredisi ve adil ürün fiyatı götür.",
          hint: "Köylü Oyu +++, Ekonomi +",
          apply: () => ({
            demoShift: { farmers: 3.2, conservative: 1 },
            economy: 3,
            msg: "Köykent yatırımları ve tarım destekleri Anadolu köylüsünün CHP'ye ilgisini artırdı!"
          })
        },
        {
          title: "Sosyal Güvenlik & Toplu Sözleşme Reformu",
          cost: 0,
          desc: "İşçilere iş güvencesi ve sendikal barış sözleşmesi getir.",
          hint: "İşçi Oyu ++, Sokak Şiddeti -",
          apply: () => ({
            demoShift: { workers: 3, middle: 1.2 },
            violence: -5,
            msg: "Sosyal adalet reformları iş barışını güçlendirdi ve işçi oylarını perçinledi."
          })
        }
      ]
    },
    {
      id: "gov_foreign",
      deck: "gov",
      ministry: "foreign",
      kicker: "Hükümet Kartı • Dışişleri Bakanlığı",
      title: "Dış Kredi, AET ve Bağımsız Diplomasi",
      desc: "Dışişleri kanalıyla Avrupa, ABD ve SSCB ile ekonomik-diplomatik açılım yap.",
      choices: [
        {
          title: "Avrupa (AET) ve OECD ile Acil Finansman Anlaşması",
          cost: 0,
          desc: "Döviz kıtlığını aşmak için uzun vadeli Avrupa kredisi ve ticaret anlaşması imzala.",
          hint: "Ekonomi +++, AB +10, Enflasyon -, TSK & Batı güveni +",
          apply: () => ({
            economy: 10,
            inflation: -4,
            tskTrust: 3,
            coupRisk: -3,
            foreign: { eu: 10, usa: 3 },
            msg: "Avrupa başkentlerinden sağlanan uzun vadeli kredi Türkiye'nin döviz darboğazını çözdü! (AB +10)"
          })
        },
        {
          title: "SSCB & Bağlantısız Ülkelerle Ağır Sanayi ve Ticaret Anlaşması",
          cost: 0,
          desc: "Demir-çelik, alüminyum ve enerji yatırımları için Sovyetler Birliği ve bölge ülkeleriyle kredi anlaşması yap.",
          hint: "Ekonomi ++, SSCB +12, ABD -5 (Dikkat: SSCB ≥ 72 olursa Ordu uyarır!)",
          apply: () => ({
            economy: 7,
            foreign: { ussr: 12, usa: -5 },
            demoShift: { workers: 1.5, youth: 1.5 },
            msg: "SSCB ve komşu ülkelerle yapılan ağır sanayi anlaşmaları üretimi güçlendirdi! (SSCB +12, ABD -5)"
          })
        }
      ]
    },
    {
      id: "gov_defense",
      deck: "gov",
      ministry: "defense",
      kicker: "Hükümet Kartı • Milli Savunma Bakanlığı",
      title: "Milli Savunma Sanayii & Sivil-Asker Uyumu",
      desc: "Ordunun modernizasyonunu sivil hükümet eliyle yürüterek demokratik denetimi güçlendir.",
      choices: [
        {
          title: "ASELSAN & Milli Savunma Modernizasyonu",
          cost: 0,
          desc: "TSK'nın teknik ihtiyaçlarını yerli sanayiyle karşıla; orduyu kışlasında ve mutlu tut.",
          hint: "TSK Güveni +++, Darbe Riski ---",
          apply: () => ({
            tskTrust: 9,
            coupRisk: -6,
            economy: -3,
            msg: "Milli savunma sanayii yatırımları komuta kademesinin sivil hükümete güvenini güçlendirdi!"
          })
        },
        {
          title: "Anayasal Komuta Uyumu ve Şeffaf MGK",
          cost: 0,
          desc: "Ordu içi cunta söylentilerine karşı yasal komuta zinciriyle yakın eşgüdüm kur.",
          hint: "Darbe Riski --, Sokak Şiddeti -",
          apply: () => ({
            tskTrust: 7,
            coupRisk: -6,
            violence: -4,
            msg: "Sivil hükümet ile Genelkurmay arasındaki anayasal uyum darbe söylentilerini boşa çıkardı."
          })
        }
      ]
    },
    {
      id: "gov_coalition",
      deck: "gov",
      ministry: null,
      kicker: "Hükümet Kartı • Başbakanlık & Eşgüdüm",
      title: "Hükümet İcraat Raporu & Meclis Yasaları",
      desc: "İktidar gücünü kullanarak halkla doğrudan iletişim kur veya acil yasalar geçir.",
      choices: [
        {
          title: "TRT'de Ulusa Sesleniş: İcraat ve Huzur Raporu",
          cost: 0,
          desc: "Hükümetin başarılarını tüm Türkiye'ye anlat, toplumsal morali yükselt.",
          hint: "Tüm kesimlerde hafif oy +, Sokak Şiddeti -",
          apply: () => ({
            demoShift: { workers: 1.2, farmers: 1.2, middle: 1.8 },
            violence: -4,
            coupRisk: -2,
            msg: "TRT ekranlarından verilen yapıcı ve birleştirici mesaj toplumda güven tazeledi."
          })
        },
        {
          title: "Koalisyon Ortaklarıyla Acil Meclis Paketi",
          cost: 0,
          desc: "Meclisteki kilitli yasaları (vergi, asayiş, seçim güvenliği) uzlaşmayla geçir.",
          hint: "AP/MSP/Merkez İlişkisi +, Darbe Riski --",
          apply: () => ({
            relations: { ap: 4, msp: 5, center: 5 },
            coupRisk: -5,
            economy: 3,
            msg: "Meclis'ten hızla geçen reform yasaları parlamenter sistemin işlediğini herkese kanıtladı."
          })
        }
      ]
    }
  ];

  // --------------------------------------------------------------------------
  // 8. OLAYLAR (Olaylar.java 45 Olayı + Dünya Olayları + 3 Genel Seçim + Strateji Turları)
  // --------------------------------------------------------------------------
  // Olaylar.java Etki(halk, ordu, gerginlik, ecevit, gelenek, sol, orgut) -> Engine delta çevirici
  function etki(halk, ordu, gerginlik, ecevit, gelenek, sol, orgut, extra) {
    const out = Object.assign({}, extra || {});
    if (halk) {
      const h = Math.round(halk * 0.28 * 10) / 10;
      out.demoShift = Object.assign(
        { workers: h, farmers: Math.round(h * 0.85 * 10) / 10, middle: h, youth: Math.round(h * 0.9 * 10) / 10 },
        out.demoShift || {}
      );
    }
    if (ordu) {
      out.tskTrust = (out.tskTrust || 0) + ordu;
      out.coupRisk = (out.coupRisk || 0) + Math.round(-ordu * 0.45);
    }
    if (gerginlik) {
      out.violence = (out.violence || 0) + gerginlik * 2;
      out.coupRisk = (out.coupRisk || 0) + Math.round(gerginlik * 0.6);
    }
    if (ecevit || gelenek || sol) {
      out.factionDeltas = {
        sol: ecevit || 0,
        merkez: gelenek || 0,
        sag: Math.round((gelenek || 0) * 0.7),
        genclik: sol || 0
      };
    }
    if (orgut) {
      out.orgut = (out.orgut || 0) + orgut;
      out.dissent = (out.dissent || 0) + Math.round(-orgut * 0.5);
    }
    return out;
  }

  // Kronolojik 68 Turluk Tam Takvim (1965 -> 12 Eylül 1980)
  const TIMELINE = [
    // 1965
    { date: "1965 Yaz", type: "event", id: "ortanin_solu" },
    { date: "1965 Ekim", type: "event", id: "sandikta_yenilgi" },
    { date: "1965 Kış", type: "event", id: "tip_mecliste" },
    // 1966
    { date: "1966 İlkbahar", type: "cards" },
    { date: "1966 Yaz", type: "event", id: "genel_sekreterlik" },
    { date: "1966 Sonbahar", type: "event", id: "koy_gezileri" },
    { date: "1966 Kış", type: "event", id: "vietnam_incirlik" },
    // 1967
    { date: "1967 İlkbahar", type: "event", id: "feyzioglu_krizi" },
    { date: "1967 Yaz", type: "event", id: "alti_gun_kibris" },
    { date: "1967 Kış", type: "cards" },
    // 1968
    { date: "1968 İlkbahar", type: "event", id: "universite_isgalleri" },
    { date: "1968 Yaz", type: "cards" },
    { date: "1968 Sonbahar", type: "event", id: "toprak_isgalleri" },
    // 1969
    { date: "1969 Şubat", type: "event", id: "kanli_pazar" },
    { date: "1969 İlkbahar", type: "event", id: "eski_dpliler" },
    { date: "1969 Yaz", type: "event", id: "secim_kampanyasi_69" },
    { date: "12 Ekim 1969", type: "election", year: 1969 },
    // 1970
    { date: "1970 İlkbahar", type: "cards" },
    { date: "1970 Haziran", type: "event", id: "onbes_onalti_haziran" },
    { date: "1970 Sonbahar", type: "event", id: "ap_bolunuyor" },
    { date: "1970 Kış", type: "cards" },
    // 1971
    { date: "12 Mart 1971", type: "event", id: "oniki_mart" },
    { date: "1971 İlkbahar", type: "event", id: "erim_hukumeti" },
    { date: "1971 Yaz", type: "event", id: "balyoz_harekati" },
    { date: "1971 Sonbahar", type: "event", id: "anayasa_degisikligi" },
    { date: "1971 Kış", type: "event", id: "hashas_yasagi_71" },
    // 1972
    { date: "1972 İlkbahar", type: "event", id: "idam_dosyasi" },
    { date: "Mayıs 1972", type: "event", id: "ya_ben_ya_bulent" },
    { date: "1972 Yaz", type: "event", id: "satirin_ayrilisi" },
    { date: "1972 Kış", type: "cards" },
    // 1973
    { date: "Mart 1973", type: "event", id: "kosk_secimi_73" },
    { date: "1973 İlkbahar", type: "cards" },
    { date: "1973 Yaz", type: "event", id: "ak_gunlere" },
    { date: "Ekim 1973", type: "event", id: "yom_kippur_opec" },
    { date: "14 Ekim 1973", type: "election", year: 1973 },
    { date: "Aralık 1973", type: "event", id: "yerel_secimler_73" },
    // 1974
    { date: "1974 Ocak", type: "event", id: "msp_koalisyonu_74" },
    { date: "1974 İlkbahar", type: "event", id: "genel_af" },
    { date: "1974 Haziran", type: "event", id: "hashas_74" },
    { date: "Temmuz 1974", type: "event", id: "kibris_74" },
    { date: "1974 Sonbahar", type: "event", id: "erken_secim_kumari" },
    { date: "1974 Kış", type: "cards" },
    // 1975
    { date: "1975 İlkbahar", type: "event", id: "milliyetci_cephe" },
    { date: "1975 Yaz", type: "event", id: "gerede_saldirisi" },
    { date: "1975 Kış", type: "cards" },
    // 1976
    { date: "1976 İlkbahar", type: "cards" },
    { date: "1976 Yaz", type: "event", id: "demokratik_sol_76" },
    { date: "1976 Sonbahar", type: "event", id: "sosyalist_enternasyonal" },
    { date: "1976 Kış", type: "cards" },
    // 1977
    { date: "1 Mayıs 1977", type: "event", id: "bir_mayis_77" },
    { date: "Haziran 1977", type: "event", id: "umudumuz_ecevit" },
    { date: "5 Haziran 1977", type: "election", year: 1977 },
    { date: "1977 Kış", type: "event", id: "gunes_motel" },
    // 1978
    { date: "16 Mart 1978", type: "event", id: "onalti_mart_78" },
    { date: "1978 Yaz", type: "event", id: "silah_ambargosu_78" },
    { date: "1978 Sonbahar", type: "cards" },
    { date: "Aralık 1978", type: "event", id: "maras_78" },
    // 1979
    { date: "Şubat 1979", type: "event", id: "iran_devrimi_79" },
    { date: "1979 İlkbahar", type: "event", id: "kuyruklar_79" },
    { date: "1979 Yaz", type: "event", id: "parti_ici_muhalefet_79" },
    { date: "Ekim 1979", type: "event", id: "ara_secim_yenilgisi_79" },
    { date: "Aralık 1979", type: "event", id: "afganistan_79" },
    // 1980
    { date: "Ocak 1980", type: "event", id: "yirmidort_ocak_80" },
    { date: "1980 İlkbahar", type: "cards" },
    { date: "1980 Yaz Başı", type: "event", id: "kosk_tikanmasi_80" },
    { date: "1980 Yaz", type: "event", id: "corum_ve_fatsa_80" },
    { date: "12 Eylül 1980", type: "event", id: "oniki_eylul_80" }
  ];

  function getTimelineEvent(id, s) {
    const L = s.leader;
    const inGov = s.govStatus !== "opposition";

    const events = {
      // --- 1965 ---
      ortanin_solu: {
        tag: "1965 • İDEOLOJİK TARİF",
        title: "Ortanın Solu",
        body: L === "feyzioglu"
          ? "1965 seçimleri öncesi parti çizgisi tartışılıyor. Feyzioğlu kanadı 'Ortanın Solu' sloganına kesin karşı; peki kamuoyuna ne ilan edeceksin?"
          : "İsmet İnönü 1965 seçimleri öncesi partinin siyasal yerini tarif edecek. 'Ortanın Solu' çıkışı partiyi sarsmaya aday.",
        choices: [
          { title: "Ortanın solundayız", desc: "CHP'nin sosyal adaletçi, halkçı 'Ortanın Solu' çizgisinde olduğunu resmen ilan et.", hint: "Ecevitçiler +10, Sol +10 | Gelenekçiler -5, Ordu -3, kısa vadede halk temkinli", apply: () => etki(-5, -3, 3, 10, -5, 10, 0, { msg: "İnönü tarihi cümleyi kurdu: 'CHP bünyesi itibarıyla ortanın solundadır!'" }) },
          { title: "Merkezde kal", desc: "Klasik devletçi-merkezci Altı Ok söylemini koru, yeni ideolojik etiketlerden kaçın.", hint: "Gelenekçiler +8, Ordu +3 | Ecevitçiler -8, Sol -8", apply: () => etki(0, 3, 0, -8, 8, -8, 0, { msg: "Parti geleneksel merkez çizgisinde kaldı; yenilikçi kanat hayal kırıklığına uğradı." }) }
        ]
      },
      sandikta_yenilgi: {
        tag: "EKİM 1965 • SANDIKTA YENİLGİ",
        title: "Sandıkta Yenilgi",
        body: "10 Ekim 1965 seçimlerinde Süleyman Demirel'in Adalet Partisi %52.9 ile tek başına iktidar oldu, CHP %28.7'ye düştü. Parti içinde yenilginin suçlusu aranıyor!",
        choices: [
          { title: "Çizgide ısrar et", desc: "Yenilgi 'Ortanın Solu' yüzünden değil, halka yeterince anlatılamadığı için oldu de.", hint: "Halk +3, Ecevitçiler +8, Sol +5 | Gelenekçiler -8, Örgüt -3", apply: () => etki(3, 0, 0, 8, -8, 5, -3, { msg: "Yenilgiye rağmen halkçı çizgide ısrar edildi; parti içi fay hatları belirginleşti." }) },
          { title: "Söylemi yumuşat", desc: "Muhafazakâr seçmeni ürkütmemek için daha ılımlı bir dile geç.", hint: "Gelenekçiler +8, Ordu +2 | Ecevitçiler -8, Sol -6", apply: () => etki(-3, 2, 0, -8, 8, -6, 0, { msg: "Yumuşak söylem gelenekçileri rahatlattı ama yenilikçi kadrolar tepki gösterdi." }) }
        ]
      },
      tip_mecliste: {
        tag: "1965 • MECLİS DENGESİ",
        title: "TİP Meclis’te",
        body: "Türkiye İşçi Partisi (TİP) 15 milletvekiliyle TBMM'ye girdi. Artık solda sosyalist ve gençlik arasında hızla büyüyen bir rakip var.",
        choices: [
          { title: "Araya sınır çiz", desc: "CHP'nin Marksist-sosyalist değil, demokratik ve anayasal bir parti olduğunu net biçimde vurgula.", hint: "Ordu +3, Gelenekçiler +5 | Sol kanat -5", apply: () => etki(0, 3, 0, 0, 5, -5, 0, { msg: "TİP ile ideolojik sınır çizildi; ordu ve merkez çevreler rahatladı." }) },
          { title: "Ortak muhalefet yap", desc: "AP iktidarına karşı emek ve özgürlük başlıklarında TİP ile Meclis'te dirsek teması kur.", hint: "Sol +10, Ecevitçiler +3 | Ordu -6, Gelenekçiler -8, SSCB +4", apply: () => etki(-4, -6, 3, 3, -8, 10, 0, { foreign: { ussr: 4 }, msg: "Solda ortak muhalefet gençliği heyecanlandırdı ama gelenekçiler ve ordu alarma geçti." }) }
        ]
      },

      // --- 1966 ---
      genel_sekreterlik: {
        tag: "1966 • 18. KURULTAY",
        title: "Genel Sekreterlik",
        body: "18. Olağan Kurultay toplandı! Bülent Ecevit, İsmet İnönü'nün desteğiyle Genel Sekreterliğe aday. Sağ kanat ise bunu durdurmak istiyor.",
        choices: [
          { title: "Ecevit’i seç", desc: "Genç ve dinamik Bülent Ecevit'i Genel Sekreter yaparak teşkilatı yenile.", hint: "Ecevitçiler +12, Örgüt +8, Sol +5, Halk +3 | Gelenekçiler -6", apply: () => etki(3, 0, 0, 12, -6, 5, 8, { msg: "Bülent Ecevit Genel Sekreter seçildi! Teşkilatta yeni bir enerji yükseliyor." }) },
          { title: "Uzlaşma adayı bul", desc: "Parti içi sertleşmeyi önlemek için iki kanadın da kabul edeceği ılımlı bir isim çıkar.", hint: "Gelenekçiler +6 | Ecevitçiler -10, Örgüt -3", apply: () => etki(0, 0, 0, -10, 6, -3, -3, { msg: "Uzlaşma adayı kurultayı sakinleştirdi ama yenilenme rüzgârı yavaşladı." }) }
        ]
      },
      koy_gezileri: {
        tag: "1966 • ANADOLU AÇILIMI",
        title: "Köy Gezileri",
        body: "Genel Sekreterlik, CHP'nin devlet dairesi görüntüsünü yıkıp köy köy Anadolu'ya açılmak istiyor.",
        choices: [
          { title: "Örgütü seferber et", desc: "Tüm il ve ilçe örgütlerini köy kahvelerine, tarlalara ve kasabalara sür!", hint: "Halk +5, Örgüt +10, Ecevitçiler +8, Sol +3", apply: () => etki(5, 0, 0, 8, -3, 3, 10, { msg: "Anadolu'da köy köy dolaşan CHP örgütleri köylülerle yeniden bağ kurdu!" }) },
          { title: "Ankara merkezli siyaset", desc: "Meclis kürsüsüne ve geleneksel devlet adamlığı ciddiyetine odaklan.", hint: "Gelenekçiler +5 | Örgüt -6, Halk -3", apply: () => etki(-3, 0, 0, -5, 5, 0, -6, { msg: "Ankara merkezli siyaset taşra örgütlerini rehavete sürükledi." }) }
        ]
      },
      vietnam_incirlik: {
        tag: "🌍 DÜNYA OLAYI • VİETNAM SAVAŞI & NATO",
        title: "Vietnam Savaşı ve İncirlik Üssü Tartışması",
        body: "ABD Vietnam'a yüz binlerce asker yığarken Türkiye'deki Amerikan üsleri (İncirlik, Sinop) ve ikili anlaşmalar Meclis gündeminde.",
        choices: [
          { title: inGov ? "İkili Anlaşmaları Gözden Geçir, Üslerde Türk Denetimini Artır" : "Hükümete İkili Anlaşmaların Gözden Geçirilmesini Tavsiye Et", desc: "NATO'da kalarak ulusal egemenliği ve üslerde Türk komutasını savun.", hint: "ABD -6, AB +4, SSCB +4, TSK +4, Gençlik +", apply: () => ({ demoShift: { middle: 1.4, youth: 1.8 }, tskTrust: 4, foreign: { usa: -6, eu: 4, ussr: 4 }, msg: "Dengeli ulusal egemenlik çıkışı geniş kesimlerden destek gördü." }) },
          { title: inGov ? "ABD ve NATO ile Tam Stratejik Uyum İzle" : "Hükümete ABD ve NATO ile Tam Stratejik Uyum Tavsiye Et", desc: "Soğuk Savaş koşullarında Batı kredileri ve savunma işbirliğinin öncelenmesini savun.", hint: "ABD +12, SSCB -6, Ekonomi +4, TSK +4 | Gençlik -", apply: () => ({ economy: inGov ? 6 : 4, tskTrust: 4, foreign: { usa: 12, ussr: -6 }, demoShift: { youth: -2.5, workers: -1, business: 1.5 }, msg: "Washington ve iş dünyası memnun oldu ama gençlikte tepki doğdu." }) }
        ]
      },

      // --- 1967 ---
      feyzioglu_krizi: {
        tag: "1967 • 4. OLAĞANÜSTÜ KURULTAY & 47'LER",
        title: "Feyzioğlu Krizi",
        body: "Turhan Feyzioğlu ve 47 milletvekili 'Ortanın Solu sosyalizme kayıyor' diyerek kazan kaldırdı! Güven Partisi'ni kurmak üzereler.",
        choices: [
          { title: "Ecevit’i destekle", desc: "Ortanın Solu çizgisinden dönme; Feyzioğlu ve muhaliflerin kopmasını göze al.", hint: "Ecevitçiler +12, Sol +8, Halk +3 | Gelenekçiler -12, Örgüt -5, Ordu -3", apply: () => etki(3, -3, 0, 12, -12, 8, -5, { relations: { center: -6 }, msg: "Feyzioğlu ve 47'ler ayrılıp Güven Partisi'ni kurdu; CHP'nin Ortanın Solu kimliği kesinleşti." }) },
          { title: "Uzlaşma ara", desc: "Kopuşu engellemek için sağ kanada Parti Meclisi'nde temsiliyet ve yumuşama teklif et.", hint: "Gelenekçiler +8, Ordu +2 | Halk -5, Ecevitçiler -6, Sol -6", apply: () => etki(-5, 2, 0, -6, 8, -6, 0, { relations: { center: 8 }, msg: "Uzlaşma arayışı kopuşu yavaşlattı ama sol ve yenilikçi kanatta sert tepki doğurdu." }) }
        ]
      },
      alti_gun_kibris: {
        tag: "🌍 DÜNYA & KIBRIS • 1967",
        title: "Altı Gün Savaşı ve Kıbrıs Geçitkale Krizi",
        body: "Haziran 1967'de İsrail–Arap Altı Gün Savaşı Orta Doğu'yu sarstı; ardından Atina Cuntası destekli Grivas milisleri Kıbrıs'ta Geçitkale'ye saldırdı!",
        choices: [
          { title: inGov ? "Kıbrıs'ta Kararlılık, Orta Doğu'da Tarafsızlık İlan Et" : "Hükümete Kıbrıs'ta Kararlılık, Orta Doğu'da Tarafsızlık Tavsiye Et", desc: "Kıbrıs Türklerinin yanında dur; Arap-İsrail savaşında İncirlik'in kullanılmasına karşı çık.", hint: "TSK +7, Darbe -3, ABD -5, SSCB +3", apply: () => ({ tskTrust: 7, coupRisk: -3, foreign: { usa: -5, ussr: 3 }, demoShift: { farmers: 1.2, middle: 1.2 }, economy: -2, msg: "Hem Kıbrıs'ta milli hem Orta Doğu'da bağımsız duruş kamuoyunda takdir topladı." }) },
          { title: inGov ? "NATO ve ABD Arabuluculuğuyla Krizi Çöz" : "Hükümete NATO ve ABD Arabuluculuğunu Tavsiye Et", desc: "Savaşa girmeden Yunan askerlerinin adadan çekilmesini sağlayan diplomasiyi destekle.", hint: "ABD +6, Ekonomi +4, AP +4", apply: () => ({ economy: inGov ? 6 : 4, foreign: { usa: 6 }, relations: { ap: 4 }, tskTrust: 2, msg: "Diplomatik çözümle Yunan birlikleri adadan çekildi, ekonomi korundu." }) }
        ]
      },

      // --- 1968 ---
      universite_isgalleri: {
        tag: "🌍 1968 • PARİS MAYIS 68, PRAG BAHARI & ÜNİVERSİTELER",
        title: "Üniversite İşgalleri",
        body: "Paris'te Mayıs 68 ve Çekoslovakya'da Prag Baharı dünyayı sarsarken Türkiye'de gençlik demokratik üniversite reformu için işgallere başladı.",
        choices: [
          { title: "Talepleri sahiplen, şiddeti reddet", desc: "Prag işgalini kına, Türkiye'de öğrencilerin reform taleplerini Meclis'e taşı ama şiddete karşı dur.", hint: "Sol +10, Halk +5, Gerginlik -3, Örgüt +3 | Ordu -3, Gelenekçiler -3", apply: () => etki(5, -3, -3, 3, -3, 10, 3, { foreign: { eu: 4, ussr: -4 }, msg: "Gençliğin barışçıl reform talepleri sahiplenildi; kampüslerde diyalog zemini güçlendi." }) },
          { title: "Mesafe koy", desc: "Üniversite işgallerine karşı sert mesafe koy ve kampüs disiplini iste.", hint: "Ordu +3, Gelenekçiler +5 | Sol -10, Gerginlik +5, Halk -3", apply: () => etki(-3, 3, 5, -3, 5, -10, 0, { msg: "Sert mesafe muhafazakârları rahatlattı ama üniversite gençliği CHP'den koptu!" }) }
        ]
      },
      toprak_isgalleri: {
        tag: "1968 • KIRSAL HAREKETLENME",
        title: "Toprak İşgalleri",
        body: "Ege ve Çukurova'da topraksız köylüler hazine arazilerine ve büyük ağa topraklarına girmeye başladı! 'Toprak işleyenin, su kullananın' sloganı gündemde.",
        choices: [
          { title: "Toprak işleyenin", desc: "Köylünün haklı toprak reformu talebini güçlü biçimde sahiplen!", hint: "Halk +6, Ecevitçiler +8, Sol +10, Örgüt +3 | Ordu -6, Gelenekçiler -8, Gerginlik +4", apply: () => etki(6, -6, 4, 8, -8, 10, 3, { msg: "'Toprak işleyenin, su kullananın!' çıkışı Anadolu köylüsünde fırtına gibi yankılandı; büyük toprak sahipleri ve gelenekçiler öfkeli." }) },
          { title: "Yalnız yasal reform de", desc: "Fiili işgallere karşı çık, sadece anayasal sınırlar içinde kademeli tarım reformu savun.", hint: "Gelenekçiler +5, Ordu +2 | Sol -5, Ecevitçiler -3", apply: () => etki(0, 2, 0, -3, 5, -5, 0, { msg: "Yasal sınırlar vurgusu devlet çevrelerini rahatlattı ama kırsal heyecan soğudu." }) }
        ]
      },

      // --- 1969 ---
      kanli_pazar: {
        tag: "16 ŞUBAT 1969 • TAKSİM",
        title: "Kanlı Pazar",
        body: "6. Filo protestosunda kalabalık gruplar yürüyüşçülere saldırdı; 2 yurttaş öldü, yüzlerce yaralı var. Sokaklar ilk kez kana bulandı.",
        choices: [
          { title: "Hükümeti sert eleştir", desc: "Güvenliği sağlamayan AP iktidarına ve İçişleri Bakanı'na Meclis'te sert yüklen.", hint: "Sol +6, Halk +3, Ecevitçiler +3 | Ordu -2, Gerginlik +2", apply: () => etki(3, -2, 2, 3, 0, 6, 0, { relations: { ap: -6 }, msg: "CHP'nin hukuk devleti ve sorumlulara hesap sorma çıkışı muhalif kamuoyunu kenetledi." }) },
          { title: "İki tarafı da kına", desc: "Sokak şiddetinin her türlüsüne karşı sağduyu ve itidal çağrısı yap.", hint: "Ordu +2, Gelenekçiler +3, Gerginlik -2 | Sol -5", apply: () => etki(0, 2, -2, -2, 3, -5, 0, { relations: { ap: 5 }, msg: "İtidal çağrısı gerginliği bir miktar düşürdü ama sol gençlik tepki gösterdi." }) }
        ]
      },
      eski_dpliler: {
        tag: "1969 • SİYASİ HAKLARIN İADESİ",
        title: "Eski DP’liler",
        body: "27 Mayıs sonrası siyasi yasaklı hale gelen Celal Bayar ve eski Demokrat Partililerin siyasi haklarının iadesi Meclis gündeminde! Paşa destek verirken ordu sert tepkili.",
        choices: [
          { title: "Destek ver", desc: "“Eski yaralar kapansın, demokrasi tam olsun!” diyerek siyasi yasakların kalkmasını destekle.", hint: "Halk +6, Gerginlik -3, Ecevitçiler +3, Gelenekçiler +3 | Ordu -10!", apply: () => etki(6, -10, -3, 3, 3, -3, 0, { relations: { ap: 8 }, msg: "İnönü ve Bayar'ın tarihi barışması halkta büyük takdir topladı ama komuta kademesi çok öfkelendi!" }) },
          { title: "Karşı çık", desc: "27 Mayıs mirasını ve ordunun hassasiyetini öne çıkararak affa karşı dur.", hint: "Ordu +6 | Halk -6, Gerginlik +4", apply: () => etki(-6, 6, 4, -3, 0, 0, 0, { relations: { ap: -8 }, msg: "Ordu rahatladı ancak demokratik kamuoyunda CHP 'yasakçı' eleştirisiyle karşılaştı." }) }
        ]
      },
      secim_kampanyasi_69: {
        tag: "1969 • SEÇİM KAMPANYASI",
        title: "Seçim Kampanyası",
        body: "12 Ekim 1969 Genel Seçimleri öncesi CHP'nin ana kampanya mesajını belirleme zamanı!",
        choices: [
          { title: "Düzen değişikliği", desc: "“Bu düzen değişmelidir!” sloganıyla halkçı ve reformcu bir kampanya yürüt.", hint: "Halk +4, Ecevitçiler +8, Sol +6, Örgüt +3 | Gelenekçiler -5, Ordu -3", apply: () => etki(4, -3, 2, 8, -5, 6, 3, { msg: "'Düzen Değişikliği' kampanyası özellikle kentlerde ve gençlikte büyük ses getirdi." }) },
          { title: "Laiklik ve devlet", desc: "Cumhuriyet'in kurucu değerleri, laiklik ve devlet istikrarı üzerine geleneksel kampanya yürüt.", hint: "Ordu +5, Gelenekçiler +8 | Ecevitçiler -5, Sol -5, Halk -3", apply: () => etki(-3, 5, 0, -5, 8, -5, 0, { msg: "Geleneksel kampanya devlet çevrelerini rahatlattı ama yeni seçmen çekmekte zorlandı." }) }
        ]
      },

      // --- 1970 ---
      onbes_onalti_haziran: {
        tag: "HAZİRAN 1970 • BÜYÜK İŞÇİ DİRENİŞİ",
        title: "15-16 Haziran",
        body: "DİSK'i kısıtlayan sendika yasasına karşı İstanbul–Kocaeli hattında yüz binlerce işçi yürüdü, sıkıyönetim ilan edildi; ardından %66 devalüasyon geldi!",
        choices: [
          { title: inGov ? "Yasayı Geri Çek ve Sendikal Özgürlüğü Güvenceye Al" : "Anayasa Mahkemesi’ne git", desc: "Sendika özgürlüğünü kısıtlayan düzenlemeye karşı hukuk mücadelesi aç ve işçinin yanında dur.", hint: "Halk +6, Sol +8, Ecevitçiler +5, Gerginlik -3 | Ordu -3", apply: () => etki(6, -3, -3, 5, -3, 8, 3, { msg: "CHP'nin Anayasa Mahkemesi başvurusu işçiler arasında büyük güven yarattı, sokaklar sakinleşti." }) },
          { title: inGov ? "Sıkıyönetimle Düzeni Sağla ve İşçilere Uyarı Yap" : "Hükümete Düzen Çağrısı Yap", desc: "Yürüyüşlerin anarşiye dönüşmemesi için devlet otoritesi çağrısı yap.", hint: "Ordu +4, Gelenekçiler +5 | Halk -6, Sol -10", apply: () => etki(-6, 4, 2, -3, 5, -10, 0, { msg: "Sert düzen çağrısı orduyu rahatlattı ama işçi ve sendika tabanı CHP'ye sırtını döndü." }) }
        ]
      },
      ap_bolunuyor: {
        tag: "ARALIK 1970 • SAĞDA BÜYÜK YARILMA",
        title: "AP Bölünüyor",
        body: "Adalet Partisi'nden kopan Ferruh Bozbeyli ve 41'ler Demokratik Parti'yi, Necmettin Erbakan ise Milli Nizam Partisi'ni kuruyor! Merkez sağ ilk kez parçalanıyor.",
        choices: [
          { title: "Kendi programına odaklan", desc: "Sağdaki kavgaya bulaşma; CHP'nin halkçı programını ve taşra örgütünü güçlendir.", hint: "Örgüt +5, Ecevitçiler +3, Halk +2 (AP tabanı bölünür!)", apply: () => etki(2, 0, 0, 3, 0, 0, 5, { rightSplit: "dp_1970", msg: "CHP kendi çizgisini güçlendirirken AP'den kopan Demokratik Parti ve Milli Nizam sağı böldü!" }) },
          { title: "Kopanlarla ittifak ara", desc: "Demirel'i düşürmek için AP'den ayrılan muhafazakâr 41'lerle Meclis işbirliği ara.", hint: "Gelenekçiler +3, Merkez +8 | Ecevitçiler -5, Sol -6, Örgüt -3", apply: () => etki(-3, 0, 0, -5, 3, -6, -3, { rightSplit: "dp_1970", relations: { center: 8 }, msg: "Kopan sağcılarla temas gelenekçileri memnun etti ama sol tabanda kafa karışıklığı yarattı." }) }
        ]
      },

      // --- 1971 ---
      oniki_mart: {
        tag: "12 MART 1971 • ASKERİ MUHTIRA",
        title: "12 Mart",
        body: "Genelkurmay Başkanı Memduh Tağmaç ve kuvvet komutanları radyodan 12 Mart Muhtırası'nı okuttu! Demirel istifa etti. CHP içinde İnönü ile Ecevit tamamen ayrı düşüyor!",
        choices: [
          { title: "Ecevit: karşı çık ve istifa et", desc: "“Bu muhtıra demokrasiye ve Ortanın Solu'na karşıdır!” diyerek askeri vesayete kesin tavır al.", hint: "Halk +10, Ecevitçiler +10, Sol +8 | Ordu -15, Gelenekçiler -10, Örgüt -5", apply: () => etki(10, -15, 0, 10, -10, 8, -5, { msg: "Muhtıraya karşı sert demokratik tavır halkta büyük sempati doğurdu ama ordu ve İnönü kanadı sertleşti!" }) },
          { title: "İnönü: temkinli kal", desc: "Açık bir askeri darbeyi önlemek için parlamentonun açık kalmasına odaklan ve temkinli konuş.", hint: "Ordu +10, Gelenekçiler +10 | Halk -8, Ecevitçiler -12, Sol -10", apply: () => etki(-8, 10, 0, -12, 10, -10, 0, { msg: "Temkinli devlet adamlığı orduyu yatıştırdı ama tabanda 'askerle uzlaşma' öfkesi büyüdü." }) }
        ]
      },
      erim_hukumeti: {
        tag: "MART 1971 • PARTİLER ÜSTÜ HÜKÜMET",
        title: "Erim Hükümeti",
        body: "CHP'li Nihat Erim partiden istifa edip komutanların desteğiyle 'partiler üstü hükümet' kuruyor ve CHP'den bakan istiyor!",
        choices: [
          { title: "İnönü destek versin", desc: "Meclis'in tamamen kapanmaması için Nihat Erim hükümetine şartlı bakan ve güvenoyu ver.", hint: "Ordu +10, Gelenekçiler +10 | Halk -5, Sol -8, Ecevitçiler -5", apply: () => etki(-5, 10, 0, -5, 10, -8, -3, { msg: "Erim hükümetine bakan verildi; açık darbe önlendi ama parti içi çatlak derinleşti." }) },
          { title: "Bakan verme", desc: "Muhtıra hükümetine ortak olmayı reddet, parlamenter muhalefette kal!", hint: "Halk +5, Ecevitçiler +8, Sol +6, Örgüt +3 | Ordu -10, Gelenekçiler -8", apply: () => etki(5, -10, 2, 8, -8, 6, 3, { msg: "Bakan verilmemesi demokratik onuru korudu ama Genelkurmay ile gerilim yükseldi." }) }
        ]
      },
      balyoz_harekati: {
        tag: "1971 YAZ • SIKIYÖNETİM",
        title: "Balyoz Harekâtı",
        body: "Sıkıyönetim altında 'Balyoz Harekâtı' başlatıldı; yazarlar, sendikacılar, akademisyenler ve gençler yaygın biçimde tutuklanıyor.",
        choices: [
          { title: "Hak ihlallerini dile getir", desc: "Meclis kürsüsünden hukuk devleti, işkenceye hayır ve düşünce özgürlüğü çağrısı yap!", hint: "Sol +10, Ecevitçiler +5, Halk +3 | Ordu -8, Gelenekçiler -4", apply: () => etki(3, -8, 0, 5, -4, 10, 0, { foreign: { eu: 4 }, msg: "İnsan hakları savunusu Avrupa'da ve demokratik kamuoyunda büyük yankı uyandırdı." }) },
          { title: "Sessiz kal", desc: "Sıkıyönetim komutanlarıyla çatışmamak için operasyonlar konusunda suskun kal.", hint: "Ordu +5, Gelenekçiler +3 | Sol -10, Gerginlik +3, Örgüt -3", apply: () => etki(-3, 5, 3, -3, 3, -10, -3, { msg: "Sessizlik komuta kademesini rahatlattı ama sol tabanda büyük hayal kırıklığı yarattı." }) }
        ]
      },
      anayasa_degisikligi: {
        tag: "1971 SONBAHAR • 1961 ANAYASASI",
        title: "Anayasa Değişikliği",
        body: "1961 Anayasası'nın özgürlüklerini, TRT ve üniversite özerkliğini daraltan anayasa paketi TBMM'de oylanıyor.",
        choices: [
          { title: "Pazarlıkla destekle", desc: "Daha ağır maddeleri törpülemek için Meclis pazarlığıyla pakete sınırlı destek ver.", hint: "Ordu +6, Gelenekçiler +5 | Sol -8, Halk -3", apply: () => etki(-3, 6, 0, -3, 5, -8, 0, { msg: "Pazarlıkla bazı aşırı maddeler yumuşatıldı ama özgürlüklerin budanması tabanı üzdü." }) },
          { title: "Reddet", desc: "1961 Anayasası'nın özgürlükçü ruhunu sonuna kadar savun ve pakete hayır oyu ver!", hint: "Sol +8, Ecevitçiler +6, Halk +4 | Ordu -10, Gelenekçiler -6", apply: () => etki(4, -10, 2, 6, -6, 8, 0, { foreign: { eu: 3 }, msg: "Anayasal özgürlüklere sahip çıkılması CHP'nin demokratik itibarını yükseltti." }) }
        ]
      },
      hashas_yasagi_71: {
        tag: "🌍 1971 KIŞ • ABD BASKISI & MSP'NİN DOĞUŞU",
        title: "Nixon'ın Haşhaş Yasağı Baskısı ve MSP'nin Doğuşu",
        body: "ABD Başkanı Nixon'ın baskısıyla 7 ilde haşhaş ekimi yasaklandı, yüz binlerce Afyon-Uşak-Isparta köylüsü ayakta! Bu arada kapatılan Milli Nizam'ın yerine Milli Selamet Partisi (MSP) doğuyor.",
        choices: [
          { title: "“Haşhaş Yasağı Köylümüze İhanettir — İktidarda Kaldıracağız!”", desc: "Üretici köylülerin yanında dur; ABD dayatmasına karşı çık.", hint: "Köylü Oyu ++, ABD -8, MSP +6 (MSP sahneye çıkar!)", apply: () => ({ rightSplit: "msp_1972", demoShift: { farmers: 2.5, conservative: 1.2 }, foreign: { usa: -8, ussr: 3 }, economy: -2, relations: { msp: 6 }, msg: "Haşhaş köylüsü CHP'nin sözünü alkışladı; MSP de muhafazakâr tabanda yükselişe geçti." }) },
          { title: "Hükümete ABD Tazminatının Adil Dağıtımını Tavsiye Et", desc: "Washington ile gerilime girmeden 35 milyon dolarlık telafi fonunun köylüye ödenmesini iste.", hint: "ABD +8, Ekonomi +4 | Köylü tabanda kırgınlık", apply: () => ({ rightSplit: "msp_1972", economy: 4, foreign: { usa: 8 }, demoShift: { farmers: -1.5, middle: 1 }, msg: "Washington rahatladı ama Ege ve İç Anadolu çiftçisi hayal kırıklığı yaşadı." }) }
        ]
      },

      // --- 1972 ---
      idam_dosyasi: {
        tag: "1972 İLKBAHAR • TBMM OYLAMASI",
        title: "İdam Dosyası",
        body: "Deniz Gezmiş, Yusuf Aslan ve Hüseyin İnan'ın idam cezaları TBMM'de oylanacak. Tüm Türkiye nefesini tuttu!",
        choices: [
          { title: "Karşı çık", desc: "“Siyasi suçlarda idam toplumsal yarayı büyütür!” diyerek idamlara hayır oyu ver.", hint: "Sol +10, Ecevitçiler +5, Halk +3 | Ordu -8, Gelenekçiler -3", apply: () => etki(3, -8, 0, 5, -3, 10, 0, { foreign: { eu: 4 }, msg: "İdamlara karşı hukuki duruş gençlik ve aydınlar arasında tarihi bir saygı uyandırdı." }) },
          { title: "Sessiz kal", desc: "Yargı kararına karışmamak adına oylamada çekimser / sessiz kal.", hint: "Ordu +5, Gelenekçiler +3 | Sol -12, Halk -7, Örgüt -3", apply: () => etki(-7, 5, 3, -5, 3, -12, -3, { msg: "Sessizlik gençlik ve sol kanatta derin bir kopuşa yol açtı." }) }
        ]
      },
      ya_ben_ya_bulent: {
        tag: "MAYIS 1972 • 5. OLAĞANÜSTÜ KURULTAY",
        title: "Ya Ben, Ya Bülent",
        body: L === "inonu_ecevit"
          ? "1965'ten bu yana partiyi yöneten İsmet İnönü ile Bülent Ecevit 5. Olağanüstü Kurultay'da karşı karşıya! Paşa kürsüden tarihi restini çekti: “Ya ben, ya Bülent!” (Kurultay matematiği: Ecevit+Örgüt/2 vs Gelenekçiler — ama son söz senin!)"
          : "1972 Kurultayı'nda Merkez Sağ CHP güven oylamasında! Feyzioğlu ile devam mı, yoksa Ecevit'le birleşip Demokratik Sol'a mı geçeceksin?",
        choices: L === "inonu_ecevit"
          ? [
              { title: "Ecevit kazansın (Demokratik Sol Hareketi)", desc: "Delegeler Ecevit'i seçer; İnönü 33 yıllık genel başkanlıktan ayrılır. CHP Demokratik Sol'a geçer!", hint: "🚀 YENİ ROTA: Halk +10, Ecevitçiler +20, Örgüt +8 | Gelenekçiler -20, Ordu -5", apply: () => etki(10, -5, 0, 20, -20, 5, 8, { switchLeader: "ecevit", msg: "TARİHİ DEĞİŞİM! Bülent Ecevit Genel Başkan seçildi — Demokratik Sol dönemi başladı!" }) },
              { title: "İnönü kalsın (Geleneksel Ortanın Solu — Ağır Oy Kaybı!)", desc: "Paşa koltuğu korur; Ecevit ve yenilikçiler tasfiye olur.", hint: "🛡️ Ordu +8, Gelenekçiler +15 | Halk -10, Ecevitçiler -20, Örgüt -8 ve HER DÖNEM OY KAYBI başlar!", apply: () => etki(-10, 8, 0, -20, 15, -10, -8, { switchLeader: "inonu", msg: "İsmet İnönü kurultayı kazandı! Ordu rahatladı ama gençlik ve yenilikçiler koparken ağır oy kaybı başladı." }) },
              { title: "Sürpriz Uzlaşma: Turhan Feyzioğlu Geri Dönsün (Merkez Sağ CHP)", desc: "Kavgalardan yorulan delegeler Feyzioğlu'nu çağırıp CHP'yi Merkez Sağ'a çevirir!", hint: "🏛️ YENİ ROTA: Ekonomi +8, AP +10, AB +5 | Sol tamamen kopar, Sokak Şiddeti artar!", apply: () => ({ switchLeader: "feyzioglu", economy: 8, relations: { ap: 10, center: 12 }, foreign: { eu: 5, usa: 5 }, violence: 6, demoShift: { business: 4, conservative: 3, workers: -4, youth: -6 }, msg: "KURULTAYDA ŞOK! Turhan Feyzioğlu geri dönüp Genel Başkan seçildi — CHP artık Merkez Sağ!" }) }
            ]
          : [
              { title: "Turhan Feyzioğlu ile Merkez Sağ Rotada Devam Et", desc: "Hür teşebbüs ve devletçi merkez sağ çizgisini perçinle.", hint: "Ordu +6, Gelenekçiler +8, Ekonomi +4", apply: () => etki(2, 6, 0, -4, 8, -4, 4, { economy: 4, msg: "Feyzioğlu kurultaydan güçlü güvenoyuyla çıktı." }) },
              { title: "Bülent Ecevit ile Birleş (Demokratik Sol'a Geç!)", desc: "Sol kanatla barışıp Bülent Ecevit'i Genel Başkan seç!", hint: "🚀 YENİ ROTA: Demokratik Sol'a geçiş!", apply: () => etki(8, -5, 0, 18, -12, 8, 6, { switchLeader: "ecevit", msg: "Büyük birleşme! Bülent Ecevit Genel Başkan seçildi." }) }
            ]
      },
      satirin_ayrilisi: {
        tag: "1972 YAZ • PARTİ İÇİ KOPUŞ",
        title: "Satır’ın Ayrılışı",
        body: "1972 Kurultayı sonrası Kemal Satır ve gelenekçi ekibi partiden kopup Cumhuriyetçi Parti'yi kurma noktasında!",
        choices: [
          { title: "Yolları ayır", desc: "İdeolojik bütünlük için eski kadroların ayrılmasına izin ver.", hint: "Ecevitçiler +8, Sol +5, Halk +2 | Gelenekçiler -12, Örgüt -6", apply: () => etki(2, 0, 0, 8, -12, 5, -6, { msg: "Kemal Satır ve ekibi ayrılıp Cumhuriyetçi Parti'yi kurdu; parti yönetimi tek sesli hale geldi." }) },
          { title: "Yönetimde yer ver", desc: "Kırgın gelenekçilere Parti Meclisi'nde kontenjan vererek kopuşu önle.", hint: "Gelenekçiler +10, Örgüt +3 | Ecevitçiler -8, Sol -4", apply: () => etki(-2, 0, 0, -8, 10, -4, 3, { msg: "Gelenekçiler yönetimde tutuldu; kopuş önlendi ama yenilikçi kadro yavaşladı." }) }
        ]
      },

      // --- 1973 ---
      kosk_secimi_73: {
        tag: "MART 1973 • CUMHURBAŞKANLIĞI KRİZİ",
        title: "Köşk Seçimi",
        body: "Komutanlar emekli Genelkurmay Başkanı Faruk Gürler'in Cumhurbaşkanı seçilmesi için Meclis'i baskı altında tutuyor! Demirel direniyor.",
        choices: [
          { title: "Dayatmaya karşı dur (Fahri Korutürk Uzlaşısı)", desc: "Askeri dayatmaya boyun eğme; Meclis'te sivil uzlaşı adayı Fahri Korutürk için diren!", hint: "Halk +8, Ecevitçiler +8, Gerginlik -3, AP +8 | Ordu -6", apply: () => etki(8, -6, -3, 8, -3, 4, 0, { relations: { ap: 8 }, coupRisk: -6, msg: "TBMM askeri dayatmayı kırdı! Ortak aday Fahri Korutürk Cumhurbaşkanı seçildi!" }) },
          { title: "Gürler’i destekle", desc: "Komuta kademesiyle çatışmamak için Faruk Gürler'e oy ver.", hint: "Ordu +8, Gelenekçiler +5 | Halk -8, Ecevitçiler -8, AP -10", apply: () => etki(-8, 8, 2, -8, 5, -6, -3, { relations: { ap: -10 }, msg: "Ordu memnun oldu ama halk nezdinde CHP'nin sivil demokrasi prestiji ağır yara aldı." }) }
        ]
      },
      ak_gunlere: {
        tag: "1973 YAZ • SEÇİM BİLDİRGESİ",
        title: "Ak Günlere",
        body: "14 Ekim 1973 seçimleri için tarihi seçim bildirgesi hazırlanıyor! CHP halka nasıl bir vizyon sunacak?",
        choices: [
          { title: "Halkçı, iddialı program (“Ak Günlere!”)", desc: "Köykent, halk sektörü, genel af ve demokratik özgürlüklerle iddialı bir manifesto ilan et!", hint: "Halk +10, Örgüt +6, Ecevitçiler +6, Sol +6 | Ordu -3, Gelenekçiler -3", apply: () => etki(10, -3, 0, 6, -3, 6, 6, { msg: "'Ak Günlere' bildirgesi meydanlarda umut rüzgârı estirdi!" }) },
          { title: "İhtiyatlı program", desc: "Devlet bütçesini ve sermayeyi ürkütmeyecek temkinli bir seçim programı yaz.", hint: "Gelenekçiler +6, Ordu +3 | Halk -3, Sol -5", apply: () => etki(-3, 3, 0, -3, 6, -5, 0, { msg: "İhtiyatlı program iş dünyasını rahatlattı ama sokakta beklenen coşkuyu yaratamadı." }) }
        ]
      },
      yom_kippur_opec: {
        tag: "🌍 EKİM 1973 • YOM KİPPUR & OPEC PETROL ŞOKU",
        title: "Yom Kippur Savaşı ve OPEC Petrol Ambargosu",
        body: "Seçime günler kala Orta Doğu'da Yom Kippur Savaşı patladı; OPEC Batı'ya petrol ambargosu ilan etti! Türkiye'de AP tabanı MSP ve Demokratik Parti arasında üçe bölündü.",
        choices: [
          { title: inGov ? "Üslerin Kullanımını Reddet, Arap Ülkeleriyle Dostluk Kur!" : "Hükümete Üslerin Kullanılmamasını ve Arap Ülkeleriyle Dostluk Tavsiye Et!", desc: "İsrail'e silah sevkiyatında Türk üslerinin kullanılmasına karşı çık; petrol akışını koru.", hint: "MSP +8 (1973 koalisyon kapısı!), ABD -6, SSCB +4", apply: () => ({ rightSplit: "msp_1973", relations: { msp: 8 }, foreign: { usa: -6, ussr: 4 }, economy: -2, inflation: 4, msg: "Dengeli Orta Doğu tavrı hem petrol şokunu hafifletti hem Erbakan'ın MSP'siyle sıcak bir diyalog açtı!" }) },
          { title: inGov ? "NATO Çizgisinde Kal ve Acil Enerji Tasarrufu İlan Et" : "Hükümete NATO Dengesi ve Enerji Tasarrufu Tavsiye Et", desc: "Batı çizgisinden sapmadan iç tasarrufa gidilmesini öner.", hint: "ABD +6, TSK +4 | Ekonomi -5, Enflasyon +6", apply: () => ({ rightSplit: "msp_1973", foreign: { usa: 6 }, tskTrust: 4, economy: -5, inflation: 6, msg: "Petrol şoku fiyatları yukarı çekti; sağ oylar AP, MSP ve DP arasında bölündü." }) }
        ]
      },
      yerel_secimler_73: {
        tag: "ARALIK 1973 • YEREL SEÇİMLER",
        title: "Yerel Seçimler",
        body: "Genel seçimin hemen ardından Aralık 1973 Yerel Seçimleri geldi! İstanbul, Ankara ve İzmir gibi büyükşehirler için aday stratejin ne olacak?",
        choices: [
          { title: "Yeni, halkçı adaylar", desc: "Ahmet İsvan, Vedat Dalokay gibi kentli, çağdaş ve halkçı yeni yüzleri aday göster!", hint: "Halk +6, Örgüt +8, Ecevitçiler +5, Sol +3", apply: () => etki(6, 0, 0, 5, -3, 3, 8, { msg: "CHP İstanbul, Ankara ve İzmir başta olmak üzere büyükşehir belediyelerinde tarihi zafer kazandı!" }) },
          { title: "Eski eşraf adayları", desc: "Geleneksel taşra eşrafına ve eski belediye başkanlarına güven.", hint: "Gelenekçiler +6 | Halk -4, Örgüt -5, Sol -5", apply: () => etki(-4, 0, 0, -3, 6, -5, -5, { msg: "Eski kadrolar kentlerdeki değişim dalgasını yakalayamadı." }) }
        ]
      },

      // --- 1974 ---
      msp_koalisyonu_74: {
        tag: "OCAK 1974 • KOALİSYON MASASI",
        title: "MSP Koalisyonu",
        body: inGov
          ? "Erbakan'ın MSP'siyle hükümet protokolünün en hassas maddeleri (eğitim, sanayi, laiklik ve af) masada!"
          : "1973 sonrası hükümet bunalımı sürüyor; Necmettin Erbakan'ın MSP'si masaya geldi ve tarihi CHP–MSP koalisyonunu teklif ediyor!",
        choices: [
          { title: inGov ? "Koalisyon Protokolünü İmzala ve İktidarı Güçlendir" : "Koalisyonu kur (CHP–MSP Hükümeti!)", desc: "Erbakan'la tarihi uzlaşmayı resmileştir; Başbakanlık koltuğunda reformlara başla!", hint: "Halk +6, Ecevitçiler +5, Gerginlik -3, Örgüt +3 | Gelenekçiler -8, Ordu -3", apply: () => etki(6, -3, -3, 5, -8, 0, 3, !inGov ? { forceCoalition: "msp", relations: { msp: 10 }, msg: "Tarihi CHP–MSP Koalisyonu kuruldu! Ecevit Başbakan, Erbakan Başbakan Yardımcısı!" } : { relations: { msp: 8 }, msg: "CHP–MSP hükümet protokolü sağlamlaştırıldı; icraat dönemi hızlandı." }) },
          { title: inGov ? "Laiklik Kırmızı Çizgisini Sertleştir (Koalisyonu Zora Sok)" : "Muhalefette kal", desc: "MSP ile ideolojik uyuşmazlık yüzünden masadan kalk!", hint: "Gelenekçiler +5 | Halk -7, Gerginlik +6, Örgüt -3", apply: () => etki(-7, 0, 6, -5, 5, 0, -3, { relations: { msp: -10 }, msg: "MSP ile anlaşmazlık hükümet bunalımını ve sokak gerginliğini tırmandırdı." }) }
        ]
      },
      genel_af: {
        tag: "1974 İLKBAHAR • AF YASASI",
        title: "Genel Af",
        body: "Cumhuriyetin 50. yılı nedeniyle çıkarılacak Genel Af yasasında düşünce suçluları (141-142. maddeler) affa girecek mi?",
        choices: [
          { title: inGov ? "Kapsamı geniş tut (Düşünce Suçlularını Dahil Et)" : "Meclis'te Geniş Kapsamlı Genel Af Öner", desc: "12 Mart döneminde fikirleri yüzünden hapsedilen yazar ve gençlerin de affedilmesini savun.", hint: "Sol +10, Halk +3, Gerginlik -2, AB +5 | Ordu -6", apply: () => etki(3, -6, -2, 3, -3, 10, 0, { foreign: { eu: 5 }, msg: "Geniş af duruşu demokratik çevreleri ve Avrupa'yı memnun etti ama ordu ve MSP içinde gerilim yarattı." }) },
          { title: inGov ? "Dar tut (Siyasi Maddeleri Dışarıda Bırak)" : "Hükümete Dar Kapsamlı Af Tavsiye Et", desc: "Ordu ve sağ ortaklarla çatışmamak için siyasi suçluları kapsam dışı bırak.", hint: "Ordu +3, Gelenekçiler +3 | Sol -10, Gerginlik +3", apply: () => etki(-2, 3, 3, -3, 3, -10, 0, { msg: "Dar kapsamlı af orduyu yatıştırdı ama sol kanatta sert hayal kırıklığı yarattı." }) }
        ]
      },
      hashas_74: {
        tag: "🌍 HAZİRAN 1974 • HAŞHAŞ KRİZİ",
        title: "Haşhaş",
        body: "ABD 1971'de koyduğu haşhaş ekim yasağının sürmesini istiyor ve yaptırım tehdidi savuruyor! Afyon, Uşak, Isparta köylüsü ise sözünü bekliyor.",
        choices: [
          { title: inGov ? "Ekimi serbest bırak!" : "Meclis'te Ekimin Serbest Bırakılması İçin Kanun Teklifi Ver!", desc: "Kontrollü (çizmeden kapsül) yöntemle Türk köylüsüne ekim hakkını geri ver!", hint: "Halk +10, Örgüt +5, Ecevitçiler +5, Ordu +3 | ABD -14 & Ekonomi -5", apply: () => etki(10, 3, 0, 5, 2, 3, 5, { foreign: { usa: -14, eu: 3, ussr: 4 }, economy: inGov ? -5 : -2, msg: "Haşhaş ekimi yeniden serbest! Anadolu'da bayram havası var ama Washington küplere bindi!" }) },
          { title: inGov ? "Yasağı sürdür" : "Hükümete ABD Baskısına Karşı Yasağın Sürmesini Tavsiye Et", desc: "ABD ile yaptırım krizine girmemek için yasağı devam ettir.", hint: "ABD +10, Ekonomi +4 | Halk -8, Ecevitçiler -5, Sol -6, Örgüt -5", apply: () => etki(-8, 0, 0, -5, 0, -6, -5, { foreign: { usa: 10 }, economy: 4, msg: "Washington rahatladı ama Anadolu köylüsü ve parti tabanı sert tepki gösterdi." }) }
        ]
      },
      kibris_74: {
        tag: "TEMMUZ 1974 • KIBRIS BARIŞ HAREKÂTI",
        title: "Kıbrıs",
        body: inGov
          ? "Adada Yunan cuntası destekli Sampson darbesi oldu! Türklerin can güvenliği tehlikede. Başbakanlık koltuğunda tarihi karar senin!"
          : "Adada Yunan cuntası destekli darbe oldu! Hükümet harekât hazırlığında; CHP'nin tavrı ne olacak?",
        choices: [
          { title: inGov ? "Harekât! (“Ayşe Tatile Çıksın!”)" : "Hükümete Tam Milli Destekle Harekât Tavsiye Et!", desc: "Garantörlük hakkını kullan ve Türk ordusunun arkasında sarsılmaz irade göster!", hint: "Halk +18, Ordu +12, Ecevitçiler +12, Örgüt +8 | ABD -12 & Ekonomi -9", apply: () => etki(inGov ? 18 : 10, inGov ? 12 : 7, 0, 12, 5, 3, 8, { foreign: { usa: -12, eu: -4 }, economy: inGov ? -9 : -4, inflation: inGov ? 6 : 2, msg: "Kıbrıs Barış Harekâtı zaferle sonuçlandı! Türkiye sokaklarında tarihi coşku var!" }) },
          { title: inGov ? "Yalnız diplomasi" : "Hükümete Yalnız Diplomasi Tavsiye Et", desc: "Askeri müdahale ve ambargo riskine girmeden sadece BM ve NATO diplomasisiyle yetin.", hint: "ABD +6, Ekonomi +4 | Halk -15, Ordu -10, Ecevitçiler -10!", apply: () => etki(-15, -10, 3, -10, -3, 0, -5, { foreign: { usa: 6, eu: 4 }, economy: 4, msg: "Askeri müdahaleden kaçınılması hem halkta hem TSK'da büyük öfke fırtınası kopardı!" }) }
        ]
      },
      erken_secim_kumari: {
        tag: "1974 SONBAHAR • ERKEN SEÇİM KUMARI",
        title: "Erken Seçim Kumarı",
        body: inGov
          ? "Kıbrıs rüzgârı arkanda ama koalisyonda gerilim arttı! İstifa edip erken seçimi zorlamak ve tek başına iktidara yürümek mi, yoksa hükümette kalmak mı?"
          : "Kıbrıs sonrası kamuoyu rüzgârı yüksek; Meclis'te erken seçim baskısı mı kuracaksın yoksa istikrarı mı koruyacaksın?",
        choices: [
          { title: inGov ? "İstifa et (Erken Seçimi Zorla)" : "Sert Erken Seçim Kampanyası Başlat", desc: "Kıbrıs rüzgârıyla sandığı zorla — ancak sağ partiler seçimi bloke edip cephe kurabilir!", hint: "⚠️ Gerginlik +10, Örgüt -5, Halk -5 (İktidardaysan muhalefete düşersin!)", apply: () => etki(-5, 0, 10, 0, 0, 0, -5, inGov ? { leaveGovernment: true, msg: "Hükümetten istifa edildi! Ancak sağ partiler erken seçimi engelleyip Milliyetçi Cephe hazırlığına başladı!" } : { msg: "Erken seçim baskısı Meclis'te sert kutuplaşma yarattı." }) },
          { title: inGov ? "Hükümette kal" : "Mevcut Meclis'te İstikrarlı Muhalefette Kal", desc: "Kumar oynama; iktidar gücünü elinde tutup ekonomiyi ve dış politikayı yönetmeye devam et!", hint: "Gerginlik -3, İktidar korunur (hafif yıpranma -3)", apply: () => etki(-3, 0, -3, -3, -3, -3, 0, { msg: "Hükümette kalma kararı siyasi boşluğu önledi; istikrarlı yönetim sürdü." }) }
        ]
      },

      // --- 1975 ---
      milliyetci_cephe: {
        tag: "🌍 1975 • ABD AMBARGOSU & 1. MİLLİYETÇİ CEPHE",
        title: "Milliyetçi Cephe",
        body: "Şubat 1975'te ABD Kongresi Kıbrıs ve haşhaş yüzünden silah ambargosu başlattı; içeride ise AP, MSP, MHP ve CGP '1. Milliyetçi Cephe' (MC) bloğunda birleşti!",
        choices: [
          { title: "Sert muhalefet", desc: "Milliyetçi Cephe'ye karşı meydanlarda ve Meclis'te sert halk muhalefeti yürüt!", hint: "Halk +5, Örgüt +6, Ecevitçiler +5 | Gerginlik +5, AP -6", apply: () => etki(5, 0, 5, 5, 0, 3, 6, { relations: { ap: -6 }, foreign: { usa: -6, eu: 4 }, economy: -3, msg: "Meydanlarda yükselen sert muhalefet CHP örgütünü ateşledi ama kutuplaşma sertleşti." }) },
          { title: "Ölçülü muhalefet", desc: "Ambargo koşullarında devleti yıpratmayan, sorumlu ve yapıcı bir muhalefet çizgisi izle.", hint: "Ordu +3, Gelenekçiler +4, Gerginlik -2 | Ecevitçiler -4, Sol -4", apply: () => etki(-3, 3, -2, -4, 4, -4, -3, { relations: { ap: 5 }, foreign: { eu: 6 }, economy: 3, msg: "Ölçülü muhalefet gerginliği düşürdü ve Avrupa kredileri için zemin açtı." }) }
        ]
      },
      gerede_saldirisi: {
        tag: "1975 YAZ • ANADOLU GEZİLERİ",
        title: "Gerede Saldırısı Sonrası",
        body: "Bolu Gerede'de Ecevit'in konvoyuna taşlı ve silahlı saldırı düzenlendi; Anadolu gezilerinde güvenlik tehdidi tırmanıyor!",
        choices: [
          { title: "Gezilere devam", desc: "“Bizi korkutamazlar!” diyerek Anadolu mitinglerini sürdür!", hint: "Halk +5, Ecevitçiler +6, Örgüt +6 | Gerginlik +3", apply: () => etki(5, 0, 3, 6, 0, 0, 6, { msg: "Tehditlere rağmen süren Anadolu gezileri halkın gönlünde büyük cesaret efsanesi yarattı!" }) },
          { title: "Programı kıs", desc: "Can güvenliği ve tansiyonu düşürmek için riskli ilçe gezilerini iptal et.", hint: "Gerginlik -2 | Halk -4, Ecevitçiler -4, Örgüt -5", apply: () => etki(-4, 0, -2, -4, 0, 0, -5, { msg: "Programın kısılması gerginliği azalttı ama teşkilatta moral düştü." }) }
        ]
      },

      // --- 1976 ---
      demokratik_sol_76: {
        tag: "1976 • 23. KURULTAY & EGE SİSMİK-1",
        title: "Demokratik Sol",
        body: "Ege'de Sismik-1 gerilimi sürerken 23. Kurultay toplandı! Parti programına resmen 'Demokratik Sol' tanımı ve yeni ilkeler eklenecek mi?",
        choices: [
          { title: "Demokratik solu programa yaz", desc: "Özgürlükçü, halkçı Demokratik Sol ideolojisini CHP'nin resmi programı yap!", hint: "Ecevitçiler +8, Sol +4, Halk +3, Örgüt +3 | Gelenekçiler -5, Ordu -2", apply: () => etki(3, -2, 0, 8, -5, 4, 3, { foreign: { eu: 4 }, msg: "Demokratik Sol resmen CHP programına girdi; çağdaş sosyal demokrat kimlik tamamlandı." }) },
          { title: "Altı Ok dışına çıkma", desc: "Klasik Kemalizm ve Altı Ok çerçevesinin dışına yeni kavram ekleme.", hint: "Gelenekçiler +8, Ordu +3 | Ecevitçiler -5, Sol -5", apply: () => etki(-2, 3, 0, -5, 8, -5, 0, { msg: "Klasik Altı Ok vurgusu gelenekçileri ve orduyu rahatlattı." }) }
        ]
      },
      sosyalist_enternasyonal: {
        tag: "🌍 1976 SONBAHAR • ULUSLARARASI SOSYAL DEMOKRASİ",
        title: "Sosyalist Enternasyonal",
        body: "Willy Brandt ve Olof Palme gibi Avrupa liderlerinin öncülüğündeki Sosyalist Enternasyonal'e CHP'nin üyeliği gündemde!",
        choices: [
          { title: "Üyeliğe yönel", desc: "Avrupa sosyal demokratlarıyla tam dayanışma kur ve Sosyalist Enternasyonal'e katıl!", hint: "AB +10, Sol +6, Ecevitçiler +4 | Gelenekçiler -4, Ordu -3", apply: () => etki(0, -3, 0, 4, -4, 6, 0, { foreign: { eu: 10 }, msg: "CHP Sosyalist Enternasyonal'e katıldı! Avrupa ile demokratik bağlar çok güçlendi (AB +10)." }) },
          { title: "Uzak dur", desc: "“CHP hiçbir uluslararası ideolojik merkeze bağlı değildir” diyerek üyeliği reddet.", hint: "Gelenekçiler +4, Ordu +2 | Sol -5, AB -5", apply: () => etki(0, 2, 0, -2, 4, -5, 0, { foreign: { eu: -5 }, msg: "Milli bağımsızlık vurgusu gelenekçileri memnun etti ama Avrupa'yla bağlar zayıfladı." }) }
        ]
      },

      // --- 1977 ---
      bir_mayis_77: {
        tag: "1 MAYIS 1977 • KANLI 1 MAYIS",
        title: "1 Mayıs",
        body: "Taksim Meydanı kana bulandı! 34 yurttaş hayatını kaybetti; karanlık odaklar ve Kontrgerilla tartışması ülkeyi sarsıyor.",
        choices: [
          { title: "Sorumluları sor, işçiyle dur", desc: "Karanlık provokasyonun hesabını sor ve emekçilerin yanında kararlılıkla dur!", hint: "Sol +8, Halk +5, Ecevitçiler +3, Örgüt +3 | Ordu -3", apply: () => etki(5, -3, 0, 3, 0, 8, 3, { msg: "CHP'nin karanlık odakların üzerine giden duruşu emekçi kamuoyunda büyük karşılık buldu." }) },
          { title: "Sol gruplarla araya mesafe koy", desc: "Aşırı sol grupların çatışmasından uzak durup devlet güvenliğini öne çıkar.", hint: "Gelenekçiler +4, Ordu +2 | Sol -8, Halk -2", apply: () => etki(-2, 2, 0, 0, 4, -8, 0, { msg: "Mesafeli tavır devlet çevrelerini yatıştırdı ama işçi ve gençlik kesimi tepki gösterdi." }) }
        ]
      },
      umudumuz_ecevit: {
        tag: "3 HAZİRAN 1977 • TAKSİM SUİKAST UYARISI",
        title: "Umudumuz Ecevit",
        body: "5 Haziran 1977 seçimine 2 gün kala Taksim'deki dev final mitingi öncesi Başbakan Demirel bile 'Sheraton Oteli'nden suikast ihbarı var' diyerek uyardı!",
        choices: [
          { title: "Meydana çık!", desc: "“Halkıma verdiğim sözden dönmem!” diyerek yüz binlerin beklediği Taksim kürsüsüne çık!", hint: "Halk +12, Ecevitçiler +10, Örgüt +10, Gelenekçiler +3!", apply: () => etki(12, 0, 0, 10, 3, 3, 10, { msg: "TARİHİ MİTİNG! Yüz binler Taksim'de 'Umudumuz Ecevit!' diye haykırdı — seçim rüzgârı zirvede!" }) },
          { title: "Mitingi iptal et", desc: "Can güvenliği ve provokasyon riskine karşı final mitingini iptal et.", hint: "Gerginlik -3 | Halk -10, Ecevitçiler -8, Örgüt -6", apply: () => etki(-10, 0, -3, -8, 0, 0, -6, { msg: "Mitingin iptali güvenliği sağladı ama sandık öncesi tüm coşkuyu söndürdü." }) }
        ]
      },
      gunes_motel: {
        tag: "1977 KIŞ • 11'LER PAZARLIĞI",
        title: "Güneş Motel",
        body: s.govStatus === "single"
          ? "Tek başına iktidardasın ama döviz kasası boşaldı ve Meclis'te AP sert muhalefet yapıyor. Bazı bağımsız vekiller bakanlık karşılığı kadroya katılmak istiyor."
          : "Meclis bıçak sırtı! AP'den ayrılmaya hazır 11 milletvekili bakanlık karşılığı CHP hükümetine destek teklif ediyor ('Güneş Motel' pazarlığı).",
        choices: [
          { title: "Anlaş (11'lerle Hükümeti Kur / Güçlendir)", desc: "Etik eleştirileri göze al, 11 bağımsız vekille Meclis çoğunluğunu ve Başbakanlığı al!", hint: "İktidara geçersin! Ecevitçiler +3 | Halk -4, Gelenekçiler -5, Sol -4, AP -14", apply: () => etki(-4, 0, 0, 3, -5, -4, -3, s.govStatus === "opposition" ? { forceCoalition: "gunes_motel", relations: { ap: -14 }, msg: "Güneş Motel anlaşmasıyla CHP hükümeti kuruldu! Ancak AP ile köprüler koptu ve etik eleştiriler başladı." } : { relations: { ap: -10 }, msg: "Bağımsız vekillerle Meclis çoğunluğu takviye edildi ama siyasi etik eleştirileri arttı." }) },
          { title: "Reddet", desc: "“Bakanlık pazarlığıyla iktidar kurulmaz!” diyerek 11'lerin teklifini reddet.", hint: "Halk +4, Sol +4, Gelenekçiler +3 | Gerginlik +6 (Koalisyon krizi sürer)", apply: () => etki(4, 0, 6, -3, 3, 4, 0, { msg: "İlkeli ret duruşu kamuoyunda saygı gördü ama Meclis'teki hükümet krizi derinleşti." }) }
        ]
      },

      // --- 1978 ---
      onalti_mart_78: {
        tag: "16 MART 1978 • İSTANBUL ÜNİVERSİTESİ",
        title: "16 Mart",
        body: "İstanbul Üniversitesi çıkışında solcu öğrencilerin üzerine bombalı ve silahlı saldırı düzenlendi; 7 öğrenci hayatını kaybetti!",
        choices: [
          { title: inGov ? "Güvenlik kadrolarını yenile" : "Hükümete Güvenlik Kadrolarını Yenilemesini Tavsiye Et", desc: "Emniyet içindeki ihmallerin üzerine git, tarafsız ve etkin güvenlik kadroları kur!", hint: "Gerginlik -5, Sol +5, Halk +3 | Ordu -2", apply: () => etki(3, -2, inGov ? -5 : -3, 0, 0, 5, 0, { msg: inGov ? "Emniyetteki köklü yenilenme kampüslerdeki katliam şebekelerine darbe vurdu." : "CHP'nin emniyet yenileme çağrısı kamuoyunda geniş destek buldu." }) },
          { title: "Sert beyanla yetin", desc: "Kınama açıklaması yap ama emniyet kadrolarında köklü değişikliğe gitme.", hint: "Gerginlik +6, Halk -5, Sol -6, Örgüt -3", apply: () => etki(-5, 0, 6, -3, 0, -6, -3, { msg: "Somut adım atılmaması sokak şiddetini ve öğrencilerin öfkesini büyüttü." }) }
        ]
      },
      silah_ambargosu_78: {
        tag: "🌍 1978 YAZ • ABD SİLAH AMBARGOSU PAZARLIĞI",
        title: "Silah Ambargosu",
        body: "ABD Başkanı Jimmy Carter, 1975'ten beri süren silah ambargosunu kaldırmak için Kongre'de oylama hazırlıyor; karşılığında üslerin açılması ve Kıbrıs'ta esneklik istiyor.",
        choices: [
          { title: inGov ? "Diplomasiyle kaldırt" : "Hükümete Diplomasiyle Ambargoyu Kaldırtmasını Tavsiye Et", desc: "Washington ve NATO ile yapıcı diplomasi kurarak silah ambargosunun tamamen kalkmasını sağla!", hint: "Ordu +8, ABD +12, Ekonomi +6, Halk +3 | Sol -3", apply: () => etki(3, 8, 0, 3, 2, -3, 0, { foreign: { usa: 12, eu: 4 }, economy: inGov ? 7 : 4, msg: "ABD silah ambargosu kalktı! TSK'nın yedek parça krizi çözüldü ve ekonomiye nefes geldi (ABD +12)." }) },
          { title: inGov ? "Üsler üzerinden restleş" : "Hükümete ABD Üsleri Üzerinden Restleşmeyi Öner", desc: "Hiçbir taviz vermeden ABD tesislerinin statüsü üzerinden sert pazarlık yap!", hint: "Sol +6, Halk +3, ABD -12, SSCB +6 | Ordu -6, Gerginlik +2", apply: () => etki(3, -6, 2, 0, -3, 6, 0, { foreign: { usa: -12, ussr: 6 }, economy: -4, msg: "Sert restleşme anti-emperyalist tabanı coşturdu ama TSK'nın savunma ihtiyacı sıkıştı." }) }
        ]
      },
      maras_78: {
        tag: "ARALIK 1978 • KAHRAMANMARAŞ",
        title: "Maraş",
        body: "Kahramanmaraş'ta Alevilere yönelik korkunç bir katliam patlak verdi; 100'den fazla yurttaş öldü! Komuta kademesi derhal 13 ilde sıkıyönetim talep ediyor.",
        choices: [
          { title: inGov ? "Sıkıyönetim ilan et" : "Meclis'te Sıkıyönetim Tezkeresine Şartlı Destek Ver", desc: "Olayların tüm Anadolu'ya sıçramasını durdurmak için 13 ilde sıkıyönetimi kabul et.", hint: "Ordu +10, Gerginlik -5, Gelenekçiler +3 | Sol -10, Halk -5, Örgüt -5", apply: () => etki(-5, 10, -5, -3, 3, -10, -5, { msg: "13 ilde sıkıyönetim ilan edildi; kan durdu ama ordunun siyaset üzerindeki ağırlığı büyüdü." }) },
          { title: inGov ? "Sivil yönetimde ısrar et" : "Sıkıyönetime Hayır De — Sivil Yönetimde Israr Et", desc: "Askeri sıkıyönetime kapı aralamadan sivil polis ve jandarmayla müdahale edilmesini savun.", hint: "Sol +5 | Ordu -10, Gerginlik +10, Halk -8 (Darbe riski fırlar!)", apply: () => etki(-8, -10, 10, 0, -3, 5, 0, { msg: "Sivil yönetimde ısrar komuta kademesini çok öfkelendirdi ve sokaktaki yangın hızla büyüdü!" }) }
        ]
      },

      // --- 1979 ---
      iran_devrimi_79: {
        tag: "🌍 ŞUBAT 1979 • İRAN İSLAM DEVRİMİ & ABDİ İPEKÇİ",
        title: "İran İslam Devrimi, 2. Petrol Şoku ve Abdi İpekçi Suikastı",
        body: "İran'da Şah devrildi, Humeyni Tahran'a döndü! ABD Ortadoğu'daki en büyük müttefikini kaybederken 2. Petrol Şoku patladı ve aynı hafta Abdi İpekçi katledildi. Batı liderleri Guadeloupe Zirvesi'nde Türkiye için acil istikrar paketi görüşüyor!",
        choices: [
          { title: inGov ? "Guadeloupe & OECD İstikrar Kredisini İmzala" : "Hükümete OECD İstikrar Paketini Müzakere Etmesini Tavsiye Et", desc: "İran devrimi sonrası artan jeopolitik önemi kullanıp acil döviz ve petrol finansmanı sağla!", hint: "AB +10, ABD +8, Ekonomi +11, Enflasyon -6, Darbe -4", apply: () => ({ economy: inGov ? 11 : 7, inflation: inGov ? -6 : -3, foreign: { eu: 10, usa: 8 }, coupRisk: -4, tskTrust: 3, msg: "İran sonrası stratejik ağırlığımızla OECD'den acil döviz ve petrol paketi sağlandı!" }) },
          { title: inGov ? "Laik Cumhuriyet & Özel Savcılık Reformu Başlat" : "Hükümete Özel Savcılık ve Laik Cumhuriyet Güvencesi Tavsiye Et", desc: "Suikast şebekelerinin üzerine git ve İran sonrası yükselen rejim kaygılarını sivil hukukla yatıştır.", hint: "Sokak Şiddeti -9, TSK +5, Darbe -4 | 2. Petrol Şoku (-4 Ekonomi)", apply: () => ({ violence: inGov ? -9 : -6, tskTrust: 5, coupRisk: -4, economy: -4, inflation: 5, demoShift: { middle: 1.5 }, msg: "Özel soruşturma birimleri tetikçi ağlarına darbe vurdu; laik demokratik duruş orduyu rahatlattı." }) }
        ]
      },
      kuyruklar_79: {
        tag: "1979 İLKBAHAR • 70 SENTE MUHTAÇLIK",
        title: "Kuyruklar",
        body: "Kasa tamtakır! Döviz yok, benzin, tüpgaz, margarin ve ampul bulunamıyor; vatandaş saatlerce kuyrukta bekliyor. IMF ağır şartlarla masada!",
        choices: [
          { title: inGov ? "IMF ile sınırlı uzlaşma" : "Hükümete IMF ile Sınırlı ve Sosyal Korumalı Uzlaşma Tavsiye Et", desc: "Döviz akışını açmak ve kuyrukları bitirmek için IMF ile kısmi devalüasyon anlaşması yap.", hint: "Ekonomi +9, Enflasyon -5 | Halk -10, Sol -6, Ecevitçiler -5, Örgüt -5", apply: () => etki(-10, 0, 3, -5, 0, -6, -5, { economy: inGov ? 9 : 5, inflation: -5, foreign: { usa: 5, eu: 5 }, msg: "Acı reçete piyasaya döviz soktu ama hayat pahalılığı seçmeni çok yordu." }) },
          { title: inGov ? "IMF’yi reddet" : "Hükümete IMF Dayatmalarını Reddetmesini Tavsiye Et", desc: "“Bağımsız ekonomi politikamızdan vazgeçmeyiz!” diyerek IMF şartlarına hayır de.", hint: "Sol +6 | Halk -12, Ordu -3, Ekonomi -6, ABD -6", apply: () => etki(-12, -3, 3, -3, -3, 6, -3, { economy: -6, inflation: 6, foreign: { usa: -6, eu: -4 }, msg: "IMF'nin reddi sol kanadı sevindirdi ama döviz kıtlığı ve kuyruklar dayanılmaz hale geldi!" }) }
        ]
      },
      parti_ici_muhalefet_79: {
        tag: "1979 YAZ • PARTİ İÇİ BUNALIM",
        title: "Parti İçi Muhalefet",
        body: "Deniz Baykal ve arkadaşları (Hizipçiler / Yeni Sol) ekonomik bunalım ve kadro tercihleri nedeniyle parti yönetimini sertçe eleştiriyor!",
        choices: [
          { title: "Genel merkez ağırlığını koy", desc: "Parti içi disiplini sertleştir ve eleştirileri bastır.", hint: "Örgüt -8, Ecevitçiler -3, Gelenekçiler -3, Sol -3 (Kısa vadede kontrol)", apply: () => etki(0, 0, 0, -3, -3, -3, -8, { dissent: 6, msg: "Genel merkez ağırlığını koydu ama il örgütlerinde ve grupta küskünlük büyüdü." }) },
          { title: "Yönetimi paylaş", desc: "Baykal ve muhalif kadrolara Parti Meclisi'nde ve bakanlıklarda söz hakkı tanı.", hint: "Örgüt +6, Gelenekçiler +5, Sol +3, İç Gerilim -8 | Ecevitçiler -6", apply: () => etki(0, 0, 0, -6, 5, 3, 6, { dissent: -8, msg: "Yönetimin paylaşılması parti içi kopuşu durdurdu ve örgütü yeniden canlandırdı." }) }
        ]
      },
      ara_secim_yenilgisi_79: {
        tag: "14 EKİM 1979 • SENATO ARA SEÇİMLERİ",
        title: "Ara Seçim Yenilgisi",
        body: "14 Ekim 1979 Senato ara seçimleri ağır bir fatura kesti! Kuyruklar ve şiddet nedeniyle AP 5 milletvekilliğinin tamamını kazandı.",
        choices: [
          { title: inGov ? "İstifa et, muhalefete geç" : "Sorumluluğu Üstlen, Örgütü Yeni Seçime Hazırla", desc: inGov ? "Halkın mesajını al; hükümetten çekilip muhalefette toparlan." : "Ara seçim dersini çıkarıp parti içinde yenilenmeye git.", hint: "Sol +3 | Ecevitçiler -5, Örgüt -3 (İktidardaysan muhalefete geçersin)", apply: () => etki(0, 0, 0, -5, 0, 3, -3, inGov ? { leaveGovernment: true, msg: "Hükümetten istifa edildi; Demirel azınlık hükümeti kurmaya hazırlanıyor." } : { msg: "CHP ara seçim muhasebesiyle tabanı toparlamaya yöneldi." }) },
          { title: inGov ? "Hükümette diren" : "Hükümeti Sertçe Sıkıştır ve Erken Seçim İste", desc: "Geri adım atma; Meclis'te güvenoyu mücadelesiyle ipleri elinde tutmaya devam et!", hint: "İktidarda kalırsın ama Halk -8, Ordu -5, Gerginlik +8, Örgüt -6!", apply: () => etki(-8, -5, 8, -8, 0, -3, -6, { msg: "İktidarda direnme kararı siyaseti daha da gerdi ve yıpranmayı artırdı!" }) }
        ]
      },
      afganistan_79: {
        tag: "🌍 ARALIK 1979 • SOVYETLERİN AFGANİSTAN İŞGALİ",
        title: "Sovyet Ordusu Afganistan'ı İşgal Etti!",
        body: "İran devriminin hemen ardından Kızıl Ordu Afganistan'ı işgal etti! Soğuk Savaş yeniden alevlendi; ABD ve NATO güney kanadındaki Türkiye için 'ne pahasına olursa olsun istikrar' baskısını zirveye çıkardı.",
        choices: [
          { title: inGov ? "NATO Dayanışması & Sınır Güvenliği Tedbirleri Al" : "Hükümete NATO Koordinasyonu ve Sınır Güvenliği Tavsiye Et", desc: "İşgali kına, TSK ve NATO ile yakın eşgüdüm içinde sorumlu devlet duruşu göster.", hint: "ABD +10, SSCB -12, AB +4, TSK +6, Darbe -4", apply: () => ({ tskTrust: 6, coupRisk: -4, foreign: { usa: 10, ussr: -12, eu: 4 }, msg: "Afganistan işgaline karşı net duruş NATO ve Genelkurmay nezdinde güven tazeledi." }) },
          { title: "“Soğuk Savaş Cepheleşmesine Sürüklenmeyelim!” — Tarafsız Barış Çağrısı", desc: "Bölgede barışı savun, Türkiye'nin ABD'nin ileri karakolu olmasına karşı çık.", hint: "SSCB +5, ABD -8, Gençlik + | TSK -4, Darbe +3", apply: () => ({ foreign: { ussr: 5, usa: -8 }, demoShift: { youth: 2 }, tskTrust: -4, coupRisk: 3, msg: "Bağımsızlıkçı çıkış gençlikten alkış aldı ama Washington ve komuta kademesi endişelendi." }) }
        ]
      },

      // --- 1980 ---
      yirmidort_ocak_80: {
        tag: "OCAK 1980 • 2 OCAK UYARI MEKTUBU & 24 OCAK KARARLARI",
        title: "24 Ocak",
        body: "Genelkurmay Başkanı Kenan Evren 'partiler birleşin' uyarı mektubu verdi! Aynı ay Turgut Özal'ın hazırladığı sert serbest piyasa paketi (24 Ocak Kararları) kıtlığı bitirmek için Meclis gündeminde.",
        choices: [
          { title: inGov ? "Pakete Sosyal Devlet Çizgisiyle Karşı Çık (Sıkı Kamu Kontrolü)" : "Pakete karşı çık", desc: "Dar gelirliyi ezen serbest piyasa ve zam paketine karşı emekçi tabanı savun!", hint: "Halk +6, Sol +8, Ecevitçiler +4, Örgüt +4 | Ordu -3, Gerginlik +3, Ekonomi -4", apply: () => etki(6, -3, 3, 4, 0, 8, 4, { economy: -4, msg: "24 Ocak paketine karşı duruş emekçileri kenetledi ama döviz ve kıtlık baskısı sürdü." }) },
          { title: inGov ? "24 Ocak'ı Sosyal Korumayla Uygula" : "Koşullu destek (Sosyal Koruma Tavsiyesiyle)", desc: "Kuyrukları ve karaborsayı bitirmek için serbest piyasa açılımına dar gelirli koruması şartıyla destek ver.", hint: "Ekonomi +12, Enflasyon -8, Ordu +4, Gerginlik -2 | Halk -8, Sol -12, Örgüt -5", apply: () => etki(-8, 4, -2, -6, 3, -12, -5, { economy: 12, inflation: -8, foreign: { usa: 6, eu: 6 }, msg: "24 Ocak açılımı kuyrukları hızla bitirdi ve piyasaları canlandırdı ama sol tabanda büyük öfke yarattı." }) }
        ]
      },
      kosk_tikanmasi_80: {
        tag: "1980 YAZ BAŞI • 115 TUR KRİZİ",
        title: "Köşk Tıkanması",
        body: "Fahri Korutürk'ün süresi doldu ve TBMM aylardır yeni Cumhurbaşkanını seçemiyor! 115 tur geçti; ordu darbe saatini geri sayıyor!",
        choices: [
          { title: "Kendi çizginde diren", desc: "AP'ye ve ordunun baskısına boyun eğme; kendi sivil adayında ve erken seçimde diret!", hint: "⚠️ Ordu -8, Gerginlik +10 (Cumhurbaşkanı seçilmezse 12 Eylül neredeyse kesinleşir!)", apply: () => etki(0, -8, 10, 2, 0, 0, 0, { coupRisk: 10, msg: "Meclis kilitli kaldı! Ankara koridorlarında 'Bayrak Harekâtı' artık yüksek sesle konuşuluyor!" }) },
          { title: "AP ile ortak aday (Kilidi Kır!)", desc: "Partizanlığı bırak; Demirel ile saygın bir ortak sivil adayda anlaşıp Cumhurbaşkanını seçtir!", hint: s.relations.ap >= 52 ? "✅ AP İLİŞKİSİ YETERLİ (≥52)! Cumhurbaşkanı seçilir, Gerginlik -12, Ordu +5, Darbe Riski çok düşer!" : `⚠️ AP İlişkisi düşük (${s.relations.ap} < 52): Zorlu pazarlık (yine de Gerginlik -8 ve büyük rahatlama!)`, apply: () => etki(3, 5, -12, -5, 4, -6, 0, s.relations.ap >= 52 ? { resolvePresident: true, coupRisk: -12, relations: { ap: 8 }, msg: "TARİHİ KİLİT AÇILDI! TBMM ortak adayı yeni Cumhurbaşkanı seçti — darbenin en büyük bahanesi çöktü!" } : { resolvePresident: s.tskTrust >= 64, coupRisk: -7, relations: { ap: 6 }, msg: "Zorlu pazarlıklarla Meclis tansiyonu düştü ama tam uzlaşma kıl payı sallantıda!" }) }
        ]
      },
      corum_ve_fatsa_80: {
        tag: "1980 YAZ • SON VİRAJ",
        title: "Çorum ve Fatsa",
        body: "Çorum'da mezhep şiddeti, Fatsa'da askeri operasyon, ardından Konya'da rejim tartışması yaratan miting... Türkiye 12 Eylül gecesine günler kala bıçak sırtında!",
        choices: [
          { title: inGov ? "Sert Güvenlik Operasyonu + Muhalefeti Sorumlu Tut" : "Hükümeti suçla", desc: "Olayların sorumluluğunu rakip kanada yükle ve tabanı mobilize et.", hint: "Sol +6, Halk +2, Ecevitçiler +2 | Ordu -5, Gerginlik +3", apply: () => etki(2, -5, 3, 2, -2, 6, 0, { msg: "Sert suçlamalar tabanı ateşledi ama son düzlükte darbe riskini tehlikeli biçimde büyüttü." }) },
          { title: "Ulusal mutabakat çağrısı", desc: "TBMM'de tüm partileri laiklik, teröre karşı ortak seferberlik ve anayasal demokrasi mutabakatına çağır!", hint: "Gerginlik -8, Ordu +3, Gelenekçiler +5, Darbe Riski --!", apply: () => etki(0, 3, -8, -2, 5, -4, 0, { coupRisk: -8, relations: { ap: 8 }, msg: "TBMM'de yükselen tarihi ulusal mutabakat çağrısı sivil demokrasiye son anda güçlü bir kalkan ördü!" }) }
        ]
      },
      oniki_eylul_80: {
        tag: "12 EYLÜL 1980 • SAAT 04:00",
        title: "12 Eylül",
        body: "Darbe riski kritik eşiği aştı — tanklar sokakta, TRT'de Milli Güvenlik Konseyi 1 Numaralı Bildirisi okunuyor! Ordu yönetime el koydu. Tarihe geçecek son duruşun ne olacak?",
        choices: [
          { title: "Açıkça karşı dur", desc: "Askeri darbeyi reddet, demokrasiye bağlılığını haykır — Hamzakoy / Zincirbozan sürgününü göze al!", hint: "Halk +10, Ecevitçiler +5, Sol +5 | Ordu -20", apply: () => etki(10, -20, 0, 5, -5, 5, -5, { finalStance: "resist", msg: "Tarihe onurlu bir demokratik direniş notu düştün; liderler gözetim altına alındı." }) },
          { title: "Partiyi korumaya çalış", desc: "Kadro ve teşkilatı koruyabilmek için daha temkinli ve sessiz bir geçiş stratejisi izle.", hint: "Ordu +3, Gelenekçiler +5 | Halk -8, Ecevitçiler -5", apply: () => etki(-8, 3, 0, -5, 5, -5, 0, { finalStance: "protect", msg: "Temkinli tutuma rağmen MGK tüm siyasi partileri kapattı." }) }
        ]
      }
    };

    return events[id] || null;
  }

  // --------------------------------------------------------------------------
  // 9. DIŞ POLİTİKA BLOKLARI (ABD, AB/AET, SSCB) & EŞİK KRİZ OLAYLARI
  // --------------------------------------------------------------------------
  const FOREIGN_POWERS = [
    {
      id: "usa",
      flag: "🇺🇸",
      name: "ABD & NATO",
      dangerThreshold: 78,
      buffThreshold: 62,
      buffText: "≥62: NATO savunma desteği (+1 TSK & +1 Ekonomi/dönem)",
      dangerText: "≥78: Parti Gençlik Kolları ABD güdümüne karşı cephe alır!",
      lowText: "≤25: ABD ambargo & döviz baskısı (-2 Ekonomi/dönem)",
      closerLabel: "Yakınlaş (+ABD)",
      distanceLabel: "Mesafe Koy (-ABD)",
      closer: () => ({
        foreign: { usa: 12, ussr: -5 },
        economy: 3,
        tskTrust: 3,
        demoShift: { youth: -1.5 },
        msg: "Washington ve NATO ile askeri-ekonomik temaslar sıkılaştırıldı (+12 ABD, -5 SSCB)."
      }),
      distance: () => ({
        foreign: { usa: -11, ussr: 4 },
        demoShift: { youth: 1.5, workers: 1 },
        economy: -2,
        msg: "ABD üsleri ve ikili anlaşmalar konusunda bağımsız bir duruş sergilendi (-11 ABD)."
      })
    },
    {
      id: "eu",
      flag: "🇪🇺",
      name: "AET / Avrupa (AB)",
      dangerThreshold: 78,
      buffThreshold: 62,
      buffText: "≥62: Avrupa kredisi & sivil kalkan (+2 Ekonomi, -1 Darbe/dönem)",
      dangerText: "≥78: Feyzioğlucu / Devletçi kanat 'egemenlik' isyanı çıkarır!",
      lowText: "≤25: AET kredi & demokratik destek kesilir (-1 Ekonomi, +1 Darbe)",
      closerLabel: "Uyum Artır (+AB)",
      distanceLabel: "Milli Şerh (-AB)",
      closer: () => ({
        foreign: { eu: 12 },
        economy: 4,
        coupRisk: -2,
        dissent: 2,
        msg: "Brüksel ve AET ile gümrük ve kredi uyumu hızlandırıldı (+12 AB, +4 Ekonomi, -2 Darbe Riski)."
      }),
      distance: () => ({
        foreign: { eu: -11 },
        dissent: -4,
        tskTrust: 2,
        economy: -2,
        msg: "AET Katma Protokolü'ne yerli sanayiyi koruyan milli şerh konuldu (-11 AB, -4 İç Gerilim)."
      })
    },
    {
      id: "ussr",
      flag: "🚩",
      name: "SSCB (Sovyetler)",
      dangerThreshold: 72,
      buffThreshold: 52,
      buffText: "≥52: Sovyet ağır sanayi yatırımı (+2 Ekonomi, +İşçi/Gençlik)",
      dangerText: "≥72: Genelkurmay'dan sert 'Tavsiye Mektubu' & Darbe riski!",
      lowText: "≤18: Sınır gerilimi ve sol kanatta huzursuzluk (+2 İç Gerilim)",
      closerLabel: "Sanayi İşbirliği (+SSCB)",
      distanceLabel: "NATO Sınırı (-SSCB)",
      closer: () => ({
        foreign: { ussr: 12, usa: -6 },
        economy: 4,
        demoShift: { workers: 1.5, youth: 1.5 },
        tskTrust: -3,
        msg: "SSCB ile demir-çelik ve enerji kredisi anlaşmaları genişletildi (+12 SSCB, -6 ABD)."
      }),
      distance: () => ({
        foreign: { ussr: -11, usa: 5 },
        tskTrust: 4,
        coupRisk: -3,
        msg: "Sovyetlere karşı NATO sınırları ve komünizmle mesafe net biçimde vurgulandı (-11 SSCB, +4 TSK)."
      })
    }
  ];

  function getForeignCrisisEvent(crisisId, s) {
    const inGov = s.govStatus !== "opposition";
    if (crisisId === "ussr_warning") {
      return {
        tag: "🚩 DIŞ POLİTİKA KRİZİ • GENELKURMAY TAVSİYE MEKTUBU",
        title: "ORDU'DAN GİZLİ TAVSİYE MEKTUBU: “Sovyetlerle Yakınlaşma Sınırı Aştı!”",
        body: "SSCB ile kurulan aşırı yakın ekonomik ve siyasi ilişkiler (SSCB ≥ 72) Genelkurmay'ı harekete geçirdi! Komuta kademesi, 'NATO ittifakı ve ulusal güvenlik tehlikeye giriyor' diyerek parti yönetimine sert bir Tavsiye Mektubu yolladı.",
        choices: [
          { title: "Geri Adım At: NATO Bağlılığını İlan Et, SSCB Anlaşmalarını Dondur", desc: "Orduyla çatışmaya girme; Sovyet yakınlaşmasını frenleyip komuta kademesini yatıştır.", hint: "SSCB -18, ABD +6, TSK +6, Darbe Riski -4 | Gençlik ve sol kanatta kırgınlık", apply: () => ({ foreign: { ussr: -18, usa: 6 }, tskTrust: 6, coupRisk: -4, demoShift: { youth: -2.5, workers: -1.5 }, dissent: 4, msg: "SSCB ile yeni projeler askıya alındı ve NATO güvencesi verildi; Genelkurmay'daki alarm yatıştı." }) },
          { title: "“Sadece Ağır Sanayi İşbirliği, Siyasi Bağlantı Yok!” Diyerek Dengele", desc: "İskenderun Demir-Çelik ve Seydişehir gibi yatırımların ideolojik olmadığını vurgula, hızı düşür.", hint: "SSCB -10, TSK -2, Darbe Riski +2, Ekonomi korunur", apply: () => ({ foreign: { ussr: -10, usa: 2 }, tskTrust: -2, coupRisk: 2, dissent: -2, msg: "Dengeli açıklama krizi kısmen yumuşattı ama komuta kademesi gözünü üzerinden ayırmıyor." }) },
          { title: "Mektuba Diren: “Dış Politikamızı Asker Değil Sivil Siyaset Belirler!”", desc: "Çok yönlü bağımsız dış politikadan taviz verme ve Sovyet kredilerini sürdür.", hint: "⚠️ TSK -11, Darbe Riski +10! Ancak İşçi/Gençlikte büyük coşku ve +4 Ekonomi", apply: () => ({ tskTrust: -11, coupRisk: 10, economy: 4, demoShift: { workers: 2, youth: 3 }, msg: "Sert sivil direnç sol tabanı coşturdu ama Genelkurmay'da darbe çanları yüksek sesle çalmaya başladı!" }) }
        ]
      };
    }
    if (crisisId === "usa_revolt") {
      return {
        tag: "🇺🇸 DIŞ POLİTİKA KRİZİ • GENÇLİK KOLLARI AYAKLANMASI",
        title: "CHP GENÇLİK KOLLARI CEPHE ALDI: “Parti ABD Güdümüne Girdi!”",
        body: "Washington ile aşırı yakınlaşma (ABD ≥ 78) parti içindeki Gençlik Kolları'nı ve üniversite teşkilatlarını ayağa kaldırdı! Ankara ve İstanbul gençlik kolları ortak bildiri yayınlayıp Genel Merkez'e karşı cephe aldı.",
        choices: [
          { title: inGov ? "Gençliğe Hak Ver: ABD İkili Anlaşmalarını Sınırla ve Geri Adım At" : "Gençliğe Hak Ver: ABD'ye Karşı Bağımsız Dış Politika Bildirisi Yayınla", desc: "Washington ile mesafeyi yeniden açarak Gençlik Kolları'yla barış sağla.", hint: "ABD -18, İç Gerilim -9, Sokak Şiddeti -5, Gençlik Oyu + | Ekonomi -4", apply: () => ({ foreign: { usa: -18, ussr: 4 }, dissent: -9, violence: -5, economy: -4, demoShift: { youth: 2.5, workers: 1 }, msg: "Genel Merkez'in bağımsızlık çıkışı Gençlik Kolları'nın öfkesini dindirdi, parti içi barış sağlandı." }) },
          { title: "Gençlik Liderlerini Parti Meclisi'ne Çağırıp Orta Yol Bul", desc: "ABD ile ilişkileri biraz gevşet, gençlik temsilcilerine söz hakkı ver.", hint: "ABD -10, İç Gerilim -4, Sokak Şiddeti -2, Ekonomi -2", apply: () => ({ foreign: { usa: -10 }, dissent: -4, violence: -2, economy: -2, msg: "Uzun kulis görüşmeleri sonunda gençlik örgütleri eylemleri durdurdu." }) },
          { title: "Disiplin Kuruluyla Gençlik Kollarını Feshet — ABD Hattından Dönme!", desc: "Washington ve sermaye güvenini korumak için parti içi gençlik isyanını sertçe bastır.", hint: "⚠️ İç Gerilim +12, Sokak Şiddeti +8, Gençlik Oyu --- | ABD +4, TSK +4", apply: () => ({ foreign: { usa: 4 }, dissent: 12, violence: 8, tskTrust: 4, demoShift: { youth: -5, workers: -2 }, msg: "Gençlik Kolları dağıtıldı! ABD ve ordu memnun olsa da sokaklardaki gençlik CHP'den koptu!" }) }
        ]
      };
    }
    if (crisisId === "eu_revolt") {
      return {
        tag: "🇪🇺 DIŞ POLİTİKA KRİZİ • FEYZİOĞLUCU & DEVLETÇİ KANAT İSYANI",
        title: "FEYZİOĞLUCU KANAT AYAKLANDI: “CHP, AB / AET'nin Emrine Giriyor!”",
        body: "Avrupa Ekonomik Topluluğu'nun (AET/AB) gümrük ve siyasi uyum şartlarına verilen aşırı tavizler (AB ≥ 78) parti içindeki Feyzioğlucu / milliyetçi-devletçi kanadı ayaklandırdı! 'Yerli sanayimiz ve milli egemenliğimiz Brüksel'e teslim ediliyor!' diyerek bayrak açtılar.",
        choices: [
          { title: inGov ? "AET Katma Protokolü'nü Askıya Al, Yerli Sanayiyi Koru!" : "Hükümete AET Protokolü'nün Askıya Alınmasını Tavsiye Et ve Milli Sanayi Bildirisi Çıkar", desc: "Brüksel'in ağır gümrük şartlarına fren basarak devletçi/Feyzioğlucu kanadı yatıştır.", hint: "AB -18, İç Gerilim -10, TSK +4, Esnaf/Orta Sınıf Oyu + | Ekonomi -4", apply: () => ({ foreign: { eu: -18 }, dissent: -10, tskTrust: 4, economy: -4, demoShift: { business: 2, middle: 1.5 }, msg: "AET şartlarına çekilen milli fren Feyzioğlucu ve devletçi kanadı rahatlattı." }) },
          { title: "Kademeli Geçiş Formülüyle Devletçi Kanadı İkna Et", desc: "Avrupa ile diyaloğu koparmadan yerli sanayiye 10 yıllık koruma süresi talep et.", hint: "AB -10, İç Gerilim -5, Ekonomi dengede kalır", apply: () => ({ foreign: { eu: -10 }, dissent: -5, economy: 1, msg: "Kademeli koruma formülü hem Brüksel'le köprüleri korudu hem parti içindeki tansiyonu düşürdü." }) },
          { title: "“Çağdaşlaşma Avrupa'dadır!” — Feyzioğlucu Kanada Rest Çek!", desc: "AB uyum programından geri adım atma; muhalif devletçi kanadı tasfiye et.", hint: "⚠️ İç Gerilim +13, TSK -5, Esnaf/Muhafazakâr Oyu -- | Ekonomi +5, Darbe Riski -2", apply: () => ({ dissent: 13, tskTrust: -5, economy: 5, coupRisk: -2, demoShift: { business: -3, conservative: -2.5 }, msg: "Brüksel'de alkışlanan karar parti içinde büyük bir çatlak açtı; Feyzioğlucu vekiller istifa tehdidinde!" }) }
        ]
      };
    }
    return null;
  }

  return {
    DIFFICULTIES,
    DEMOGRAPHICS,
    MINISTRIES,
    LEADERS,
    ADVISORS,
    PARTY_CARDS,
    GOV_CARDS,
    FOREIGN_POWERS,
    TIMELINE,
    getTimelineEvent,
    getForeignCrisisEvent
  };
})();
