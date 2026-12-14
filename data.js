/* ============================================================================
   CHP: Alternatif Bir Tarih (1965–1980) — Veri, Kartlar, Danışmanlar ve Olaylar
   ============================================================================ */

window.CHP_DATA = (function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. ZORLUK SEVİYELERİ (SPD tarzı erişilebilirlik)
  // --------------------------------------------------------------------------
  const DIFFICULTIES = {
    rahat: {
      id: "rahat",
      name: "Rahat / Hikâye Modu",
      desc: "Daha rahat başlangıç kaynağı (+2 Kaynak), daha yumuşak darbe baskısı ve dengeli oy kaybı.",
      startBudgetBonus: 2,
      coupMultiplier: 0.72,
      inonuBleed: 1.1
    },
    standart: {
      id: "standart",
      name: "Standart (Tarihsel & Zorlu)",
      desc: "Gerçekçi 1965–1980 dengesi: Orta hızda artan darbe riski, sıkı kaynak yönetimi ve tarihsel (+%3–5) oy tavanı.",
      startBudgetBonus: 0,
      coupMultiplier: 1.0,
      inonuBleed: 1.9
    },
    zor: {
      id: "zor",
      name: "Tarihsel Buhran (Çok Zor)",
      desc: "Acımasız 1970'ler buhranı: Çok kısıtlı bütçe, hızlı tırmanan sokak şiddeti ve yüksek darbe baskısı.",
      startBudgetBonus: -1,
      coupMultiplier: 1.28,
      inonuBleed: 2.5
    }
  };

  // --------------------------------------------------------------------------
  // 2. DEMOGRAFİK SEÇMEN KİTLELERİ (SPD tarzı sınıfsal oy modeli)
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
  // 3. BAKANLIKLAR (Hükümet / Koalisyon Pazarlığı)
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
      desc: "Kıbrıs diplomasisi, ABD ambargosu ve Avrupa/OECD kredi kartını açar."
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
        "TARİHSEL SENARYO: 1965–1972 arasında partiyi Genel Başkan İsmet İnönü ve Genel Sekreter Bülent Ecevit birlikte yönetir. 12 Mart 1971 Muhtırası sonrası toplanan Mayıs 1972 Kurultayı'nda büyük hesaplaşma yaşanır: Ya Ecevit (Demokratik Sol), ya İnönü (Geleneksel Ortanın Solu — yüksek oy kaybı), ya da Turhan Feyzioğlu'nun dönüşü (Merkez Sağ)!",
      mechanics: [
        "1965–1972 Dönemi: İnönü'nün güçlü TSK kalkanı (-1 Darbe Riski) + Ecevit'in halkçı örgütlenmesi.",
        "Mayıs 1972 Kurultayı: 'Ya ben, ya Bülent!' restiyle 1972–1980 arasındaki nihai rotanı seçersin!"
      ],
      advisors: ["bulent_ecevit", "kemal_satir", "orhan_eyuboglu"],
      init: {
        budget: 3,
        inflation: 12,
        economy: 56,
        violence: 20,
        tskTrust: 72,
        coupRisk: 14,
        dissent: 24,
        relations: { ap: 44, msp: 34, center: 48, mhp: 16 },
        factions: {
          sol: { name: "Ortanın Solu (Ecevitçiler)", strength: 38, loyalty: 82 },
          merkez: { name: "İnönücü Devletçi Merkez", strength: 38, loyalty: 86 },
          sag: { name: "Feyzioğlu / Güven Kanadı", strength: 16, loyalty: 34 },
          genclik: { name: "Gençlik & Emek Kanadı", strength: 8, loyalty: 74 }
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
      summary:
        "1972 Kurultayı'nı kazanan Bülent Ecevit partiyi halkçı Demokratik Sol harekete dönüştürür. İşçi, köylü ve gençlikte büyük oy sıçraması yaşanır; ancak TSK ve sermaye çevresinin şüphesi artar.",
      mechanics: [
        "Güçlü Yan: İşçi, Köylü ve Gençlik tabanında güçlü doğal oy yükselişi.",
        "Risk: TSK ve iş dünyası daha mesafeli; enflasyon/döviz krizine dikkat!"
      ],
      advisors: ["turan_gunes", "deniz_baykal", "orhan_eyuboglu"],
      init: {
        budget: 4,
        inflation: 12,
        economy: 58,
        violence: 20,
        tskTrust: 54,
        coupRisk: 16,
        dissent: 24,
        relations: { ap: 32, msp: 36, center: 35, mhp: 15 },
        factions: {
          sol: { name: "Demokratik Sol (Ecevitçiler)", strength: 48, loyalty: 86 },
          merkez: { name: "Geleneksel Ortanın Solu", strength: 28, loyalty: 64 },
          sag: { name: "Güven / Sağ Kanat", strength: 14, loyalty: 28 },
          genclik: { name: "Emek & Gençlik Kanadı", strength: 10, loyalty: 82 }
        },
        demo: {
          workers:      { chp: 38, ap: 40, msp: 5, mhp: 3, other: 14 },
          farmers:      { chp: 27, ap: 56, msp: 7, mhp: 3, other: 7 },
          middle:       { chp: 42, ap: 41, msp: 5, mhp: 4, other: 8 },
          business:     { chp: 16, ap: 68, msp: 6, mhp: 4, other: 6 },
          youth:        { chp: 46, ap: 22, msp: 5, mhp: 7, other: 20 },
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
      summary:
        "1972 Kurultayı'nda Paşa koltuğunu korur, Ecevit ve genç kadrolar partiden tasfiye edilir. TSK üzerindeki eşsiz otorite darbeyi frenler; ancak yenilenme durduğu için her dönem ağır oy kaybı yaşanır!",
      mechanics: [
        "Güçlü Yan: Çok yüksek TSK güveni ve her dönem doğal darbe freni (-2 Darbe Riski).",
        "Ağır Risk: Her dönem yapısal oy kaybı! Seçmeni tutmak için aktif kampanya ve akıllı koalisyon şart."
      ],
      advisors: ["kemal_satir", "nihat_erim", "orhan_eyuboglu"],
      init: {
        budget: 4,
        inflation: 11,
        economy: 60,
        violence: 18,
        tskTrust: 82,
        coupRisk: 10,
        dissent: 22,
        relations: { ap: 48, msp: 30, center: 55, mhp: 18 },
        factions: {
          sol: { name: "Kalan Sol Kanat", strength: 18, loyalty: 36 },
          merkez: { name: "Geleneksel Ortanın Solu (İnönücüler)", strength: 54, loyalty: 88 },
          sag: { name: "Devletçi Sağ Kanat", strength: 20, loyalty: 66 },
          genclik: { name: "Gençlik Kolları", strength: 8, loyalty: 30 }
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
        "ALTERNATİF SENARYO: 1966 Kurultayı'nda 'Ortanın Solu' reddedilir, Turhan Feyzioğlu yönetimi devralarak CHP'yi Merkez Sağ'a dönüştürür. AP tabanından oy çalar ve ekonomiyi güçlendirir; ancak kopan sol kanat ve sendikalar sokak gerilimini tırmandırır!",
      mechanics: [
        "Güçlü Yan: Esnaf, Muhafazakâr ve Çiftçilerde AP'den oy koparır; ekonomi & dış kredi çok güçlü.",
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
        relations: { ap: 56, msp: 42, center: 68, mhp: 30 },
        factions: {
          sol: { name: "Kalan Sol Kanat", strength: 16, loyalty: 28 },
          merkez: { name: "Devletçi Merkez", strength: 30, loyalty: 68 },
          sag: { name: "Merkez Sağ / Güven Kanadı", strength: 46, loyalty: 88 },
          genclik: { name: "Üniversite Gençliği", strength: 8, loyalty: 24 }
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
  // 5. DANIŞMANLAR / KURMAYLAR (SPD tarzı özel yetenekler + bekleme süresi)
  // --------------------------------------------------------------------------
  const ADVISORS = {
    bulent_ecevit: {
      id: "bulent_ecevit",
      name: "Bülent Ecevit",
      role: "Genel Sekreter — Ortanın Solu Mimarı",
      cooldown: 4,
      abilityName: "Anadolu'da 'Ortanın Solu' Seferberliği",
      desc: "Köylü, işçi ve gençlik örgütlerini canlandırır: İşçi/Köylü/Gençlikte CHP oyu yükselir, +1 Kaynak.",
      effect: (s) => ({
        budget: 1,
        demoShift: { workers: 1.8, farmers: 1.4, youth: 2.2 },
        dissent: 3,
        msg: "Genel Sekreter Bülent Ecevit'in Anadolu turu partiye genç bir heyecan ve yeni üyeler kazandırdı!"
      })
    },
    turan_gunes: {
      id: "turan_gunes",
      name: "Turan Güneş",
      role: "Dış Politika & Hukuk Kurmayı",
      cooldown: 4,
      abilityName: "Anayasal Diplomasi & Kredi Teması",
      desc: "Avrupa başkentleri ve Meclis hukukçularıyla temas kurar: +6 Ekonomi, +5 AP Uzlaşması, -4 Darbe Riski.",
      effect: (s) => ({
        economy: 6,
        relations: { ap: 5, center: 5 },
        coupRisk: -4,
        msg: "Turan Güneş'in keskin hukuk zekâsı ve Avrupa temasları hem ekonomiye hem Meclis diyaloğuna nefes aldırdı."
      })
    },
    deniz_baykal: {
      id: "deniz_baykal",
      name: "Deniz Baykal",
      role: "Gençlik & Kitle Mobilizasyonu",
      cooldown: 4,
      abilityName: "Halkçı Gençlik & İşçi Seferberliği",
      desc: "Gençlik ve emekçi tabanını ateşler: İşçi ve Gençlikte CHP oyu yükselir, +1 Kaynak.",
      effect: (s) => ({
        budget: 1,
        demoShift: { workers: 2, youth: 2.8, farmers: 1 },
        dissent: 4,
        msg: "Deniz Baykal'ın ateşli kürsü konuşmaları kentlerdeki işçi ve gençlik örgütlerini ayağa kaldırdı!"
      })
    },
    orhan_eyuboglu: {
      id: "orhan_eyuboglu",
      name: "Orhan Eyüboğlu",
      role: "Genel Sekreter & Örgüt Ustası",
      cooldown: 3,
      abilityName: "Teşkilat Disiplini & Hizip Barışı",
      desc: "İl başkanlıklarını toplar: -10 Parti İçi Gerilim, tüm hiziplerde sadakat artışı ve +1 Kaynak.",
      effect: (s) => ({
        dissent: -10,
        budget: 1,
        factionLoyalty: 8,
        msg: "Orhan Eyüboğlu'nun sabırlı örgüt diplomasisi hizipler arası kavgayı yatıştırdı, bağışları artırdı."
      })
    },
    kemal_satir: {
      id: "kemal_satir",
      name: "Kemal Satır",
      role: "Devletçi Merkez & Meclis Köprüsü",
      cooldown: 4,
      abilityName: "Demirel & Merkez Partilerle Diyalog",
      desc: "Sağ-sol kutuplaşmasını yumuşatır: +9 AP İlişkisi, +8 Merkez İlişkisi, -5 Darbe Riski.",
      effect: (s) => ({
        relations: { ap: 9, center: 8 },
        coupRisk: -5,
        violence: -4,
        msg: "Kemal Satır'ın Ankara kulislerindeki ağırlığı AP ile ortak demokrasi zeminini güçlendirdi."
      })
    },
    nihat_erim: {
      id: "nihat_erim",
      name: "Nihat Erim",
      role: "Devlet & TSK İlişkileri",
      cooldown: 4,
      abilityName: "Genelkurmay & Bürokrasi Güvencesi",
      desc: "Askeri komuta kademesiyle güven tazeler: +9 TSK Güveni, -7 Darbe Riski, -3 Şiddet.",
      effect: (s) => ({
        tskTrust: 9,
        coupRisk: -7,
        violence: -3,
        dissent: 4,
        msg: "Nihat Erim'in MGK ve devlet bürokrasisi nezdindeki girişimleri komuta kademesinin kaygılarını azalttı."
      })
    },
    ferit_melen: {
      id: "ferit_melen",
      name: "Ferit Melen",
      role: "Maliye & Milli Savunma Uzmanı",
      cooldown: 4,
      abilityName: "Bütçe İstikrarı & Ordu Güveni",
      desc: "Mali disiplini ve TSK uyumunu birlikte sağlar: +8 Ekonomi, +6 TSK Güveni, -5 Darbe Riski.",
      effect: (s) => ({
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
      desc: "Esnaf, orta sınıf ve muhafazakâr seçmenden AP oyu çeker, +1 Kaynak.",
      effect: (s) => ({
        budget: 1,
        demoShift: { business: 3.5, middle: 2.5, conservative: 3 },
        economy: 3,
        msg: "Coşkun Kırca'nın Batı standartlarında hür teşebbüs vizyonu AP seçmenini CHP'ye çekti!"
      })
    }
  };

  // --------------------------------------------------------------------------
  // 6. PARTİ KARTLARI (SPD "Party Affairs" Destesi)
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
          hint: "İşçiler ++, Gençlik +, AP'den hafif kayış",
          apply: (s) => ({
            budget: -1,
            demoShift: { workers: s.leader === "feyzioglu" ? 1.4 : 2.4, youth: 1.4 },
            msg: "Sanayi havzalarında ve işçi mahallelerinde CHP rüzgârı güçlendi."
          })
        },
        {
          title: "Köylüler ve Anadolu Kasabalarına Çık",
          cost: 1,
          desc: "Taban fiyatları, kooperatifçilik ve toprak reformu vaadiyle kır seçmenini kazan.",
          hint: "Köylüler ++ (En büyük seçmen grubu!)",
          apply: (s) => ({
            budget: -1,
            demoShift: { farmers: s.leader === "inonu" ? 1.4 : 2.3, conservative: 0.7 },
            msg: "Trakya'dan Orta Anadolu'ya köy kahvelerinde CHP'ye ilgi belirgin biçimde arttı."
          })
        },
        {
          title: "Orta Sınıf, Memurlar ve Esnafa Güven Ver",
          cost: 1,
          desc: "Enflasyonla mücadele, huzur ve öngörülebilir devlet yönetimi sözü ver.",
          hint: "Orta Sınıf ++, Esnaf ++, AP'den doğrudan oy çeker",
          apply: (s) => ({
            budget: -1,
            demoShift: { middle: 2.1, business: s.leader === "feyzioglu" ? 3.2 : 1.8 },
            relations: { ap: -2 },
            msg: "Şehir merkezlerinde memur ve esnaf kesimi CHP'nin istikrar mesajına kulak verdi."
          })
        },
        {
          title: "Bütçesiz Gönüllü Sokak Çalışması Yap",
          cost: 0,
          desc: "Kaynak harcamadan gençlik ve kadın kollarıyla mahalle taraması yap.",
          hint: "Ücretsiz • Hafif genel oy artışı",
          apply: (s) => ({
            demoShift: { workers: 0.6, farmers: 0.5, middle: 0.6 },
            msg: "Gönüllü teşkilatların kapı kapı çalışması tabanı diri tuttu."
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
          apply: (s) => ({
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
            demoShift: { workers: -2, business: 2 },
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
          title: "Süleyman Demirel ve AP ile Demokrasi Diyaloğu",
          cost: 1,
          desc: "“Rejim ve terör konusunda iki büyük parti konuşmalı” diyerek AP ile yakınlaş.",
          hint: "AP İlişkisi ++, Darbe Riski -, Büyük Koalisyon & 1980 Kilidi için altın değerinde!",
          apply: (s) => ({
            budget: -1,
            relations: { ap: 12 },
            coupRisk: -4,
            violence: -3,
            dissent: s.leader === "ecevit" ? 4 : 1,
            msg: "CHP ve AP kurmayları rejim güvenliği konusunda sıcak bir diyalog kanalı açtı."
          })
        },
        {
          title: "Necmettin Erbakan ve MSP ile İletişim Kur",
          cost: 0,
          desc: "Anti-tekelci kalkınma ve 1974 koalisyon ruhu üzerinden MSP ile köprü kur.",
          hint: "MSP İlişkisi ++, Muhafazakâr tabanda yumuşama",
          apply: (s) => ({
            relations: { msp: 12 },
            demoShift: { conservative: 2 },
            tskTrust: -2,
            msg: "Erbakan'ın kurmaylarıyla ekonomik kalkınma başlıklarında yapıcı görüşmeler yapıldı."
          })
        },
        {
          title: "Merkez Partiler (CGP / DP) ve Bağımsızlarla Yakınlaş",
          cost: 0,
          desc: "Meclisteki denge partileriyle ılımlı bir uzlaşma hattı ör.",
          hint: "Merkez İlişkisi ++, TSK Güveni +",
          apply: (s) => ({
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
      kicker: "Parti Kartı • İç Denge",
      title: "Parti Meclisi & Hizipler Dengesi",
      desc: "Parti içi muhalefeti yönet; gerilim %80'i aşarsa hizip kopuşu veya kurultay krizi patlar!",
      choices: [
        {
          title: "Tüm Kanatlarla Uzlaşma Toplantısı Yap",
          cost: 0,
          desc: "Farklı eğilimlere söz hakkı tanıyarak ortak bildiri çıkar.",
          hint: "Parti Gerilimi --, Tüm hiziplerin sadakati artar",
          apply: (s) => ({
            dissent: -12,
            factionLoyalty: 10,
            msg: "Parti Meclisi'nde hararetli ama yapıcı tartışmalar sonunda birlik bildirisi imzalandı."
          })
        },
        {
          title: "Liderlik Çizgisini Perçinle (Program Yenileme)",
          cost: 1,
          desc: "Mevcut liderin ideolojisini parti tüzüğüne işle; tabanı konsolide et.",
          hint: "Kendi çekirdek tabanında oy +, Parti içi muhalifler gerilir",
          apply: (s) => ({
            budget: -1,
            dissent: 5,
            demoShift: s.leader === "ecevit"
              ? { workers: 4, farmers: 3, youth: 4 }
              : s.leader === "feyzioglu"
              ? { business: 5, middle: 4, conservative: 4 }
              : { middle: 4, farmers: 2 },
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
          apply: (s) => ({
            budget: -1,
            violence: -9,
            coupRisk: -4,
            demoShift: { workers: 2, youth: 3 },
            msg: "Sivil toplumun ortak barış çağrısı şehirlerdeki silahlı gerilimi belirgin biçimde düşürdü."
          })
        },
        {
          title: "Sendikal Haklar ve Grev Özgürlüğünü Destekle",
          cost: 0,
          desc: "İşçi örgütlerinin ekonomik taleplerine Meclis'te tam destek ver.",
          hint: "İşçi oyu ++, Esnaf/Ekonomi hafif geriler",
          apply: (s) => ({
            demoShift: { workers: 5, business: -3 },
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
          hint: "TSK Güveni ++, Darbe Riski --",
          apply: (s) => ({
            tskTrust: 6,
            coupRisk: -4,
            dissent: s.leader === "ecevit" ? 4 : 1,
            msg: "Komuta kademesi, CHP'nin devlet bütünlüğü konusundaki kararlı mesajından memnuniyet duydu."
          })
        },
        {
          title: "Sivil Demokrasi & Parlamento Üstünlüğü Bildirisi",
          cost: 0,
          desc: "“Tek çözüm özgür Meclis'tir” diyerek demokratik kamuoyunu arkana al.",
          hint: "Orta Sınıf & Gençlik +, Darbe Riski -2",
          apply: (s) => ({
            demoShift: { middle: 3, youth: 4 },
            coupRisk: -2,
            tskTrust: -2,
            msg: "Demokratik kamuoyu ve basın CHP'nin parlamenter duruşunu alkışladı."
          })
        }
      ]
    }
  ];

  // --------------------------------------------------------------------------
  // 7. HÜKÜMET KARTLARI (SPD "Government Affairs" — Bakanlık Gerektirir!)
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
          apply: (s) => ({
            violence: -13,
            coupRisk: -6,
            tskTrust: 6,
            demoShift: { middle: 3, farmers: 2 },
            msg: "İçişleri Bakanlığı'nın tarafsız ve kararlı operasyonları sokaklardaki anarşiye ağır darbe vurdu!"
          })
        },
        {
          title: "Valilikler & Yerel Barış Komiteleri Kur",
          cost: 0,
          desc: "Gerilimli illerde (Maraş, Çorum, Sivas, Fatsa) halkla güvenlik güçlerini buluşturan önleyici ağ kur.",
          hint: "Sokak Şiddeti --, Huzur ve halk desteği +",
          apply: (s) => ({
            violence: -9,
            coupRisk: -4,
            demoShift: { farmers: 3, conservative: 2 },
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
          apply: (s) => ({
            economy: 10,
            inflation: -6,
            coupRisk: -4,
            demoShift: { business: 3, middle: 2 },
            msg: "Mali disiplin ve üretim hamlesi piyasalara mal akışını artırdı; enflasyon frenlendi!"
          })
        },
        {
          title: "Halkçı Bütçe: Ücret Artışı & Temel Gıda Sübvansiyonu",
          cost: 0,
          desc: "Dar gelirliyi enflasyona ezdirme; ancak bütçe dengesi biraz zorlanır.",
          hint: "İşçi/Köylü Oyu ++, Enflasyon hafif artar",
          apply: (s) => ({
            demoShift: { workers: 5, farmers: 4, middle: 2 },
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
          apply: (s) => ({
            demoShift: { farmers: 3.5, conservative: 1 },
            economy: 3,
            msg: "Köykent yatırımları ve tarım destekleri Anadolu köylüsünün CHP'ye ilgisini artırdı!"
          })
        },
        {
          title: "Sosyal Güvenlik & Toplu Sözleşme Reformu",
          cost: 0,
          desc: "İşçilere iş güvencesi ve sendikal barış sözleşmesi getir.",
          hint: "İşçi Oyu ++, Sokak Şiddeti -",
          apply: (s) => ({
            demoShift: { workers: 6, middle: 2 },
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
      desc: "Dışişleri kanalıyla Avrupa ve ABD ile ekonomik-diplomatik açılım yap.",
      choices: [
        {
          title: "Avrupa (AET) ve OECD ile Acil Finansman Anlaşması",
          cost: 0,
          desc: "Döviz kıtlığını aşmak için uzun vadeli Avrupa kredisi ve ticaret anlaşması imzala.",
          hint: "Ekonomi +++, Enflasyon -, TSK & Batı güveni +",
          apply: (s) => ({
            economy: 10,
            inflation: -4,
            tskTrust: 3,
            coupRisk: -3,
            msg: "Avrupa başkentlerinden sağlanan uzun vadeli kredi Türkiye'nin döviz darboğazını çözdü!"
          })
        },
        {
          title: "Bölgesel Barış ve Çok Yönlü Dış Politika",
          cost: 0,
          desc: "Komşular ve bağlantısız ülkelerle yeni ihracat ve enerji anlaşmaları yap.",
          hint: "Ekonomi +, Halk prestiji +",
          apply: (s) => ({
            economy: 6,
            demoShift: { middle: 3, youth: 3 },
            msg: "Çok yönlü diplomasi Türkiye'nin uluslararası itibarını ve ihracat kanallarını genişletti."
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
          apply: (s) => ({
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
          apply: (s) => ({
            tskTrust: 7,
            coupRisk: -7,
            violence: -4,
            msg: "Sivil hükümet ile Genelkurmay arasındaki anayasal uyum darbe söylentilerini boşa çıkardı."
          })
        }
      ]
    },
    {
      id: "gov_coalition",
      deck: "gov",
      ministry: null, // available whenever in government
      kicker: "Hükümet Kartı • Başbakanlık & Eşgüdüm",
      title: "Hükümet İcraat Raporu & Meclis Yasaları",
      desc: "İktidar gücünü kullanarak halkla doğrudan iletişim kur veya erken seçim çağır.",
      choices: [
        {
          title: "TRT'de Ulusa Sesleniş: İcraat ve Huzur Raporu",
          cost: 0,
          desc: "Hükümetin başarılarını tüm Türkiye'ye anlat, toplumsal morali yükselt.",
          hint: "Tüm kesimlerde hafif oy +, Sokak Şiddeti -",
          apply: (s) => ({
            demoShift: { workers: 2, farmers: 2, middle: 3 },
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
          apply: (s) => ({
            relations: { ap: 5, msp: 4, center: 5 },
            coupRisk: -5,
            economy: 3,
            msg: "Meclis'ten hızla geçen reform yasaları parlamenter sistemin işlediğini herkese kanıtladı."
          })
        }
      ]
    }
  ];

  // --------------------------------------------------------------------------
  // 8. ZORUNLU TARİHSEL OLAYLAR & SEÇİMLER (44 Dönemlik Takvimde Belirli Turlarda!)
  //    Her yıl 3 dönem: 0=İlkbahar, 1=Yaz, 2=Kış  (1966 İlkbahar = turn 0 -> 1980 Yaz = turn 43)
  // --------------------------------------------------------------------------
  function getHistoricalEvent(turn, s) {
    const L = s.leader;
    const inGov = s.govStatus !== "opposition";

    const map = {
      // Turn 0: 1966 İlkbahar — İlk Kurultay Sonrası Kopuş
      0: {
        tag: "18. KURULTAY SONRASI • 1966–67",
        title: L === "inonu_ecevit"
          ? "İnönü'nün Desteğiyle Ecevit Genel Sekreter! Feyzioğlu ve 47'ler Kopuyor!"
          : "Merkez Sağ Depremi: Ecevit ve Sol Kanat İsyan Etti!",
        body: L === "inonu_ecevit"
          ? "18. Kurultay'da İsmet İnönü 'Ortanın Solu' çizgisinin arkasında durdu ve Bülent Ecevit Genel Sekreter seçildi! Bunun üzerine Turhan Feyzioğlu ve 47 milletvekili 'CHP sosyalizme kayıyor' diyerek ayrılıp Güven Partisi'ni kurma kararı aldı."
          : "CHP'nin Merkez Sağ'a dönüşü sanayiciler ve taşra muhafazakârları tarafından coşkuyla karşılandı; ama Bülent Ecevit ve 35 sol vekil 'Altı Ok elden gitti' diyerek istifaya hazırlanıyor.",
        choices: [
          {
            title: "Taviz Yok — Yeni Çizgimizle Kararlılıkla Yürü!",
            desc: "Muhaliflerin ayrılmasını göze al; ideolojik netliği ve parti disiplinini kur.",
            hint: "Çekirdek oylar güçlenir, parti içi gerilim azalır; kopuş nedeniyle hafif sarsıntı.",
            apply: () => L === "inonu_ecevit"
              ? { demoShift: { workers: 1.5, youth: 2, farmers: -1.5, middle: -2, conservative: -2 }, dissent: -6, relations: { center: -5 }, msg: "Feyzioğlu ve 47'ler Güven Partisi'ni kurup ayrıldı; merkez ve taşradan oy kopsa da 'Ortanın Solu' netleşti!" }
              : { demoShift: { business: 4, farmers: 2, workers: -4 }, dissent: -6, violence: 5, msg: "Sol kanat ayrılıp yeni bir parti kurdu; CHP artık güçlü bir Merkez Sağ odak!" }
          },
          {
            title: "Parti İçi Barış ve Geniş Çatı Çağrısı Yap",
            desc: "İki kanada da Parti Meclisi'nde temsiliyet önererek kopuşu en aza indir.",
            hint: "Parti Gerilimi --, Merkez İlişkisi +, Sokak Barışı korunur.",
            apply: () => ({
              dissent: -10,
              factionLoyalty: 8,
              relations: { center: 8 },
              violence: -3,
              msg: "Ilımlı çağrı kopuşu büyük ölçüde frenledi; CHP örgütü tek parça kalmayı başardı."
            })
          }
        ]
      },

      // Turn 4: 1967 Yaz — Kıbrıs Geçitkale Krizi
      4: {
        tag: "DIŞ POLİTİKA KRİZİ • 1967",
        title: "Kıbrıs'ta Geçitkale Saldırısı ve ABD Baskısı",
        body: "Atina'daki Albaylar Cuntası destekli milisler Kıbrıs'ta Türk köylerine saldırdı. Türkiye savaşın eşiğinde, Washington ise müdahaleyi durdurmak için arabulucu gönderdi.",
        choices: [
          {
            title: "Milli Dava: Bağımsız Dış Politika ve TSK'ya Tam Destek",
            desc: "“Kıbrıs'ta Türk halkı sahipsiz değildir” diyerek ulusal birlik duruşu sergile.",
            hint: "TSK Güveni ++, Köylü & Orta Sınıf Oyu +, Ekonomi hafif baskı altında",
            apply: () => ({
              tskTrust: 8,
              coupRisk: -4,
              demoShift: { farmers: 3, middle: 3, conservative: 2 },
              economy: -3,
              msg: "CHP'nin milli ve kararlı duruşu hem kamuoyunda hem Genelkurmay'da büyük takdir topladı."
            })
          },
          {
            title: "NATO Zemininde Diplomatik Çözümü Savun",
            desc: "Savaşa girmeden Yunan birliklerinin adadan çekilmesini sağlayan diplomasiyi destekle.",
            hint: "Ekonomi ++, AP İlişkisi +",
            apply: () => ({
              economy: 6,
              relations: { ap: 6, center: 4 },
              tskTrust: 2,
              msg: "Gerçekçi diplomatik hat dış finans çevrelerinde ve Ankara kulislerinde olumlu karşılandı."
            })
          }
        ]
      },

      // Turn 7: 1968 Yaz — 68 Kuşağı ve 6. Filo
      7: {
        tag: "68 KUŞAĞI • ÜNİVERSİTELER",
        title: "Üniversite Boykotları ve Dolmabahçe'de 6. Filo Protestoları",
        body: "İstanbul ve Ankara üniversitelerinde öğrenciler özerk üniversite ve bağımsızlık sloganlarıyla boykotta. Polis müdahaleleri sertleşirken sağ-sol kamplaşması filizleniyor.",
        choices: [
          {
            title: "Barışçıl Gençlik Taleplerini Destekle, Şiddeti Reddet",
            desc: "Üniversite reformunu Meclis'e taşı; öğrencilerin demokratik haklarını koru.",
            hint: "Gençlik ++, Sokak Şiddeti -, TSK hafif temkinli",
            apply: () => ({
              demoShift: { youth: 7, workers: 2 },
              violence: -4,
              tskTrust: -3,
              msg: "CHP'nin demokratik üniversite desteği gençleri şiddetten uzak tutup Meclis'e yöneltti."
            })
          },
          {
            title: "Devlet Otoritesi ve Kampüs Disiplini Çağrısı Yap",
            desc: "İşgallere karşı sert güvenlik tedbirlerini destekle.",
            hint: "TSK Güveni +, Muhafazakâr/Esnaf +, ancak Gençlik kopar & Şiddet artar",
            apply: () => ({
              tskTrust: 6,
              demoShift: { business: 4, conservative: 3, youth: -6 },
              violence: 6,
              msg: "Sert asayiş çağrısı muhafazakârları rahatlattı ama üniversite gençliği CHP'den uzaklaştı."
            })
          },
          {
            title: "AP ile Ortak Meclis Eğitim Komisyonu Öner",
            desc: "Üniversite krizini partiler üstü reform yasasıyla çözmeye çağır.",
            hint: "AP İlişkisi ++, Sokak Şiddeti --, Darbe Riski -",
            apply: () => ({
              relations: { ap: 8 },
              violence: -6,
              coupRisk: -4,
              demoShift: { middle: 3 },
              msg: "Partiler üstü reform çağrısı kampüslerdeki gerginliği ciddi biçimde yumuşattı."
            })
          }
        ]
      },

      // Turn 9: 1969 İlkbahar — Kanlı Pazar
      9: {
        tag: "16 ŞUBAT 1969 • KANLI PAZAR",
        title: "Taksim'de Kanlı Pazar: Sokaklar İlk Kez Kana Bulandı",
        body: "6. Filo'yu protesto eden yürüyüşe karşı saldırı düzenlendi; 2 yurttaş hayatını kaybetti. Seçim yılına girerken ülke derin bir kutuplaşmaya sürükleniyor.",
        choices: [
          {
            title: "Tüm Liderlere 'Şiddete Karşı Demokrasi Paktı' Çağrısı",
            desc: "Demirel'e açık mektup yaz: “Seçime kan değil, sandık iradesi damga vursun.”",
            hint: "AP İlişkisi ++, Sokak Şiddeti --, Darbe Riski --",
            apply: () => ({
              relations: { ap: 9 },
              violence: -7,
              coupRisk: -5,
              demoShift: { middle: 3 },
              msg: "Sağduyulu çağrı hem sivil basından hem kararsız seçmenlerden büyük destek gördü."
            })
          },
          {
            title: "Hükümete Sert Gensoru & Hukuk Mücadelesi Başlat",
            desc: "İçişleri Bakanlığı'ndan hesap sor; seçim öncesi muhalefetin dozunu yükselt.",
            hint: "İşçi/Gençlik/Orta Sınıf ++, AP İlişkisi -",
            apply: () => ({
              demoShift: { workers: 4, youth: 4, middle: 3 },
              relations: { ap: -7 },
              violence: 2,
              msg: "CHP'nin hukuk devleti çıkışları muhalif seçmeni sandık öncesi kenetledi."
            })
          }
        ]
      },

      // Turn 11: 1969 Kış (Ekim) — 1969 GENEL SEÇİMLERİ!
      11: {
        isElection: true,
        electionYear: 1969,
        tag: "1969 GENEL SEÇİMLERİ",
        title: "Sandık Günü: 1969 Genel Seçimleri!",
        body: "Dört yıllık siyasi mücadelenin ardından millet kararını veriyor. 450 sandalyelik TBMM yeniden şekillenecek."
      },

      // Turn 13: 1970 Yaz — 15-16 Haziran & Devalüasyon
      13: {
        tag: "HAZİRAN 1970 • EMEK VE DÖVİZ ŞOKU",
        title: "15-16 Haziran İşçi Direnişi ve %66 Devalüasyon!",
        body: inGov
          ? "İktidardaki hükümet ağır bir sınavda: Sendika yasası tartışmaları yüzünden İstanbul-Kocaeli hattında yüz binlerce işçi sokakta, aynı zamanda döviz krizi için IMF devalüasyon istiyor!"
          : "Sendika yasasına karşı yüz binlerce işçi yürüdü, ardından dolar 9 liradan 15 liraya çıktı. Hayat pahalılığı çalışanları eziyor.",
        choices: [
          {
            title: "Üçlü Sosyal Pakt: İşçi–İşveren–Devlet Masası",
            desc: "Sendikal özgürlüğü koru, ücretlere enflasyon dengesi getir ve sanayi üretimini sürdür.",
            hint: "Sokak Şiddeti --, Ekonomi +, İşçi Oyu +",
            apply: () => ({
              violence: -8,
              economy: 5,
              demoShift: { workers: 4, middle: 2 },
              coupRisk: -3,
              msg: "Üçlü diyalog grev dalgasını barışçıl bir anlaşmayla sonlandırdı."
            })
          },
          {
            title: "Sendikalara Tam Destek ve Ücretlileri Koruma Paketi",
            desc: "İşçilerin yanında kesin saf tut; devalüasyonun yükünü sermayeye aktar.",
            hint: "İşçi Oyu +++, Ekonomi -, Enflasyon +",
            apply: () => ({
              demoShift: { workers: 7, youth: 4, business: -4 },
              economy: -5,
              inflation: 5,
              msg: "İşçi sınıfı CHP'ye akın etti; ancak piyasalarda enflasyon baskısı yükseldi."
            })
          },
          {
            title: "IMF İstikrar & İhracat Reçetesini Uygula",
            desc: "Döviz krizini hızla çözmek için sıkı mali disiplini savun.",
            hint: "Ekonomi +++, Enflasyon --, İşçi Oyu -",
            apply: () => ({
              economy: 11,
              inflation: -6,
              demoShift: { workers: -4, business: 5 },
              tskTrust: 3,
              msg: "Sıkı ekonomi programı döviz kasasını doldurdu ama dar gelirli seçmen zorlandı."
            })
          }
        ]
      },

      // Turn 15: 1971 İlkbahar — 12 MART MUHTIRASI!
      15: {
        tag: "12 MART 1971 MUHTIRASI",
        title: L === "inonu_ecevit"
          ? "12 Mart Muhtırası CHP'yi İkiye Böldü: İnönü ve Ecevit Karşı Karşıya!"
          : "Radyodan Bildiri: TSK 12 Mart Muhtırası'nı Yayınladı!",
        body: L === "inonu_ecevit"
          ? "Genelkurmay Başkanı Tağmaç muhtırayı yayınladı ve eski CHP'li Nihat Erim 'partiler üstü hükümet' kurmak için bakan istiyor. Genel Başkan İsmet İnönü açık darbeyi önlemek için şartlı destekten yana; Genel Sekreter Bülent Ecevit ise 'Bu muhtıra bana ve Ortanın Solu'na karşıdır!' diyerek Genel Sekreterlikten istifa etti!"
          : "Genelkurmay Başkanı Memduh Tağmaç ve kuvvet komutanları anarşiyi ve reform eksikliğini gerekçe göstererek muhtıra verdi. Eski CHP'li Nihat Erim 'partiler üstü hükümet' kurmak için CHP'den bakan istiyor.",
        choices: [
          {
            title: "Muhtıraya Karşı Çık: “Askeri Vesayete Bakan Vermeyiz!”",
            desc: "Parlamenter demokrasiyi sonuna kadar savun; partiler üstü teknokrat hükümeti reddet.",
            hint: "Yüksek demokratik prestij (İşçi/Gençlik/Orta Sınıf ++), TSK Güveni - & Darbe Riski +",
            apply: () => ({
              demoShift: { workers: 5, middle: 5, youth: 6, farmers: 3 },
              tskTrust: -7,
              coupRisk: 6,
              dissent: 4,
              msg: "CHP'nin demokrasiye sahip çıkan dik duruşu halkın gönlünde büyük bir dalga başlattı!"
            })
          },
          {
            title: "“Parlamento Açık Kalsın Diye” Şartlı Bakan Ver",
            desc: "Tam bir askeri darbeyi önlemek için reform hükümetine sınırlı destek ver (İnönü çizgisi).",
            hint: "TSK Güveni +++, Darbe Riski ---, ancak tabanda oy kaybı",
            apply: () => ({
              tskTrust: 11,
              coupRisk: -11,
              demoShift: { workers: -4, youth: -6, middle: -2 },
              relations: { center: 6 },
              msg: "Açık darbe tehlikesi savuşturuldu, Meclis açık kaldı; fakat sol ve genç taban sert tepki gösterdi."
            })
          },
          {
            title: "AP ile Ortak Sivil Parlamento Cephesi Kur",
            desc: "Demirel'le buluş: “Reformları asker değil, seçilmiş Meclis yapar!”",
            hint: s.relations.ap >= 45
              ? "AP İLİŞKİSİ YETERLİ! Sivil cephe muhtırayı frenler (-10 Darbe Riski + Oy artışı!)"
              : "AP ile mesafeli olduğunuz için etkisi sınırlı ama yine de olumlu.",
            apply: () => s.relations.ap >= 45
              ? { relations: { ap: 10 }, coupRisk: -10, demoShift: { middle: 4, farmers: 3 }, violence: -4, msg: "CHP ve AP'nin ortak sivil iradesi askeri vesayet girişimini boşa çıkardı!" }
              : { relations: { ap: 6 }, coupRisk: -3, demoShift: { middle: 2 }, msg: "Sivil cephe çağrısı yankı buldu ancak Demirel ile tam uyum sağlanamadı." }
          }
        ]
      },

      // Turn 18: 1972 İlkbahar — 5. OLAĞANÜSTÜ KURULTAY ("YA BEN, YA BÜLENT!")
      18: {
        tag: "MAYIS 1972 • 5. OLAĞANÜSTÜ KURULTAY",
        title: L === "inonu_ecevit"
          ? "TARİHİ HESAPLAŞMA: 5. Olağanüstü Kurultay — “Ya Ben, Ya Bülent!”"
          : "1972 Kurultayı: Merkez Sağ CHP Güven Oylamasında!",
        body: L === "inonu_ecevit"
          ? "1965'ten bu yana partiyi birlikte yöneten İsmet İnönü ile Bülent Ecevit arasında 12 Mart sonrası ipler tamamen koptu! Paşa kürsüden delegelere tarihi restini çekti: “Ya ben, ya Bülent!” Kurultay sandığı açıldı — 1972–1980 arasında CHP'yi kimin ve hangi ideolojiyle yöneteceğini şimdi belirle!"
          : "12 Mart sonrası toplanan 1972 Kurultayı'nda Turhan Feyzioğlu'nun Merkez Sağ çizgisi güven oylamasında! Mevcut çizgiyle mi devam edeceksin, yoksa sol kanatla barışıp Bülent Ecevit'i geri mi çağıracaksın?",
        choices: L === "inonu_ecevit"
          ? [
              {
                title: "Bülent Ecevit Genel Başkan Olsun! (Demokratik Sol Hareketi)",
                desc: "Delegeler Ecevit'i seçer; İnönü 33 yıllık genel başkanlıktan ayrılır. CHP halkçı Demokratik Sol harekete dönüşür!",
                hint: "🚀 YENİ ROTA: İşçi/Köylü/Gençlikte büyük oy sıçraması & yüksek iktidar potansiyeli; TSK biraz temkinli olur.",
                apply: () => ({
                  switchLeader: "ecevit",
                  dissent: -6,
                  tskTrust: -12,
                  coupRisk: 4,
                  demoShift: { workers: 3, farmers: 2.8, youth: 4 },
                  msg: "TARİHİ DEĞİŞİM! 5. Olağanüstü Kurultay'da Bülent Ecevit Genel Başkan seçildi — Demokratik Sol dönemi başladı!"
                })
              },
              {
                title: "İsmet İnönü Kalsın! (Geleneksel Ortanın Solu — Ağır Oy Kaybı Riski)",
                desc: "Delegeler Paşa'nın restine uyar; İnönü liderliğini korur, Ecevit ve yenilikçiler partiden tasfiye edilir.",
                hint: "🛡️ TSK Güveni ve darbe freni çok yüksek kalır — ANCAK her dönem ağır seçmen kaybı başlar!",
                apply: () => ({
                  switchLeader: "inonu",
                  dissent: -4,
                  tskTrust: 8,
                  coupRisk: -6,
                  demoShift: { workers: -4, youth: -7, middle: -2 },
                  msg: "Paşa kurultayı kazandı! Devlet ve TSK nezdindeki ağırlık korundu; fakat gençlik ve işçi tabanında büyük kopuş başladı."
                })
              },
              {
                title: "Sürpriz Uzlaşma: Turhan Feyzioğlu Geri Dönsün! (Merkez Sağ CHP)",
                desc: "İnönü–Ecevit kavgasından bunalan delegeler eski kurmay Turhan Feyzioğlu'nu çağırıp CHP'yi Merkez Sağ'a çevirir!",
                hint: "🏛️ YENİ ROTA: Ekonomi & AP'den oy çekme çok güçlenir; sol kanat tamamen kopar ve sokak şiddeti artar.",
                apply: () => ({
                  switchLeader: "feyzioglu",
                  dissent: 4,
                  economy: 8,
                  relations: { ap: 12, center: 14 },
                  violence: 6,
                  demoShift: { business: 7, conservative: 6, workers: -6, youth: -8 },
                  msg: "KURULTAYDA ŞOK! Turhan Feyzioğlu geri dönerek Genel Başkan seçildi — CHP Merkez Sağ çizgiye geçti!"
                })
              }
            ]
          : [
              {
                title: "Turhan Feyzioğlu ile Devam — Merkez Sağ & Devlet Düzeni",
                desc: "Merkez Sağ programı perçinle; hür teşebbüs ve TSK uyumuyla 1973 seçimlerine hazırlan.",
                hint: "Parti Gerilimi --, TSK Güveni ++, Darbe Riski --",
                apply: () => ({
                  dissent: -10,
                  tskTrust: 7,
                  coupRisk: -6,
                  demoShift: { business: 4, conservative: 3 },
                  msg: "Feyzioğlu kurultaydan güçlü güvenoyuyla çıktı; Merkez Sağ CHP 1973 seçimlerine kilitlendi."
                })
              },
              {
                title: "ROTA DEĞİŞTİR: Bülent Ecevit ile Büyük Birleşme (Demokratik Sol'a Dönüş!)",
                desc: "Kurultayda sol kanatla barışıp Bülent Ecevit'i Genel Başkan seç!",
                hint: "⚠️ Parti liderini ve rotasını Demokratik Sol'a çevirir!",
                apply: () => ({
                  switchLeader: "ecevit",
                  dissent: 4,
                  demoShift: { workers: 6, farmers: 5, youth: 7 },
                  msg: "Kurultayda büyük birleşme! Bülent Ecevit Genel Başkan seçildi ve Demokratik Sol dönem başladı!"
                })
              }
            ]
      },

      // Turn 21: 1973 İlkbahar — CUMHURBAŞKANLIĞI KRİZİ (FARUK GÜRLER)
      21: {
        tag: "MART 1973 • CUMHURBAŞKANLIĞI KRİZİ",
        title: "Meclis Çevresinde Askeri Baskı: Faruk Gürler Dayatması!",
        body: "Eski Genelkurmay Başkanı Faruk Gürler'in Cumhurbaşkanı seçilmesi için TBMM'ye yoğun baskı var. Demirel direniyor — CHP ile AP el sıkışırsa sivil bir uzlaşı adayı (Fahri Korutürk) seçilebilir!",
        choices: [
          {
            title: "Demirel ile Anlaş: Ortak Uzlaşı Adayı Fahri Korutürk!",
            desc: "Askeri dayatmayı parlamenter iradeyle aş; hem Meclis'in hem ordunun saygı duyduğu adayda birleş.",
            hint: "Tarihsel başarı! Darbe Riski ---, AP İlişkisi +++, Demokrasi puanı +",
            apply: () => ({
              relations: { ap: 14 },
              coupRisk: -11,
              tskTrust: 4,
              violence: -5,
              demoShift: { middle: 4, farmers: 2 },
              msg: "TBMM'nin sivil zaferi! Fahri Korutürk ortak adayla seçildi, askeri baskı kırıldı!"
            })
          },
          {
            title: "Faruk Gürler'e Destek Vererek Krizden Çık",
            desc: "Orduyla karşı karşıya gelmeden süreci kapat.",
            hint: "TSK Güveni ++, ama halk nezdinde oy ve AP ilişkisi ciddi düşer",
            apply: () => ({
              tskTrust: 10,
              coupRisk: -4,
              relations: { ap: -12 },
              demoShift: { middle: -5, youth: -6, workers: -3 },
              msg: "Ordu memnun oldu ancak halk nezdinde CHP'nin sivil demokrasi itibarı ağır yara aldı."
            })
          }
        ]
      },

      // Turn 23: 1973 Kış (Ekim) — 1973 GENEL SEÇİMLERİ!
      23: {
        isElection: true,
        electionYear: 1973,
        tag: "1973 GENEL SEÇİMLERİ",
        title: "Büyük Seçim: 1973 Genel Seçimleri!",
        body: "12 Mart sonrası ilk özgür seçim! Halk sandık başına gidiyor. CHP iktidar kapısını aralayabilecek mi?"
      },

      // Turn 25: 1974 Yaz — KIBRIS BARIŞ HAREKÂTI!
      25: {
        tag: "TEMMUZ 1974 • KIBRIS BARIŞ HAREKÂTI",
        title: "Kıbrıs'ta Darbe! “Ayşe Tatile Çıksın” Tarihi Anı!",
        body: inGov
          ? "Yunan cuntası Kıbrıs'ta Makarios'u devirdi; Türklerin can güvenliği tehlikede! Başbakanlık koltuğunda karar senin: Garantörlük hakkıyla Barış Harekâtı'nı başlatacak mısın?"
          : "Kıbrıs'ta Sampson darbesi oldu ve hükümet harekât hazırlığında. CHP Meclis'te nasıl tavır alacak?",
        choices: [
          {
            title: inGov
              ? "Barış Harekâtı Emrini Ver! “Biz Barış Götürüyoruz!”"
              : "Hükümete Tam Milli Destek Ver!",
            desc: "Garantörlük hakkını kullan ve Türk ordusunun arkasında sarsılmaz sivil irade göster.",
            hint: "Muazzam oy patlaması (Tüm kesimler ++), TSK +++, Darbe Riski --; ancak ABD ambargosu ekonomiyi sarsacak!",
            apply: () => ({
              demoShift: inGov
                ? { workers: 2.8, farmers: 3.8, middle: 3.2, conservative: 2.5, youth: 2 }
                : { farmers: 1.8, middle: 1.8, conservative: 1.2 },
              tskTrust: inGov ? 11 : 6,
              coupRisk: inGov ? -7 : -4,
              economy: inGov ? -11 : -5,
              inflation: inGov ? 7 : 3,
              msg: inGov
                ? "Kıbrıs Barış Harekâtı başarıyla gerçekleşti! Türkiye sokaklarında büyük coşku var, ancak ABD silah ambargosu ekonomiyi sert vuracak."
                : "CHP'nin milli birlik duruşu toplumda ve orduda büyük saygı uyandırdı."
            })
          },
          {
            title: "Sınırlı Müdahale + Hızlı Cenevre Diplomasisi",
            desc: "İlk köprübaşını kurduktan hemen sonra uluslararası masada ambargosuz anlaşma ara.",
            hint: "Ekonomi daha az zarar görür, dengeli prestij ve TSK uyumu.",
            apply: () => ({
              demoShift: { farmers: 3, middle: 4 },
              tskTrust: 6,
              coupRisk: -5,
              economy: -2,
              msg: "Dengeli diplomasi hem adadaki Türk toplumunu güvenceye aldı hem de Batı yaptırımlarını yumuşattı."
            })
          }
        ]
      },

      // Turn 28: 1975 Yaz — ABD AMBARGOSU & PETROL ŞOKU
      28: {
        tag: "1975 • PETROL ŞOKU VE ABD AMBARGOSU",
        title: "Petrol Fiyatları 4 Katına Çıktı, ABD Silah Ambargosu Başladı!",
        body: "Küresel petrol krizi ile ABD ambargosu Türkiye'nin döviz rezervlerini hızla eritiyor. Sanayide enerji kesintileri ve enflasyon baskısı büyüyor.",
        choices: [
          {
            title: "Avrupa & Dünya Bankası ile Acil Kredi Köprüsü Kur",
            desc: "Washington dışındaki finans merkezleriyle anlaşarak üretimi ve yakıt ithalatını kurtar.",
            hint: "Ekonomi +++, Enflasyon --",
            apply: () => ({
              economy: 11,
              inflation: -5,
              coupRisk: -3,
              msg: "Avrupa finans kurumlarıyla yapılan anlaşma sanayinin çarklarını döndürmeyi başardı."
            })
          },
          {
            title: "ASELSAN & Milli Savunma Sanayii Seferberliği",
            desc: "Ambargoya karşı kendi teknolojimizi üret; ordunun moralini yükselt.",
            hint: "TSK Güveni +++, Darbe Riski --, Ekonomi hafif maliyetli",
            apply: () => ({
              tskTrust: 10,
              coupRisk: -6,
              demoShift: { middle: 3, farmers: 2 },
              economy: -4,
              msg: "Yerli savunma sanayii hamlesi hem halkta hem TSK'da gurur kaynağı oldu."
            })
          }
        ]
      },

      // Turn 31: 1976 Yaz — EGE SİSMİK-1 & SOKAK GERİLİMİ
      31: {
        tag: "1976 • EGE GERİLİMİ VE KAMPÜSLER",
        title: "Sismik-1 Ege'ye Açıldı; Şehirlerde Silahlı Çatışmalar Tırmanıyor",
        body: "Ege'de kıta sahanlığı gerilimi sürerken içeride üniversiteler ve mahallelerde silahlı çatışmalar günlük hale gelmeye başladı.",
        choices: [
          {
            title: "Partiler Üstü 'Emniyet & Yargı Tarafsızlığı' Yasası Sun",
            desc: "Polis ve yargıdaki kamplaşmayı bitirecek acil güvenlik reformunu Meclis'e getir.",
            hint: "Sokak Şiddeti ---, Darbe Riski --, AP İlişkisi +",
            apply: () => ({
              violence: -11,
              coupRisk: -6,
              relations: { ap: 7, center: 6 },
              tskTrust: 5,
              msg: "Tarafsız güvenlik reformu sokaktaki silahlı gruplara karşı devlet otoritesini yeniden kurdu."
            })
          },
          {
            title: "Köykent ve Sosyal Konut Büyük Atılımını İlan Et",
            desc: "1977 seçimlerine giderken halkın geçim derdine dev bir kalkınma vizyonuyla yanıt ver.",
            hint: "Köylü & İşçi Oyu +++, Parti Morali +",
            apply: () => ({
              demoShift: { farmers: 5, workers: 4, middle: 2 },
              dissent: -6,
              economy: 2,
              msg: "Yeni kalkınma programı Anadolu'da büyük heyecan yarattı!"
            })
          }
        ]
      },

      // Turn 33: 1977 İlkbahar — KANLI 1 MAYIS
      33: {
        tag: "1 MAYIS 1977 • TAKSİM",
        title: "Kanlı 1 Mayıs: Taksim'de 34 Yurttaş Hayatını Kaybetti!",
        body: "Seçime haftalar kala Taksim Meydanı kana bulandı. Ülke şokta; 'karanlık odaklar seçimi provoke ediyor' uyarısı yapılıyor.",
        choices: [
          {
            title: "Cumhurbaşkanı ve Demirel ile Acil Seçim Güvenliği Zirvesi",
            desc: "Tahriklere kapılma; tüm liderlerle ortak emniyet ve hukuk soruşturması başlat.",
            hint: "Sokak Şiddeti ---, Darbe Riski ---, AP İlişkisi ++",
            apply: () => ({
              violence: -10,
              coupRisk: -8,
              relations: { ap: 9 },
              demoShift: { middle: 3 },
              msg: "Siyasi liderlerin ortak sağduyu zirvesi büyük bir iç çatışma provokasyonunu boşa çıkardı!"
            })
          },
          {
            title: "“Korkmuyoruz!” — İstanbul ve İzmir'de Dev Demokrasi Mitingleri",
            desc: "Tehditlere meydan okuyarak sandık öncesi halkı meydanlarda kenetle.",
            hint: "Dev oy artışı (İşçi/Köylü/Gençlik +++), ancak Sokak Şiddeti +",
            apply: () => ({
              demoShift: { workers: 6, farmers: 4, youth: 6 },
              violence: 6,
              coupRisk: 3,
              msg: "Meydanlar yüz binlerle dolup taştı! Seçim öncesi muazzam bir rüzgâr yakalandı."
            })
          }
        ]
      },

      // Turn 34: 1977 Yaz (Haziran) — 1977 GENEL SEÇİMLERİ!
      34: {
        isElection: true,
        electionYear: 1977,
        tag: "5 HAZİRAN 1977 GENEL SEÇİMLERİ",
        title: "Tarihi Sandık: 1977 Genel Seçimleri!",
        body: "1970'lerin en büyük seçimi! 226 sandalye eşiği ve Türkiye'nin 1980'e kiminle yürüyeceği bugün belli oluyor."
      },

      // Turn 36: 1978 İlkbahar — 70 SENTE MUHTAÇLIK & GÜNEŞ MOTEL
      36: {
        tag: "1978 • DÖVİZ DARBOĞAZI VE MECLİS",
        title: "“70 Sente Muhtaçlık!” Kuyruklar, Karaborsa ve Hükümet Sınavı",
        body: s.govStatus === "single"
          ? "Tek başına iktidardasın ama döviz kasası alarm veriyor! Petrol, margarin ve tüpgaz kuyrukları halkı bunaltmaya başladı."
          : "Ülke ağır bir döviz darboğazında. AP'den ayrılmaya hazır 11 bağımsız milletvekili bakanlık karşılığı CHP hükümetine destek öneriyor ('Güneş Motel' ikilemi).",
        choices: [
          {
            title: s.govStatus === "single"
              ? "Acil IMF & Avrupa Döviz Anlaşması + Karaborsa Operasyonu"
              : "11 Bağımsızla Hükümet Kur (Güneş Motel Hamlesi)",
            desc: s.govStatus === "single"
              ? "Kuyrukları derhal bitirmek için acil finansman ve üretim reformu başlat."
              : "Etik eleştirilere rağmen hükümeti devral ve ipleri eline al!",
            hint: s.govStatus === "single"
              ? "Ekonomi +++, Enflasyon --, Darbe Riski -"
              : "İktidara geçersin! Ancak AP İlişkisi ciddi düşer ve parti gerilimi artar.",
            apply: () => s.govStatus === "single"
              ? { economy: 13, inflation: -8, coupRisk: -5, msg: "Acil döviz akışı sağlandı, kuyruklar hızla erimeye başladı!" }
              : { forceCoalition: "gunes_motel", relations: { ap: -14 }, dissent: 8, coupRisk: 3, msg: "11 bağımsız vekilin desteğiyle CHP hükümeti güvenoyu aldı; ancak Demirel ile ipler gerildi." }
          },
          {
            title: "Demirel'e 'Ulusal Kurtuluş / Büyük Koalisyon' Teklif Et",
            desc: "Ekonomi ve terörü birlikte aşmak için tarihi CHP–AP uzlaşması öner.",
            hint: s.relations.ap >= 48
              ? "AP İLİŞKİSİ YETERLİ! Büyük Koalisyon kurulur ve Darbe Riski çakılır!"
              : "AP ile ilişki henüz 48'in altında; yine de gerilimi azaltır.",
            apply: () => s.relations.ap >= 48
              ? { forceCoalition: "grand", economy: 9, violence: -8, coupRisk: -12, relations: { ap: 10 }, msg: "TARİHİ ANLAŞMA! CHP ve AP, Türkiye'yi buhrandan çıkarmak için Büyük Koalisyon kurdu!" }
              : { relations: { ap: 8 }, economy: 4, coupRisk: -4, msg: "Büyük Koalisyon gerçekleşmedi ama ekonomik acil tedbirlerde ortak komisyon kuruldu." }
          }
        ]
      },

      // Turn 38: 1978 Kış (Aralık) — KAHRAMANMARAŞ OLAYLARI
      38: {
        tag: "ARALIK 1978 • KAHRAMANMARAŞ",
        title: "Kahramanmaraş'ta Büyük Acı! Sıkıyönetim Baskısı Kapıda",
        body: "Aralık 1978'de Kahramanmaraş'ta korkunç toplumsal saldırılar patlak verdi. Komuta kademesi derhal 13 ilde sıkıyönetim talep ediyor.",
        choices: [
          {
            title: "Sivil ve Meclis Denetimli Sıkıyönetim + Ulusal Barış Seferberliği",
            desc: "Şiddeti durdurmak için sıkıyönetimi kabul et ama yetkiyi TBMM denetiminde tut.",
            hint: "Sokak Şiddeti ---, TSK Güveni ++, Darbe Riski --",
            apply: () => ({
              violence: -13,
              tskTrust: 8,
              coupRisk: -6,
              dissent: 3,
              msg: "Meclis denetimli sıkıyönetim olayların yayılmasını önledi ve ordu-hükümet krizini engelledi."
            })
          },
          {
            title: "Sıkıyönetimi Reddet, Sivil Emniyet Gücüyle Müdahale Et",
            desc: "Askeri yönetime kapı aralamamak için sivil jandarma ve polisle kontrol kurmaya çalış.",
            hint: "Parti tabanı memnun ama TSK sertleşir & Darbe Riski ciddi artar!",
            apply: () => ({
              dissent: -5,
              demoShift: { youth: 4 },
              tskTrust: -11,
              violence: 7,
              coupRisk: 11,
              msg: "Demokratik ilke korundu fakat Genelkurmay'da sivil siyasete karşı öfke tehlikeli boyuta çıktı!"
            })
          }
        ]
      },

      // Turn 39: 1979 İlkbahar — ABDİ İPEKÇİ & İRAN DEVRİMİ
      39: {
        tag: "1979 • SUİKAST VE 2. PETROL ŞOKU",
        title: "Abdi İpekçi Katledildi; İran Devrimi Sonrası Gözler Türkiye'de",
        body: "Ilımlı basının sembolü Abdi İpekçi suikasta uğradı. İran'da Şah devrildi ve 2. Petrol Şoku patladı; Batı dünyası Türkiye'nin istikrarı için alarmda.",
        choices: [
          {
            title: "Teröre Karşı Özel Savcılık & İstihbarat Reformu",
            desc: "Suikast şebekelerinin üzerine partiler üstü hukuk gücüyle git.",
            hint: "Sokak Şiddeti ---, Darbe Riski --, Orta Sınıf +",
            apply: () => ({
              violence: -11,
              coupRisk: -6,
              tskTrust: 4,
              demoShift: { middle: 4 },
              msg: "Özel soruşturma birimleri tetikçi ağlarını çökertmeye başladı; toplum yeniden umutlandı."
            })
          },
          {
            title: "OECD & NATO 'Türkiye İstikrar Paketi'ni İmzala",
            desc: "İran sonrası artan jeopolitik önemi kullanıp dev bir döviz ve yakıt paketi al.",
            hint: "Ekonomi +++, Enflasyon ---, Darbe Riski -",
            apply: () => ({
              economy: 13,
              inflation: -8,
              coupRisk: -5,
              tskTrust: 3,
              msg: "OECD istikrar kredisi kasayı rahatlattı; yakıt ve temel gıda krizi sona erdi!"
            })
          }
        ]
      },

      // Turn 41: 1980 İlkbahar (Ocak) — 2 OCAK UYARI MEKTUBU & 24 OCAK KARARLARI
      41: {
        tag: "OCAK 1980 • UYARI MEKTUBU & 24 OCAK",
        title: "Kenan Evren'in Uyarı Mektubu ve 24 Ocak Ekonomik Paketi!",
        body: "Genelkurmay Başkanı Kenan Evren Cumhurbaşkanı'na 'partiler birleşip terörü ve ekonomiyi çözün' uyarısı verdi! Aynı hafta 24 Ocak serbest piyasa kararları Meclis gündeminde.",
        choices: [
          {
            title: "Uyarıyı Sivil İradeyle Karşıla: Acil Terör & Ekonomi Mutabakatı!",
            desc: "Demirel'le ortak masa kur, 24 Ocak'ı sosyal koruma ekleyerek geçir ve terör yasalarını çıkar!",
            hint: "12 Eylül'ü durdurmak için en kapsamlı hamle: Darbe Riski ---, Ekonomi ++, Şiddet --",
            apply: () => ({
              coupRisk: -13,
              economy: 11,
              inflation: -7,
              violence: -8,
              relations: { ap: 10 },
              tskTrust: 7,
              msg: "Sivil siyasetin hızlı ve ortak cevabı hem piyasaları düzeltti hem de ordunun müdahale gerekçesini zayıflattı!"
            })
          },
          {
            title: "Mektubu Sertçe Reddet, 24 Ocak'a Karşı Meydanlara İn",
            desc: "Ordunun uyarısına ve serbest piyasa paketine karşı sert muhalefet yap.",
            hint: "İşçi/Gençlik oyu ++ ama Darbe Riski tehlikeli biçimde fırlar!",
            apply: () => ({
              demoShift: { workers: 5, youth: 6 },
              tskTrust: -10,
              economy: -5,
              coupRisk: 13,
              msg: "Meydanlarda alkış yükseldi ama Genelkurmay koridorlarında 'Bayrak Harekâtı' dosyası masaya kondu!"
            })
          }
        ]
      },

      // Turn 42: 1980 Yaz Başı — CUMHURBAŞKANLIĞI KİLİDİ (115 TUR KRİZİ!)
      42: {
        tag: "1980 • CUMHURBAŞKANLIĞI SEÇİMİ KİLİDİ",
        title: "TBMM Kilitlendi! Yeni Cumhurbaşkanı Seçilemiyor — Son Eşik!",
        body: s.relations.ap >= 50
          ? "Fahri Korutürk'ün süresi doldu. Yıllardır AP ile kurduğun güçlü diyalog sayesinde Demirel ortak bir sivil adayda anlaşmaya hazır! Bu kilidi kırarsan 12 Eylül'ün en büyük bahanesi çökecek!"
          : "Fahri Korutürk'ün görev süresi bitti. TBMM haftalardır oylama yapıyor ama kilit açılmıyor. Ankara'da darbe saati geri sayıyor!",
        choices: [
          {
            title: "Partiler Üstü Saygın Sivil Adayda Anlaş ve Kilidi Kır!",
            desc: "Partizanlığı bırak; anayasal bir ortak adayda Demirel ile el sıkışıp Meclis'i çalıştır!",
            hint: s.relations.ap >= 46
              ? "✅ AP İLİŞKİSİ YETERLİ! Cumhurbaşkanı seçilir ve Darbe Riski -18 düşer!"
              : "Zorlu pazarlık (AP İlişkisi < 46): Yine de büyük uzlaşma adımı atılır (-10 Darbe Riski).",
            apply: () => s.relations.ap >= 46
              ? { resolvePresident: true, coupRisk: -14, tskTrust: 7, violence: -6, relations: { ap: 10 }, msg: "TARİHİ KİLİT AÇILDI! TBMM ortak sivil adayı yeni Cumhurbaşkanı seçti — darbenin en büyük bahanesi çöktü!" }
              : { resolvePresident: s.tskTrust >= 62, coupRisk: -8, relations: { ap: 8 }, violence: -3, msg: "Zorlu pazarlıklarla Meclis krizi büyük ölçüde yumuşatıldı!" }
          },
          {
            title: "Demokrat Bir Emekli Komutanı (Muhsin Batur) Ortak Aday Öner",
            desc: "TSK'nın kaygılarını tamamen giderecek anayasal bir uzlaşı formülü sun.",
            hint: "Cumhurbaşkanı seçilir, TSK Güveni +++, Darbe Riski ---",
            apply: () => ({
              resolvePresident: true,
              tskTrust: 12,
              coupRisk: -15,
              violence: -5,
              msg: "Muhsin Batur'un uzlaşıyla Cumhurbaşkanı seçilmesi komuta kademesindeki darbe yanlılarını tamamen etkisizleştirdi!"
            })
          },
          {
            title: "Geri Adım Atma — Kendi Adayımızda Diret!",
            desc: "AP ile uzlaşmayı reddet; erken seçim baskısını artır.",
            hint: "⚠️ ÇOK RİSKLİ: Cumhurbaşkanı seçilemezse 12 Eylül neredeyse kesinleşir!",
            apply: () => ({
              coupRisk: 16,
              tskTrust: -9,
              demoShift: { youth: 3 },
              msg: "Meclis 115. turda da kilitli kaldı! Sokaklarda ve kışlalarda büyük fırtına kopmak üzere..."
            })
          }
        ]
      },

      // Turn 43: 1980 Yaz Sonu — SON VİRAJ (12 EYLÜL GECESİ ÖNCESİ)
      43: {
        tag: "EYLÜL 1980 • KADER HAFTASI",
        title: "Çorum, Fatsa, Konya Mitingi... 12 Eylül Gecesi Öncesi Son Hamle!",
        body: "1980 Eylül ayına girildi. Çorum olayları ve Konya mitingi sonrası tüm gözler TBMM ve Çankaya'da. Demokrasiyi kurtarmak ve 12 Eylül'ü tarihten silmek için son siyasi kararını ver!",
        choices: [
          {
            title: "TBMM'de Tarihi 'Cumhuriyet, Laiklik ve Demokrasi Mutabakatı'!",
            desc: "Tüm partileri Meclis kürsüsünde topla: Teröre karşı ortak seferberlik ve anayasal düzen yemini!",
            hint: "Nihai sivil kalkan: Darbe Riski ---, Sokak Şiddeti ---, TSK Güveni ++",
            apply: () => ({
              coupRisk: -12,
              violence: -12,
              tskTrust: 9,
              relations: { ap: 8 },
              msg: "TBMM'de yükselen tarihi birlik tablosu, tüm Türkiye'ye 'devlet ve demokrasi ayakta' mesajı verdi!"
            })
          },
          {
            title: "Kapsamlı Sivil Emniyet Operasyonu & Acil Ekonomik Rahatlama",
            desc: "Silahlı gruplara son darbeyi indir ve son anda piyasaları rahatlat.",
            hint: "Sokak Şiddeti ---, Ekonomi ++, Darbe Riski --",
            apply: () => ({
              violence: -14,
              economy: 8,
              coupRisk: -10,
              tskTrust: 6,
              msg: "Devletin sivil kurumları sahada tam hakimiyet kurdu; son geceye güçlü giriliyor!"
            })
          }
        ]
      }
    };

    return map[turn] || null;
  }

  return {
    DIFFICULTIES,
    DEMOGRAPHICS,
    MINISTRIES,
    LEADERS,
    ADVISORS,
    PARTY_CARDS,
    GOV_CARDS,
    getHistoricalEvent
  };
})();
