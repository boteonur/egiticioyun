// 1724 İstanbul: Zaman Kapısı — Görev Rehberi, Diyaloglar, Kardeş Fikir Alışverişi ve Bulmacalar

export function getActiveObjective(q) {
  if (q.portalActivated) {
    return {
      chapter: 'FİNAL',
      title: 'Zaman Geçidi Açıldı — Eve Dönüş!',
      detail: 'Yasir ve Zeynep 1724 İstanbul sırrını çözüp günümüze dönmeyi başardı!',
      targetLandmark: 'zaman_gecidi',
    };
  }
  if (!q.heardGossip) {
    return {
      chapter: 'BÖLÜM 1 • UYANIŞ',
      title: 'Mahalledeki dedikoduyu dinle',
      detail:
        'Meydan Kahvehanesi’ndeki Kahveci Rıza Usta veya Geveze Hasan Ağa ile konuş (F) ve mahalledeki gizli harita söylentisini öğren.',
      targetLandmark: 'kahvehane',
    };
  }
  if (!q.metAtFountain) {
    return {
      chapter: 'BÖLÜM 1 • BULUŞMA',
      title: 'Yasir ve Zeynep’i Büyük Çeşme’de buluştur',
      detail:
        'Bir kardeşle Büyük Çeşme’ye gel, TAB tuşuyla diğer kardeşe geçip yanına getir ve B tuşuyla Fikir Alışverişi yap!',
      targetLandmark: 'buyuk_cesme',
    };
  }
  if (!q.talkedToKestaneci) {
    return {
      chapter: 'BÖLÜM 2 • KESTANECİNİN HARİTASI',
      title: 'Kestaneci İdris Amca’yı bul ve konuş',
      detail:
        'Meydanın güneybatısındaki köz kokulu kestane arabasına git ve harita hakkında konuş.',
      targetLandmark: 'kestaneci',
    };
  }
  if (!q.gotTreasureMap) {
    if (!q.knowsFlowerCode) {
      return {
        chapter: 'BÖLÜM 2 • ÇİÇEK ŞİFRESİ',
        title: 'Zeynep ile Oya Ustası Emine Teyze’ye danış',
        detail:
          'Zeynep’e geç (TAB) ve çarşıdaki Emine Teyze ile konuşarak Şerbetçi Süleyman’ın oya/çiçek şifresini öğren.',
        targetLandmark: 'arasta_carsisi',
      };
    }
    if (!q.gotSherbet) {
      return {
        chapter: 'BÖLÜM 2 • ŞERBET BİLMECESİ',
        title: 'Şerbetçi Süleyman’dan Buzlu Gül Şerbeti al',
        detail:
          'Büyük Çeşme’nin kuzeydoğusundaki Şerbetçi Süleyman’a git ve öğrendiğin şifreyle şerbeti al.',
        targetLandmark: 'serbetci',
      };
    }
    return {
      chapter: 'BÖLÜM 2 • HARİTA TAKASI',
      title: 'Gül Şerbetini Kestaneci İdris’e götür',
      detail:
        'Buzlu Gül Şerbetini Kestaneci İdris Amca’ya ver (F/R) ve Define Haritasını ele geçir!',
      targetLandmark: 'kestaneci',
    };
  }
  if (!q.gotUsturlab) {
    return {
      chapter: 'BÖLÜM 3 • ZEYNEP’İN GİZLİ GEÇİDİ',
      title: 'Zeynep ile Türbe’deki alçak kemerden eğilerek geç (1. Parça)',
      detail:
        'Zeynep’e geç (TAB), Kadim Türbe’nin güney duvarındaki alçak kemerde C tuşuyla eğilip içeri gir ve Altın Usturlab Çarkını al!',
      targetLandmark: 'kadim_turbe',
    };
  }
  if (!q.gotCompass) {
    if (!q.gotSpyglass) {
      return {
        chapter: 'BÖLÜM 4 • YASİR’İN TIRMANIŞI',
        title: 'Yasir ile sandıklardan sıçrayıp Bakır Dürbünü al',
        detail:
          'Yasir’e geç (TAB), Cumbalı Konak yanındaki sandıklara SPACE ile sıçrayarak yüksek sundurmadan Bakır Dürbünü al.',
        targetLandmark: 'sundurma',
      };
    }
    return {
      chapter: 'BÖLÜM 4 • MUVAKKİT ŞİFRESİ',
      title: 'Bakır Dürbünü Sahaf Nuri Efendi’ye götür (2. Parça)',
      detail:
        'Arasta Çarşısı’ndaki Sahaf Nuri Efendi’ye dürbünü ver ve 1724 gökbilim bilmecesini çözüp Zaman Pusulasını al.',
      targetLandmark: 'arasta_carsisi',
    };
  }
  if (!q.gotTulipSeal) {
    if (!q.readMosqueInscription) {
      return {
        chapter: 'BÖLÜM 5 • YÜKSEK KİTABE',
        title: 'Yasir ile Cami avlusundaki yüksek kitabeyi oku',
        detail:
          'Boyu uzun olan Yasir ile Cami şadırvanı yakınındaki yüksek taş kitabeyi incele (F).',
        targetLandmark: 'kulliye_camii',
      };
    }
    if (!q.knowsHerbalClue) {
      return {
        chapter: 'BÖLÜM 5 • AKTARIN SIRRI',
        title: 'Zeynep ile Aktar Şifa Hatun’dan koku şifresini öğren',
        detail:
          'Zeynep ile Arasta’daki Aktar Şifa Hatun’a uğra ve bronz sandığın çiçek sırasını öğren.',
        targetLandmark: 'arasta_carsisi',
      };
    }
    if (!q.brainstormedChest) {
      return {
        chapter: 'BÖLÜM 5 • FİKİR ALIŞVERİŞİ',
        title: 'İki kardeşi Büyük Çeşme’de tekrar buluştur',
        detail:
          'Yasir’in okuduğu kitabe ile Zeynep’in öğrendiği şifreyi birleştirmek için ikisini yan yana getir ve B tuşuna bas!',
        targetLandmark: 'buyuk_cesme',
      };
    }
    return {
      chapter: 'BÖLÜM 5 • KADİM SANDIK',
      title: 'Büyük Çeşme yanındaki Bronz Sandığı aç (3. Parça)',
      detail:
        'Birleştirdiğiniz şifreyle çeşme yanındaki Kadim Bronz Sandığı aç (F) ve Kadim Lale Mührünü al!',
      targetLandmark: 'buyuk_cesme',
    };
  }
  return {
    chapter: 'BÜYÜK FİNAL • ZAMAN KAPISI',
    title: 'İki kardeş birlikte Gizli Zaman Geçidi’ne gidin!',
    detail:
      'Üç yadigar tamam! Hem Yasir’i hem Zeynep’i güneydeki Gizli Zaman Geçidi’nin önüne getir ve geçidi çalıştır (F)!',
    targetLandmark: 'zaman_gecidi',
  };
}

