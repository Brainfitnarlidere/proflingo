/* ============================================================
   Prof Lingo — Italiano (Italian) Curriculum
   İngilizce 60 bölümün (js/content.js) birebir İtalyanca karşılığı: aynı bölüm numaraları,
   aynı anahtarlar, aynı görseller ve oyun ayarları; sadece okunan/yazılan metinler İtalyanca.
   Tekrar bölümleri (7, 14, 21, 28, 35, 42, 49-56) İngilizcedeki gibi kaynak bölümlerden
   toplanır, metinleri buradaki İtalyanca karşılıklardan gelir.
   Bu dosya content.js'ten SONRA yüklenmeli (index.html'de defer).
   ============================================================ */
(function () {
  'use strict';

  // Öğe metinleri: 'kelime' | ['kelime', 'cümle'] | ['kelime', 'cümle', [seçenekler]]
  // Cümle verilmezse ve İngilizcede cümle kelimeyle aynıysa (tekrar bölümleri) cümle = kelime.
  const METIN = {
    1: { red: 'Rosso', blue: 'Blu', green: 'Verde', yellow: 'Giallo', orange: 'Arancione', purple: 'Viola',
      pink: 'Rosa', black: 'Nero', white: 'Bianco', brown: 'Marrone' },
    2: { one: 'Uno', two: 'Due', three: 'Tre', four: 'Quattro', five: 'Cinque', six: 'Sei', seven: 'Sette',
      eight: 'Otto', nine: 'Nove', ten: 'Dieci' },
    3: { apple: 'Mela', banana: 'Banana', orange: 'Arancia', strawberry: 'Fragola', grapes: 'Uva',
      watermelon: 'Anguria', lemon: 'Limone', cherry: 'Ciliegia', pineapple: 'Ananas', carrot: 'Carota' },
    4: { cat: 'Gatto', dog: 'Cane', bird: 'Uccello', fish: 'Pesce', rabbit: 'Coniglio', mouse: 'Topo',
      turtle: 'Tartaruga', horse: 'Cavallo', cow: 'Mucca', pig: 'Maiale' },
    5: { shirt: 'Camicia', pants: 'Pantaloni', shoes: 'Scarpe', hat: 'Cappello', dress: 'Vestito', socks: 'Calzini',
      jacket: 'Giacca', skirt: 'Gonna', scarf: 'Sciarpa', gloves: 'Guanti' },
    6: { head: 'Testa', hand: 'Mano', eye: 'Occhio', ear: 'Orecchio', nose: 'Naso', mouth: 'Bocca', leg: 'Gamba',
      foot: 'Piede', arm: 'Braccio', finger: 'Dito' },
    8: { bread: 'Pane', water: 'Acqua', pizza: 'Pizza', milk: 'Latte', cheese: 'Formaggio', egg: 'Uovo',
      meat: 'Carne', soup: 'Zuppa', rice: 'Riso', salad: 'Insalata' },
    9: { mother: 'Mamma', father: 'Papà', brother: 'Fratello', sister: 'Sorella', grandmother: 'Nonna',
      grandfather: 'Nonno', baby: 'Bebè' },
    10: { bed: 'Letto', table: 'Tavolo', chair: 'Sedia', wardrobe: 'Armadio', door: 'Porta', window: 'Finestra',
      clock: 'Orologio', lamp: 'Lampada', mirror: 'Specchio', sofa: 'Divano' },
    11: { car: 'Macchina', bus: 'Autobus', train: 'Treno', airplane: 'Aereo', bicycle: 'Bicicletta', boat: 'Barca',
      motorcycle: 'Moto', truck: 'Camion', helicopter: 'Elicottero', scooter: 'Monopattino' },
    12: { school: 'Scuola', park: 'Parco', hospital: 'Ospedale', market: 'Mercato', house: 'Casa',
      restaurant: 'Ristorante', library: 'Biblioteca', beach: 'Spiaggia', bank: 'Banca', museum: 'Museo' },
    13: { doctor: 'Medico', teacher: 'Insegnante', police: 'Poliziotto', farmer: 'Contadino', firefighter: 'Pompiere',
      cook: 'Cuoco', driver: 'Autista', artist: 'Artista', student: 'Studente', pilot: 'Pilota' },
    15: {
      hungry: 'Ho fame', doctor_visit: 'Vado dal medico', go_school: 'Vado a scuola', drive_car: 'Guido la macchina',
      my_mother: 'Questa è la mia mamma', apple_red: 'La mela è rossa', cat_item: 'Questo è un gatto',
      teacher_item: 'Sono un insegnante', eat_bread: 'Mangio il pane', bus_blue: 'L\'autobus è giallo',
      dog_sleep: 'Il cane dorme', eat_apple: 'Mangio una mela', drink_water: 'Bevo l\'acqua',
      big_house: 'La casa è grande', red_shirt: 'Porto una camicia rossa', father_work: 'Il mio papà è al lavoro',
      see_bird: 'Vedo un uccello', blue_eyes: 'Gli occhi sono blu', ride_bicycle: 'Vado in bicicletta',
      good_student: 'Lui è un bravo studente', hat_yellow21: 'Il cappello è giallo',
      socks_white21: 'I calzini sono bianchi', jacket_brown21: 'La giacca è marrone',
      shoes_blue21: 'Le scarpe sono blu', scarf_pink21: 'La sciarpa è rosa', banana_yellow21: 'La banana è gialla',
      grapes_purple21: 'L\'uva è viola', lemon_green21: 'Il limone è verde'
    },
    16: {
      bus_trip: 'Sono sull\'autobus', family_car: 'Mamma e papà sono in macchina',
      go_hospital: 'Andiamo all\'ospedale', grand_meal: 'Il nonno e la nonna mangiano il pane',
      driver_market: 'L\'autista è al mercato', baby_water: 'Il bebè beve l\'acqua'
    },
    17: {
      eat_bread17: ['Mangio il pane', 'Mangio il [pane]', ['pane', 'riso', 'formaggio']],
      drink_water17: ['Bevo l\'acqua', 'Bevo [l\'acqua]', ['l\'acqua', 'il latte', 'la zuppa']],
      red_car17: ['La macchina è verde', 'La macchina è [verde]', ['verde', 'rossa', 'blu']],
      bus_school17: ['Andiamo a scuola in autobus', 'Andiamo [a scuola] in autobus', ['a scuola', 'al parco', 'al mercato']],
      father_market17: ['Il papà va al mercato', 'Il papà va [al mercato]', ['al mercato', 'all\'ospedale', 'al parco']],
      mother_kitchen17: ['La mamma cucina il riso', 'La mamma cucina [il riso]', ['il riso', 'il pane', 'la zuppa']],
      blue_shirt17: ['La camicia è blu', 'La camicia è [blu]', ['blu', 'rossa', 'gialla']],
      doctor_hospital17: ['Il medico è all\'ospedale', 'Il medico è [all\'ospedale]', ['all\'ospedale', 'a scuola', 'al mercato']],
      children_park17: ['I bambini giocano al parco', 'I bambini giocano [al parco]', ['al parco', 'a casa', 'a scuola']],
      baby_milk17: ['Il bebè beve il latte', 'Il bebè beve [il latte]', ['il latte', 'l\'acqua', 'il succo']]
    },
    18: {
      cat_apple: 'Il gatto mangia una mela rossa', bird_tree: 'Un uccello verde è su un albero',
      rabbit_carrot: 'Il coniglio mangia una carota', yellow_bus: 'Vedo un autobus giallo',
      dog_hat: 'Il cane è seduto e sorride', two_fish: 'Vedo un pesce', fish_swim: 'Il pesce nuota veloce',
      cat_sleep: 'Il gatto dorme', dog_run: 'Il cane corre veloce', bird_fly: 'L\'uccello vola in alto',
      cat_jump: 'Il gatto salta in alto', dog_happy: 'Il cane è felice', bird_blue: 'L\'uccello è blu'
    },
    19: {
      mother_kitchen: 'La mamma è in cucina', father_car: 'Il papà guida una macchina blu',
      grandma_park: 'La nonna cammina nel parco', brother_school: 'Mio fratello va a scuola',
      sister_milk: 'Mia sorella beve il latte', family_home: 'Siamo a casa', mother_read: 'La mamma legge un libro',
      father_cooks: 'Il papà prepara la cena', sister_smiles: 'Mia sorella sorride felice',
      baby_happy: 'Il bebè è felice', grandpa_reads: 'Il nonno legge un libro',
      family_park: 'La famiglia gioca al parco'
    },
    20: {
      open_door20: 'La porta è aperta', sit_chair20: 'Siediti sulla sedia', lamp_bright20: 'La lampada è luminosa',
      window_open20: 'La finestra è aperta', sofa_soft20: 'Il divano è morbido', mirror_clean20: 'Lo specchio è pulito',
      eat_table20: 'Il tavolo è grande', sleep_bed20: 'Dormo nel letto'
    },
    // İtalyancada iyelik sahibine değil nesneye göre çekimlenir (his/her = suo); bu yüzden nesneyle birlikte.
    22: {
      pron_he: 'lui', pron_she: 'lei', pron_it: 'esso', pron_they: 'loro', pron_we: 'noi', pron_you: 'tu', pron_i: 'io',
      poss_his: 'il suo libro', poss_her: 'il suo cappello', poss_its: 'il suo gomitolo', poss_their: 'il loro cane',
      poss_my: 'il mio telefono', poss_your: 'la tua chitarra', poss_babys: 'il sonaglio del bebè',
      poss_boys: 'la macchina del ragazzo', poss_girls: 'il regalo della ragazza'
    },
    23: {
      s_i_happy: 'Io sono felice', s_you_friend: 'Tu sei mio amico', s_he_boy: 'Lui è un ragazzo',
      s_she_girl: 'Lei è una ragazza', s_it_cat: 'È un gatto', s_we_family: 'Noi siamo una famiglia',
      s_they_playing: 'Loro giocano'
    },
    24: {
      s_my_apple: 'La mia mela è rossa', s_your_guitar: 'La tua chitarra suona forte', s_his_book: 'Il suo libro è blu',
      s_her_hat: 'Il suo cappello è elegante', s_its_ball: 'La sua palla è colorata',
      s_their_dog: 'Il loro cane è simpatico', s_babys_rattle: 'Il sonaglio del bebè è colorato'
    },
    25: {
      bus_stop: 'L\'autobus si ferma qui', car_fast: 'La macchina va veloce', bicycle_ride: 'Vado con la mia bicicletta',
      train_long: 'Il treno è lungo', airplane_high: 'L\'aereo vola in alto', boat_water: 'La barca è sull\'acqua',
      truck_big: 'Il camion è grande', scooter_small: 'Il monopattino è piccolo'
    },
    // "It" İtalyancada genelde söylenmez: "It runs" = "Corre".
    26: {
      v_i_eat: 'Io mangio', v_she_walks: 'Lei cammina', v_they_watch: 'Loro guardano', v_it_runs: 'Corre',
      v_we_drink: 'Noi beviamo', v_you_sleep: 'Tu dormi', v_it_jumps: 'Salta', v_i_speak: 'Io parlo',
      v_she_reads: 'Lei legge', v_they_sing: 'Loro cantano', v_he_writes: 'Lui scrive', v_we_listen: 'Noi ascoltiamo',
      v_you_sit: 'Tu ti siedi', v_it_flies: 'Vola', v_i_stand: 'Io sto in piedi', v_she_smiles: 'Lei sorride',
      v_they_laugh: 'Loro ridono', v_he_plays: 'Lui gioca', v_we_cook: 'Noi cuciniamo', v_you_wash: 'Tu lavi'
    },
    27: {
      v_i_work: 'Io lavoro', v_she_cleans: 'Lei pulisce', v_they_travel: 'Loro viaggiano', v_he_drives: 'Lui guida',
      v_we_swim: 'Noi nuotiamo', v_you_dance: 'Tu balli', v_it_crawls: 'Striscia', v_i_think: 'Io penso',
      v_she_draws: 'Lei disegna', v_they_shout: 'Loro gridano', v_he_cries: 'Lui piange', v_we_wait: 'Noi aspettiamo',
      v_you_buy: 'Tu compri', v_it_grows: 'Cresce', v_i_help: 'Io aiuto', v_he_carries: 'Lui porta',
      v_they_are_happy: 'Loro sono felici', v_he_opens: 'Lui apre', v_we_close: 'Noi chiudiamo', v_you_jump: 'Tu salti'
    },
    29: {
      hello: 'Ciao!', hi: 'Salve!', how_are_you: 'Come stai?', whats_up: 'Come va?', im_fine: 'Sto bene.',
      fine: 'Bene.', great: 'Benissimo!', im_good_and_you: 'Sto bene, e tu?',
      im_good_how_about_you: 'Sto bene, grazie. E tu come stai?'
    },
    30: { eleven: 'Undici', twelve: 'Dodici', thirteen: 'Tredici', fourteen: 'Quattordici', fifteen: 'Quindici',
      sixteen: 'Sedici', seventeen: 'Diciassette', eighteen: 'Diciotto', nineteen: 'Diciannove', twenty: 'Venti' },
    31: { twenty: 'Venti', thirty: 'Trenta', forty: 'Quaranta', fifty: 'Cinquanta', sixty: 'Sessanta',
      seventy: 'Settanta', eighty: 'Ottanta', ninety: 'Novanta', hundred: 'Cento', thousand: 'Mille' },
    32: { where_from: 'Di dove sei?', im_from_turkey: 'Vengo dalla Turchia.', how_old: 'Quanti anni hai?',
      im_thirty: 'Ho trent\'anni.' },
    33: {
      where_is_father: ['Dov\'è il tuo papà?', 'Il mio papà è al lavoro.'],
      where_is_he: ['Di dov\'è lui?', 'Lui viene dall\'Italia.'],
      what_is_his_name: ['Come si chiama lui?', 'Si chiama Leo.'],
      how_old_is_he: ['Quanti anni ha lui?', 'Ha dieci anni.'],
      where_is_she: ['Di dov\'è lei?', 'Lei viene dalla Spagna.'],
      what_is_her_name: ['Come si chiama lei?', 'Si chiama Mia.'],
      is_he_doctor: ['Lui è medico?', 'Sì, è medico.'],
      is_she_teacher: ['Lei è insegnante?', 'No, è una studentessa.']
    },
    34: {
      what_is_this: ['Che cos\'è questo?', 'Questo è uno smartphone.'],
      what_is_that: ['Che cos\'è quella?', 'Quella è una macchina blu.'],
      whose_bag: ['Di chi è questa borsa?', 'Questa è la mia borsa.'],
      whose_cat: ['Di chi è questo gatto?', 'Questo è il suo gatto.'],
      are_they_happy: ['Sono felici?', 'Sì, sono felici.'],
      is_it_big: ['È grande?', 'No, è piccolo.'],
      are_you_hungry: ['Hai fame?', 'Sì, ho fame.'],
      who_is_he: ['Chi è lui?', 'È mio fratello.']
    },
    36: {
      adj_big: ['Grande', 'L\'elefante è grande.'], adj_small: ['Piccolo', 'Il topo è piccolo.'],
      adj_good: ['Buono', 'Questo è buono.'], adj_bad: ['Cattivo', 'Questo è cattivo.'],
      adj_happy: ['Felice', 'Sono felice.'], adj_sad: ['Triste', 'Sono triste.'],
      adj_fast: ['Veloce', 'Questa macchina è veloce.'], adj_slow: ['Lento', 'Questa tartaruga è lenta.']
    },
    37: {
      adj_hot: ['Caldo', 'Il sole è caldo.'], adj_cold: ['Freddo', 'Il ghiaccio è freddo.'],
      adj_old: ['Vecchio', 'Lui è vecchio.'], adj_young: ['Giovane', 'Lei è giovane.'],
      adj_beautiful: ['Bello', 'Il fiore è bello.'], adj_ugly: ['Brutto', 'Il mostro è brutto.'],
      adj_cheap: ['Economico', 'È economico.'], adj_expensive: ['Costoso', 'È costoso.']
    },
    38: {
      day_mon: ['Lunedì', 'Oggi è lunedì.'], day_tue: ['Martedì', 'Oggi è martedì.'],
      day_wed: ['Mercoledì', 'Oggi è mercoledì.'], day_thu: ['Giovedì', 'Oggi è giovedì.'],
      day_fri: ['Venerdì', 'Oggi è venerdì.'], day_sat: ['Sabato', 'Oggi è sabato.'],
      day_sun: ['Domenica', 'Oggi è domenica.']
    },
    39: {
      mon_jan: ['Gennaio', 'Siamo a gennaio.'], mon_feb: ['Febbraio', 'Siamo a febbraio.'],
      mon_mar: ['Marzo', 'Siamo a marzo.'], mon_apr: ['Aprile', 'Siamo ad aprile.'],
      mon_may: ['Maggio', 'Siamo a maggio.'], mon_jun: ['Giugno', 'Siamo a giugno.'],
      mon_jul: ['Luglio', 'Siamo a luglio.'], mon_aug: ['Agosto', 'Siamo ad agosto.'],
      mon_sep: ['Settembre', 'Siamo a settembre.'], mon_oct: ['Ottobre', 'Siamo a ottobre.'],
      mon_nov: ['Novembre', 'Siamo a novembre.'], mon_dec: ['Dicembre', 'Siamo a dicembre.']
    },
    40: {
      qa_is_it_big: ['È grande?', 'Sì, è molto grande.'],
      qa_how_is_it: ['Che tempo fa?', 'Fa molto caldo.'],
      qa_is_he_happy: ['Lui è felice?', 'No, è triste.'],
      qa_is_it_cheap: ['È economico?', 'No, è costoso.'],
      qa_is_she_young: ['Lei è giovane?', 'Sì, è giovane.']
    },
    41: {
      qa_what_day: ['Che giorno è oggi?', 'Oggi è venerdì.'],
      qa_what_month: ['In che mese siamo?', 'Siamo a ottobre.'],
      qa_when_birthday: ['Quando è il tuo compleanno?', 'Il mio compleanno è a giugno.'],
      qa_is_it_mon: ['Oggi è lunedì?', 'No, oggi è martedì.'],
      qa_is_it_jan: ['Siamo a gennaio?', 'No, siamo a febbraio.']
    },
    43: {
      act_run: ['Correre', 'Corro veloce.'], act_jump: ['Saltare', 'Lui salta in alto.'],
      act_eat: ['Mangiare', 'Mangio una mela.'], act_drink: ['Bere', 'Lei beve l\'acqua.'],
      act_sleep: ['Dormire', 'Il bebè dorme.'], act_walk: ['Camminare', 'Camminiamo nel parco.'],
      act_read: ['Leggere', 'Leggo un libro.'], act_write: ['Scrivere', 'Scrivi il tuo nome.']
    },
    44: {
      prep_in: ['Dentro', 'Il gatto è nella scatola.'], prep_on: ['Sopra', 'Il libro è sul tavolo.'],
      prep_under: ['Sotto', 'La palla è sotto la sedia.'], prep_next_to: ['Accanto', 'Il cane è accanto all\'albero.'],
      prep_between: ['Tra', 'La ragazza è tra le scatole.'], prep_behind: ['Dietro', 'Lui è dietro la porta.']
    },
    45: {
      weath_rainy: ['Piovoso', 'Oggi piove.'], weath_sunny: ['Soleggiato', 'C\'è il sole e fa caldo.'],
      weath_snowy: ['Nevoso', 'Nevica e fa freddo.'], weath_windy: ['Ventoso', 'È una giornata ventosa.'],
      weath_cloudy: ['Nuvoloso', 'Oggi è nuvoloso.'], weath_stormy: ['Tempestoso', 'Stanotte c\'è un temporale.']
    },
    46: {
      emo_angry: ['Arrabbiato', 'Lui è molto arrabbiato.'], emo_tired: ['Stanco', 'Sono molto stanco.'],
      emo_bored: ['Annoiato', 'Lei è annoiata.'], emo_surprised: ['Sorpreso', 'Lui è sorpreso.'],
      emo_scared: ['Spaventato', 'Il ragazzo è spaventato.'], emo_excited: ['Emozionato', 'Siamo emozionati.']
    },
    47: {
      nat_river: ['Fiume', 'Il fiume è lungo.'], nat_mountain: ['Montagna', 'La montagna è alta.'],
      nat_forest: ['Foresta', 'La foresta è verde.'], nat_lake: ['Lago', 'Il lago è bello.'],
      nat_island: ['Isola', 'È una piccola isola.'], nat_sea: ['Mare', 'Il mare è blu.']
    },
    48: {
      qa_cat_box: ['Dov\'è il gatto?', 'Il gatto è nella scatola.'],
      qa_book_table: ['Dov\'è il libro?', 'Il libro è sul tavolo.'],
      qa_weather_sunny: ['Che tempo fa?', 'C\'è il sole e fa caldo.'],
      qa_weather_rainy: ['Nevica?', 'No, oggi piove.'],
      qa_feel_angry: ['Come si sente lui?', 'È arrabbiato e stanco.'],
      qa_feel_bored: ['Sono annoiati?', 'Sì, sono annoiati.'],
      qa_nat_mountain: ['Cos\'è quel posto alto?', 'È una montagna alta.'],
      qa_nat_sea: ['Dove si può nuotare?', 'Si può nuotare nel mare.'],
      qa_act_run: ['Cosa fa lui?', 'Corre nel parco.'],
      qa_act_jump: ['Lei sa saltare?', 'Sì, salta in alto.']
    },
    57: {
      r_soup: ['Zuppa, per favore.', 'Posso avere la zuppa?'],
      r_rice: ['Riso, per favore.', 'Posso avere il riso?'],
      r_pasta: ['Pasta, per favore.', 'Posso avere la pasta?'],
      r_green_beans: ['Fagiolini, per favore.', 'Posso avere i fagiolini?'],
      r_stuffed_peppers: ['Peperoni ripieni, per favore.', 'Posso avere i peperoni ripieni?'],
      r_vegetables: ['Verdure, per favore.', 'Posso avere le verdure?'],
      r_chicken: ['Pollo, per favore.', 'Posso avere il pollo?'],
      r_table: ['Un tavolo, per favore.', 'Un tavolo per due, per favore.'],
      r_menu: ['Il menù, per favore.', 'Posso vedere il menù?'],
      r_excuse_me: ['Scusi!', 'Scusi, cameriere!'],
      r_tasty: ['Buonissimo!', 'È molto buono.'],
      r_bill: ['Il conto, per favore.', 'Posso avere il conto?'],
      r_thank_you: ['Grazie!', 'Grazie mille.']
    },
    58: {
      c_coffee: ['Un caffè, per favore.', 'Posso avere un caffè?'],
      c_tea: ['Un tè, per favore.', 'Posso avere un tè?'],
      c_water: ['Acqua, per favore.', 'Posso avere dell\'acqua?'],
      c_cookie: ['Un biscotto, per favore.', 'Posso avere un biscotto?'],
      c_cake: ['Torta, per favore.', 'Posso avere una fetta di torta?'],
      c_juice: ['Succo d\'arancia, per favore.', 'Posso avere un succo d\'arancia?'],
      c_milk: ['Con latte, per favore.', 'Un caffè con latte, per favore.'],
      c_sugar: ['Senza zucchero, per favore.', 'Un tè senza zucchero, per favore.'],
      c_to_go: ['Da portare via, per favore.', 'Un caffè da portare via, per favore.'],
      c_how_much: ['Quanto costa?', 'Quanto le devo?']
    },
    59: {
      h_kitchen: ['Cucina', 'Questa è la cucina.'], h_bathroom: ['Bagno', 'Questo è il bagno.'],
      h_toilet: ['Gabinetto', 'Questo è il gabinetto.'], h_bedroom: ['Camera da letto', 'Questa è la mia camera da letto.'],
      h_living_room: ['Soggiorno', 'Questo è il soggiorno.'], h_dining_room: ['Sala da pranzo', 'Questa è la sala da pranzo.'],
      h_garden: ['Giardino', 'Questo è il nostro giardino.'], h_balcony: ['Balcone', 'Questo è il balcone.'],
      h_garage: ['Garage', 'La macchina è in garage.']
    },
    60: {
      e_toilet: 'Devo andare in bagno.', e_sleep: 'Dormo nella mia camera.', e_sit: 'Ci sediamo in soggiorno.',
      e_eat: 'Mangiamo in cucina.', e_cook: 'Mia mamma cucina in cucina.', e_shower: 'Faccio la doccia in bagno.',
      e_tv: 'Guardiamo la TV in soggiorno.', e_garden: 'I bambini giocano in giardino.', e_where: 'Dov\'è il bagno?'
    }
  };

  // Soru ve konuşma talimatları (wordPrompts / speakPrompts) ve grup geçişlerindeki "sıradaki" yazıları.
  // Listede olmayan (Türkçe) yazılar olduğu gibi kalır.
  const YAZI = {
    'Which color is this?': 'Che colore è?', 'Choose the color': 'Scegli il colore', 'What do you see?': 'Cosa vedi?',
    'Say the color': 'Di\' il colore', 'Say it clearly': 'Dillo chiaramente', 'Which number is this?': 'Che numero è?',
    'Choose the number': 'Scegli il numero', 'Can you count?': 'Sai contare?', 'Say the number': 'Di\' il numero',
    'Which item is this?': 'Che cos\'è?', 'Select the fruit': 'Scegli la frutta', 'Say the item': 'Di\' la parola',
    'Which animal is this?': 'Che animale è?', 'Select the animal': 'Scegli l\'animale', 'Say the animal': 'Di\' l\'animale',
    'Which clothing item is this?': 'Che vestito è?', 'Select the clothing': 'Scegli il vestito',
    'Which body part is this?': 'Che parte del corpo è?', 'Select the body part': 'Scegli la parte del corpo',
    'What is this?': 'Che cos\'è questo?', 'Say the body part': 'Di\' la parte del corpo',
    'Which one is correctly named?': 'Qual è il nome giusto?', 'Identify the Phase 1 item': 'Riconosci la parola',
    'Identify the Phase 2 item': 'Riconosci la parola', 'Identify the Phase 3 item': 'Riconosci la frase',
    'Select the word': 'Scegli la parola', 'Pronounce this word': 'Pronuncia questa parola',
    'Which sentence matches?': 'Quale frase va bene?', 'Choose the food': 'Scegli il cibo', 'Read the word': 'Leggi la parola',
    'Who is this?': 'Chi è?', 'Identify the person': 'Chi è questa persona?', 'Select the family member': 'Scegli il familiare',
    'Say the family member': 'Di\' il familiare', 'Which item matches?': 'Quale oggetto va bene?',
    'Select the object': 'Scegli l\'oggetto', 'Which vehicle is this?': 'Che veicolo è?',
    'Select the transport': 'Scegli il mezzo di trasporto', 'Say the vehicle': 'Di\' il veicolo',
    'Which place is this?': 'Che posto è?', 'Identify the location': 'Riconosci il luogo', 'Where are we?': 'Dove siamo?',
    'Say the place': 'Di\' il luogo', 'Which job is this?': 'Che lavoro è?', 'Identify the worker': 'Chi è questo lavoratore?',
    'Choose the occupation': 'Scegli il mestiere', 'Say the occupation': 'Di\' il mestiere',
    'Choose the action': 'Scegli l\'azione', 'What are they doing?': 'Cosa fanno?', 'Read the sentence': 'Leggi la frase',
    'Listen first, then repeat': 'Prima ascolta, poi ripeti',
    'I will say it slowly—repeat after me': 'Lo dico piano, ripeti dopo di me',
    'Listen carefully and repeat': 'Ascolta bene e ripeti', 'Repeat after me': 'Ripeti dopo di me',
    'Say the sentence': 'Di\' la frase', 'Fill in the blank': 'Completa lo spazio', 'What belongs here?': 'Cosa va qui?',
    'Complete the sentence': 'Completa la frase', 'Read the full sentence': 'Leggi tutta la frase',
    'Say it out loud': 'Dillo ad alta voce', 'Listen and repeat': 'Ascolta e ripeti', 'Say it slowly': 'Dillo piano',
    'Repeat this sentence': 'Ripeti questa frase', 'Select the correct sentence': 'Scegli la frase giusta',
    'Pick the correct word': 'Scegli la parola giusta', 'Select the pronoun': 'Scegli il pronome',
    'Say the word': 'Di\' la parola', 'Choose the possessive': 'Scegli il possessivo',
    'Practice ownership': 'Esercitati con i possessivi', 'Speak the dialogue': 'Di\' il dialogo',
    'Say it naturally': 'Dillo in modo naturale', 'Select the number': 'Scegli il numero',
    'Pronounce the number': 'Pronuncia il numero', 'Answer the question': 'Rispondi alla domanda',
    'Choose the dialogue': 'Scegli il dialogo', 'Give an answer': 'Rispondi', 'Look at the image': 'Guarda l\'immagine',
    'Match Q&A': 'Abbina domande e risposte', 'Ask the question': 'Fai la domanda', 'Give the answer': 'Dai la risposta',
    'Which is the correct answer?': 'Qual è la risposta giusta?', 'Complete the matching': 'Completa gli abbinamenti',
    'Natural speech': 'Parla in modo naturale', 'Ask and answer': 'Chiedi e rispondi', 'Review time!': 'Ora di ripasso!',
    'Pick the correct one': 'Scegli quello giusto', 'Say it loud!': 'Dillo forte!',
    'Practice makes perfect': 'La pratica rende perfetti', 'Describe it': 'Descrivilo',
    'Select the correct adjective': 'Scegli l\'aggettivo giusto', 'Select the day': 'Scegli il giorno',
    'What day is it?': 'Che giorno è?', 'Say the day': 'Di\' il giorno', 'Select the month': 'Scegli il mese',
    'Which month?': 'Quale mese?', 'Say the month': 'Di\' il mese', 'Can you name it?': 'Sai come si chiama?',
    'Find the correct answer': 'Trova la risposta giusta', 'Comprehensive matching section': 'Abbina tutto',
    'Practice QA': 'Domande e risposte', 'Phase 6 Summary': 'Ripasso fase 6', 'Grand Review': 'Grande ripasso',
    'Action Time!': 'Azione!', 'Say the action': 'Di\' l\'azione', 'Where is it?': 'Dov\'è?',
    'Choose the position': 'Scegli la posizione', 'Say the position': 'Di\' la posizione',
    'Select the weather': 'Scegli il tempo', 'Say the weather': 'Di\' che tempo fa', 'How do they feel?': 'Come si sentono?',
    'Choose the emotion': 'Scegli l\'emozione', 'Say the emotion': 'Di\' l\'emozione',
    'Choose the nature element': 'Scegli l\'elemento della natura', 'Answer the questions': 'Rispondi alle domande',
    'Practice Q&A': 'Domande e risposte', 'Answer out loud': 'Rispondi ad alta voce',
    'Phase 7 Mixed Review': 'Ripasso misto fase 7', 'Practice Phase 7 words': 'Ripassa le parole della fase 7',
    'Choose the right one': 'Scegli quello giusto', 'Which one is this?': 'Qual è?', 'What do you say?': 'Cosa dici?',
    'What do you want?': 'Cosa vuoi?', 'Say it to the waiter': 'Dillo al cameriere', 'Say it at the café': 'Dillo al bar',
    'Which room is this?': 'Che stanza è?', 'Choose the room': 'Scegli la stanza', 'Say the room': 'Di\' la stanza',
    'Choose the sentence': 'Scegli la frase',
    // grup geçişi "sıradaki"
    'Orange, Purple, Pink': 'Arancione, Viola, Rosa', 'Black, White, Brown': 'Nero, Bianco, Marrone',
    'Last 3 sentences': 'Ultime 3 frasi', 'Final set': 'Ultimo gruppo', 'Next round': 'Prossimo giro',
    'Well done!': 'Bravo!', 'More home lines': 'Altre frasi di casa', 'Next set': 'Prossimo gruppo', 'Finish': 'Fine',
    'Second set': 'Secondo gruppo', 'Set 2': 'Gruppo 2', 'Set 3': 'Gruppo 3'
  };

  // Bölüm listesi (ana sayfa): İngilizce adlar İtalyanca, Türkçe adlar aynı; kelime örnekleri İtalyanca.
  const LISTE = {
    1: ['Colori', 'Rosso, Blu, Verde + 7'], 2: ['Numeri', '1–10'], 3: ['Frutta e verdura', 'Mela, Banana + 8'],
    4: ['Animali', 'Gatto, Cane + 8'], 5: ['Abbigliamento', 'Camicia, Cappello + 8'], 6: ['Il corpo', 'Testa, Mano + 8'],
    7: ['Grande ripasso'], 8: ['Cibo e bevande', 'Pane, Acqua, Pizza + 7'], 9: ['Famiglia', 'Mamma, Papà + 5'],
    10: ['Oggetti di casa', 'Letto, Sedia + 8'], 11: ['Veicoli', 'Macchina, Autobus + 8'],
    12: ['Luoghi', 'Scuola, Parco + 8'], 13: ['Mestieri', 'Medico, Insegnante + 8'], 14: ['Grande ripasso 2'],
    15: ['Frasi di base'], 16: ['Ripeti dopo di me'], 17: ['Costruisci la frase', 'Kolay cümlelerde ilk kelimeler'],
    18: ['Animali in azione', 'Hayvanlarla basit cümleler'], 19: ['Vita in famiglia', 'Evde günlük hayat'],
    20: ['Cose di casa', 'Evle ilgili basit cümleler'], 21: ['Grande ripasso 3'],
    22: ['Pronomi e possessivi', 'lui, lei, esso, il suo, il loro...'], 23: ['Pronomi', 'io, tu, lui, lei, noi, loro'],
    24: ['Possessivi', 'mio, tuo, suo, loro...'], 25: ['Parliamo di trasporti', 'Taşıtlarla tekrar cümleleri'],
    26: ['Verbi quotidiani 1', 'Io mangio, Lei cammina...'], 27: ['Verbi quotidiani 2', 'Io lavoro, Lei pulisce...'],
    33: [null, 'Di dov\'è lui? Come si chiama? + 6'], 34: [null, 'Di chi è questa borsa? Sono felici? + 6'],
    36: [null, 'Grande, Piccolo, Buono, Cattivo...'], 37: [null, 'Caldo, Freddo, Vecchio, Giovane...'],
    42: ['Grande ripasso 4'], 43: [null, 'Correre, Saltare, Mangiare, Dormire...'],
    44: [null, 'Dentro, Sopra, Sotto, Accanto...'], 45: [null, 'Piovoso, Soleggiato, Nevoso...'],
    46: [null, 'Arrabbiato, Stanco, Annoiato...'], 47: [null, 'Fiume, Montagna, Foresta...'],
    57: [null, 'Zuppa, riso, pasta, per favore + menü ve hesap'], 58: [null, 'Caffè, tè, biscotto, torta, acqua...'],
    59: [null, 'Cucina, Bagno, Camera da letto + 6'], 60: [null, 'Dormo nella mia camera, Mangiamo in cucina...']
  };

  const EN = window.CHAPTER_DATA;          // bu dosya yüklenirken hâlâ İngilizce veri
  const EN_LISTE = window.CHAPTERS;
  const eksik = [];                         // çevirisi bulunmayanlar (tools/validate_data.js ve testler okur)
  const yazi = s => (typeof s === 'string' && Object.prototype.hasOwnProperty.call(YAZI, s)) ? YAZI[s] : s;

  function ogeCevir(id, key, en) {
    const t = (METIN[id] || {})[key];
    if (t === undefined) { eksik.push(id + '.' + key); return { ...en }; }
    const [word, sentence, options] = Array.isArray(t) ? t : [t];
    const d = { ...en, word };
    if (en.sentence !== undefined) {
      if (sentence !== undefined) d.sentence = sentence;
      else if (en.sentence === en.word) d.sentence = word;
      else { eksik.push(id + '.' + key + '.sentence'); }
    }
    if (en.options !== undefined) {
      if (options) d.options = options; else eksik.push(id + '.' + key + '.options');
    }
    return d;
  }

  // İngilizce tekrar bölümünün öğelerini İngilizce veriyle hesaplar (getter'lar window.CHAPTER_DATA'yı okur).
  function ingilizceTekrarOgeleri(id) {
    const once = window.CHAPTER_DATA;
    window.CHAPTER_DATA = EN;
    try { return EN[id].allReviewItems; } finally { window.CHAPTER_DATA = once; }
  }

  const tekrarOnbellek = {};
  function tekrarOgeleri(id) {
    if (tekrarOnbellek[id]) return tekrarOnbellek[id];
    const karisik = !!EN[id].karisikTekrar;
    const out = {};
    for (const [k, en] of Object.entries(ingilizceTekrarOgeleri(id))) {
      const kaynak = IT[en.sourceChapter];
      const src = kaynak && kaynak.items && kaynak.items[en.originalKey || k];
      if (!src) { out[k] = { ...en }; eksik.push(id + '.' + k); continue; }
      const d = { ...en, word: src.word };
      if (karisik) {
        // Karışık tekrar: soru-cevap bölümlerinde cevap cümlesi, diğerlerinde kelime (content.js ile aynı kural)
        d.word = d.sentence = kaynak.isQAMode ? src.sentence : src.word;
      } else {
        if (en.sentence !== undefined) d.sentence = src.sentence !== undefined ? src.sentence : src.word;
        if (en.options !== undefined && src.options) d.options = src.options;
      }
      out[k] = d;
    }
    return (tekrarOnbellek[id] = out);
  }

  const IT = {};
  for (const [idStr, enCh] of Object.entries(EN)) {
    const id = Number(idStr);
    const ch = {};
    const tanimlar = Object.getOwnPropertyDescriptors(enCh);
    for (const [ad, t] of Object.entries(tanimlar)) {
      if (t.get) continue;                  // tekrar bölümlerinin getter'ları aşağıda
      ch[ad] = t.value;
    }
    if (enCh.isReview) {
      Object.defineProperty(ch, 'allReviewItems', { get: () => tekrarOgeleri(id), enumerable: true, configurable: true });
      Object.defineProperty(ch, 'items', { get: () => tekrarOgeleri(id), enumerable: true, configurable: true });
    } else {
      ch.items = {};
      for (const [k, en] of Object.entries(enCh.items || {})) ch.items[k] = ogeCevir(id, k, en);
    }
    if (enCh.wordPrompts) ch.wordPrompts = enCh.wordPrompts.map(yazi);
    if (enCh.speakPrompts) ch.speakPrompts = enCh.speakPrompts.map(yazi);
    if (enCh.transitions) ch.transitions = enCh.transitions.map(t => ({ ...t, next: yazi(t.next) }));
    if (enCh.imgPrompts) {
      ch.imgPrompts = enCh.imgPrompts.map(f => {
        if (typeof f !== 'function') return f;
        const cumleli = /\.sentence/.test(String(f));
        return (k, S) => {
          const d = window.CHAPTER_DATA[S.chapterId].items[k];
          return `Trova: "${cumleli ? (d.sentence || d.word) : d.word}"`;
        };
      });
    }
    IT[id] = ch;
  }
  // Aynı kelime iki dilde aynı yazılsa da (Banana, Pizza) kayıt anahtarı dile göre ayrıdır (js/ses-anahtar.js).

  window.CHAPTER_DATA_IT = IT;
  window.CHAPTERS_IT = EN_LISTE.map(c => {
    const [ad, kelimeler] = LISTE[c.id] || [];
    return { ...c, name: ad || c.name, words: kelimeler || c.words };
  });
  window.IT_EKSIK_CEVIRI = eksik;

  // Oyunun ortak (İngilizce) talimatlarının İtalyancası. window.talimat() kullanır (js/game/core.js).
  window.TALIMAT_IT = {
    'Find ': 'Trova ',
    'Find the image': 'Trova l\'immagine',
    'What do you see?': 'Cosa vedi?',
    'Listen closely 🔊': 'Ascolta bene 🔊',
    'Match the pairs!': 'Abbina le coppie!',
    'Match the 9 pairs!': 'Abbina le 9 coppie!',
    'Complete the scene!': 'Completa la scena!',
    'Reaction Game: Click the correctly named visuals!': 'Gioco di reazione: tocca le immagini giuste!',
    'Answer the question': 'Rispondi alla domanda'
  };
})();
