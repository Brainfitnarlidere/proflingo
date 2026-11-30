/* ============================================================
   Prof Lingo — Deutsch (German) Curriculum
   İngilizce 60 bölümün birebir Almanca metinleri. Bölümleri js/ceviri-kur.js kurar
   (aynı görseller ve oyun ayarları). Yükleme sırası: content.js → ceviri-kur.js → bu dosya.
   ============================================================ */
(function () {
  'use strict';

  const METIN = {
    1: { red: 'Rot', blue: 'Blau', green: 'Grün', yellow: 'Gelb', orange: 'Orange', purple: 'Lila', pink: 'Rosa',
      black: 'Schwarz', white: 'Weiß', brown: 'Braun' },
    2: { one: 'Eins', two: 'Zwei', three: 'Drei', four: 'Vier', five: 'Fünf', six: 'Sechs', seven: 'Sieben',
      eight: 'Acht', nine: 'Neun', ten: 'Zehn' },
    3: { apple: 'Apfel', banana: 'Banane', orange: 'Orange', strawberry: 'Erdbeere', grapes: 'Trauben',
      watermelon: 'Wassermelone', lemon: 'Zitrone', cherry: 'Kirsche', pineapple: 'Ananas', carrot: 'Karotte' },
    4: { cat: 'Katze', dog: 'Hund', bird: 'Vogel', fish: 'Fisch', rabbit: 'Kaninchen', mouse: 'Maus',
      turtle: 'Schildkröte', horse: 'Pferd', cow: 'Kuh', pig: 'Schwein' },
    5: { shirt: 'Hemd', pants: 'Hose', shoes: 'Schuhe', hat: 'Hut', dress: 'Kleid', socks: 'Socken', jacket: 'Jacke',
      skirt: 'Rock', scarf: 'Schal', gloves: 'Handschuhe' },
    6: { head: 'Kopf', hand: 'Hand', eye: 'Auge', ear: 'Ohr', nose: 'Nase', mouth: 'Mund', leg: 'Bein', foot: 'Fuß',
      arm: 'Arm', finger: 'Finger' },
    8: { bread: 'Brot', water: 'Wasser', pizza: 'Pizza', milk: 'Milch', cheese: 'Käse', egg: 'Ei', meat: 'Fleisch',
      soup: 'Suppe', rice: 'Reis', salad: 'Salat' },
    9: { mother: 'Mama', father: 'Papa', brother: 'Bruder', sister: 'Schwester', grandmother: 'Oma',
      grandfather: 'Opa', baby: 'Baby' },
    10: { bed: 'Bett', table: 'Tisch', chair: 'Stuhl', wardrobe: 'Schrank', door: 'Tür', window: 'Fenster',
      clock: 'Uhr', lamp: 'Lampe', mirror: 'Spiegel', sofa: 'Sofa' },
    11: { car: 'Auto', bus: 'Bus', train: 'Zug', airplane: 'Flugzeug', bicycle: 'Fahrrad', boat: 'Boot',
      motorcycle: 'Motorrad', truck: 'Lastwagen', helicopter: 'Hubschrauber', scooter: 'Roller' },
    12: { school: 'Schule', park: 'Park', hospital: 'Krankenhaus', market: 'Markt', house: 'Haus',
      restaurant: 'Restaurant', library: 'Bibliothek', beach: 'Strand', bank: 'Bank', museum: 'Museum' },
    13: { doctor: 'Arzt', teacher: 'Lehrer', police: 'Polizist', farmer: 'Bauer', firefighter: 'Feuerwehrmann',
      cook: 'Koch', driver: 'Fahrer', artist: 'Künstler', student: 'Schüler', pilot: 'Pilot' },
    15: {
      hungry: 'Ich habe Hunger', doctor_visit: 'Ich gehe zum Arzt', go_school: 'Ich gehe zur Schule',
      drive_car: 'Ich fahre Auto', my_mother: 'Das ist meine Mama', apple_red: 'Der Apfel ist rot',
      cat_item: 'Das ist eine Katze', teacher_item: 'Ich bin Lehrer', eat_bread: 'Ich esse Brot',
      bus_blue: 'Der Bus ist gelb', dog_sleep: 'Der Hund schläft', eat_apple: 'Ich esse einen Apfel',
      drink_water: 'Ich trinke Wasser', big_house: 'Das Haus ist groß', red_shirt: 'Ich trage ein rotes Hemd',
      father_work: 'Mein Papa ist bei der Arbeit', see_bird: 'Ich sehe einen Vogel', blue_eyes: 'Die Augen sind blau',
      ride_bicycle: 'Ich fahre Fahrrad', good_student: 'Er ist ein guter Schüler', hat_yellow21: 'Der Hut ist gelb',
      socks_white21: 'Die Socken sind weiß', jacket_brown21: 'Die Jacke ist braun',
      shoes_blue21: 'Die Schuhe sind blau', scarf_pink21: 'Der Schal ist rosa', banana_yellow21: 'Die Banane ist gelb',
      grapes_purple21: 'Die Trauben sind lila', lemon_green21: 'Die Zitrone ist grün'
    },
    16: {
      bus_trip: 'Ich bin im Bus', family_car: 'Mama und Papa sind im Auto', go_hospital: 'Wir gehen ins Krankenhaus',
      grand_meal: 'Opa und Oma essen Brot', driver_market: 'Der Fahrer ist auf dem Markt',
      baby_water: 'Das Baby trinkt Wasser'
    },
    17: {
      eat_bread17: ['Ich esse Brot', 'Ich esse [Brot]', ['Brot', 'Reis', 'Käse']],
      drink_water17: ['Ich trinke Wasser', 'Ich trinke [Wasser]', ['Wasser', 'Milch', 'Suppe']],
      red_car17: ['Das Auto ist grün', 'Das Auto ist [grün]', ['grün', 'rot', 'blau']],
      bus_school17: ['Wir fahren mit dem Bus zur Schule', 'Wir fahren mit dem Bus [zur Schule]', ['zur Schule', 'zum Park', 'zum Markt']],
      father_market17: ['Papa geht zum Markt', 'Papa geht [zum Markt]', ['zum Markt', 'zum Krankenhaus', 'zum Park']],
      mother_kitchen17: ['Mama kocht Reis', 'Mama kocht [Reis]', ['Reis', 'Brot', 'Suppe']],
      blue_shirt17: ['Das Hemd ist blau', 'Das Hemd ist [blau]', ['blau', 'rot', 'gelb']],
      doctor_hospital17: ['Der Arzt ist im Krankenhaus', 'Der Arzt ist [im Krankenhaus]', ['im Krankenhaus', 'in der Schule', 'auf dem Markt']],
      children_park17: ['Die Kinder spielen im Park', 'Die Kinder spielen [im Park]', ['im Park', 'im Haus', 'in der Schule']],
      baby_milk17: ['Das Baby trinkt Milch', 'Das Baby trinkt [Milch]', ['Milch', 'Wasser', 'Saft']]
    },
    18: {
      cat_apple: 'Die Katze isst einen roten Apfel', bird_tree: 'Ein grüner Vogel sitzt auf einem Baum',
      rabbit_carrot: 'Das Kaninchen isst eine Karotte', yellow_bus: 'Ich sehe einen gelben Bus',
      dog_hat: 'Der Hund sitzt und lächelt', two_fish: 'Ich sehe einen Fisch', fish_swim: 'Der Fisch schwimmt schnell',
      cat_sleep: 'Die Katze schläft', dog_run: 'Der Hund rennt schnell', bird_fly: 'Der Vogel fliegt hoch',
      cat_jump: 'Die Katze springt hoch', dog_happy: 'Der Hund ist glücklich', bird_blue: 'Der Vogel ist blau'
    },
    19: {
      mother_kitchen: 'Mama ist in der Küche', father_car: 'Papa fährt ein blaues Auto',
      grandma_park: 'Oma geht im Park spazieren', brother_school: 'Mein Bruder geht zur Schule',
      sister_milk: 'Meine Schwester trinkt Milch', family_home: 'Wir sind zu Hause', mother_read: 'Mama liest ein Buch',
      father_cooks: 'Papa kocht das Abendessen', sister_smiles: 'Meine Schwester lächelt fröhlich',
      baby_happy: 'Das Baby ist glücklich', grandpa_reads: 'Opa liest ein Buch', family_park: 'Die Familie spielt im Park'
    },
    20: {
      open_door20: 'Die Tür ist offen', sit_chair20: 'Setz dich auf den Stuhl', lamp_bright20: 'Die Lampe ist hell',
      window_open20: 'Das Fenster ist offen', sofa_soft20: 'Das Sofa ist weich', mirror_clean20: 'Der Spiegel ist sauber',
      eat_table20: 'Der Tisch ist groß', sleep_bed20: 'Ich schlafe im Bett'
    },
    // "she" ve "they" Almancada ikisi de "sie"; çoğul olan ayrılsın diye "(viele)".
    22: {
      pron_he: 'er', pron_she: 'sie', pron_it: 'es', pron_they: 'sie (viele)', pron_we: 'wir', pron_you: 'du', pron_i: 'ich',
      poss_his: 'sein Buch', poss_her: 'ihr Hut', poss_its: 'sein Wollknäuel', poss_their: 'ihr Hund',
      poss_my: 'mein Handy', poss_your: 'deine Gitarre', poss_babys: 'die Rassel des Babys',
      poss_boys: 'das Auto des Jungen', poss_girls: 'das Geschenk des Mädchens'
    },
    23: {
      s_i_happy: 'Ich bin glücklich', s_you_friend: 'Du bist mein Freund', s_he_boy: 'Er ist ein Junge',
      s_she_girl: 'Sie ist ein Mädchen', s_it_cat: 'Es ist eine Katze', s_we_family: 'Wir sind eine Familie',
      s_they_playing: 'Sie spielen'
    },
    24: {
      s_my_apple: 'Mein Apfel ist rot', s_your_guitar: 'Deine Gitarre ist laut', s_his_book: 'Sein Buch ist blau',
      s_her_hat: 'Ihr Hut ist schick', s_its_ball: 'Sein Ball ist bunt', s_their_dog: 'Ihr Hund ist freundlich',
      s_babys_rattle: 'Die Rassel des Babys ist bunt'
    },
    25: {
      bus_stop: 'Der Bus hält hier', car_fast: 'Das Auto fährt schnell', bicycle_ride: 'Ich fahre mit meinem Fahrrad',
      train_long: 'Der Zug ist lang', airplane_high: 'Das Flugzeug fliegt hoch', boat_water: 'Das Boot ist auf dem Wasser',
      truck_big: 'Der Lastwagen ist groß', scooter_small: 'Der Roller ist klein'
    },
    26: {
      v_i_eat: 'Ich esse', v_she_walks: 'Sie geht', v_they_watch: 'Sie schauen', v_it_runs: 'Es rennt',
      v_we_drink: 'Wir trinken', v_you_sleep: 'Du schläfst', v_it_jumps: 'Es springt', v_i_speak: 'Ich spreche',
      v_she_reads: 'Sie liest', v_they_sing: 'Sie singen', v_he_writes: 'Er schreibt', v_we_listen: 'Wir hören zu',
      v_you_sit: 'Du sitzt', v_it_flies: 'Es fliegt', v_i_stand: 'Ich stehe', v_she_smiles: 'Sie lächelt',
      v_they_laugh: 'Sie lachen', v_he_plays: 'Er spielt', v_we_cook: 'Wir kochen', v_you_wash: 'Du wäschst'
    },
    27: {
      v_i_work: 'Ich arbeite', v_she_cleans: 'Sie putzt', v_they_travel: 'Sie reisen', v_he_drives: 'Er fährt',
      v_we_swim: 'Wir schwimmen', v_you_dance: 'Du tanzt', v_it_crawls: 'Es krabbelt', v_i_think: 'Ich denke',
      v_she_draws: 'Sie zeichnet', v_they_shout: 'Sie schreien', v_he_cries: 'Er weint', v_we_wait: 'Wir warten',
      v_you_buy: 'Du kaufst', v_it_grows: 'Es wächst', v_i_help: 'Ich helfe', v_he_carries: 'Er trägt',
      v_they_are_happy: 'Sie sind glücklich', v_he_opens: 'Er öffnet', v_we_close: 'Wir schließen', v_you_jump: 'Du springst'
    },
    29: {
      hello: 'Hallo!', hi: 'Hi!', how_are_you: 'Wie geht es dir?', whats_up: 'Was geht?', im_fine: 'Mir geht es gut.',
      fine: 'Gut.', great: 'Super!', im_good_and_you: 'Mir geht es gut, und dir?',
      im_good_how_about_you: 'Mir geht es gut, danke. Und wie geht es dir?'
    },
    30: { eleven: 'Elf', twelve: 'Zwölf', thirteen: 'Dreizehn', fourteen: 'Vierzehn', fifteen: 'Fünfzehn',
      sixteen: 'Sechzehn', seventeen: 'Siebzehn', eighteen: 'Achtzehn', nineteen: 'Neunzehn', twenty: 'Zwanzig' },
    31: { twenty: 'Zwanzig', thirty: 'Dreißig', forty: 'Vierzig', fifty: 'Fünfzig', sixty: 'Sechzig',
      seventy: 'Siebzig', eighty: 'Achtzig', ninety: 'Neunzig', hundred: 'Hundert', thousand: 'Tausend' },
    32: { where_from: 'Woher kommst du?', im_from_turkey: 'Ich komme aus der Türkei.', how_old: 'Wie alt bist du?',
      im_thirty: 'Ich bin dreißig Jahre alt.' },
    33: {
      where_is_father: ['Wo ist dein Papa?', 'Mein Papa ist bei der Arbeit.'],
      where_is_he: ['Woher kommt er?', 'Er kommt aus Italien.'],
      what_is_his_name: ['Wie heißt er?', 'Er heißt Leo.'],
      how_old_is_he: ['Wie alt ist er?', 'Er ist zehn Jahre alt.'],
      where_is_she: ['Woher kommt sie?', 'Sie kommt aus Spanien.'],
      what_is_her_name: ['Wie heißt sie?', 'Sie heißt Mia.'],
      is_he_doctor: ['Ist er Arzt?', 'Ja, er ist Arzt.'],
      is_she_teacher: ['Ist sie Lehrerin?', 'Nein, sie ist Schülerin.']
    },
    34: {
      what_is_this: ['Was ist das?', 'Das ist ein Smartphone.'],
      what_is_that: ['Was ist das dort?', 'Das ist ein blaues Auto.'],
      whose_bag: ['Wessen Tasche ist das?', 'Das ist meine Tasche.'],
      whose_cat: ['Wessen Katze ist das?', 'Das ist ihre Katze.'],
      are_they_happy: ['Sind sie glücklich?', 'Ja, sie sind glücklich.'],
      is_it_big: ['Ist es groß?', 'Nein, es ist klein.'],
      are_you_hungry: ['Hast du Hunger?', 'Ja, ich habe Hunger.'],
      who_is_he: ['Wer ist er?', 'Er ist mein Bruder.']
    },
    36: {
      adj_big: ['Groß', 'Der Elefant ist groß.'], adj_small: ['Klein', 'Die Maus ist klein.'],
      adj_good: ['Gut', 'Das ist gut.'], adj_bad: ['Schlecht', 'Das ist schlecht.'],
      adj_happy: ['Glücklich', 'Ich bin glücklich.'], adj_sad: ['Traurig', 'Ich bin traurig.'],
      adj_fast: ['Schnell', 'Dieses Auto ist schnell.'], adj_slow: ['Langsam', 'Diese Schildkröte ist langsam.']
    },
    37: {
      adj_hot: ['Heiß', 'Die Sonne ist heiß.'], adj_cold: ['Kalt', 'Das Eis ist kalt.'],
      adj_old: ['Alt', 'Er ist alt.'], adj_young: ['Jung', 'Sie ist jung.'],
      adj_beautiful: ['Schön', 'Die Blume ist schön.'], adj_ugly: ['Hässlich', 'Das Monster ist hässlich.'],
      adj_cheap: ['Billig', 'Es ist billig.'], adj_expensive: ['Teuer', 'Es ist teuer.']
    },
    38: {
      day_mon: ['Montag', 'Heute ist Montag.'], day_tue: ['Dienstag', 'Heute ist Dienstag.'],
      day_wed: ['Mittwoch', 'Heute ist Mittwoch.'], day_thu: ['Donnerstag', 'Heute ist Donnerstag.'],
      day_fri: ['Freitag', 'Heute ist Freitag.'], day_sat: ['Samstag', 'Heute ist Samstag.'],
      day_sun: ['Sonntag', 'Heute ist Sonntag.']
    },
    39: {
      mon_jan: ['Januar', 'Es ist Januar.'], mon_feb: ['Februar', 'Es ist Februar.'], mon_mar: ['März', 'Es ist März.'],
      mon_apr: ['April', 'Es ist April.'], mon_may: ['Mai', 'Es ist Mai.'], mon_jun: ['Juni', 'Es ist Juni.'],
      mon_jul: ['Juli', 'Es ist Juli.'], mon_aug: ['August', 'Es ist August.'],
      mon_sep: ['September', 'Es ist September.'], mon_oct: ['Oktober', 'Es ist Oktober.'],
      mon_nov: ['November', 'Es ist November.'], mon_dec: ['Dezember', 'Es ist Dezember.']
    },
    40: {
      qa_is_it_big: ['Ist es groß?', 'Ja, es ist sehr groß.'],
      qa_how_is_it: ['Wie ist das Wetter?', 'Es ist sehr heiß.'],
      qa_is_he_happy: ['Ist er glücklich?', 'Nein, er ist traurig.'],
      qa_is_it_cheap: ['Ist es billig?', 'Nein, es ist teuer.'],
      qa_is_she_young: ['Ist sie jung?', 'Ja, sie ist jung.']
    },
    41: {
      qa_what_day: ['Welcher Tag ist heute?', 'Heute ist Freitag.'],
      qa_what_month: ['Welcher Monat ist es?', 'Es ist Oktober.'],
      qa_when_birthday: ['Wann hast du Geburtstag?', 'Mein Geburtstag ist im Juni.'],
      qa_is_it_mon: ['Ist heute Montag?', 'Nein, heute ist Dienstag.'],
      qa_is_it_jan: ['Ist es Januar?', 'Nein, es ist Februar.']
    },
    43: {
      act_run: ['Rennen', 'Ich kann schnell rennen.'], act_jump: ['Springen', 'Er kann hoch springen.'],
      act_eat: ['Essen', 'Ich esse einen Apfel.'], act_drink: ['Trinken', 'Sie trinkt Wasser.'],
      act_sleep: ['Schlafen', 'Das Baby schläft.'], act_walk: ['Gehen', 'Wir gehen im Park spazieren.'],
      act_read: ['Lesen', 'Ich lese ein Buch.'], act_write: ['Schreiben', 'Schreib deinen Namen.']
    },
    44: {
      prep_in: ['In', 'Die Katze ist in der Kiste.'], prep_on: ['Auf', 'Das Buch ist auf dem Tisch.'],
      prep_under: ['Unter', 'Der Ball ist unter dem Stuhl.'], prep_next_to: ['Neben', 'Der Hund ist neben dem Baum.'],
      prep_between: ['Zwischen', 'Das Mädchen ist zwischen den Kisten.'], prep_behind: ['Hinter', 'Er ist hinter der Tür.']
    },
    45: {
      weath_rainy: ['Regnerisch', 'Heute ist es regnerisch.'], weath_sunny: ['Sonnig', 'Es ist sonnig und heiß.'],
      weath_snowy: ['Verschneit', 'Es schneit und ist kalt.'], weath_windy: ['Windig', 'Es ist ein windiger Tag.'],
      weath_cloudy: ['Bewölkt', 'Heute ist es bewölkt.'], weath_stormy: ['Stürmisch', 'Heute Nacht ist es stürmisch.']
    },
    46: {
      emo_angry: ['Wütend', 'Er ist sehr wütend.'], emo_tired: ['Müde', 'Ich bin so müde.'],
      emo_bored: ['Gelangweilt', 'Sie ist gelangweilt.'], emo_surprised: ['Überrascht', 'Er ist überrascht.'],
      emo_scared: ['Ängstlich', 'Der Junge hat Angst.'], emo_excited: ['Aufgeregt', 'Wir sind aufgeregt.']
    },
    47: {
      nat_river: ['Fluss', 'Der Fluss ist lang.'], nat_mountain: ['Berg', 'Der Berg ist hoch.'],
      nat_forest: ['Wald', 'Der Wald ist grün.'], nat_lake: ['See', 'Der See ist schön.'],
      nat_island: ['Insel', 'Es ist eine kleine Insel.'], nat_sea: ['Meer', 'Das Meer ist blau.']
    },
    48: {
      qa_cat_box: ['Wo ist die Katze?', 'Die Katze ist in der Kiste.'],
      qa_book_table: ['Wo ist das Buch?', 'Das Buch ist auf dem Tisch.'],
      qa_weather_sunny: ['Wie ist das Wetter?', 'Es ist sonnig und heiß.'],
      qa_weather_rainy: ['Schneit es?', 'Nein, heute regnet es.'],
      qa_feel_angry: ['Wie fühlt er sich?', 'Er ist wütend und müde.'],
      qa_feel_bored: ['Sind sie gelangweilt?', 'Ja, sie sind gelangweilt.'],
      qa_nat_mountain: ['Was ist dieser hohe Ort?', 'Es ist ein hoher Berg.'],
      qa_nat_sea: ['Wo kann man schwimmen?', 'Man kann im Meer schwimmen.'],
      qa_act_run: ['Was macht er?', 'Er rennt im Park.'],
      qa_act_jump: ['Kann sie springen?', 'Ja, sie kann hoch springen.']
    },
    57: {
      r_soup: ['Suppe, bitte.', 'Kann ich eine Suppe haben?'],
      r_rice: ['Reis, bitte.', 'Kann ich Reis haben?'],
      r_pasta: ['Nudeln, bitte.', 'Kann ich Nudeln haben?'],
      r_green_beans: ['Grüne Bohnen, bitte.', 'Kann ich grüne Bohnen haben?'],
      r_stuffed_peppers: ['Gefüllte Paprika, bitte.', 'Kann ich gefüllte Paprika haben?'],
      r_vegetables: ['Gemüse, bitte.', 'Kann ich Gemüse haben?'],
      r_chicken: ['Hähnchen, bitte.', 'Kann ich Hähnchen haben?'],
      r_table: ['Einen Tisch, bitte.', 'Einen Tisch für zwei, bitte.'],
      r_menu: ['Die Speisekarte, bitte.', 'Kann ich die Speisekarte sehen?'],
      r_excuse_me: ['Entschuldigung!', 'Entschuldigung, Herr Ober!'],
      r_tasty: ['Sehr lecker!', 'Es ist sehr lecker.'],
      r_bill: ['Die Rechnung, bitte.', 'Kann ich die Rechnung haben?'],
      r_thank_you: ['Danke!', 'Vielen Dank.']
    },
    58: {
      c_coffee: ['Einen Kaffee, bitte.', 'Kann ich einen Kaffee haben?'],
      c_tea: ['Einen Tee, bitte.', 'Kann ich einen Tee haben?'],
      c_water: ['Wasser, bitte.', 'Kann ich Wasser haben?'],
      c_cookie: ['Einen Keks, bitte.', 'Kann ich einen Keks haben?'],
      c_cake: ['Kuchen, bitte.', 'Kann ich ein Stück Kuchen haben?'],
      c_juice: ['Orangensaft, bitte.', 'Kann ich einen Orangensaft haben?'],
      c_milk: ['Mit Milch, bitte.', 'Kaffee mit Milch, bitte.'],
      c_sugar: ['Ohne Zucker, bitte.', 'Tee ohne Zucker, bitte.'],
      c_to_go: ['Zum Mitnehmen, bitte.', 'Einen Kaffee zum Mitnehmen, bitte.'],
      c_how_much: ['Wie viel?', 'Wie viel kostet das?']
    },
    59: {
      h_kitchen: ['Küche', 'Das ist die Küche.'], h_bathroom: ['Badezimmer', 'Das ist das Badezimmer.'],
      h_toilet: ['Toilette', 'Das ist die Toilette.'], h_bedroom: ['Schlafzimmer', 'Das ist mein Schlafzimmer.'],
      h_living_room: ['Wohnzimmer', 'Das ist das Wohnzimmer.'], h_dining_room: ['Esszimmer', 'Das ist das Esszimmer.'],
      h_garden: ['Garten', 'Das ist unser Garten.'], h_balcony: ['Balkon', 'Das ist der Balkon.'],
      h_garage: ['Garage', 'Das Auto ist in der Garage.']
    },
    60: {
      e_toilet: 'Ich muss auf die Toilette.', e_sleep: 'Ich schlafe in meinem Zimmer.',
      e_sit: 'Wir sitzen im Wohnzimmer.', e_eat: 'Wir essen in der Küche.', e_cook: 'Meine Mama kocht in der Küche.',
      e_shower: 'Ich dusche im Badezimmer.', e_tv: 'Wir sehen im Wohnzimmer fern.',
      e_garden: 'Die Kinder spielen im Garten.', e_where: 'Wo ist die Toilette?'
    }
  };

  const YAZI = {
    'Which color is this?': 'Welche Farbe ist das?', 'Choose the color': 'Wähle die Farbe', 'What do you see?': 'Was siehst du?',
    'Say the color': 'Sag die Farbe', 'Say it clearly': 'Sag es deutlich', 'Which number is this?': 'Welche Zahl ist das?',
    'Choose the number': 'Wähle die Zahl', 'Can you count?': 'Kannst du zählen?', 'Say the number': 'Sag die Zahl',
    'Which item is this?': 'Was ist das?', 'Select the fruit': 'Wähle das Obst', 'Say the item': 'Sag das Wort',
    'Which animal is this?': 'Welches Tier ist das?', 'Select the animal': 'Wähle das Tier', 'Say the animal': 'Sag das Tier',
    'Which clothing item is this?': 'Welches Kleidungsstück ist das?', 'Select the clothing': 'Wähle die Kleidung',
    'Which body part is this?': 'Welcher Körperteil ist das?', 'Select the body part': 'Wähle den Körperteil',
    'What is this?': 'Was ist das?', 'Say the body part': 'Sag den Körperteil',
    'Which one is correctly named?': 'Welcher Name ist richtig?', 'Identify the Phase 1 item': 'Erkenne das Wort',
    'Identify the Phase 2 item': 'Erkenne das Wort', 'Identify the Phase 3 item': 'Erkenne den Satz',
    'Select the word': 'Wähle das Wort', 'Pronounce this word': 'Sprich dieses Wort aus',
    'Which sentence matches?': 'Welcher Satz passt?', 'Choose the food': 'Wähle das Essen', 'Read the word': 'Lies das Wort',
    'Who is this?': 'Wer ist das?', 'Identify the person': 'Wer ist diese Person?',
    'Select the family member': 'Wähle das Familienmitglied', 'Say the family member': 'Sag das Familienmitglied',
    'Which item matches?': 'Welcher Gegenstand passt?', 'Select the object': 'Wähle den Gegenstand',
    'Which vehicle is this?': 'Welches Fahrzeug ist das?', 'Select the transport': 'Wähle das Verkehrsmittel',
    'Say the vehicle': 'Sag das Fahrzeug', 'Which place is this?': 'Welcher Ort ist das?',
    'Identify the location': 'Erkenne den Ort', 'Where are we?': 'Wo sind wir?', 'Say the place': 'Sag den Ort',
    'Which job is this?': 'Welcher Beruf ist das?', 'Identify the worker': 'Wer ist das?',
    'Choose the occupation': 'Wähle den Beruf', 'Say the occupation': 'Sag den Beruf',
    'Choose the action': 'Wähle die Handlung', 'What are they doing?': 'Was machen sie?', 'Read the sentence': 'Lies den Satz',
    'Listen first, then repeat': 'Erst zuhören, dann nachsprechen',
    'I will say it slowly—repeat after me': 'Ich sage es langsam, sprich mir nach',
    'Listen carefully and repeat': 'Hör gut zu und sprich nach', 'Repeat after me': 'Sprich mir nach',
    'Say the sentence': 'Sag den Satz', 'Fill in the blank': 'Fülle die Lücke', 'What belongs here?': 'Was gehört hierher?',
    'Complete the sentence': 'Vervollständige den Satz', 'Read the full sentence': 'Lies den ganzen Satz',
    'Say it out loud': 'Sag es laut', 'Listen and repeat': 'Hör zu und sprich nach', 'Say it slowly': 'Sag es langsam',
    'Repeat this sentence': 'Wiederhole diesen Satz', 'Select the correct sentence': 'Wähle den richtigen Satz',
    'Pick the correct word': 'Wähle das richtige Wort', 'Select the pronoun': 'Wähle das Pronomen',
    'Say the word': 'Sag das Wort', 'Choose the possessive': 'Wähle das Possessivpronomen',
    'Practice ownership': 'Übe Besitz', 'Speak the dialogue': 'Sprich den Dialog',
    'Say it naturally': 'Sag es natürlich', 'Select the number': 'Wähle die Zahl',
    'Pronounce the number': 'Sprich die Zahl aus', 'Answer the question': 'Beantworte die Frage',
    'Choose the dialogue': 'Wähle den Dialog', 'Give an answer': 'Antworte', 'Look at the image': 'Schau dir das Bild an',
    'Match Q&A': 'Ordne Fragen und Antworten zu', 'Ask the question': 'Stell die Frage', 'Give the answer': 'Gib die Antwort',
    'Which is the correct answer?': 'Welche Antwort ist richtig?', 'Complete the matching': 'Ordne alles zu',
    'Natural speech': 'Sprich natürlich', 'Ask and answer': 'Frag und antworte', 'Review time!': 'Zeit zum Wiederholen!',
    'Pick the correct one': 'Wähle das Richtige', 'Say it loud!': 'Sag es laut!',
    'Practice makes perfect': 'Übung macht den Meister', 'Describe it': 'Beschreibe es',
    'Select the correct adjective': 'Wähle das richtige Adjektiv', 'Select the day': 'Wähle den Tag',
    'What day is it?': 'Welcher Tag ist es?', 'Say the day': 'Sag den Tag', 'Select the month': 'Wähle den Monat',
    'Which month?': 'Welcher Monat?', 'Say the month': 'Sag den Monat', 'Can you name it?': 'Weißt du, wie es heißt?',
    'Find the correct answer': 'Finde die richtige Antwort', 'Comprehensive matching section': 'Ordne alles zu',
    'Practice QA': 'Fragen und Antworten', 'Phase 6 Summary': 'Wiederholung Phase 6', 'Grand Review': 'Große Wiederholung',
    'Action Time!': 'Action!', 'Say the action': 'Sag die Handlung', 'Where is it?': 'Wo ist es?',
    'Choose the position': 'Wähle die Position', 'Say the position': 'Sag die Position',
    'Select the weather': 'Wähle das Wetter', 'Say the weather': 'Sag das Wetter', 'How do they feel?': 'Wie fühlen sie sich?',
    'Choose the emotion': 'Wähle das Gefühl', 'Say the emotion': 'Sag das Gefühl',
    'Choose the nature element': 'Wähle das Naturelement', 'Answer the questions': 'Beantworte die Fragen',
    'Practice Q&A': 'Fragen und Antworten', 'Answer out loud': 'Antworte laut',
    'Phase 7 Mixed Review': 'Gemischte Wiederholung Phase 7', 'Practice Phase 7 words': 'Übe die Wörter aus Phase 7',
    'Choose the right one': 'Wähle das Richtige', 'Which one is this?': 'Welches ist das?', 'What do you say?': 'Was sagst du?',
    'What do you want?': 'Was möchtest du?', 'Say it to the waiter': 'Sag es dem Kellner', 'Say it at the café': 'Sag es im Café',
    'Which room is this?': 'Welcher Raum ist das?', 'Choose the room': 'Wähle den Raum', 'Say the room': 'Sag den Raum',
    'Choose the sentence': 'Wähle den Satz', 'How is the weather?': 'Wie ist das Wetter?',
    // grup geçişi "sıradaki"
    'Orange, Purple, Pink': 'Orange, Lila, Rosa', 'Black, White, Brown': 'Schwarz, Weiß, Braun',
    'Last 3 sentences': 'Letzte 3 Sätze', 'Final set': 'Letzte Runde', 'Next round': 'Nächste Runde',
    'Well done!': 'Gut gemacht!', 'More home lines': 'Mehr Sätze zu Hause', 'Next set': 'Nächste Gruppe', 'Finish': 'Ende',
    'Second set': 'Zweite Gruppe', 'Set 2': 'Gruppe 2', 'Set 3': 'Gruppe 3'
  };

  const LISTE = {
    1: ['Farben', 'Rot, Blau, Grün + 7'], 2: ['Zahlen', '1–10'], 3: ['Obst und Gemüse', 'Apfel, Banane + 8'],
    4: ['Tiere', 'Katze, Hund + 8'], 5: ['Kleidung', 'Hemd, Hut + 8'], 6: ['Körperteile', 'Kopf, Hand + 8'],
    7: ['Große Wiederholung'], 8: ['Essen und Trinken', 'Brot, Wasser, Pizza + 7'], 9: ['Familie', 'Mama, Papa + 5'],
    10: ['Im Haus', 'Bett, Stuhl + 8'], 11: ['Fahrzeuge', 'Auto, Bus + 8'], 12: ['Orte', 'Schule, Park + 8'],
    13: ['Berufe', 'Arzt, Lehrer + 8'], 14: ['Große Wiederholung 2'], 15: ['Einfache Sätze'],
    16: ['Sprich mir nach'], 17: ['Sätze bauen', 'Kolay cümlelerde ilk kelimeler'],
    18: ['Tiere in Aktion', 'Hayvanlarla basit cümleler'], 19: ['Familienleben', 'Evde günlük hayat'],
    20: ['Dinge im Haus', 'Evle ilgili basit cümleler'], 21: ['Große Wiederholung 3'],
    22: ['Pronomen und Possessiva', 'er, sie, es, sein, ihr...'], 23: ['Pronomen', 'ich, du, er, sie, es, wir'],
    24: ['Possessiva', 'mein, dein, sein, ihr...'], 25: ['Unterwegs', 'Taşıtlarla tekrar cümleleri'],
    26: ['Alltagsverben 1', 'Ich esse, Sie geht...'], 27: ['Alltagsverben 2', 'Ich arbeite, Sie putzt...'],
    33: [null, 'Woher kommt er? Wie heißt er? + 6'], 34: [null, 'Wessen Tasche ist das? Sind sie glücklich? + 6'],
    36: [null, 'Groß, Klein, Gut, Schlecht...'], 37: [null, 'Heiß, Kalt, Alt, Jung...'],
    42: ['Große Wiederholung 4'], 43: [null, 'Rennen, Springen, Essen, Schlafen...'],
    44: [null, 'In, Auf, Unter, Neben...'], 45: [null, 'Regnerisch, Sonnig, Verschneit...'],
    46: [null, 'Wütend, Müde, Gelangweilt...'], 47: [null, 'Fluss, Berg, Wald...'],
    57: [null, 'Suppe, Reis, Nudeln, bitte + menü ve hesap'], 58: [null, 'Kaffee, Tee, Keks, Kuchen, Wasser...'],
    59: [null, 'Küche, Badezimmer, Schlafzimmer + 6'], 60: [null, 'Ich schlafe in meinem Zimmer, Wir essen in der Küche...']
  };

  // Oyunun ortak (İngilizce) talimatlarının Almancası. window.talimat() kullanır (js/game/core.js).
  const TALIMAT = {
    'Find ': 'Finde ',
    'Find the image': 'Finde das Bild',
    'What do you see?': 'Was siehst du?',
    'Listen closely 🔊': 'Hör genau zu 🔊',
    'Match the pairs!': 'Finde die Paare!',
    'Match the 9 pairs!': 'Finde die 9 Paare!',
    'Complete the scene!': 'Vervollständige die Szene!',
    'Reaction Game: Click the correctly named visuals!': 'Reaktionsspiel: Tippe auf die richtigen Bilder!',
    'Answer the question': 'Beantworte die Frage'
  };

  window.ceviriDiliKur('de', { METIN, YAZI, LISTE, TALIMAT, bulOnek: 'Finde: ' });
})();