export function getQuestChecklist(q) {
  return [
    {
      id: 'gossip',
      title: 'Mahalle dedikodusunu öğren (Kahvehane)',
      done: q.heardGossip,
    },
    {
      id: 'meet1',
      title: 'Yasir & Zeynep Büyük Çeşme’de buluşup fikir alışverişi yapsın',
      done: q.metAtFountain,
    },
    {
      id: 'map',
      title: 'Şerbetçi bilmecesini çözüp Kestaneci İdris’ten Define Haritasını al',
      done: q.gotTreasureMap,
    },
    {
      id: 'relic1',
      title: '1. Parça: Zeynep ile alçak kemerden eğilip Usturlab Çarkını bul',
      done: q.gotUsturlab,
    },
    {
      id: 'relic2',
      title: '2. Parça: Yasir ile sandıklara tırmanıp Sahaf Nuri’den Zaman Pusulasını al',
      done: q.gotCompass,
    },
    {
      id: 'relic3',
      title: '3. Parça: İpuçlarını birleştirip Büyük Çeşme sandığından Lale Mührünü çıkar',
      done: q.gotTulipSeal,
    },
    {
      id: 'portal',
      title: 'Final: İki kardeş birlikte Gizli Zaman Geçidi’ni aç!',
      done: q.portalActivated,
    },
  ];
}

export function buildNpcDialogue(npcId, activeChar, q) {
  const isYasir = activeChar === 'yasir';

  switch (npcId) {
    case 'riza_usta':
      if (!q.heardGossip) {
        return {
          speaker: 'Kahveci Rıza Usta',
          role: 'Meydan Kahvehanesi • 1724',
          avatar: '☕',
          text: isYasir
            ? 'Hoş geldin delikanlı! Ne tuhaf gözlüklerin, ne acayip Frenk esvabın var öyle? Buralı değilsin belli... Merak ediyorsan söyleyeyim: Az önce fısıldaşıyorlardı, şu meydandaki Kestaneci İdris’in arabasında dedesinden kalma gizli bir define ve geçit haritası varmış!'
            : 'Buyur bakalım küçük hanım, çiçekli fistanın pek hoşmuş! Belli ki uzak diyarlardan düşmüşsün mahallemize... Dinle bak: Meydandaki Kestaneci İdris’in elinde çok eski bir define haritası olduğu konuşuluyor! Abinle Büyük Çeşme’nin başında buluşup bir plan yapın derim.',
          choices: [
            {
              label: 'Harita hakkında daha ne biliyorsun Usta?',
              action: { type: 'SET_FLAG', flag: 'heardGossip', clue: 'Kahveci Rıza: Kestaneci İdris’in elinde gizli bir define haritası var; kendisi Şerbetçi Süleyman’ın şerbetine dayanamazmış.' },
              followUp:
                'İdris Amca kestaneleri kavurmaktan hep susuz kalır. Şerbetçi Süleyman’ın buzlu gül şerbetini gördü mü dayanamaz! Önce kardeşinle Büyük Çeşme’de buluşup fikir alışverişi yapın (TAB ile geçiş yap, B ile konuş!).',
            },
          ],
        };
      }
      return {
        speaker: 'Kahveci Rıza Usta',
        role: 'Meydan Kahvehanesi',
        avatar: '☕',
        text: q.gotTreasureMap
          ? 'Duydum ki İdris’ten haritayı kapmışsınız! Aferin size akıllı çocuklar. Haritada yazan yerleri gezerken biri kısa biri uzun olmanızın faydasını göreceksiniz!'
          : 'Kardeşinle Büyük Çeşme başında buluşup fikir alışverişi yaptınız mı? Kestaneci İdris meydanın güneybatısında köz yakıyor.',
        choices: [{ label: 'Sağ olasın Rıza Usta!', action: null }],
      };

    case 'hasan_aga':
      return {
        speaker: 'Geveze Hasan Ağa',
        role: 'Mahalle Sakini',
        avatar: '🧔',
        text: !q.heardGossip
          ? 'Şşşt, yaklaş evlat! Bütün mahalle bunu konuşuyor: Kestaneci İdris’in elinde güneydeki Kadim Zaman Kemeri’ni açan üç sırrı gösteren bir define haritası varmış! Ama İdris serin bir gül şerbeti olmadan ağzını bile açmaz.'
          : 'Eskiler anlatır: Güneydeki selvi korusunun arkasındaki taş kemer, üç yadigar bir araya gelince gökkuşağı gibi açılırmış. Lale Devri’nin en büyük sırrıdır o!',
        choices: [
          {
            label: !q.heardGossip ? 'Teşekkürler Hasan Ağa, bunu not ettim!' : 'Harika bilgi, sağ ol!',
            action: !q.heardGossip
              ? {
                  type: 'SET_FLAG',
                  flag: 'heardGossip',
                  clue: 'Geveze Hasan Ağa: Kestaneci İdris’te üç zaman yadigarını gösteren harita var.',
                }
              : null,
          },
        ],
      };

    case 'kestaneci_idris':
      if (!q.metAtFountain) {
        return {
          speaker: 'Kestaneci İdris Amca',
          role: 'Seyyar Kestaneci',
          avatar: '🌰',
          text: 'Sıcak kestane, çıtır kestane! Hayırdır evlat, ne diye arabama öyle gözünü diktin? Önce kardeşinle Büyük Çeşme’de bir araya gelip ne aradığınıza karar verin bakalım!',
          choices: [{ label: 'Tamam Amca, birazdan döneceğiz!', action: null }],
        };
      }
      if (q.gotTreasureMap) {
        return {
          speaker: 'Kestaneci İdris Amca',
          role: 'Seyyar Kestaneci',
          avatar: '🌰',
          text: 'Ohhh, o gül şerbeti içimi ferahlattı! Haritanı M tuşuna basıp istediğin zaman açıp okuyabilirsin. Üç yadigarı bulduğunuzda güneydeki selvi korusuna koşun!',
          choices: [
            { label: '🗺️ Define Haritasını Aç', action: { type: 'OPEN_MAP' } },
            { label: 'Teşekkürler İdris Amca!', action: null },
          ],
        };
      }
      if (q.gotSherbet) {
        return {
          speaker: 'Kestaneci İdris Amca',
          role: 'Seyyar Kestaneci',
          avatar: '🌰',
          text: 'Vay be! Gerçekten de Süleyman’ın buzlu gül şerbetini getirmişsiniz! Hadi uzat bakalım şu maşrapayı, ben de sözümde durayım...',
          choices: [
            {
              label: '🥤 Buzlu Gül Şerbetini Ver & Haritayı Al',
              action: { type: 'GIVE_SHERBET_GET_MAP' },
              followUp:
                'Lıkır lıkır... İlaç gibi geldi! Al bakalım, dedemden kalan 1724 Define Haritası artık sizin. Üzerinde 3 gizli zaman parçasının bilmecesi yazılı. Haritayı M tuşuyla inceleyebilirsin!',
            },
          ],
        };
      }
      return {
        speaker: 'Kestaneci İdris Amca',
        role: 'Seyyar Kestaneci',
        avatar: '🌰',
        text: 'Haha, demek kahvehanedeki dedikoduyu duydunuz! Doğrudur, sandığımda eski bir define ve geçit haritası durur. Ama bu ateşin başında boğazım kurudu! Bana Şerbetçi Süleyman’dan bir maşrapa Buzlu Gül Şerbeti getirirseniz haritayı size veririm. Yalnız Süleyman herkese şerbet vermez, oya ve çiçek şifresini sorar!',
        choices: [
          {
            label: 'Anlaştık! Şerbeti hemen bulup getireceğiz.',
            action: {
              type: 'SET_FLAG',
              flag: 'talkedToKestaneci',
              clue: 'Kestaneci İdris: Buzlu Gül Şerbeti getirilirse Define Haritasını verecek.',
            },
          },
        ],
      };

    case 'emine_teyze':
      if (!isYasir) {
        // Zeynep'in özel gözlem ve oya bilgisi!
        return {
          speaker: 'Oya Ustası Emine Teyze',
          role: 'Kumaş & Oya Tezgahı',
          avatar: '🧵',
          text: q.knowsFlowerCode
            ? 'Unutma güzel kızım Zeynep: Şerbetçi Süleyman’ın aradığı şifre "Altın Lale"dir! Çünkü 1724 İstanbul’unun ve sabrın sembolü odur.'
            : 'Maşallah, elbisenin üzerindeki minik çiçek desenleri ne kadar zarif küçük hanım! Ben de yazmalara Osmanlı çiçek diliyle oya işlerim. Bak, Şerbetçi Süleyman’ın bilmecesini mi arıyorsun? Çoğu erkek çocuk gül ya da karanfil sanıp yanılır ama sen desenlere dikkatle baktığın için hemen anlarsın: Bu devrin padişah çiçeği ve şerbetçinin gizli parolası "ALTIN LALE"dir!',
          choices: [
            {
              label: '🌷 "Altın Lale" şifresini ezberledim Emine Teyze!',
              action: !q.knowsFlowerCode
                ? {
                    type: 'SET_FLAG',
                    flag: 'knowsFlowerCode',
                    clue: 'Zeynep’in Notu (Emine Teyze): Şerbetçi Süleyman’ın gizli çiçek parolası "Altın Lale"!',
                  }
                : null,
            },
          ],
        };
      }
      return {
        speaker: 'Oya Ustası Emine Teyze',
        role: 'Kumaş & Oya Tezgahı',
        avatar: '🧵',
        text: 'Hoş geldin oğlum! Tezgahımda çok ince iğne oyaları ve çiçek şifreleri var. Bunların dilinden en iyi kız kardeşin Zeynep anlar! Şerbetçinin çiçek şifresini öğrenmek için Zeynep’i bana gönder (TAB ile Zeynep’e geçebilirsin).',
        choices: [{ label: 'Tamam Emine Teyze, Zeynep’e haber vereyim!', action: null }],
      };

    case 'serbetci_suleyman':
      if (q.gotSherbet || q.gotTreasureMap) {
        return {
          speaker: 'Şerbetçi Süleyman',
          role: 'Seyyar Şerbetçi',
          avatar: '🧃',
          text: 'Afiyet şifa olsun! Şerbetimi Kestaneci İdris’e yetiştirdiniz mi? Altın Lale’yi bilmeniz beni çok mutlu etti.',
          choices: [{ label: 'Görüşürüz Süleyman Ağabey!', action: null }],
        };
      }
      if (!q.talkedToKestaneci) {
        return {
          speaker: 'Şerbetçi Süleyman',
          role: 'Seyyar Şerbetçi',
          avatar: '🧃',
          text: 'Buz gibi Osmanlı şerbetiii! Kime lazımmış bu şerbet bakalım? Önce meydandaki Kestaneci İdris Amca ile bir konuşun da ne istediğini öğrenin.',
          choices: [{ label: 'Hemen Kestaneciye gidiyoruz!', action: null }],
        };
      }
      return {
        speaker: 'Şerbetçi Süleyman',
        role: 'Seyyar Şerbetçi',
        avatar: '🧃',
        text: q.knowsFlowerCode
          ? 'Demek Kestaneci İdris için Buzlu Gül Şerbeti istiyorsunuz! Pekala, bilmecemi bilin şerbeti kapın: "1724 İstanbul’unun tacında parlayan, oyalarda sabrı simgeleyen gizli çiçek parolam hangisidir?"'
          : 'Demek Kestaneci İdris için şerbet istiyorsunuz! Ama parolayı bilmeyene tek damla vermem. Çarşıdaki Oya Ustası Emine Teyze çiçeklerin dilini çok iyi bilir, kız kardeşin Zeynep ona bir sorsun istersen! Yine de tahmin etmek ister misin?',
        choices: [
          {
            label: '🌹 Kırmızı Gül',
            action: null,
            followUp:
              'Iıııh, yanıldın! Gül sevgiyi anlatır ama benim gizli parolam o değil. Zeynep ile Oya Ustası Emine Teyze’ye danışın!',
          },
          {
            label: '🌷 Altın Lale',
            action: { type: 'GET_SHERBET' },
            followUp:
              'Bravo!! Tam isabet! "Altın Lale" bu devrin sultanıdır! Al bakalım buz gibi Gül Şerbetini, hemen Kestaneci İdris’e götür!',
          },
          {
            label: '🪻 Mavi Sümbül',
            action: null,
            followUp:
              'Yaklaştın ama değil! Sümbül sadakati anlatır. Bir kez daha düşün ya da Emine Teyze’ye sor.',
          },
        ],
      };

    case 'sahaf_nuri':
      if (q.gotCompass) {
        return {
          speaker: 'Sahaf Nuri Efendi',
          role: 'Sahaflar & Muvakkithane',
          avatar: '📚',
          text: 'Muvakkit Zaman Pusulası sende Yasir! Büyük Çeşme’nin yanındaki bronz sandığı açmak için Cami avlusundaki yüksek taş kitabeyi okuyup kardeşinle fikir alışverişi yapmayı unutma.',
          choices: [{ label: 'Çok teşekkürler Nuri Efendi!', action: null }],
        };
      }
      if (!q.gotTreasureMap) {
        return {
          speaker: 'Sahaf Nuri Efendi',
          role: 'Sahaflar & Muvakkithane',
          avatar: '📚',
          text: 'Ah, ne meraklı gözler! Ben Sahaf Nuri. Eski İstanbul yazmalarını ve gökbilim aletlerini korurum. Önce Kestaneci İdris’in sakladığı o eski haritayı bulup bana getirin ki ne aradığınızı bileyim.',
          choices: [{ label: 'Haritayı bulunca geleceğiz!', action: null }],
        };
      }
      if (!q.gotSpyglass) {
        return {
          speaker: 'Sahaf Nuri Efendi',
          role: 'Sahaflar & Muvakkithane',
          avatar: '📚',
          text: 'Haritayı bulmuşsunuz! 2. Zaman Parçası olan Muvakkit Zaman Pusulası benim emanetimdir. Lakin dün bir karga benim Bakır Dürbünümü kapıp doğudaki Cumbalı Konağın yüksek sundurmasına bırakmış! Uzun boylu ve çevik olan Yasir, sandıkların üstünden sıçrayıp (SPACE) bana dürbünümü getirirse pusulanın bilmecesini açarım.',
          choices: [{ label: 'Yasir ile hemen sundurmaya tırmanacağız!', action: null }],
        };
      }
      if (!isYasir) {
        return {
          speaker: 'Sahaf Nuri Efendi',
          role: 'Sahaflar & Muvakkithane',
          avatar: '📚',
          text: 'Bakır Dürbünümü bulmuşsunuz harika! Bu gökbilim bilmecesini dürbünü bulan abin Yasir ile çözmek isterim, Yasir’i çağır bakalım (TAB ile Yasir’e geç).',
          choices: [{ label: 'Yasir abimi çağırıyorum!', action: null }],
        };
      }
      return {
        speaker: 'Sahaf Nuri Efendi',
        role: 'Sahaflar & Muvakkithane',
        avatar: '📚',
        text: 'Aferin Yasir, çevikmişsin! Bakır Dürbünüm sapasağlam. Şimdi Muvakkit Zaman Pusulasını hak etmek için şu 1724 gökbilim & tarih sorusunu çöz bakalım: "İçinde bulunduğumuz Lale Devri’nde tahtta hangi Osmanlı padişahı vardır ve vakitleri güneşle ölçen yere ne ad verilir?"',
        choices: [
          {
            label: 'III. Ahmed — Muvakkithane',
            action: { type: 'SOLVE_SAHAF_GET_COMPASS' },
            followUp:
              'Maşallah sana genç alim! Hem Sultan III. Ahmed’i hem de Muvakkithane’yi tam bildin! Al bakalım 2. Zaman Parçası: Muvakkit Zaman Pusulası senin!',
          },
          {
            label: 'Kanuni Sultan Süleyman — Bedesten',
            action: null,
            followUp:
              'Yok evlat, o 1500’lü yıllardı! Biz 1724 Lale Devri’ndeyiz. Cami avlusundaki saat odasının adını hatırla ve tekrar dene!',
          },
          {
            label: 'II. Mahmud — Tophane',
            action: null,
            followUp:
              'O henüz çok ilerideki bir devir! Bir ipucu: Meydan çeşmesini yaptıran III. Ahmed devrindeyiz ve zaman ölçen odaya Muvakkithane denir.',
          },
        ],
      };

    case 'sifa_hatun':
      if (!isYasir) {
        return {
          speaker: 'Aktar Şifa Hatun',
          role: 'Baharat & Şifa Dükkanı',
          avatar: '🌿',
          text: 'Hoş geldin tatlı kızım Zeynep! Biliyor musun, Büyük Çeşme’nin yanındaki o kilitli bronz sandığı eski zamanlarda şifalı çiçek sembolleriyle mühürlemişler. İpucunu sana fısıldayayım: Şifre çarkında sembol "LALE", element ise çeşmenin kalbi olan "SU" olacak! Yıl şifresini ise cami avlusundaki yüksek taş kitabeden uzun boylu abin Yasir okuyabilir.',
          choices: [
            {
              label: '🌿 İpucunu not aldım: Sembol LALE, Element SU!',
              action: !q.knowsHerbalClue
                ? {
                    type: 'SET_FLAG',
                    flag: 'knowsHerbalClue',
                    clue: 'Zeynep’in Notu (Aktar Şifa Hatun): Bronz sandık şifresinde Sembol = LALE, Element = SU!',
                  }
                : null,
            },
          ],
        };
      }
      return {
        speaker: 'Aktar Şifa Hatun',
        role: 'Baharat & Şifa Dükkanı',
        avatar: '🌿',
        text: 'Hoş geldin delikanlı! Buradaki şifalı çiçek ve esans şifrelerini kız kardeşin Zeynep’e anlatayım, onun kokulara ve çiçeklere dikkati çok keskin. Zeynep ile uğrayın!',
        choices: [{ label: 'Zeynep’i hemen gönderiyorum Şifa Teyze!', action: null }],
      };

    case 'simitci_yusuf':
      return {
        speaker: 'Simitçi Yusuf',
        role: 'Gezgin Simitçi',
        avatar: '🥨',
        text: 'Taze susamlı simittt! Çıtır çıtır! Mahallede kaybolduysanız unutmayın: M tuşuyla mahalle haritasına bakabilir, TAB tuşuyla kardeşinizle yer değiştirebilir, yan yana gelince B tuşuyla fikir alışverişi yapabilirsiniz!',
        choices: [{ label: 'Hayırlı işler Yusuf Ağabey!', action: null }],
      };

    default:
      return null;
  }
}

export function buildSiblingBrainstorm(q, nearLandmarkId) {
  // 1. Buluşma: Büyük Çeşme'de plan yapma
  if (!q.metAtFountain) {
    if (nearLandmarkId !== 'buyuk_cesme') {
      return {
        speaker: 'Yasir & Zeynep (Fikir Alışverişi)',
        role: 'Kardeşler Yan Yana',
        avatar: '🤝',
        text: 'Yasir: "Zeynep, ikimiz de buradayız ama önce meydanın tam ortasındaki Büyük Çeşme’nin başında buluşup etrafı net görelim!"\nZeynep: "Haklısın abi! Büyük Çeşme’nin yanına gidip orada plan kuralım."',
        choices: [{ label: 'Büyük Çeşme’ye Gidelim!', action: null }],
      };
    }
    if (!q.heardGossip) {
      return {
        speaker: 'Yasir & Zeynep (Fikir Alışverişi)',
        role: 'Büyük Çeşme Buluşması',
        avatar: '🤝',
        text: 'Zeynep: "Abi gerçekten 1700’lü yıllara mı düştük?! Herkesin kıyafeti tarih kitaplarındaki gibi!"\nYasir: "Sakin ol Zeynep, eve dönmenin bir yolunu bulacağız. Önce doğudaki Kahvehane’de oturan amcalarla konuşup mahalledeki söylentileri dinleyelim!"',
        choices: [{ label: 'Kahvehaneye Bakalım!', action: null }],
      };
    }
    return {
      speaker: 'Yasir & Zeynep (Fikir Alışverişi)',
      role: 'Büyük Çeşme Planı',
      avatar: '💡',
      text: 'Yasir: "Zeynep, kahvehanede Kestaneci İdris Amca’da gizli bir harita olduğu konuşuluyor! Ama şerbetçi bilmecesi filan varmış."\nZeynep: "Harika! Çiçekli oya şifreleri varsa ben çarşıdaki hanımlarla konuşurum. Sen de uzun boyunla yüksek yerlere bakarsın abi. Hadi önce Kestaneci İdris Amca’ya gidelim!"',
      choices: [
        {
          label: '🤝 Anlaştık! Görev Başlasın!',
          action: {
            type: 'SET_FLAG',
            flag: 'metAtFountain',
            clue: 'Kardeşler Büyük Çeşme’de buluştu: Kestaneci İdris’ten Define Haritasını alma planı hazır!',
          },
        },
      ],
    };
  }

  // 2. Büyük Buluşma: Bronz Sandık Şifresini Birleştirme!
  if (q.gotUsturlab && q.gotCompass && !q.gotTulipSeal) {
    if (q.readMosqueInscription && q.knowsHerbalClue && !q.brainstormedChest) {
      return {
        speaker: 'Yasir & Zeynep (Büyük Fikir Birliği!)',
        role: 'İpuçları Birleşiyor',
        avatar: '✨',
        text: 'Yasir: "Zeynep! Cami avlusundaki yüksek kitabede ‘1724 — Lale Devri’ yazıyor, yani yıl şifresi 1724!"\nZeynep: "Bende de diğer yarısı var abi! Aktar Şifa Hatun dedi ki sembol LALE, element ise çeşmenin kalbi SU olacak! Demek tam şifre: 1724 • LALE • SU!"\nYasir: "Süpersin Zeynep! Hadi hemen Büyük Çeşme’nin yanındaki Kadim Bronz Sandığı açalım!"',
        choices: [
          {
            label: '🔓 Şifre Çözüldü: 1724 • LALE • SU!',
            action: {
              type: 'SET_FLAG',
              flag: 'brainstormedChest',
              clue: 'Birleşik Sandık Şifresi: Yıl = 1724, Sembol = LALE, Element = SU!',
            },
          },
        ],
      };
    }
    return {
      speaker: 'Yasir & Zeynep (Fikir Alışverişi)',
      role: 'Son Parça Planı',
      avatar: '💡',
      text: !q.readMosqueInscription
        ? 'Zeynep: "Abi, Büyük Çeşme sandığının yıl şifresi Cami avlusundaki yüksek taş kitabedeymiş! Ben yetişemiyorum, sen gidip okuyabilir misin?"'
        : 'Yasir: "Zeynep, Cami kitabesinden 1724 yılını okudum! Ama çiçek ve element şifresini Aktar Şifa Hatun sadece sana fısıldıyormuş, çarşıya uğrayıp gel!"',
      choices: [{ label: 'Hemen halledelim!', action: null }],
    };
  }

  // 3. Final Buluşması
  if (q.gotUsturlab && q.gotCompass && q.gotTulipSeal && !q.portalActivated) {
    return {
      speaker: 'Yasir & Zeynep (Fikir Alışverişi)',
      role: 'Üç Yadigar Tamam!',
      avatar: '🌀',
      text: 'Yasir: "Usturlab Çarkı, Zaman Pusulası ve Lale Mührü... Üçü de elimizde!"\nZeynep: "Hadi ikimiz birden güneydeki selvi korusunun arkasındaki Gizli Zaman Geçidi’ne gidip kapıyı açalım ve evimize dönelim!"',
      choices: [{ label: '🌀 Zaman Geçidine Koşalım!', action: null }],
    };
  }

  // Genel dinamik ipucu sohbeti
  const obj = getActiveObjective(q);
  return {
    speaker: 'Yasir & Zeynep (Fikir Alışverişi)',
    role: 'Kardeş Sohbeti',
    avatar: '💬',
    text: `Yasir: "Şu an sıradaki hedefimiz: ${obj.title}."\nZeynep: "${obj.detail}"`,
    choices: [{ label: 'Harika, devam edelim!', action: null }],
  };
}
