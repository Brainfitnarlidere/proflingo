'use strict';

window.MAP_POSITIONS = [
  { top: '85%', left: '25%' },
  { top: '72%', left: '75%' },
  { top: '58%', left: '30%' },
  { top: '44%', left: '70%' },
  { top: '28%', left: '25%' },
  { top: '12%', left: '65%' },
  { top: '2%', left: '45%' },
];

window.HOMOPHONES = {
  'red': ['read', 'rad', 'rd', 'lead'],
  'blue': ['blew', 'below'],
  'i': ['hi', 'eye', 'high', 'ai', 'aye'],
  'hi': ['i', 'high', 'eye'],
  'green': ['grin', 'grain'],
  'one': ['won', '1', 'on'],
  'two': ['too', 'to', '2'],
  'three': ['tree', '3', 'free'],
  'four': ['four', '4', 'far'],
  'ten': ['10'],
  // Saat (68): tanıyıcı "It's 7:00" / "8:30" diye yazabilir
  'five': ['5'],
  'six': ['6', 'sex', 'sicks'],
  'seven': ['7'],
  'eight': ['8', 'ate'],
  'nine': ['9'],
  'eleven': ['11'],
  'twelve': ['12'],
  'fifteen': ['15'],
  'oclock': ['00', 'clock', 'oclok'],
  'quarter': ['15', '45', 'quater', 'corter'],
  'twenty': ['20', 'twentey', 'twany', 'tweny'],
  'thirty': ['30', 'thirtey', 'thurty', 'therty'],
  'forty': ['40', 'fourtey', 'forty', 'fourty'],
  'fifty': ['50', 'fiftey', 'fifty', 'fiffty'],
  'sixty': ['60', 'sixtey', 'sixty', 'sixy'],
  'seventy': ['70', 'seventey', 'seventy', 'seveny'],
  'eighty': ['80', 'eightey', 'eighty', 'eighy'],
  'ninety': ['90', 'ninetey', 'ninety', 'niney'],
  'turkey': ['turki', 'torkey', 'turk'],
  'years': ['yeas', 'yers', 'yes'],
  'old': ['hold', 'odd', 'oldy'],
  'where': ['wear', 'ware', 'were', "where's", 'whers'],
  'how': ['howdy', 'hou', 'who'],
  'who': ['hoo', 'hu', 'wue'],
  'are': ['r', 'our', 'or'],
  'am': ['m', 'em', 'um', 'ahm'],
  'from': ['form', 'fram', 'frum'],
  'happy': ['hepy', 'heppy', 'hapy'],
  'cries': ['crys', 'crise', 'cris'],
  'wait': ['weight', 'wate', 'wayt'],
  'help': ['helps', 'elps', 'helbs'],
  'jump': ['jamp', 'jumbs', 'jomp'],
  'opens': ['upens', 'obens'],
  'closes': ['clozes', 'cloze'],
  'carries': ['carrys', 'carry', 'caries'],
  'he': ['he', 'the', 'e'],
  'pizza': ['piza', 'pits', 'pidsa'],
  'milk': ['milck', 'melk'],
  'cheese': ['shees', 'cheez'],
  'egg': ['eg', 'ag'],
  'meat': ['meet', 'met'],
  'soup': ['sup', 'sop'],
  'rice': ['rise', 'raice'],
  'salad': ['salat', 'salit'],
  'sister': ['sistar', 'sista'],
  'brother': ['bruther', 'brotha'],
  'grandmother': ['granmother', 'gramother'],
  'grandfather': ['granfather', 'gramfather'],
  'baby': ['bebi', 'babi'],
  'bad': ['bed', 'bat', 'bet'],
  'bed': ['bad', 'bet'],
  'table': ['tabel', 'tebel'],
  'chair': ['char', 'cher'],
  'window': ['windo', 'windov'],
  'clock': ['clok', 'qlok'],
  'lamp': ['lamp', 'lamb'],
  'mirror': ['miror', 'mirer'],
  'sofa': ['sopha', 'sofa'],
  'gloves': ['close', 'clothes', 'clubs', 'cloves', 'loves'],
  'scarf': ['scurf', 'scar'],
  'skirt': ['skirt', 'shirt', 'skit'],
  'dress': ['dres', 'drass'],
  'train': ['trane', 'tray', 'rain'],
  'airplane': ['airplan', 'erplane'],
  'bicycle': ['bisicle', 'baicicle'],
  'boat': ['bot', 'boot'],
  'motorcycle': ['motorcicel', 'motorcik'],
  'truck': ['traq', 'trak'],
  'helicopter': ['elicopter', 'helikolter'],
  'scooter': ['scuter', 'skuter'],
  'park': ['park', 'bark'],
  'hospital': ['hospital', 'ospitel'],
  'market': ['market', 'markit'],
  'house': ['haus', 'hows'],
  'restaurant': ['restorant', 'restrant'],
  'library': ['librari', 'laibrery'],
  'beach': ['bich', 'bech'],
  'bank': ['bank', 'benk'],
  'museum': ['musium', 'muzeum'],
  'she': ['sea', 'si', 'shee'],
  'we': ['wee', 'wi', 'uwi'],
  'i': ['eye', 'ai', 'aye'],
  'your': ['yo', 'ure', 'ur'],
  'her': ['hair', 'hear', 'hur'],
  'our': ['are', 'hour', 'or'],
  'their': ['there', 'theyre', 'theyr'],
  'drink': ['dring', 'drinc', 'drinked', 'dronk'],
  'sleep': ['slep', 'sleap', 'slip'],
  'clean': ['clin', 'clene'],
  'travel': ['travil', 'trave'],
  'drive': ['driv', 'draive'],
  'swim': ['swem', 'suim'],
  'dance': ['dans', 'dens'],
  'crawl': ['craul', 'crol'],
  'think': ['thinc', 'tink', 'thing'],
  'draw': ['dra', 'drawnd'],
  'shout': ['shaut', 'shot', 'shouty']
};

window.CHAPTER_DATA = {
  1: {
    items: {
      red: { word: 'Red', image: 'images/colors/color_red.webp' },
      blue: { word: 'Blue', image: 'images/colors/color_blue.webp' },
      green: { word: 'Green', image: 'images/colors/color_green.webp' },
      yellow: { word: 'Yellow', image: 'images/colors/color_yellow.webp' },
      orange: { word: 'Orange', image: 'images/colors/color_orange.webp' },
      purple: { word: 'Purple', image: 'images/colors/color_purple.webp' },
      pink: { word: 'Pink', image: 'images/colors/color_pink.webp' },
      black: { word: 'Black', image: 'images/colors/color_black.webp' },
      white: { word: 'White', image: 'images/colors/color_white.webp', border: true },
      brown: { word: 'Brown', image: 'images/colors/color_brown.webp' },
    },
    batches: [
      ['red', 'blue', 'green', 'yellow'],
      ['orange', 'purple', 'pink'],
      ['black', 'white', 'brown'],
    ],
    transitions: [
      { icon: '🎉', title: 'Mini Quiz Tamam!', subtitle: '4 rengi öğrendin. 3 tane daha öğrenelim!', next: 'Orange, Purple, Pink' },
      { icon: '⭐', title: 'Harika Gidiyorsun!', subtitle: '7 rengi öğrendin. Son 3 kaldı!', next: 'Black, White, Brown' },
    ],
    wordPrompts: ['Which color is this?', 'Choose the color', 'What do you see?'],
    speakPrompts: ['Say the color', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  2: {
    items: {
      one: { word: 'One', image: 'images/numbers/ch2_num_one.webp' },
      two: { word: 'Two', image: 'images/numbers/ch2_num_two.webp' },
      three: { word: 'Three', image: 'images/numbers/ch2_num_three.webp' },
      four: { word: 'Four', image: 'images/numbers/ch2_num_four.webp' },
      five: { word: 'Five', image: 'images/numbers/ch2_num_five.webp' },
      six: { word: 'Six', image: 'images/numbers/ch2_num_six.webp' },
      seven: { word: 'Seven', image: 'images/numbers/ch2_num_seven.webp' },
      eight: { word: 'Eight', image: 'images/numbers/ch2_num_eight.webp' },
      nine: { word: 'Nine', image: 'images/numbers/ch2_num_nine.webp' },
      ten: { word: 'Ten', image: 'images/numbers/ch2_num_ten.webp' },
    },
    batches: [
      ['one', 'two', 'three', 'four'],
      ['five', 'six', 'seven'],
      ['eight', 'nine', 'ten'],
    ],
    transitions: [
      { icon: '🎉', title: 'Harika!', subtitle: 'İlk 4 sayıyı öğrendin.', next: '5, 6, 7' },
      { icon: '⭐', title: 'Mükemmel!', subtitle: '7 sayıyı geçtin, son 3!', next: '8, 9, 10' },
    ],
    wordPrompts: ['Which number is this?', 'Choose the number', 'Can you count?'],
    speakPrompts: ['Say the number', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  3: {
    items: {
      apple: { word: 'Apple', image: 'images/fruits/apple.webp', border: true },
      banana: { word: 'Banana', image: 'images/fruits/banana.webp', border: true },
      orange: { word: 'Orange', image: 'images/fruits/orange.webp', border: true },
      strawberry: { word: 'Strawberry', image: 'images/fruits/strawberry.webp', border: true },
      grapes: { word: 'Grapes', image: 'images/fruits/grapes.webp', border: false },
      watermelon: { word: 'Watermelon', image: 'images/fruits/watermelon.webp', border: false },
      lemon: { word: 'Lemon', image: 'images/fruits/lemon.webp', border: false },
      cherry: { word: 'Cherry', image: 'images/fruits/cherry.webp', border: false },
      pineapple: { word: 'Pineapple', image: 'images/fruits/pineapple.webp', border: false },
      carrot: { word: 'Carrot', image: 'images/fruits/carrot.webp', border: false }
    },
    batches: [
      ['apple', 'banana', 'orange'],
      ['strawberry', 'grapes', 'watermelon', 'lemon'],
      ['cherry', 'pineapple', 'carrot']
    ],
    transitions: [
      { icon: '🌟', title: 'Harika!', subtitle: 'İlk meyveleri öğrendin.', next: 'Daha Fazla Meyve' },
      { icon: '🚀', title: 'Mükemmel!', subtitle: 'Meyveleri tanıyorsun, son 3!', next: 'Son Meyveler' }
    ],
    wordPrompts: ['Which item is this?', 'Select the fruit', 'What do you see?'],
    speakPrompts: ['Say the item', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  4: {
    items: {
      cat: { word: 'Cat', image: 'images/animals/cat.webp', border: false },
      dog: { word: 'Dog', image: 'images/animals/dog.webp', border: false },
      bird: { word: 'Bird', image: 'images/animals/bird.webp', border: false },
      fish: { word: 'Fish', image: 'images/animals/fish.webp', border: false },
      rabbit: { word: 'Rabbit', image: 'images/animals/rabbit.webp', border: false },
      mouse: { word: 'Mouse', image: 'images/animals/mouse.webp', border: false },
      turtle: { word: 'Turtle', image: 'images/animals/turtle.webp', border: false },
      horse: { word: 'Horse', image: 'images/animals/horse.webp', border: false },
      cow: { word: 'Cow', image: 'images/animals/cow.webp', border: false },
      pig: { word: 'Pig', image: 'images/animals/pig.webp', border: false }
    },
    batches: [
      ['cat', 'dog', 'bird'],
      ['fish', 'rabbit', 'mouse', 'turtle'],
      ['horse', 'cow', 'pig']
    ],
    transitions: [
      { icon: '🐾', title: 'Harika!', subtitle: 'İlk hayvanları öğrendin.', next: 'Daha Fazla Hayvan' },
      { icon: '🦁', title: 'Mükemmel!', subtitle: 'Sonsuz potansiyel, son 3!', next: 'Son Hayvanlar' }
    ],
    wordPrompts: ['Which animal is this?', 'Select the animal', 'What do you see?'],
    speakPrompts: ['Say the animal', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  5: {
    items: {
      shirt: { word: 'Shirt', image: 'images/clothing/shirt.webp', border: false },
      pants: { word: 'Pants', image: 'images/clothing/pants.webp', border: false },
      shoes: { word: 'Shoes', image: 'images/clothing/shoes.webp', border: false },
      hat: { word: 'Hat', image: 'images/clothing/hat.webp', border: false },
      dress: { word: 'Dress', image: 'images/clothing/dress.webp', border: false },
      socks: { word: 'Socks', image: 'images/clothing/socks.webp', border: false },
      jacket: { word: 'Jacket', image: 'images/clothing/jacket.webp', border: false },
      skirt: { word: 'Skirt', image: 'images/clothing/skirt.webp', border: false },
      scarf: { word: 'Scarf', image: 'images/clothing/scarf.webp', border: false },
      gloves: { word: 'Gloves', image: 'images/clothing/gloves.webp', border: false }
    },
    batches: [
      ['shirt', 'pants', 'shoes'],
      ['hat', 'dress', 'socks', 'jacket'],
      ['skirt', 'scarf', 'gloves']
    ],
    transitions: [
      { icon: '👚', title: 'Tebrikler!', subtitle: 'Kıyafetlerin bir kısmını öğrendin.', next: 'Daha Fazlası' },
      { icon: '🧥', title: 'Tarz Konuşuyor!', subtitle: 'Neredeyse bitirdin, son 3 kelime!', next: 'Son Kelimeler' }
    ],
    wordPrompts: ['Which clothing item is this?', 'Select the clothing', 'What do you see?'],
    speakPrompts: ['Say the item', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  6: {
    items: {
      head: { word: 'Head', image: 'images/bodyparts/head.webp', border: false },
      hand: { word: 'Hand', image: 'images/bodyparts/hand.webp', border: false },
      eye: { word: 'Eye', image: 'images/bodyparts/eye.webp', border: false },
      ear: { word: 'Ear', image: 'images/bodyparts/ear.webp', border: false },
      nose: { word: 'Nose', image: 'images/bodyparts/nose.webp', border: false },
      mouth: { word: 'Mouth', image: 'images/bodyparts/mouth.webp', border: false },
      leg: { word: 'Leg', image: 'images/bodyparts/leg.webp', border: false },
      foot: { word: 'Foot', image: 'images/bodyparts/foot.webp', border: false },
      arm: { word: 'Arm', image: 'images/bodyparts/arm.webp', border: false },
      finger: { word: 'Finger', image: 'images/bodyparts/finger.webp', border: false }
    },
    batches: [
      ['head', 'hand', 'eye'],
      ['ear', 'nose', 'mouth', 'leg'],
      ['foot', 'arm', 'finger']
    ],
    transitions: [
      { icon: '🧠', title: 'Harika!', subtitle: 'Vücut bölümlerini öğrenmeye başladın!', next: 'Daha Fazlası' },
      { icon: '🦵', title: 'Süper!', subtitle: 'Neredeyse bitirdin, son 3 kelime!', next: 'Son Kelimeler' }
    ],
    wordPrompts: ['Which body part is this?', 'Select the body part', 'What is this?'],
    speakPrompts: ['Say the body part', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ],
    hasMemoryGame: true
  },
  7: {
    isReview: true,
    get allReviewItems() {
      const items = {};
      for (let ch = 1; ch <= 6; ch++) {
        const chData = window.CHAPTER_DATA[ch];
        if (chData && chData.items) {
          Object.entries(chData.items).forEach(([key, val]) => {
            items[`ch${ch}_${key}`] = { ...val, sourceChapter: ch, originalKey: key };
          });
        }
      }
      return items;
    },
    get items() { return this.allReviewItems; },
    wordPrompts: ['Which one is correctly named?', 'Identify the Phase 1 item', 'Select the word'],
    imgPrompts: [
      (k, S) => `Which image shows: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`,
      (k, S) => `Find the picture for: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ],
    speakPrompts: ['Pronounce this word', 'Say it clearly']
  },
  8: {
    items: {
      bread: { word: 'Bread', image: 'images/food/food_bread_1773075723895.webp', border: false },
      water: { word: 'Water', image: 'images/food/food_water_1773075740123.webp', border: false },
      pizza: { word: 'Pizza', image: 'images/food/food_pizza_1773075757350.webp', border: false },
      milk: { word: 'Milk', image: 'images/food/food_milk_1773075771555.webp', border: false },
      cheese: { word: 'Cheese', image: 'images/food/food_cheese_1773075785909.webp', border: false },
      egg: { word: 'Egg', image: 'images/food/food_egg_1773075814569.webp', border: false },
      meat: { word: 'Meat', image: 'images/food/food_meat_1773075829044.webp', border: false },
      soup: { word: 'Soup', image: 'images/food/food_soup_1773075848167.webp', border: false },
      rice: { word: 'Rice', image: 'images/food/food_rice_1773075860734.webp', border: false },
      salad: { word: 'Salad', image: 'images/food/food_salad_1773075874436.webp', border: false }
    },
    batches: [
      ['bread', 'water', 'pizza', 'milk'],
      ['cheese', 'egg', 'meat'],
      ['soup', 'rice', 'salad']
    ],
    transitions: [
      { icon: '🍔', title: 'Harika!', subtitle: 'İlk yiyecekleri öğrendin.', next: 'Daha Fazla Yemek' },
      { icon: '🥘', title: 'Mükemmel!', subtitle: 'Karnımız doyuyor, son 3!', next: 'Son Yiyecekler' }
    ],
    wordPrompts: ['Which sentence matches?', 'Choose the food', 'What do you see?'],
    speakPrompts: ['Read the word', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  9: {
    items: {
      mother: { word: 'Mother', image: 'images/family/family_mother_1773075997792.webp', border: false },
      father: { word: 'Father', image: 'images/family/family_father_1773076012290.webp', border: false },
      brother: { word: 'Brother', image: 'images/family/family_brother_1773076028376.webp', border: false },
      sister: { word: 'Sister', image: 'images/family/family_sister_v2.webp', border: false },
      grandmother: { word: 'Grandmother', image: 'images/family/family_grandmother_1773076099611.webp', border: false },
      grandfather: { word: 'Grandfather', image: 'images/family/family_grandfather_1773076117483.webp', border: false },
      baby: { word: 'Baby', image: 'images/family/family_baby_1773076057187.webp', border: false }
    },
    batches: [
      ['mother', 'father', 'brother', 'sister'],
      ['grandmother', 'grandfather', 'baby']
    ],
    transitions: [
      { icon: '👨‍👩‍👧‍👦', title: 'Harika!', subtitle: 'İlk aile üyelerini öğrendin.', next: 'Daha Fazlası' }
    ],
    wordPrompts: ['Who is this?', 'Identify the person', 'Select the family member'],
    speakPrompts: ['Say the family member', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  10: {
    items: {
      bed: { word: 'Bed', image: 'images/houseitems/bed.webp', border: false },
      table: { word: 'Table', image: 'images/houseitems/table.webp', border: false },
      chair: { word: 'Chair', image: 'images/houseitems/chair.webp', border: false },
      wardrobe: { word: 'Wardrobe', image: 'images/houseitems/wardrobe.webp', border: false },
      door: { word: 'Door', image: 'images/houseitems/door.webp', border: false },
      window: { word: 'Window', image: 'images/houseitems/window.webp', border: false },
      clock: { word: 'Clock', image: 'images/houseitems/clock.webp', border: false },
      lamp: { word: 'Lamp', image: 'images/houseitems/lamp.webp', border: false },
      mirror: { word: 'Mirror', image: 'images/houseitems/mirror.webp', border: false },
      sofa: { word: 'Sofa', image: 'images/houseitems/sofa.webp', border: false }
    },
    batches: [
      ['bed', 'table', 'chair'],
      ['wardrobe', 'door', 'window'],
      ['clock', 'lamp', 'mirror', 'sofa']
    ],
    transitions: [
      { icon: '🏠', title: 'Harika!', subtitle: 'Evin temel eşyalarını öğrendin.', next: 'Devam Et' },
      { icon: '🛋️', title: 'Mükemmel!', subtitle: 'Evini döşemeye devam et.', next: 'Son Eşyalar' }
    ],
    wordPrompts: ['Which item matches?', 'Select the object', 'What do you see?'],
    speakPrompts: ['Say the item', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  11: {
    items: {
      car: { word: 'Car', image: 'images/vehicles/car.webp', border: false },
      bus: { word: 'Bus', image: 'images/vehicles/bus.webp', border: false },
      train: { word: 'Train', image: 'images/vehicles/train.webp', border: false },
      airplane: { word: 'Airplane', image: 'images/vehicles/airplane.webp', border: false },
      bicycle: { word: 'Bicycle', image: 'images/vehicles/bicycle.webp', border: false },
      boat: { word: 'Boat', image: 'images/vehicles/boat.webp', border: false },
      motorcycle: { word: 'Motorcycle', image: 'images/vehicles/motorcycle.webp', border: false },
      truck: { word: 'Truck', image: 'images/vehicles/truck.webp', border: false },
      helicopter: { word: 'Helicopter', image: 'images/vehicles/helicopter.webp', border: false },
      scooter: { word: 'Scooter', image: 'images/vehicles/scooter.webp', border: false }
    },
    batches: [
      ['car', 'bus', 'train', 'airplane'],
      ['bicycle', 'boat', 'motorcycle'],
      ['truck', 'helicopter', 'scooter']
    ],
    transitions: [
      { icon: '🚗', title: 'Hızlandın!', subtitle: 'Ana taşıtları öğrendin.', next: 'Daha Fazlası' },
      { icon: '🚀', title: 'Uçuyorsun!', subtitle: 'Yeni araçlar seni bekliyor.', next: 'Son Araçlar' }
    ],
    wordPrompts: ['Which vehicle is this?', 'Select the transport', 'What do you see?'],
    speakPrompts: ['Say the vehicle', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  12: {
    items: {
      school: { word: 'School', image: 'images/places/school.webp', border: false },
      park: { word: 'Park', image: 'images/places/park.webp', border: false },
      hospital: { word: 'Hospital', image: 'images/places/hospital.webp', border: false },
      market: { word: 'Market', image: 'images/places/market.webp', border: false },
      house: { word: 'House', image: 'images/places/house.webp', border: false },
      restaurant: { word: 'Restaurant', image: 'images/places/restaurant.webp', border: false },
      library: { word: 'Library', image: 'images/places/library.webp', border: false },
      beach: { word: 'Beach', image: 'images/places/beach.webp', border: false },
      bank: { word: 'Bank', image: 'images/places/bank.webp', border: false },
      museum: { word: 'Museum', image: 'images/places/museum.webp', border: false }
    },
    batches: [
      ['school', 'park', 'hospital', 'market', 'house'],
      ['restaurant', 'library', 'beach'],
      ['bank', 'museum']
    ],
    transitions: [
      { icon: '🏫', title: 'Keşfediyorsun!', subtitle: 'Şehirdeki ilk mekanları öğrendin.', next: 'Devam Et' },
      { icon: '🗺️', title: 'Harika Gidiyorsun!', subtitle: 'Yeni yerler seni bekliyor.', next: 'Son Mekanlar' }
    ],
    wordPrompts: ['Which place is this?', 'Identify the location', 'Where are we?'],
    speakPrompts: ['Say the place', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  13: {
    items: {
      doctor: { word: 'Doctor', image: 'images/occupations/doctor.webp', border: false },
      teacher: { word: 'Teacher', image: 'images/occupations/teacher.webp', border: false },
      police: { word: 'Police Officer', image: 'images/occupations/policeman.webp', border: false },
      farmer: { word: 'Farmer', image: 'images/occupations/farmer.webp', border: false },
      firefighter: { word: 'Firefighter', image: 'images/occupations/fireman.webp', border: false },
      cook: { word: 'Cook', image: 'images/occupations/cook.webp', border: false },
      driver: { word: 'Driver', image: 'images/occupations/driver.webp', border: false },
      artist: { word: 'Artist', image: 'images/occupations/artist.webp', border: false },
      student: { word: 'Student', image: 'images/occupations/student.webp', border: false },
      pilot: { word: 'Pilot', image: 'images/occupations/pilot.webp', border: false }
    },
    batches: [
      ['doctor', 'teacher', 'police', 'farmer'],
      ['firefighter', 'cook', 'driver'],
      ['artist', 'student', 'pilot']
    ],
    transitions: [
      { icon: '👮', title: 'Harika Kariyer!', subtitle: 'Toplumdaki rolleri öğrendin.', next: 'Daha Fazlası' },
      { icon: '👨‍🔬', title: 'Geleceğin Parlak!', subtitle: 'Yeni meslekler seni bekliyor.', next: 'Son Meslekler' }
    ],
    wordPrompts: ['Which job is this?', 'Identify the worker', 'Choose the occupation'],
    speakPrompts: ['Say the occupation', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  14: {
    isReview: true,
    wordPrompts: ['Which one is correctly named?', 'Identify the Phase 2 item', 'Select the word'],
    imgPrompts: [
      (k, S) => `Which image shows: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`,
      (k, S) => `Find the picture for: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ],
    speakPrompts: ['Pronounce this word', 'Say it clearly'],
    get allReviewItems() {
      const items = {};
      for (let ch = 8; ch <= 13; ch++) {
        const chData = window.CHAPTER_DATA[ch];
        if (chData && chData.items) {
          Object.entries(chData.items).forEach(([key, val]) => {
            items[`ch${ch}_${key}`] = { ...val, sourceChapter: ch, originalKey: key };
          });
        }
      }
      return items;
    },
    get items() { return this.allReviewItems; }
  },
  15: {
    isRepeatMode: true,
    items: {
      hungry: { word: 'I am hungry', sentence: 'I am hungry', image: 'images/food/ch15_hungry_v1.webp' },
      doctor_visit: { word: 'I see a doctor', sentence: 'I see a doctor', image: 'images/occupations/ch15_doctor_visit_v1.webp' },
      go_school: { word: 'I go to school', sentence: 'I go to school', image: 'images/places/go_school.webp' },
      drive_car: { word: 'I drive a car', sentence: 'I drive a car', image: 'images/vehicles/ch15_drive_car_v1.webp' },
      my_mother: { word: 'This is my mother', sentence: 'This is my mother', image: 'images/family/family_mother_1773075997792.webp' },
      apple_red: { word: 'The apple is red', sentence: 'The apple is red', image: 'images/fruits/ch15_apple_red_v1.webp' },
      cat_item: { word: 'This is a cat', sentence: 'This is a cat', image: 'images/animals/cat.webp' },
      teacher_item: { word: 'I am a teacher', sentence: 'I am a teacher', image: 'images/occupations/ch15_teacher_item_v1.webp' },
      eat_bread: { word: 'I eat bread', sentence: 'I eat bread', image: 'images/food/food_bread_1773075723895.webp' },
      bus_blue: { word: 'The bus is yellow', sentence: 'The bus is yellow', image: 'images/vehicles/ch15_bus_yellow_v1.webp' },
      dog_sleep: { word: 'The dog is sleeping', sentence: 'The dog is sleeping', image: 'images/animals/dog_sleeping.webp' },
      eat_apple: { word: 'I eat an apple', sentence: 'I eat an apple', image: 'images/verbs/verb_i_v2_eat_apple_bite_v2_1773652468439.webp' },
      drink_water: { word: 'I drink water', sentence: 'I drink water', image: 'images/verbs/verb_i_v2_drink_water_mirror_v2_1773652485146.webp' },
      big_house: { word: 'The house is big', sentence: 'The house is big', image: 'images/places/place_house_v2_big_small_arrow_v2_1773652502094.webp' },
      red_shirt: { word: 'I wear a red shirt', sentence: 'I wear a red shirt', image: 'images/clothing/ch15_red_shirt_v1.webp' },
      father_work: { word: 'My father is at work', sentence: 'My father is at work', image: 'images/family/family_father_v2_at_work_v2_1773652518794.webp' },
      see_bird: { word: 'I see a bird', sentence: 'I see a bird', image: 'images/animals/ch15_see_bird_v1.webp' },
      blue_eyes: { word: 'The eyes are blue', sentence: 'The eyes are blue', image: 'images/bodyparts/eye.webp' },
      ride_bicycle: { word: 'I ride a bicycle', sentence: 'I ride a bicycle', image: 'images/vehicles/ch15_ride_bicycle_v1.webp' },
      good_student: { word: 'He is a good student', sentence: 'He is a good student', image: 'images/occupations/student.webp' },
      hat_yellow21: { word: 'The hat is yellow', sentence: 'The hat is yellow', image: 'images/colourfull_things/hat_yellow_21_1773353338523.webp' },
      socks_white21: { word: 'The socks are white', sentence: 'The socks are white', image: 'images/colourfull_things/socks_white_21_1773353353754.webp' },
      jacket_brown21: { word: 'The jacket is brown', sentence: 'The jacket is brown', image: 'images/colourfull_things/jacket_brown_21_1773353370271.webp' },
      shoes_blue21: { word: 'The shoes are blue', sentence: 'The shoes are blue', image: 'images/colourfull_things/shoes_blue_21_1773353388726.webp' },
      scarf_pink21: { word: 'The scarf is pink', sentence: 'The scarf is pink', image: 'images/colourfull_things/scarf_pink_21_1773353402563.webp' },
      banana_yellow21: { word: 'The banana is yellow', sentence: 'The banana is yellow', image: 'images/colourfull_things/banana_yellow21.webp' },
      grapes_purple21: { word: 'The grapes are purple', sentence: 'The grapes are purple', image: 'images/colourfull_things/grapes_purple21.webp' },
      lemon_green21: { word: 'The lemon is green', sentence: 'The lemon is green', image: 'images/colourfull_things/lemon_green_21_1773353420502.webp' }
    },
    batches: [
      ['hungry', 'doctor_visit', 'go_school', 'drive_car', 'my_mother'],
      ['apple_red', 'cat_item', 'teacher_item', 'eat_bread', 'bus_blue'],
      ['dog_sleep', 'eat_apple', 'drink_water', 'big_house', 'red_shirt'],
      ['father_work', 'see_bird', 'blue_eyes', 'ride_bicycle', 'good_student'],
      ['hat_yellow21', 'socks_white21', 'jacket_brown21', 'shoes_blue21'],
      ['scarf_pink21', 'banana_yellow21', 'grapes_purple21', 'lemon_green21']
    ],
    transitions: [
      { icon: '🗣️', title: 'Cümle Kuruyorsun!', subtitle: 'Kelime bilgisini cümlelere dökmeye başladın.', next: 'Yeni Cümleler' },
      { icon: '🌟', title: 'Harika Gidiyorsun!', subtitle: 'Cümleler giderek daha doğal geliyor.', next: 'Daha Fazla Cümle' },
      { icon: '🚀', title: 'Mükemmel!', subtitle: 'Neredeyse bitirdin, devam et!', next: 'Daha Fazla Cümle' },
      { icon: '🎨', title: 'Renkli Dünyalar!', subtitle: 'Renkleri cümle içinde kullanıyorsun.', next: 'Daha Fazla Renk' },
      { icon: '👑', title: 'Harika!', subtitle: 'Son bir set kaldı!', next: 'Son Kelimeler' }
    ],
    wordPrompts: ['Which sentence matches?', 'Choose the action', 'What are they doing?'],
    speakPrompts: ['Read the sentence', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].sentence}"`
    ]
  },
  16: {
    isRepeatMode: true,
    items: {
      bus_trip: { word: 'I am on the bus', sentence: 'I am on the bus', image: 'images/vehicles/bus.webp' },
      family_car: { word: 'Mother and father are in the car', sentence: 'Mother and father are in the car', image: 'images/vehicles/car.webp' },
      go_hospital: { word: 'We go to the hospital', sentence: 'We go to the hospital', image: 'images/places/go_hospital.webp' },
      grand_meal: { word: 'Grandfather and grandmother eat bread', sentence: 'Grandfather and grandmother eat bread', image: 'images/food/food_bread_1773075723895.webp' },
      driver_market: { word: 'The driver is at the market', sentence: 'The driver is at the market', image: 'images/places/market.webp' },
      baby_water: { word: 'The baby drinks water', sentence: 'The baby drinks water', image: 'images/food/food_water_1773075740123.webp' }
    },
    batches: [['bus_trip', 'family_car', 'go_hospital', 'grand_meal', 'driver_market', 'baby_water']],
    transitions: [
      { icon: '🗣️', title: 'First round done!', subtitle: 'Repeat the sentences slowly.', next: 'Last 3 sentences' }
    ],
    wordPrompts: ['Listen first, then repeat', 'I will say it slowly—repeat after me', 'Listen carefully and repeat'],
    speakPrompts: ['Repeat after me', 'Say the sentence']
  },
  17: {
    items: {
      eat_bread17: { word: 'I eat bread', sentence: 'I eat [bread]', options: ['bread', 'rice', 'cheese'], image: 'images/food/food_bread_1773075723895.webp' },
      drink_water17: { word: 'I drink water', sentence: 'I drink [water]', options: ['water', 'milk', 'soup'], image: 'images/food/food_water_1773075740123.webp' },
      red_car17: { word: 'The car is green', sentence: 'The car is [green]', options: ['green', 'red', 'blue'], image: 'images/vehicles/car.webp' },
      bus_school17: { word: 'We take the bus to school', sentence: 'We take the bus to [school]', options: ['school', 'park', 'market'], image: 'images/places/school.webp' },
      father_market17: { word: 'Father goes to the market', sentence: 'Father goes to the [market]', options: ['market', 'hospital', 'park'], image: 'images/places/market.webp' },
      mother_kitchen17: { word: 'Mother cooks rice', sentence: 'Mother cooks [rice]', options: ['rice', 'bread', 'soup'], image: 'images/food/food_rice_1773075860734.webp' },
      blue_shirt17: { word: 'The shirt is blue', sentence: 'The shirt is [blue]', options: ['blue', 'red', 'yellow'], image: 'images/clothing/shirt.webp' },
      doctor_hospital17: { word: 'The doctor is at the hospital', sentence: 'The doctor is at the [hospital]', options: ['hospital', 'school', 'market'], image: 'images/places/hospital.webp' },
      children_park17: { word: 'The children play in the park', sentence: 'The children play in the [park]', options: ['park', 'house', 'school'], image: 'images/places/children_park.webp' },
      baby_milk17: { word: 'The baby drinks milk', sentence: 'The baby drinks [milk]', options: ['milk', 'water', 'juice'], image: 'images/food/food_milk_1773075771555.webp' }
    },
    batches: [
      ['eat_bread17', 'drink_water17', 'red_car17', 'bus_school17', 'father_market17'],
      ['mother_kitchen17', 'blue_shirt17', 'doctor_hospital17', 'children_park17', 'baby_milk17']
    ],
    transitions: [
      { icon: '✏️', title: 'Halfway there!', subtitle: 'Keep completing the sentences.', next: 'Final set' }
    ],
    wordPrompts: ['Fill in the blank', 'What belongs here?', 'Complete the sentence'],
    speakPrompts: ['Read the full sentence', 'Say it out loud'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  18: {
    isRepeatMode: true,
    items: {
      cat_apple: { word: 'The cat eats a red apple', sentence: 'The cat eats a red apple', image: 'images/animals/cat_apple.webp' },
      bird_tree: { word: 'A green bird sits on a tree', sentence: 'A green bird sits on a tree', image: 'images/animals/bird_tree.webp' },
      rabbit_carrot: { word: 'The rabbit eats a carrot', sentence: 'The rabbit eats a carrot', image: 'images/animals/rabbit_carrot.webp' },
      yellow_bus: { word: 'I see a yellow bus', sentence: 'I see a yellow bus', image: 'images/vehicles/bus_yellow.webp' },
      dog_hat: { word: 'The dog sits and smiles', sentence: 'The dog sits and smiles', image: 'images/animals/dog_sits_smiles.webp' },
      two_fish: { word: 'I see one fish', sentence: 'I see one fish', image: 'images/animals/one_fish.webp' },
      fish_swim: { word: 'The fish swims fast', sentence: 'The fish swims fast', image: 'images/animals/fish_swims.webp' },
      cat_sleep: { word: 'The cat is sleeping', sentence: 'The cat is sleeping', image: 'images/animals/cat_sleeping_new.webp' },
      dog_run: { word: 'The dog runs fast', sentence: 'The dog runs fast', image: 'images/animals/dog_runs.webp' },
      bird_fly: { word: 'The bird flies high', sentence: 'The bird flies high', image: 'images/animals/bird_flies.webp' },
      cat_jump: { word: 'The cat jumps high', sentence: 'The cat jumps high', image: 'images/animals/cat_jumps.webp' },
      dog_happy: { word: 'The dog is happy', sentence: 'The dog is happy', image: 'images/animals/dog_happy.webp' },
      bird_blue: { word: 'The bird is blue', sentence: 'The bird is blue', image: 'images/animals/bird_blue.webp' }
    },
    batches: [
      ['cat_apple', 'bird_tree', 'rabbit_carrot', 'yellow_bus', 'dog_hat', 'cat_jump'],
      ['two_fish', 'fish_swim', 'cat_sleep', 'dog_run', 'bird_fly', 'dog_happy', 'bird_blue']
    ],
    transitions: [{ icon: '🦁', title: 'Amazing!', subtitle: 'You are an action star!', next: 'Next round' }],
    wordPrompts: ['Listen and repeat', 'Say it slowly'],
    speakPrompts: ['Repeat after me', 'Say the sentence']
  },
  19: {
    isRepeatMode: true,
    items: {
      mother_kitchen: { word: 'Mother is in the kitchen', sentence: 'Mother is in the kitchen', image: 'images/family/mother_kitchen.webp' },
      father_car: { word: 'Father drives a blue car', sentence: 'Father drives a blue car', image: 'images/family/father_car.webp' },
      grandma_park: { word: 'Grandmother walks in the park', sentence: 'Grandmother walks in the park', image: 'images/family/grandmother_park.webp' },
      brother_school: { word: 'Brother goes to school', sentence: 'Brother goes to school', image: 'images/family/brother_school.webp' },
      sister_milk: { word: 'Sister drinks milk', sentence: 'Sister drinks milk', image: 'images/family/sister_milk.webp' },
      family_home: { word: 'We are at home', sentence: 'We are at home', image: 'images/family/family_home.webp' },
      mother_read: { word: 'Mother reads a book', sentence: 'Mother reads a book', image: 'images/family/mother_reading.webp' },
      father_cooks: { word: 'Father cooks dinner', sentence: 'Father cooks dinner', image: 'images/family/father_cooking.webp' },
      sister_smiles: { word: 'Sister smiles happily', sentence: 'Sister smiles happily', image: 'images/family/sister_smiles.webp' },
      baby_happy: { word: 'The baby is happy', sentence: 'The baby is happy', image: 'images/family/family_baby_1773076057187.webp' },
      grandpa_reads: { word: 'Grandfather reads a book', sentence: 'Grandfather reads a book', image: 'images/family/family_grandfather_1773076117483.webp' },
      family_park: { word: 'The family plays in the park', sentence: 'The family plays in the park', image: 'images/places/park.webp' }
    },
    batches: [
      ['mother_kitchen', 'father_car', 'grandma_park', 'brother_school', 'sister_milk', 'grandpa_reads'],
      ['family_home', 'mother_read', 'father_cooks', 'sister_smiles', 'baby_happy', 'family_park']
    ],
    transitions: [{ icon: '🏠', title: 'Great Job!', subtitle: 'Family and home sentences mastered.', next: 'Well done!' }],
    wordPrompts: ['Listen and repeat', 'Say it slowly'],
    speakPrompts: ['Repeat after me', 'Say the sentence']
  },
  20: {
    isRepeatMode: true,
    items: {
      open_door20: { word: 'The door is open', sentence: 'The door is open', image: 'images/home_items/door_open_20_1773353180045.webp' },
      sit_chair20: { word: 'Sit on the chair', sentence: 'Sit on the chair', image: 'images/home_items/sit_chair.webp' },
      lamp_bright20: { word: 'The lamp is bright', sentence: 'The lamp is bright', image: 'images/home_items/lamp_bright_20_1773353209893.webp' },
      window_open20: { word: 'The window is open', sentence: 'The window is open', image: 'images/home_items/window_open_20_1773353226258.webp' },
      sofa_soft20: { word: 'The sofa is soft', sentence: 'The sofa is soft', image: 'images/home_items/sofa_soft_20_1773353242220.webp' },
      mirror_clean20: { word: 'The mirror is clean', sentence: 'The mirror is clean', image: 'images/home_items/mirror_clean_20_1773353260023.webp' },
      eat_table20: { word: 'The table is big', sentence: 'The table is big', image: 'images/home_items/table_big_20_1773353277095.webp' },
      sleep_bed20: { word: 'I sleep in the bed', sentence: 'I sleep in the bed', image: 'images/home_items/bed_sleep_20_1773353292508.webp' }
    },
    batches: [
      ['open_door20', 'sit_chair20', 'lamp_bright20', 'window_open20'],
      ['sofa_soft20', 'mirror_clean20', 'eat_table20', 'sleep_bed20']
    ],
    transitions: [{ icon: '🛋️', title: 'Great start!', subtitle: 'Keep repeating home sentences.', next: 'More home lines' }],
    wordPrompts: ['Listen first, then repeat', 'Repeat after me', 'Say it clearly'],
    speakPrompts: ['Repeat this sentence', 'Say it out loud']
  },
  21: {
    isReview: true,
    wordPrompts: ['Which sentence matches?', 'Identify the Phase 3 item', 'Select the correct sentence'],
    imgPrompts: [
      (k, S) => `Which image shows: "${window.CHAPTER_DATA[S.chapterId].items[k].sentence || window.CHAPTER_DATA[S.chapterId].items[k].word}"`,
      (k, S) => `Find the picture for: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ],
    speakPrompts: ['Read the sentence', 'Say it clearly'],
    get allReviewItems() {
      const items = {};
      // Include current phase (15-20)
      for (let ch = 15; ch <= 20; ch++) {
        const chData = window.CHAPTER_DATA[ch];
        if (chData && chData.items) {
          Object.entries(chData.items).forEach(([key, val]) => {
            items[`ch${ch}_${key}`] = { ...val, sourceChapter: ch, originalKey: key };
          });
        }
      }
      // ALSO include Chapter 10 for the Home Scene targets
      const ch10 = window.CHAPTER_DATA[10];
      if (ch10 && ch10.items) {
        Object.entries(ch10.items).forEach(([key, val]) => {
          items[`ch10_${key}`] = { ...val, sourceChapter: 10, originalKey: key };
        });
      }
      return items;
    },
    get items() { return this.allReviewItems; }
  },
  22: {
    items: {
      pron_he: { word: 'he', image: 'images/pronouns/pron_he.webp' },
      pron_she: { word: 'she', image: 'images/family/family_mother_1773075997792.webp' },
      pron_it: { word: 'it', image: 'images/animals/dog.webp' },
      pron_they: { word: 'they', image: 'images/family/family_home.webp' },
      pron_we: { word: 'we', image: 'images/pronouns/pron_we.webp' },
      pron_you: { word: 'you', color: '#FFF3E0', emoji: '🫵' },
      pron_i: { word: 'I', image: 'images/pronouns/pron_i_v2_mirror_point_v2_1773651368293.webp' },
      poss_his: { word: 'his', image: 'images/possessives/poss_his_v3_book_arrow_v2_1773651384133.webp' },
      poss_her: { word: 'her', image: 'images/possessives/poss_her_v3_hat_arrow_1773630467553.webp' },
      poss_its: { word: 'its', image: 'images/possessives/poss_its_v3_yarn_arrow_v2_1773630483676.webp' },
      poss_their: { word: 'their', image: 'images/possessives/poss_their_v3_dog_arrow_v2_1773651416435.webp' },
      poss_my: { word: 'my', image: 'images/possessives/poss_my_v3_phone_arrow_v2_1773651451526.webp' },
      poss_your: { word: 'your', image: 'images/possessives/poss_your_v3_guitar_arrow_v2_1773651434309.webp' },
      poss_babys: { word: "baby's", image: 'images/possessives/poss_babys.webp' },
      poss_boys: { word: "boy's", image: 'images/possessives/poss_boys_v3_car_arrow_v2_1773630502208.webp' },
      poss_girls: { word: "girl's", image: 'images/possessives/poss_girls_v3_gift_arrow_v2_1773651399139.webp' }
    },
    batches: [
      ['pron_he', 'pron_she', 'pron_it', 'pron_they', 'pron_we', 'pron_you', 'pron_i'],
      ['poss_his', 'poss_her', 'poss_its', 'poss_their', 'poss_my', 'poss_your', 'poss_babys', 'poss_boys', 'poss_girls']
    ],
    transitions: [{ icon: '👥', title: 'Great job!', subtitle: 'Keep practicing pronouns and possession.', next: 'Next set' }],
    wordPrompts: ['Who is this?', 'Pick the correct word', 'Select the pronoun'],
    speakPrompts: ['Say the word', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  23: {
    isRepeatMode: true,
    items: {
      s_i_happy: { word: 'I am happy', sentence: 'I am happy', image: 'images/sentences/i_am_happy.webp' },
      s_you_friend: { word: 'You are my friend', sentence: 'You are my friend', image: 'images/sentences/you_are_my_friend.webp' },
      s_he_boy: { word: 'He is a boy', sentence: 'He is a boy', image: 'images/sentences/he_is_a_boy.webp' },
      s_she_girl: { word: 'She is a girl', sentence: 'She is a girl', image: 'images/sentences/she_is_a_girl.webp' },
      s_it_cat: { word: 'It is a cat', sentence: 'It is a cat', image: 'images/animals/cat.webp' },
      s_we_family: { word: 'We are a family', sentence: 'We are a family', image: 'images/pronouns/pron_we.webp' },
      s_they_playing: { word: 'They are playing', sentence: 'They are playing', image: 'images/family/family_home.webp' }
    },
    batches: [
      ['s_i_happy', 's_you_friend', 's_he_boy', 's_she_girl'],
      ['s_it_cat', 's_we_family', 's_they_playing']
    ],
    transitions: [{ icon: '👤', title: 'Great job!', subtitle: 'You are learning simple sentences.', next: 'Next set' }],
    wordPrompts: ['Which sentence matches?', 'Choose the action', 'What do you see?'],
    speakPrompts: ['Read the sentence', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  24: {
    isRepeatMode: true,
    items: {
      s_my_apple: { word: 'My apple is red', sentence: 'My apple is red', image: 'images/possessives/poss_my_v2_apple_mirror_v2_1773630532257.webp' },
      s_your_guitar: { word: 'Your guitar is loud', sentence: 'Your guitar is loud', image: 'images/possessives/poss_your_v3_guitar_arrow_v2_1773651434309.webp' },
      s_his_book: { word: 'His book is blue', sentence: 'His book is blue', image: 'images/possessives/poss_his_v3_book_arrow_v2_1773651384133.webp' },
      s_her_hat: { word: 'Her hat is stylish', sentence: 'Her hat is stylish', image: 'images/possessives/poss_her_v3_hat_arrow_1773630467553.webp' },
      s_its_ball: { word: 'Its ball is colorful', sentence: 'Its ball is colorful', image: 'images/possessives/poss_its_v3_yarn_arrow_v2_1773630483676.webp' },
      s_their_dog: { word: 'Their dog is friendly', sentence: 'Their dog is friendly', image: 'images/possessives/poss_their_v3_dog_arrow_v2_1773651416435.webp' },
      s_babys_rattle: { word: "The baby's rattle is colorful", sentence: "The baby's rattle is colorful", image: 'images/possessives/poss_babys.webp' }
    },
    batches: [
      ['s_my_apple', 's_your_guitar', 's_his_book', 's_her_hat'],
      ['s_its_ball', 's_their_dog', 's_babys_rattle']
    ],
    transitions: [{ icon: '🔑', title: 'Excellent!', subtitle: 'Now you can talk about things you own.', next: 'Finish' }],
    wordPrompts: ['Which sentence matches?', 'Choose the possessive', 'Practice ownership'],
    speakPrompts: ['Read the sentence', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ]
  },
  25: {
    isRepeatMode: true,
    items: {
      bus_stop: { word: 'The bus stops here', sentence: 'The bus stops here', image: 'images/vehicles/bus_stop.webp' },
      car_fast: { word: 'The car goes fast', sentence: 'The car goes fast', image: 'images/vehicles/car_fast.webp' },
      bicycle_ride: { word: 'I ride my bicycle', sentence: 'I ride my bicycle', image: 'images/vehicles/bicycle_ride.webp' },
      train_long: { word: 'The train is long', sentence: 'The train is long', image: 'images/vehicles/train_long.webp' },
      airplane_high: { word: 'The airplane flies high', sentence: 'The airplane flies high', image: 'images/vehicles/airplane.webp' },
      boat_water: { word: 'The boat is on the water', sentence: 'The boat is on the water', image: 'images/vehicles/boat.webp' },
      truck_big: { word: 'The truck is big', sentence: 'The truck is big', image: 'images/vehicles/truck.webp' },
      scooter_small: { word: 'The scooter is small', sentence: 'The scooter is small', image: 'images/vehicles/scooter.webp' }
    },
    batches: [
      ['bus_stop', 'car_fast', 'bicycle_ride', 'train_long'],
      ['airplane_high', 'boat_water', 'truck_big', 'scooter_small']
    ],
    transitions: [{ icon: '🚗', title: 'Moving along!', subtitle: 'Keep repeating transport sentences.', next: 'Second set' }],
    wordPrompts: ['Listen first, then repeat', 'Repeat after me', 'Say it clearly'],
    speakPrompts: ['Repeat this sentence', 'Say it out loud']
  },
  26: {
    items: {
      v_i_eat: { word: 'I eat', sentence: 'I eat', image: 'images/verbs/v26_i_eat_dinner_premium_v1_1773764012055.webp' },
      v_she_walks: { word: 'She walks', sentence: 'She walks', image: 'images/verbs/v26_she_walks_premium_v1_1773763897147.webp' },
      v_they_watch: { word: 'They watch', sentence: 'They watch', image: 'images/verbs/v26_they_watch_premium_v1_1773763919160.webp' },
      v_it_runs: { word: 'It runs', sentence: 'It runs', image: 'images/verbs/v26_it_runs_premium_v1_1773763938394.webp' },
      v_we_drink: { word: 'We drink', sentence: 'We drink', image: 'images/verbs/v26_we_drink_premium_v1_1773763961236.webp' },
      v_you_sleep: { word: 'You sleep', sentence: 'You sleep', image: 'images/verbs/v26_you_sleep_premium_v1_1773763978953.webp' },
      v_it_jumps: { word: 'It jumps', sentence: 'It jumps', image: 'images/verbs/v26_it_jumps_premium_v1_1773764349536.webp' },
      v_i_speak: { word: 'I speak', sentence: 'I speak', image: 'images/verbs/verb_i_v2_speak_mirror_v2_1773651351878.webp' },
      v_she_reads: { word: 'She reads', sentence: 'She reads', image: 'images/verbs/v26_she_reads_premium_v1_1773764368196.webp' },
      v_they_sing: { word: 'They sing', sentence: 'They sing', image: 'images/verbs/verb_they_v2_sing_notes_v2_1773630547420.webp' },
      v_he_writes: { word: 'He writes', sentence: 'He writes', image: 'images/verbs/v26_he_writes_premium_v1_1773764051303.webp' },
      v_we_listen: { word: 'We listen', sentence: 'We listen', image: 'images/verbs/v26_we_listen_premium_v1_1773764071225.webp' },
      v_you_sit: { word: 'You sit', sentence: 'You sit', image: 'images/verbs/v26_you_sit_premium_v1_1773764091139.webp' },
      v_it_flies: { word: 'It flies', sentence: 'It flies', image: 'images/verbs/v26_it_flies_premium_v1_1773764384883.webp' },
      v_i_stand: { word: 'I stand', sentence: 'I stand', image: 'images/verbs/v26_i_stand_premium_v1_1773764110820.webp' },
      v_she_smiles: { word: 'She smiles', sentence: 'She smiles', image: 'images/family/sister_smiles.webp' },
      v_they_laugh: { word: 'They laugh', sentence: 'They laugh', image: 'images/family/ch26_they_laugh_v1.webp' },
      v_he_plays: { word: 'He plays', sentence: 'He plays', image: 'images/family/ch26_he_plays_v1.webp' },
      v_we_cook: { word: 'We cook', sentence: 'We cook', image: 'images/family/ch26_we_cook_v1.webp' },
      v_you_wash: { word: 'You wash', sentence: 'You wash', image: 'images/verbs/v26_you_wash_premium_v1_1773764030297.webp' }
    },
    batches: [
      ['v_i_eat', 'v_she_walks', 'v_they_watch', 'v_it_runs', 'v_we_drink'],
      ['v_you_sleep', 'v_it_jumps', 'v_i_speak', 'v_she_reads', 'v_they_sing'],
      ['v_he_writes', 'v_we_listen', 'v_you_sit', 'v_it_flies', 'v_i_stand'],
      ['v_she_smiles', 'v_they_laugh', 'v_he_plays', 'v_we_cook', 'v_you_wash']
    ],
    transitions: [
      { icon: '🏃', title: 'Action time!', subtitle: 'Süper gidiyorsun, devam et!', next: 'Set 2' },
      { icon: '🌟', title: 'Harika gidiyorsun!', subtitle: 'Günlük fiillerle devam ediyoruz.', next: 'Set 3' },
      { icon: '🔥', title: 'Mükemmel!', subtitle: 'Az kaldı, son sete geçiyoruz.', next: 'Son Set' }
    ],
    wordPrompts: ['Which sentence matches?', 'Choose the action', 'What are they doing?'],
    speakPrompts: ['Read the sentence', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].sentence}"`
    ]
  },
  27: {
    items: {
      v_i_work: { word: 'I work', sentence: 'I work', image: 'images/verbs/ch27_i_work_v1.webp' },
      v_she_cleans: { word: 'She cleans', sentence: 'She cleans', image: 'images/verbs/verb_she_v3_cleans_v2_1773652987130.webp' },
      v_they_travel: { word: 'They travel', sentence: 'They travel', image: 'images/verbs/ch27_they_travel_v1.webp' },
      v_he_drives: { word: 'He drives', sentence: 'He drives', image: 'images/verbs/ch27_he_drives_v1.webp' },
      v_we_swim: { word: 'We swim', sentence: 'We swim', image: 'images/verbs/verb_we_v3_swim_fish_v2_1773653001233.webp' },
      v_you_dance: { word: 'You dance', sentence: 'You dance', image: 'images/verbs/verb_you_v2_dance_premium_v2_1773653230487.webp' },
      v_it_crawls: { word: 'It crawls', sentence: 'It crawls', image: 'images/verbs/verb_it_v2_crawls_bug_v2_1773653194123_1773653245123.webp' },
      v_i_think: { word: 'I think', sentence: 'I think', image: 'images/verbs/verb_i_v2_think_mirror_v2_1773671042123_1773672272400.webp' },
      v_she_draws: { word: 'She draws', sentence: 'She draws', image: 'images/verbs/ch27_she_draws_v1.webp' },
      v_they_shout: { word: 'They shout', sentence: 'They shout', image: 'images/verbs/verb_they_v2_shout_crowd_v2_1773671042123_1773672289788.webp' },
      v_he_cries: { word: 'He cries', sentence: 'He cries', image: 'images/verbs/v27_he_cries_final_v8_1773750480000_1316_1773742215055.webp' },
      v_we_wait: { word: 'We wait', sentence: 'We wait', image: 'images/verbs/v27_we_wait_final_v8_1773750480000_1316_1773742233870.webp' },
      v_you_buy: { word: 'You buy', sentence: 'You buy', image: 'images/verbs/v27_you_buy_final_v9_1773750840000_1317_1773742294403.webp' },
      v_it_grows: { word: 'It grows', sentence: 'It grows', image: 'images/verbs/v27_it_grows_final_v9_1773750840000_1317_1773742313303.webp' },
      v_i_help: { word: 'I help', sentence: 'I help', image: 'images/verbs/v27_i_help_final_v10_1773751320000_1318_1773742341353.webp' },
      v_he_carries: { word: 'He carries', sentence: 'He carries', image: 'images/verbs/v27_he_carries_final_v11_1773751800000_1319_1773742420458.webp' },
      v_they_are_happy: { word: 'They are happy', sentence: 'They are happy', image: 'images/verbs/v27_they_are_happy_final_v11_1773751800000_1319_1773742434579.webp' },
      v_he_opens: { word: 'He opens', sentence: 'He opens', image: 'images/verbs/v27_he_opens_final_v10_1773751320000_1318_1773742358013.webp' },
      v_we_close: { word: 'We close', sentence: 'We close', image: 'images/verbs/v27_we_close_final_v10_1773751320000_1318_1773742371639.webp' },
      v_you_jump: { word: 'You jump', sentence: 'You jump', image: 'images/verbs/v27_you_jump_final_v10_1773751320000_1318_1773742386779.webp' }
    },
    batches: [
      ['v_i_work', 'v_she_cleans', 'v_they_travel', 'v_he_drives', 'v_we_swim'],
      ['v_you_dance', 'v_it_crawls', 'v_i_think', 'v_she_draws', 'v_they_shout'],
      ['v_he_cries', 'v_we_wait', 'v_you_buy', 'v_it_grows', 'v_i_help'],
      ['v_he_opens', 'v_we_close', 'v_you_jump', 'v_he_carries', 'v_they_are_happy']
    ],
    transitions: [
      { icon: '🚗', title: 'Devam edelim!', subtitle: 'Yeni fiiller öğreniyorsun.', next: 'Set 2' },
      { icon: '📈', title: 'İlerleme harika!', subtitle: 'Kelimeler hafızana kazınıyor.', next: 'Set 3' },
      { icon: '🥇', title: 'Bayağı yol aldık!', subtitle: 'Neredeyse bitti!', next: 'Son Set' }
    ],
    wordPrompts: ['Which sentence matches?', 'Choose the action', 'What are they doing?'],
    speakPrompts: ['Read the sentence', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].sentence}"`
    ]
  },
  28: {
    isReview: true,
    title: 'Grand Review 4',
    chapters: [22, 23, 24, 25, 26, 27],
    get allReviewItems() {
      const items = {};
      [22, 23, 24, 25, 26, 27].forEach(chId => {
        const chData = window.CHAPTER_DATA[chId];
        if (chData && chData.items) {
          Object.entries(chData.items).forEach(([key, val]) => {
            items[`ch${chId}_${key}`] = { ...val, sourceChapter: chId, originalKey: key };
          });
        }
      });
      // ALSO include Chapter 5 for the Wardrobe Scene targets
      const ch5 = window.CHAPTER_DATA[5];
      if (ch5 && ch5.items) {
        Object.entries(ch5.items).forEach(([key, val]) => {
          items[`ch5_${key}`] = { ...val, sourceChapter: 5, originalKey: key };
        });
      }
      return items;
    },
    transitions: [
      { icon: '🏁', title: 'Phase 4 Tamamlandı!', subtitle: 'Harika bir ilerleme kaydettin.', next: 'Bitir' }
    ],
    wordPrompts: ['Which sentence matches?', 'Choose the action', 'What are they doing?'],
    speakPrompts: ['Read the sentence', 'Say it clearly'],
    imgPrompts: [
      (k, S) => `Which image matches: "${window.CHAPTER_DATA[S.chapterId].items[k].sentence || window.CHAPTER_DATA[S.chapterId].items[k].word}"`
    ],
    get items() { return this.allReviewItems; }
  },
  29: {
    isRepeatMode: true,
    items: {
      hello: { word: 'Hello!', sentence: 'Hello!', image: 'images/dialogue/ch29_hello_comic_3d_v1_1773671042123_1773672305146.webp' },
      hi: { word: 'Hi!', sentence: 'Hi!', image: 'images/dialogue/ch29_hi_comic_3d_v1_1773671042123_1773672320345.webp' },
      how_are_you: { word: 'How are you?', sentence: 'How are you?', image: 'images/dialogue/ch29_how_are_you_comic_v1_1773682243123_1773683477254.webp' },
      whats_up: { word: 'What\'s up?', sentence: 'What\'s up?', image: 'images/dialogue/ch29_whats_up_comic_v1_1773682243123_1773683491833.webp' },
      im_fine: { word: 'I\'m fine.', sentence: 'I\'m fine.', image: 'images/dialogue/ch29_im_fine_comic_v1_1773682243123_1773683508849.webp' },
      fine: { word: 'Fine.', sentence: 'Fine.', image: 'images/dialogue/ch29_fine_comic_v1_1773763831326.webp' },
      great: { word: 'Great!', sentence: 'Great!', image: 'images/dialogue/ch29_great_comic_v1_1773682243123_1773683523014.webp' },
      im_good_and_you: { word: 'I\'m good and you?', sentence: 'I\'m good and you?', image: 'images/dialogue/ch29_good_and_you_comic_v1_1773763851349.webp' },
      im_good_how_about_you: { word: 'I\'m good and how about you?', sentence: 'I\'m good and how about you?', image: 'images/dialogue/ch29_good_how_about_you_comic_v1_1773763869616.webp' }
    },
    batches: [
      ['hello', 'hi', 'how_are_you'],
      ['im_fine', 'fine', 'great'],
      ['whats_up', 'im_good_and_you', 'im_good_how_about_you']
    ],
    transitions: [
      { icon: '👋', title: 'Selamlaşmalar!', subtitle: 'Temel nezaket kurallarını öğrendin.', next: 'Set 2' },
      { icon: '😊', title: 'Nasılsın?', subtitle: 'Duygularını ifade etmeye başladın.', next: 'Set 3' }
    ],
    speakPrompts: ['Speak the dialogue', 'Say it naturally']
  },
  30: {
    isRepeatMode: true,
    items: {
      eleven: { word: 'Eleven', sentence: 'Eleven', image: 'images/numbers/ch30_num_11_v2_1773724155000_1773724215553.webp' },
      twelve: { word: 'Twelve', sentence: 'Twelve', image: 'images/numbers/ch30_num_12_v2_1773724155000_1773724231695.webp' },
      thirteen: { word: 'Thirteen', sentence: 'Thirteen', image: 'images/numbers/ch30_num_13_v2_1773724155000_1773724246024.webp' },
      fourteen: { word: 'Fourteen', sentence: 'Fourteen', image: 'images/numbers/ch30_num_14_v2_1773724155000_1773724260935.webp' },
      fifteen: { word: 'Fifteen', sentence: 'Fifteen', image: 'images/numbers/ch30_num_15_v2_1773724155000_1773724275428.webp' },
      sixteen: { word: 'Sixteen', sentence: 'Sixteen', image: 'images/numbers/ch30_num_16_v2_1773724155000_1773724291226.webp' },
      seventeen: { word: 'Seventeen', sentence: 'Seventeen', image: 'images/numbers/ch30_num_17_v2_1773724155000_1773724308206.webp' },
      eighteen: { word: 'Eighteen', sentence: 'Eighteen', image: 'images/numbers/ch30_num_18_v2_1773724155000_1773724324933.webp' },
      nineteen: { word: 'Nineteen', sentence: 'Nineteen', image: 'images/numbers/ch30_num_19_v2_1773724155000_1773724380818.webp' },
      twenty: { word: 'Twenty', sentence: 'Twenty', image: 'images/numbers/ch30_num_20_v2_1773724155000_1773724394109.webp' }
    },
    batches: [
      ['eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'],
      ['sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
    ],
    transitions: [
      { icon: '🔢', title: 'Sayılar devam ediyor!', subtitle: '11\'den 15\'e kadar öğrendin.', next: 'Set 2' }
    ],
    wordPrompts: ['Which number is this?', 'Select the number'],
    speakPrompts: ['Pronounce the number', 'Say it clearly']
  },
  31: {
    isRepeatMode: true,
    items: {
      twenty: { word: 'Twenty', sentence: 'Twenty', image: 'images/numbers/ch30_num_20_v2_1773724155000_1773724394109.webp' },
      thirty: { word: 'Thirty', sentence: 'Thirty', image: 'images/numbers/ch31_num_30_v2_1773724155000_1773724406887.webp' },
      forty: { word: 'Forty', sentence: 'Forty', image: 'images/numbers/ch31_num_40_v2_1773724155000_1773724420861.webp' },
      fifty: { word: 'Fifty', sentence: 'Fifty', image: 'images/numbers/ch31_num_50_v2_1773724155000_1773724436705.webp' },
      sixty: { word: 'Sixty', sentence: 'Sixty', image: 'images/numbers/ch31_num_60_v1_1773724155000_1773724450331.webp' },
      seventy: { word: 'Seventy', sentence: 'Seventy', image: 'images/numbers/ch31_num_70_v1_1773724155000_1773724461559.webp' },
      eighty: { word: 'Eighty', sentence: 'Eighty', image: 'images/numbers/ch31_num_80_v1_1773724155000_1773724475514.webp' },
      ninety: { word: 'Ninety', sentence: 'Ninety', image: 'images/numbers/ch31_num_90_v1_1773724155000_1773724539891.webp' },
      hundred: { word: 'One hundred', sentence: 'One hundred', image: 'images/numbers/ch31_num_100_final_v9_1773750840000_1317_1773742258174.webp' },
      thousand: { word: 'One thousand', sentence: 'One thousand', image: 'images/numbers/ch31_num_1000_final_v9_1773750840000_1317_1773742277417.webp' }
    },
    batches: [
      ['twenty', 'thirty', 'forty', 'fifty'],
      ['sixty', 'seventy', 'eighty', 'ninety', 'hundred', 'thousand']
    ],
    transitions: [
      { icon: '🔢', title: 'Büyük Sayılar!', subtitle: '10\'ar 10\'ar saymayı öğreniyoruz.', next: 'Set 2' }
    ],
    wordPrompts: ['Which number is this?', 'Select the number'],
    speakPrompts: ['Pronounce the number', 'Say it clearly']
  },
  32: {
    isRepeatMode: true,
    items: {
      where_from: { word: 'Where are you from?', sentence: 'Where are you from?', image: 'images/dialogue/v32_where_from_final_v11_1773751800000_1319_1773742464869.webp' },
      im_from_turkey: { word: 'I am from Turkey.', sentence: 'I am from Turkey.', image: 'images/dialogue/v32_turkey_final_v11_1773751800000_1319_1773742480793.webp' },
      how_old: { word: 'How old are you?', sentence: 'How old are you?', image: 'images/dialogue/v32_how_old_final_v12_1773752100000_1320_1773742520196.webp' },
      im_thirty: { word: 'I am thirty years old.', sentence: 'I am thirty years old.', image: 'images/dialogue/v32_age_final_v12_1773752100000_1320_1773742534825.webp' }
    },
    batches: [
      ['where_from', 'im_from_turkey', 'how_old', 'im_thirty']
    ],
    transitions: [
      { icon: '🌍', title: 'Harika Diyalog!', subtitle: 'Artık kendini tanıtabiliyorsun.', next: 'Kapanış' }
    ],
    wordPrompts: ['Answer the question', 'Choose the dialogue'],
    speakPrompts: ['Give an answer', 'Say it naturally']
  },
  33: {
    isQAMode: true,
    items: {
      where_is_father: { word: 'Where is your father?', sentence: 'My father is at work.', image: 'images/dialogue/ch33_father_work.webp' },
      where_is_he: { word: 'Where is he from?', sentence: 'He is from Italy.', image: 'images/dialogue/ch33_he_italy.webp' },
      what_is_his_name: { word: 'What is his name?', sentence: 'His name is Leo.', image: 'images/dialogue/ch33_name_leo.webp' },
      how_old_is_he: { word: 'How old is he?', sentence: 'He is ten years old.', image: 'images/dialogue/ch33_age_ten.webp' },
      where_is_she: { word: 'Where is she from?', sentence: 'She is from Spain.', image: 'images/dialogue/ch33_she_spain.webp' },
      what_is_her_name: { word: 'What is her name?', sentence: 'Her name is Mia.', image: 'images/dialogue/ch33_name_mia.webp' },
      is_he_doctor: { word: 'Is he a doctor?', sentence: 'Yes, he is.', image: 'images/dialogue/ch33_he_doctor.webp' },
      is_she_teacher: { word: 'Is she a teacher?', sentence: 'No, she is a student.', image: 'images/dialogue/ch33_she_student.webp' }
    },
    batches: [
      ['where_is_father', 'where_is_he', 'what_is_his_name', 'how_old_is_he'],
      ['where_is_she', 'what_is_her_name', 'is_he_doctor', 'is_she_teacher']
    ],
    transitions: [
      { icon: '👨‍👩‍👧‍👦', title: 'Aile ve Kişiler!', subtitle: 'Harika gidiyorsun.', next: 'Daha fazla soru' }
    ],
    wordPrompts: ['Look at the image', 'Match Q&A'],
    speakPrompts: ['Ask the question', 'Give the answer']
  },
  34: {
    isQAMode: true,
    items: {
      what_is_this: { word: 'What is this?', sentence: 'This is a smartphone.', image: 'images/dialogue/ch34_this_phone.webp' },
      what_is_that: { word: 'What is that?', sentence: 'That is a blue car.', image: 'images/dialogue/ch34_that_car.webp' },
      whose_bag: { word: 'Whose bag is this?', sentence: 'This is my bag.', image: 'images/dialogue/ch34_my_bag.webp' },
      whose_cat: { word: 'Whose cat is this?', sentence: 'This is her cat.', image: 'images/custom/ch34_her_cat.webp' },
      are_they_happy: { word: 'Are they happy?', sentence: 'Yes, they are.', image: 'images/custom/ch34_they_happy.webp' },
      is_it_big: { word: 'Is it big?', sentence: 'No, it is small.', image: 'images/custom/ch34_it_small.webp' },
      are_you_hungry: { word: 'Are you hungry?', sentence: 'Yes, I am.', image: 'images/custom/ch34_i_hungry.webp' },
      who_is_he: { word: 'Who is he?', sentence: 'He is my brother.', image: 'images/custom/ch34_he_brother.webp' }
    },
    batches: [
      ['what_is_this', 'what_is_that', 'whose_bag', 'whose_cat'],
      ['are_they_happy', 'is_it_big', 'are_you_hungry', 'who_is_he']
    ],
    transitions: [
      { icon: '❓', title: 'Nesne ve Aidiyet!', subtitle: 'Soruları çok iyi çözdün.', next: 'Grup 2' }
    ],
    wordPrompts: ['Which is the correct answer?', 'Complete the matching'],
    speakPrompts: ['Natural speech', 'Ask and answer']
  },
  35: {
    isReview: true,
    get allReviewItems() {
      const items = {};
      for (let ch = 29; ch <= 34; ch++) {
        const chData = window.CHAPTER_DATA[ch];
        if (chData && chData.items) {
          Object.entries(chData.items).forEach(([key, val]) => {
            items[`ch${ch}_${key}`] = { ...val, sourceChapter: ch, originalKey: key };
          });
        }
      }
      return items;
    },
    get items() { return this.allReviewItems; },
    transitions: [
      { icon: '🏆', title: 'Phase 5 Tamamlandı!', subtitle: 'Harika bir tekrar yaptın.', next: 'Phase 6' }
    ],
    wordPrompts: ['Review time!', 'Pick the correct one'],
    speakPrompts: ['Say it loud!', 'Practice makes perfect']
  },
  36: {
    items: {
      adj_big: { word: 'Big', sentence: 'The elephant is big.', image: 'images/dialogue/ch36_big_elephant.webp' },
      adj_small: { word: 'Small', sentence: 'The mouse is small.', image: 'images/custom/ch36_mouse_small_1773914273209.webp' },
      adj_good: { word: 'Good', sentence: 'This is good.', image: 'images/custom/ch36_good_final.webp' },
      adj_bad: { word: 'Bad', sentence: 'This is bad.', image: 'images/custom/ch36_bad_final.webp' },
      adj_happy: { word: 'Happy', sentence: 'I am happy.', image: 'images/custom/ch36_happy.webp' },
      adj_sad: { word: 'Sad', sentence: 'I am sad.', image: 'images/custom/ch36_sad.webp' },
      adj_fast: { word: 'Fast', sentence: 'This car is fast.', image: 'images/custom/ch36_fast.webp' },
      adj_slow: { word: 'Slow', sentence: 'This turtle is slow.', image: 'images/custom/ch36_slow.webp' }
    },
    batches: [
      ['adj_big', 'adj_small', 'adj_good', 'adj_bad'],
      ['adj_happy', 'adj_sad', 'adj_fast', 'adj_slow']
    ],
    transitions: [
      { icon: '📏', title: 'Boyutlar ve Durumlar!', subtitle: 'Sıfatları öğreniyoruz.', next: 'Duygular ve Hız' }
    ],
    wordPrompts: ['Sıfatı seç', 'Describe it'],
    speakPrompts: ['Telaffuz et']
  },
  37: {
    items: {
      adj_hot: { word: 'Hot', sentence: 'The sun is hot.', image: 'images/custom/ch37_hot_sun_1773914288948.webp' },
      adj_cold: { word: 'Cold', sentence: 'The ice is cold.', image: 'images/custom/ch37_cold_ice_1773914302369.webp' },
      adj_old: { word: 'Old', sentence: 'He is old.', image: 'images/custom/ch37_old_man_1773914323552.webp' },
      adj_young: { word: 'Young', sentence: 'She is young.', image: 'images/custom/ch37_young_girl_1773914336451.webp' },
      adj_beautiful: { word: 'Beautiful', sentence: 'The flower is beautiful.', image: 'images/custom/ch37_beautiful_flower_1773914350114.webp' },
      adj_ugly: { word: 'Ugly', sentence: 'The monster is ugly.', image: 'images/custom/ch37_ugly_monster_1773914364565.webp' },
      adj_cheap: { word: 'Cheap', sentence: 'It is cheap.', emoji: '🪙' },
      adj_expensive: { word: 'Expensive', sentence: 'It is expensive.', image: 'images/custom/ch37_diamond_1773914379175.webp' }
    },
    batches: [
      ['adj_hot', 'adj_cold', 'adj_old', 'adj_young'],
      ['adj_beautiful', 'adj_ugly', 'adj_cheap', 'adj_expensive']
    ],
    transitions: [
      { icon: '⚖️', title: 'Zıt Kavramlar!', subtitle: 'Çok iyi bir başlangıç.', next: 'Güzellik ve Değer' }
    ],
    wordPrompts: ['What is this?', 'Select the correct adjective'],
    speakPrompts: ['']
  },
  38: {
    items: {
      day_mon: { word: 'Monday', sentence: 'Today is Monday.', isCalendar: true, dayIndex: 0 },
      day_tue: { word: 'Tuesday', sentence: 'Today is Tuesday.', isCalendar: true, dayIndex: 1 },
      day_wed: { word: 'Wednesday', sentence: 'Today is Wednesday.', isCalendar: true, dayIndex: 2 },
      day_thu: { word: 'Thursday', sentence: 'Today is Thursday.', isCalendar: true, dayIndex: 3 },
      day_fri: { word: 'Friday', sentence: 'Today is Friday.', isCalendar: true, dayIndex: 4 },
      day_sat: { word: 'Saturday', sentence: 'Today is Saturday.', isCalendar: true, dayIndex: 5 },
      day_sun: { word: 'Sunday', sentence: 'Today is Sunday.', isCalendar: true, dayIndex: 6 }
    },
    batches: [
      ['day_mon', 'day_tue', 'day_wed', 'day_thu'],
      ['day_fri', 'day_sat', 'day_sun']
    ],
    transitions: [
      { icon: '📅', title: 'Hafta içi bitti!', subtitle: 'Hafta sonuna geçiyoruz.', next: 'Hafta Sonu' }
    ],
    wordPrompts: ['Select the day', 'What day is it?'],
    speakPrompts: ['Say the day']
  },
  39: {
    items: {
      mon_jan: { word: 'January', sentence: 'It is January.', isMonth: true, turkishName: 'Ocak', monthIndex: 0 },
      mon_feb: { word: 'February', sentence: 'It is February.', isMonth: true, turkishName: 'Şubat', monthIndex: 1 },
      mon_mar: { word: 'March', sentence: 'It is March.', isMonth: true, turkishName: 'Mart', monthIndex: 2 },
      mon_apr: { word: 'April', sentence: 'It is April.', isMonth: true, turkishName: 'Nisan', monthIndex: 3 },
      mon_may: { word: 'May', sentence: 'It is May.', isMonth: true, turkishName: 'Mayıs', monthIndex: 4 },
      mon_jun: { word: 'June', sentence: 'It is June.', isMonth: true, turkishName: 'Haziran', monthIndex: 5 },
      mon_jul: { word: 'July', sentence: 'It is July.', isMonth: true, turkishName: 'Temmuz', monthIndex: 6 },
      mon_aug: { word: 'August', sentence: 'It is August.', isMonth: true, turkishName: 'Ağustos', monthIndex: 7 },
      mon_sep: { word: 'September', sentence: 'It is September.', isMonth: true, turkishName: 'Eylül', monthIndex: 8 },
      mon_oct: { word: 'October', sentence: 'It is October.', isMonth: true, turkishName: 'Ekim', monthIndex: 9 },
      mon_nov: { word: 'November', sentence: 'It is November.', isMonth: true, turkishName: 'Kasım', monthIndex: 10 },
      mon_dec: { word: 'December', sentence: 'It is December.', isMonth: true, turkishName: 'Aralık', monthIndex: 11 }
    },
    batches: [
      ['mon_jan', 'mon_feb', 'mon_mar', 'mon_apr'],
      ['mon_may', 'mon_jun', 'mon_jul', 'mon_aug'],
      ['mon_sep', 'mon_oct', 'mon_nov', 'mon_dec']
    ],
    transitions: [
      { icon: '❄️', title: 'Yılın İlk Ayları!', subtitle: 'Kış ve Bahar bitti.', next: 'Yaz Ayları' },
      { icon: '☀️', title: 'Yaz Bitti!', subtitle: 'Okul zamanı yaklaşıyor.', next: 'Sonbahar ve Kış' }
    ],
    wordPrompts: ['Select the month', 'Which month?'],
    speakPrompts: ['Say the month', 'Can you name it?']
  },
  40: {
    isQAMode: true,
    items: {
      qa_is_it_big: { word: 'Is it big?', sentence: 'Yes, it is very big.', image: 'images/dialogue/ch36_big_elephant.webp' },
      qa_how_is_it: { word: 'How is the weather?', sentence: 'It is very hot.', image: 'images/custom/ch40_hot_weather_1773914402331.webp' },
      qa_is_he_happy: { word: 'Is he happy?', sentence: 'No, he is sad.', image: 'images/custom/ch40_sad_man_1773914414702.webp' },
      qa_is_it_cheap: { word: 'Is it cheap?', sentence: 'No, it is expensive.', image: 'images/custom/ch37_diamond_1773914379175.webp' },
      qa_is_she_young: { word: 'Is she young?', sentence: 'Yes, she is young.', image: 'images/custom/ch37_young_girl_1773914336451.webp' }
    },
    batches: [
      ['qa_is_it_big', 'qa_how_is_it', 'qa_is_he_happy', 'qa_is_it_cheap', 'qa_is_she_young']
    ],
    wordPrompts: ['Match Q&A', 'Find the correct answer'],
    speakPrompts: ['']
  },
  41: {
    isQAMode: true,
    items: {
      qa_what_day: { word: 'What day is it today?', sentence: 'Today is Friday.', isCalendar: true, dayIndex: 4 },
      qa_what_month: { word: 'What month is it?', sentence: 'It is October.', isMonth: true, monthIndex: 9 },
      qa_when_birthday: { word: 'When is your birthday?', sentence: 'My birthday is in June.', image: 'images/custom/ch41_birthday_party_1773914427771.webp' },
      qa_is_it_mon: { word: 'Is it Monday?', sentence: 'No, it is Tuesday.', isCalendar: true, dayIndex: 1 },
      qa_is_it_jan: { word: 'Is it January?', sentence: 'No, it is February.', isMonth: true, monthIndex: 1 }
    },
    batches: [
      ['qa_what_day', 'qa_what_month', 'qa_when_birthday', 'qa_is_it_mon', 'qa_is_it_jan']
    ],
    wordPrompts: ['Match Q&A', 'Comprehensive matching section'],
    speakPrompts: ['Practice QA']
  },
  42: {
    isReview: true,
    get allReviewItems() {
      const items = {};
      for (let ch = 36; ch <= 41; ch++) {
        const data = window.CHAPTER_DATA[ch];
        if (data && data.items) {
          Object.keys(data.items).forEach(k => {
            items[k] = { ...data.items[k], sourceChapter: ch };
          });
        }
      }
      return items;
    },
    get items() { return this.allReviewItems; },
    transitions: [
      { icon: '🏆', title: 'Phase 6 Tamamlandı!', subtitle: 'Muazzam bir ilerleme kaydettin.', next: 'Phase 7' }
    ],
    wordPrompts: ['Phase 6 Summary', 'Grand Review'],
    speakPrompts: ['Grand Review']
  },
  43: {
    items: {
      act_run: { word: 'Run', sentence: 'I can run fast.', image: 'images/custom/ch43_run.webp' },
      act_jump: { word: 'Jump', sentence: 'He can jump high.', image: 'images/custom/ch43_jump.webp' },
      act_eat: { word: 'Eat', sentence: 'I eat an apple.', image: 'images/verbs/v26_i_eat_dinner_premium_v1_1773764012055.webp' },
      act_drink: { word: 'Drink', sentence: 'She drinks water.', image: 'images/verbs/v26_we_drink_premium_v1_1773763961236.webp' },
      act_sleep: { word: 'Sleep', sentence: 'The baby is sleeping.', image: 'images/verbs/v26_you_sleep_premium_v1_1773763978953.webp' },
      act_walk: { word: 'Walk', sentence: 'We walk in the park.', image: 'images/verbs/v26_she_walks_premium_v1_1773763897147.webp' },
      act_read: { word: 'Read', sentence: 'I read a book.', image: 'images/verbs/v26_she_reads_premium_v1_1773764368196.webp' },
      act_write: { word: 'Write', sentence: 'Write your name.', image: 'images/verbs/v26_he_writes_premium_v1_1773764051303.webp' }
    },
    batches: [
      ['act_run', 'act_jump', 'act_eat', 'act_drink'],
      ['act_sleep', 'act_walk', 'act_read', 'act_write']
    ],
    transitions: [
      { icon: '🏃', title: 'Hızlı Hareketler!', subtitle: 'Fiilleri öğrenmeye başladın.', next: 'Günlük Eylemler' }
    ],
    wordPrompts: ['Choose the action', 'Action Time!'],
    speakPrompts: ['Say the action']
  },
  44: {
    items: {
      prep_in: { word: 'In', sentence: 'The cat is in the box.', image: 'images/custom/ch44_in.webp' },
      prep_on: { word: 'On', sentence: 'The book is on the table.', image: 'images/custom/ch44_on_v2.webp' },
      prep_under: { word: 'Under', sentence: 'The ball is under the chair.', image: 'images/custom/ch44_under.webp' },
      prep_next_to: { word: 'Next to', sentence: 'The dog is next to the tree.', image: 'images/custom/ch44_next_to.webp' },
      prep_between: { word: 'Between', sentence: 'The girl is between the boxes.', image: 'images/custom/ch44_between.webp' },
      prep_behind: { word: 'Behind', sentence: 'He is behind the door.', image: 'images/custom/ch44_behind.webp' }
    },
    batches: [
      ['prep_in', 'prep_on', 'prep_under'],
      ['prep_next_to', 'prep_between', 'prep_behind']
    ],
    transitions: [
      { icon: '📍', title: 'Yerleri Öğrendin!', subtitle: 'Edatları tanıyorsun artık.', next: 'Hava Durumu' }
    ],
    wordPrompts: ['Where is it?', 'Choose the position'],
    speakPrompts: ['Say the position']
  },
  45: {
    items: {
      weath_rainy: { word: 'Rainy', sentence: 'It is rainy today.', image: 'images/custom/ch45_rainy.webp' },
      weath_sunny: { word: 'Sunny', sentence: 'It is sunny and hot.', image: 'images/custom/ch45_sunny.webp' },
      weath_snowy: { word: 'Snowy', sentence: 'It is snowy and cold.', image: 'images/custom/ch45_snowy.webp' },
      weath_windy: { word: 'Windy', sentence: 'It is a windy day.', image: 'images/custom/ch45_windy.webp' },
      weath_cloudy: { word: 'Cloudy', sentence: 'It is cloudy today.', image: 'images/custom/ch45_cloudy.webp' },
      weath_stormy: { word: 'Stormy', sentence: 'It is stormy tonight.', image: 'images/custom/ch45_stormy.webp' }
    },
    batches: [
      ['weath_rainy', 'weath_sunny', 'weath_snowy'],
      ['weath_windy', 'weath_cloudy', 'weath_stormy']
    ],
    transitions: [
      { icon: '☁️', title: 'Hava Durumu!', subtitle: 'Hava durumlarını öğrendin.', next: 'Duygular' }
    ],
    wordPrompts: ['How is the weather?', 'Select the weather'],
    speakPrompts: ['Say the weather']
  },
  46: {
    items: {
      emo_angry: { word: 'Angry', sentence: 'He is very angry.', image: 'images/custom/ch46_angry.webp' },
      emo_tired: { word: 'Tired', sentence: 'I am so tired.', image: 'images/custom/ch46_tired.webp' },
      emo_bored: { word: 'Bored', sentence: 'She is bored.', image: 'images/custom/ch46_bored.webp' },
      emo_surprised: { word: 'Surprised', sentence: 'He is surprised.', image: 'images/custom/ch46_surprised.webp' },
      emo_scared: { word: 'Scared', sentence: 'The boy is scared.', image: 'images/custom/ch46_scared.webp' },
      emo_excited: { word: 'Excited', sentence: 'We are excited.', image: 'images/custom/ch46_excited.webp' }
    },
    batches: [['emo_angry', 'emo_tired', 'emo_bored'], ['emo_surprised', 'emo_scared', 'emo_excited']],
    transitions: [{ icon: '😡', title: 'Duygular!', subtitle: 'Duyguları öğrenmeye devam.', next: 'Doğa' }],
    wordPrompts: ['How do they feel?', 'Choose the emotion'],
    speakPrompts: ['Say the emotion']
  },
  47: {
    items: {
      nat_river: { word: 'River', sentence: 'The river is long.', image: 'images/custom/ch47_river.webp' },
      nat_mountain: { word: 'Mountain', sentence: 'The mountain is high.', image: 'images/custom/ch47_mountain.webp' },
      nat_forest: { word: 'Forest', sentence: 'The forest is green.', image: 'images/custom/ch47_forest.webp' },
      nat_lake: { word: 'Lake', sentence: 'The lake is beautiful.', image: 'images/custom/ch47_lake.webp' },
      nat_island: { word: 'Island', sentence: 'It is a small island.', image: 'images/custom/ch47_island.webp' },
      nat_sea: { word: 'Sea', sentence: 'The sea is blue.', image: 'images/custom/ch47_sea.webp' }
    },
    batches: [['nat_river', 'nat_mountain', 'nat_forest'], ['nat_lake', 'nat_island', 'nat_sea']],
    transitions: [{ icon: '🌲', title: 'Doğa Gezisi!', subtitle: 'Doğayı tanıdın.', next: 'Phase 7 Quiz' }],
    wordPrompts: ['What is this?', 'Choose the nature element'],
    speakPrompts: ['Say the word']
  },
  48: {
    isQAMode: true,
    items: {
      qa_cat_box: { word: 'Where is the cat?', sentence: 'The cat is in the box.', image: 'images/custom/ch44_in.webp' },
      qa_book_table: { word: 'Where is the book?', sentence: 'The book is on the table.', image: 'images/custom/ch44_on_v2.webp' },
      qa_weather_sunny: { word: 'How is the weather?', sentence: 'It is sunny and hot.', image: 'images/custom/ch45_sunny.webp' },
      qa_weather_rainy: { word: 'Is it snowing?', sentence: 'No, it is rainy today.', image: 'images/custom/ch45_rainy.webp' },
      qa_feel_angry: { word: 'How does he feel?', sentence: 'He is angry and tired.', image: 'images/custom/ch46_angry.webp' },
      qa_feel_bored: { word: 'Are they bored?', sentence: 'Yes, they are bored.', image: 'images/custom/ch46_bored.webp' },
      qa_nat_mountain: { word: 'What is that high place?', sentence: 'It is a high mountain.', image: 'images/custom/ch47_mountain.webp' },
      qa_nat_sea: { word: 'Where can you swim?', sentence: 'You can swim in the sea.', image: 'images/custom/ch47_sea.webp' },
      qa_act_run: { word: 'What is he doing?', sentence: 'He is running in the park.', image: 'images/custom/ch43_run.webp' },
      qa_act_jump: { word: 'Can she jump?', sentence: 'Yes, she can jump high.', image: 'images/custom/ch43_jump.webp' }
    },
    batches: [
      ['qa_cat_box', 'qa_book_table', 'qa_weather_sunny', 'qa_weather_rainy'],
      ['qa_feel_angry', 'qa_feel_bored', 'qa_nat_mountain', 'qa_nat_sea'],
      ['qa_act_run', 'qa_act_jump']
    ],
    transitions: [
      { icon: '🐱', title: 'Harika!', subtitle: 'Yer ve hava durumu sorularını cevaplayabiliyorsun.', next: 'Duygular ve Doğa' },
      { icon: '🏞️', title: 'Süper!', subtitle: 'Neredeyse bitti, son 2 soru kaldı!', next: 'Hareketler' }
    ],
    wordPrompts: ['Answer the questions', 'Practice Q&A'],
    speakPrompts: ['Answer out loud']
  },
  49: {
    isReview: true,
    title: 'Grand Review 7',
    get allReviewItems() {
      const items = {};
      // Collect items from Ch 43 to Ch 48
      for (let ch = 43; ch <= 48; ch++) {
        const data = window.CHAPTER_DATA[ch];
        if (data && data.items) {
          Object.entries(data.items).forEach(([k, v]) => {
            items[`ch${ch}_${k}`] = { ...v, sourceChapter: ch, originalKey: k };
          });
        }
      }
      return items;
    },
    get items() { return this.allReviewItems; },
    transitions: [{ icon: '🏆', title: 'Phase 7 Bitti!', subtitle: 'Süper bir başarı, tebrikler!', next: 'Phase 8' }],
    wordPrompts: ['Phase 7 Mixed Review', 'Pick the correct one'],
    speakPrompts: ['Practice Phase 7 words']
  },
  50: {
    isReview: true,
    title: 'Big Review: Units 1-28',
    get allReviewItems() {
      const items = {};
      for (let ch = 1; ch <= 28; ch++) {
        const data = window.CHAPTER_DATA[ch];
        if (data && data.items) {
          Object.entries(data.items).forEach(([k, v]) => {
            items[`ch${ch}_${k}`] = { ...v, sourceChapter: ch, originalKey: k };
          });
        }
      }
      return items;
    },
    get items() { return this.allReviewItems; },
    transitions: [{ icon: '📅', title: 'İlk Dönem Tekrarı Bitti!', subtitle: 'Temelin çok sağlam.', next: 'Phase 8 Devam' }]
  },
  51: {
    isReview: true,
    title: 'Big Review: Units 29-49',
    get allReviewItems() {
      const items = {};
      for (let ch = 29; ch <= 49; ch++) {
        const data = window.CHAPTER_DATA[ch];
        if (data && data.items) {
          Object.entries(data.items).forEach(([k, v]) => {
            items[`ch${ch}_${k}`] = { ...v, sourceChapter: ch, originalKey: k };
          });
        }
      }
      return items;
    },
    get items() { return this.allReviewItems; },
    transitions: [{ icon: '📈', title: 'İkinci Dönem Tekrarı Bitti!', subtitle: 'Neredeyse her şeyi tazeledin.', next: 'Master Final' }]
  },
  52: {
    isReview: true,
    title: 'Master Test',
    get allReviewItems() {
      const items = {};
      for (let ch = 1; ch <= 51; ch++) {
        const data = window.CHAPTER_DATA[ch];
        if (data && data.items && !data.isReview) { // Only take original items to avoid duplication
          Object.entries(data.items).forEach(([k, v]) => {
            items[`ch${ch}_${k}`] = { ...v, sourceChapter: ch, originalKey: k };
          });
        }
      }
      return items;
    },
    get items() { return this.allReviewItems; },
    transitions: [{ icon: '👑', title: 'BÜYÜK USTALIK!', subtitle: 'Tüm dili görselle fethettin!', next: 'Bitti' }]
  },
  53: {
    // Karışık tekrar 1/4: 1-52 arası bütün kelime ve ifadeler karışık (js/game/karisik-tekrar.js)
    isReview: true,
    karisikTekrar: true,
    title: 'Mixed Review 1',
    get allReviewItems() { return window.karisikTekrarOgeleri(); },
    get items() { return this.allReviewItems; },
    wordPrompts: ['What do you see?', 'Choose the right one', 'Which one is this?'],
    speakPrompts: ['Say it clearly', 'Say it out loud']
  },
  54: {
    // Karışık tekrar 2/4: 1-52 arası bütün kelime ve ifadeler karışık (js/game/karisik-tekrar.js)
    isReview: true,
    karisikTekrar: true,
    title: 'Mixed Review 2',
    get allReviewItems() { return window.karisikTekrarOgeleri(); },
    get items() { return this.allReviewItems; },
    wordPrompts: ['What do you see?', 'Choose the right one', 'Which one is this?'],
    speakPrompts: ['Say it clearly', 'Say it out loud']
  },
  55: {
    // Karışık tekrar 3/4: 1-52 arası bütün kelime ve ifadeler karışık (js/game/karisik-tekrar.js)
    isReview: true,
    karisikTekrar: true,
    title: 'Mixed Review 3',
    get allReviewItems() { return window.karisikTekrarOgeleri(); },
    get items() { return this.allReviewItems; },
    wordPrompts: ['What do you see?', 'Choose the right one', 'Which one is this?'],
    speakPrompts: ['Say it clearly', 'Say it out loud']
  },
  56: {
    // Karışık tekrar 4/4: 1-52 arası bütün kelime ve ifadeler karışık (js/game/karisik-tekrar.js)
    isReview: true,
    karisikTekrar: true,
    title: 'Mixed Review 4',
    get allReviewItems() { return window.karisikTekrarOgeleri(); },
    get items() { return this.allReviewItems; },
    wordPrompts: ['What do you see?', 'Choose the right one', 'Which one is this?'],
    speakPrompts: ['Say it clearly', 'Say it out loud']
  },
  57: {
    // Restoranda: yemek isimleri + çok kısa istek cümleleri (kelime = kısa istek, cümle = tam soru)
    items: {
      r_soup: { word: 'Soup, please.', sentence: 'Can I have soup?', image: 'images/food/food_soup_1773075848167.webp' },
      r_rice: { word: 'Rice, please.', sentence: 'Can I have rice?', image: 'images/food/food_rice_1773075860734.webp' },
      r_pasta: { word: 'Pasta, please.', sentence: 'Can I have pasta?', image: 'images/custom/ch57_pasta.webp' },
      r_green_beans: { word: 'Green beans, please.', sentence: 'Can I have green beans?', image: 'images/custom/ch57_green_beans.webp' },
      r_stuffed_peppers: { word: 'Stuffed peppers, please.', sentence: 'Can I have stuffed peppers?', image: 'images/custom/ch57_stuffed_peppers.webp' },
      r_vegetables: { word: 'Vegetables, please.', sentence: 'Can I have vegetables?', image: 'images/custom/ch57_vegetables.webp' },
      r_chicken: { word: 'Chicken, please.', sentence: 'Can I have chicken?', image: 'images/custom/ch57_chicken.webp' },
      r_table: { word: 'A table, please.', sentence: 'A table for two, please.', image: 'images/custom/ch57_table.webp' },
      r_menu: { word: 'The menu, please.', sentence: 'Can I see the menu?', image: 'images/custom/ch57_menu.webp' },
      r_excuse_me: { word: 'Excuse me!', sentence: 'Excuse me, waiter!', image: 'images/custom/ch57_excuse_me.webp' },
      r_tasty: { word: 'Very tasty!', sentence: 'It is very tasty.', image: 'images/custom/ch57_tasty.webp' },
      r_bill: { word: 'The bill, please.', sentence: 'Can I have the bill?', image: 'images/custom/ch57_bill.webp' },
      r_thank_you: { word: 'Thank you!', sentence: 'Thank you very much.', image: 'images/custom/ch57_thank_you.webp' }
    },
    batches: [
      ['r_soup', 'r_rice', 'r_pasta'],
      ['r_green_beans', 'r_stuffed_peppers', 'r_vegetables', 'r_chicken'],
      ['r_table', 'r_menu', 'r_excuse_me'],
      ['r_tasty', 'r_bill', 'r_thank_you']
    ],
    transitions: [
      { icon: '🍲', title: 'Afiyet olsun!', subtitle: 'Çorba, pilav ve makarna istemeyi öğrendin.', next: 'Sebze Yemekleri' },
      { icon: '🫑', title: 'Harika!', subtitle: 'Ana yemekleri de isteyebiliyorsun.', next: 'Masa ve Menü' },
      { icon: '📋', title: 'Süper!', subtitle: 'Garsonla konuşmaya başladın.', next: 'Hesap' }
    ],
    wordPrompts: ['What do you say?', 'Choose the right one', 'What do you want?'],
    speakPrompts: ['Say it to the waiter', 'Say it clearly']
  },
  58: {
    // Kafede: içecek ve tatlı isteme (kelime = kısa istek, cümle = tam soru)
    items: {
      c_coffee: { word: 'Coffee, please.', sentence: 'Can I have a coffee?', image: 'images/custom/ch58_coffee.webp' },
      c_tea: { word: 'Tea, please.', sentence: 'Can I have a tea?', image: 'images/custom/ch58_tea.webp' },
      c_water: { word: 'Water, please.', sentence: 'Can I have water?', image: 'images/food/food_water_1773075740123.webp' },
      c_cookie: { word: 'A cookie, please.', sentence: 'Can I have a cookie?', image: 'images/custom/ch58_cookie.webp' },
      c_cake: { word: 'Cake, please.', sentence: 'Can I have some cake?', image: 'images/custom/ch58_cake.webp' },
      c_juice: { word: 'Orange juice, please.', sentence: 'Can I have orange juice?', image: 'images/custom/ch58_juice.webp' },
      c_milk: { word: 'With milk, please.', sentence: 'Coffee with milk, please.', image: 'images/custom/ch58_milk.webp' },
      c_sugar: { word: 'No sugar, please.', sentence: 'Tea with no sugar, please.', image: 'images/custom/ch58_sugar.webp' },
      c_to_go: { word: 'To go, please.', sentence: 'A coffee to go, please.', image: 'images/custom/ch58_to_go.webp' },
      c_how_much: { word: 'How much?', sentence: 'How much is it?', image: 'images/custom/ch58_how_much.webp' }
    },
    batches: [
      ['c_coffee', 'c_tea', 'c_water'],
      ['c_cookie', 'c_cake', 'c_juice'],
      ['c_milk', 'c_sugar', 'c_to_go', 'c_how_much']
    ],
    transitions: [
      { icon: '☕', title: 'Harika!', subtitle: 'Kahve, çay ve su isteyebiliyorsun.', next: 'Tatlılar' },
      { icon: '🍰', title: 'Afiyet olsun!', subtitle: 'Kurabiye ve kek de istedin.', next: 'Siparişini Özelleştir' }
    ],
    wordPrompts: ['What do you say?', 'Choose the right one', 'What do you want?'],
    speakPrompts: ['Say it at the café', 'Say it clearly']
  },
  59: {
    // Evin bölümleri (odalar)
    items: {
      h_kitchen: { word: 'Kitchen', sentence: 'This is the kitchen.', image: 'images/custom/ch59_kitchen.webp' },
      h_bathroom: { word: 'Bathroom', sentence: 'This is the bathroom.', image: 'images/custom/ch59_bathroom.webp' },
      h_toilet: { word: 'Toilet', sentence: 'This is the toilet.', image: 'images/custom/ch59_toilet.webp' },
      h_bedroom: { word: 'Bedroom', sentence: 'This is my bedroom.', image: 'images/custom/ch59_bedroom.webp' },
      h_living_room: { word: 'Living room', sentence: 'This is the living room.', image: 'images/custom/ch59_living_room.webp' },
      h_dining_room: { word: 'Dining room', sentence: 'This is the dining room.', image: 'images/custom/ch59_dining_room.webp' },
      h_garden: { word: 'Garden', sentence: 'This is our garden.', image: 'images/custom/ch59_garden.webp' },
      h_balcony: { word: 'Balcony', sentence: 'This is the balcony.', image: 'images/custom/ch59_balcony.webp' },
      h_garage: { word: 'Garage', sentence: 'The car is in the garage.', image: 'images/custom/ch59_garage.webp' }
    },
    batches: [
      ['h_kitchen', 'h_bathroom', 'h_toilet'],
      ['h_bedroom', 'h_living_room', 'h_dining_room'],
      ['h_garden', 'h_balcony', 'h_garage']
    ],
    transitions: [
      { icon: '🏠', title: 'Harika!', subtitle: 'Mutfak, banyo ve tuvaleti öğrendin.', next: 'Odalar' },
      { icon: '🛋️', title: 'Süper!', subtitle: 'Yatak odası ve oturma odası tamam.', next: 'Dışarısı' }
    ],
    wordPrompts: ['Which room is this?', 'Choose the room', 'What do you see?'],
    speakPrompts: ['Say the room', 'Say it clearly']
  },
  60: {
    // Evde: odalarla basit cümleler (kelime = cümle)
    items: {
      e_toilet: { word: 'I want to go to the toilet.', sentence: 'I want to go to the toilet.', image: 'images/custom/ch60_toilet.webp' },
      e_sleep: { word: 'I sleep in my room.', sentence: 'I sleep in my room.', image: 'images/custom/ch60_sleep.webp' },
      e_sit: { word: 'We sit in the living room.', sentence: 'We sit in the living room.', image: 'images/custom/ch60_sit.webp' },
      e_eat: { word: 'We eat in the kitchen.', sentence: 'We eat in the kitchen.', image: 'images/custom/ch60_eat.webp' },
      e_cook: { word: 'My mother cooks in the kitchen.', sentence: 'My mother cooks in the kitchen.', image: 'images/custom/ch60_cook.webp' },
      e_shower: { word: 'I take a shower in the bathroom.', sentence: 'I take a shower in the bathroom.', image: 'images/custom/ch60_shower.webp' },
      e_tv: { word: 'We watch TV in the living room.', sentence: 'We watch TV in the living room.', image: 'images/custom/ch60_tv.webp' },
      e_garden: { word: 'The children play in the garden.', sentence: 'The children play in the garden.', image: 'images/custom/ch60_garden.webp' },
      e_where: { word: 'Where is the toilet?', sentence: 'Where is the toilet?', image: 'images/custom/ch60_where.webp' }
    },
    batches: [
      ['e_toilet', 'e_where', 'e_sleep'],
      ['e_sit', 'e_eat', 'e_cook'],
      ['e_shower', 'e_tv', 'e_garden']
    ],
    transitions: [
      { icon: '🚽', title: 'Harika!', subtitle: 'Tuvaleti sormayı ve istemeyi öğrendin.', next: 'Oturma Odası ve Mutfak' },
      { icon: '🍽️', title: 'Süper!', subtitle: 'Evde ne yaptığını anlatabiliyorsun.', next: 'Son Cümleler' }
    ],
    wordPrompts: ['What do you say?', 'Choose the sentence', 'What do you see?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
    },
  61: {
    // Mahallede: semtteki yerler + "There is / There are" (kelime = yer, cümle = there is)
    items: {
      n_pharmacy: { word: 'Pharmacy', sentence: 'There is a pharmacy.', image: 'images/custom/ch61_pharmacy.webp' },
      n_bakery: { word: 'Bakery', sentence: 'There is a bakery.', image: 'images/custom/ch61_bakery.webp' },
      n_supermarket: { word: 'Supermarket', sentence: 'There is a supermarket.', image: 'images/custom/ch61_supermarket.webp' },
      n_post_office: { word: 'Post office', sentence: 'Is there a post office?', image: 'images/custom/ch61_post_office.webp' },
      n_bus_stop: { word: 'Bus stop', sentence: 'There is a bus stop.', image: 'images/vehicles/bus_stop.webp' },
      n_station: { word: 'Train station', sentence: 'Is there a train station?', image: 'images/custom/ch61_station.webp' },
      n_cinema: { word: 'Cinema', sentence: 'There is a cinema.', image: 'images/custom/ch61_cinema.webp' },
      n_mosque: { word: 'Mosque', sentence: 'There is a mosque.', image: 'images/custom/ch61_mosque.webp' },
      n_shops: { word: 'Shops', sentence: 'There are many shops.', image: 'images/custom/ch61_shops.webp' }
    },
    batches: [
      ['n_pharmacy', 'n_bakery', 'n_supermarket'],
      ['n_post_office', 'n_bus_stop', 'n_station'],
      ['n_cinema', 'n_mosque', 'n_shops']
    ],
    transitions: [
      { icon: '💊', title: 'Harika!', subtitle: 'Eczane, fırın ve marketi öğrendin.', next: 'Postane ve Ulaşım' },
      { icon: '🚉', title: 'Süper!', subtitle: '"Is there…?" diye sormayı öğrendin.', next: 'Şehir Merkezi' }
    ],
    wordPrompts: ['What is this place?', 'Choose the place', 'What do you see?'],
    speakPrompts: ['Say the place', 'Say it clearly']
    },
  62: {
    // Yol Sorma: yer sorma ve en basit yol tarifi (kelime = cümle)
    items: {
      y_where: { word: 'Where is the pharmacy?', sentence: 'Where is the pharmacy?', image: 'images/custom/ch62_where.webp' },
      y_straight: { word: 'Go straight.', sentence: 'Go straight.', image: 'images/custom/ch62_straight.webp' },
      y_left: { word: 'Turn left.', sentence: 'Turn left.', image: 'images/custom/ch62_left.webp' },
      y_right: { word: 'Turn right.', sentence: 'Turn right.', image: 'images/custom/ch62_right.webp' },
      y_on_left: { word: 'It is on the left.', sentence: 'It is on the left.', image: 'images/custom/ch62_on_left.webp' },
      y_on_right: { word: 'It is on the right.', sentence: 'It is on the right.', image: 'images/custom/ch62_on_right.webp' },
      y_near: { word: 'It is near.', sentence: 'It is near.', image: 'images/custom/ch62_near.webp' },
      y_far: { word: 'It is far.', sentence: 'It is far.', image: 'images/custom/ch62_far.webp' },
      y_next_to: { word: 'It is next to the bakery.', sentence: 'It is next to the bakery.', image: 'images/custom/ch62_next_to.webp' }
    },
    batches: [
      ['y_where', 'y_straight', 'y_left'],
      ['y_right', 'y_on_left', 'y_on_right'],
      ['y_near', 'y_far', 'y_next_to']
    ],
    transitions: [
      { icon: '⬆️', title: 'Harika!', subtitle: 'Yer sormayı ve düz gitmeyi öğrendin.', next: 'Sağ ve Sol' },
      { icon: '↔️', title: 'Süper!', subtitle: 'Sağı ve solu söyleyebiliyorsun.', next: 'Yakın ve Uzak' }
    ],
    wordPrompts: ['What do you say?', 'Choose the sentence', 'Which way?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
    },
  63: {
    // Tekrar: 57-62 kelimeleri ve cümle yapıları (her 7'nin katında son 6 bölüm, js/game/questions.js)
    isReview: true,
    sonAltiTekrar: [57, 62],
    title: 'Grand Review 8',
    get allReviewItems() { return window.sonAltiTekrarOgeleri(57, 62); },
    get items() { return this.allReviewItems; },
    wordPrompts: ['What do you see?', 'Choose the right one', 'What do you say?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  64: {
    // Markette: miktar isteme ve ödeme (kelime = kısa ifade, cümle = en basit istek)
    items: {
      m_water: { word: 'A bottle of water', sentence: 'A bottle of water, please.', image: 'images/custom/ch64_water.webp' },
      m_apples: { word: 'A kilo of apples', sentence: 'A kilo of apples, please.', image: 'images/custom/ch64_apples.webp' },
      m_eggs: { word: 'A box of eggs', sentence: 'A box of eggs, please.', image: 'images/custom/ch64_eggs.webp' },
      m_tomatoes: { word: 'Tomatoes', sentence: 'How much are the tomatoes?', image: 'images/custom/ch64_tomatoes.webp' },
      m_basket: { word: 'Basket', sentence: 'I need a basket.', image: 'images/custom/ch64_basket.webp' },
      m_bag: { word: 'Bag', sentence: 'Can I have a bag?', image: 'images/custom/ch64_bag.webp' },
      m_cash: { word: 'Cash', sentence: 'I pay in cash.', image: 'images/custom/ch64_cash.webp' },
      m_card: { word: 'Card', sentence: 'Can I pay by card?', image: 'images/custom/ch64_card.webp' },
      m_receipt: { word: 'Receipt', sentence: 'Here is your receipt.', image: 'images/custom/ch64_receipt.webp' }
    },
    batches: [
      ['m_water', 'm_apples', 'm_eggs'],
      ['m_tomatoes', 'm_basket', 'm_bag'],
      ['m_cash', 'm_card', 'm_receipt']
    ],
    transitions: [
      { icon: '🍎', title: 'Harika!', subtitle: 'Su, elma ve yumurta istemeyi öğrendin.', next: 'Alışveriş' },
      { icon: '🧺', title: 'Süper!', subtitle: 'Fiyat sormayı ve poşet istemeyi öğrendin.', next: 'Ödeme' }
    ],
    wordPrompts: ['What do you say?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say it at the market', 'Say it clearly']
  },
  65: {
    // Kıyafet alışverişi: deneme, beden, renk (kelime = kısa ifade, cümle = en basit cümle)
    items: {
      k_try: { word: 'Try it on', sentence: 'Can I try it on?', image: 'images/custom/ch65_try.webp' },
      k_fitting: { word: 'Fitting room', sentence: 'Where is the fitting room?', image: 'images/custom/ch65_fitting.webp' },
      k_big: { word: 'Too big', sentence: 'It is too big.', image: 'images/custom/ch65_big.webp' },
      k_small: { word: 'Too small', sentence: 'It is too small.', image: 'images/custom/ch65_small.webp' },
      k_fits: { word: 'It fits!', sentence: 'It fits me.', image: 'images/custom/ch65_fits.webp' },
      k_color: { word: 'In blue', sentence: 'Do you have it in blue?', image: 'images/custom/ch65_color.webp' },
      k_size: { word: 'Bigger size', sentence: 'Do you have a bigger size?', image: 'images/custom/ch65_size.webp' },
      k_take: { word: 'I\'ll take it.', sentence: 'I\'ll take it, thank you.', image: 'images/custom/ch65_take.webp' },
      k_sale: { word: 'On sale', sentence: 'This jacket is on sale.', image: 'images/custom/ch65_sale.webp' }
    },
    batches: [
      ['k_try', 'k_fitting', 'k_fits'],
      ['k_big', 'k_small', 'k_size'],
      ['k_color', 'k_sale', 'k_take']
    ],
    transitions: [
      { icon: '👕', title: 'Harika!', subtitle: 'Kıyafet denemeyi öğrendin.', next: 'Beden' },
      { icon: '📏', title: 'Süper!', subtitle: 'Büyük ve küçük bedeni söyleyebiliyorsun.', next: 'Renk ve Satın Alma' }
    ],
    wordPrompts: ['What do you say?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say it in the shop', 'Say it clearly']
  },
  66: {
    // Bilet ve ulaşım: bilet alma, kalkış, taksi (kelime = kısa ifade, cümle = en basit cümle)
    items: {
      b_ticket: { word: 'A ticket, please.', sentence: 'A ticket to London, please.', image: 'images/custom/ch66_ticket.webp' },
      b_return: { word: 'Return ticket', sentence: 'A return ticket, please.', image: 'images/custom/ch66_return.webp' },
      b_leave: { word: 'When does it leave?', sentence: 'When does the bus leave?', image: 'images/custom/ch66_leave.webp' },
      b_platform: { word: 'Platform two', sentence: 'The train is on platform two.', image: 'images/custom/ch66_platform.webp' },
      b_late: { word: 'Late', sentence: 'The train is late.', image: 'images/custom/ch66_late.webp' },
      b_taxi: { word: 'Taxi!', sentence: 'I need a taxi.', image: 'images/custom/ch66_taxi.webp' },
      b_airport: { word: 'Airport', sentence: 'To the airport, please.', image: 'images/custom/ch66_airport.webp' },
      b_get_off: { word: 'Get off', sentence: 'I get off here.', image: 'images/custom/ch66_get_off.webp' },
      b_seat: { word: 'Seat', sentence: 'Is this seat free?', image: 'images/custom/ch66_seat.webp' }
    },
    batches: [
      ['b_ticket', 'b_return', 'b_leave'],
      ['b_platform', 'b_late', 'b_seat'],
      ['b_get_off', 'b_taxi', 'b_airport']
    ],
    transitions: [
      { icon: '🎫', title: 'Harika!', subtitle: 'Bilet almayı öğrendin.', next: 'Trende ve Otobüste' },
      { icon: '🚆', title: 'Süper!', subtitle: 'Peron ve koltuk sormayı öğrendin.', next: 'Taksi ve Havalimanı' }
    ],
    wordPrompts: ['What do you say?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say it at the station', 'Say it clearly']
  },
  67: {
    // Otelde: giriş, oda, kahvaltı, sorun bildirme (kelime = kısa ifade, cümle = en basit cümle)
    items: {
      o_reservation: { word: 'Reservation', sentence: 'I have a reservation.', image: 'images/custom/ch67_reservation.webp' },
      o_room: { word: 'A room', sentence: 'A room for two nights, please.', image: 'images/custom/ch67_room.webp' },
      o_key: { word: 'Key', sentence: 'Here is your key.', image: 'images/custom/ch67_key.webp' },
      o_breakfast: { word: 'Breakfast', sentence: 'What time is breakfast?', image: 'images/custom/ch67_breakfast.webp' },
      o_wifi: { word: 'Password', sentence: 'What is the password?', image: 'images/custom/ch67_wifi.webp' },
      o_lift: { word: 'Lift', sentence: 'Where is the lift?', image: 'images/custom/ch67_lift.webp' },
      o_shower: { word: 'The shower', sentence: 'The shower doesn\'t work.', image: 'images/custom/ch67_shower.webp' },
      o_towels: { word: 'Towels', sentence: 'Can I have more towels?', image: 'images/custom/ch67_towels.webp' },
      o_check_out: { word: 'Check out', sentence: 'I want to check out.', image: 'images/custom/ch67_check_out.webp' }
    },
    batches: [
      ['o_reservation', 'o_room', 'o_key'],
      ['o_breakfast', 'o_wifi', 'o_lift'],
      ['o_shower', 'o_towels', 'o_check_out']
    ],
    transitions: [
      { icon: '🛎️', title: 'Harika!', subtitle: 'Otele giriş yapmayı öğrendin.', next: 'Otelde Sorular' },
      { icon: '🍳', title: 'Süper!', subtitle: 'Kahvaltı ve internet şifresini sormayı öğrendin.', next: 'Sorun ve Çıkış' }
    ],
    wordPrompts: ['What do you say?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say it at the hotel', 'Say it clearly']
  },
  68: {
    // Saat Kaç: saati sorma ve söyleme (kelime = saat, cümle = It is ...)
    items: {
      s_what_time: { word: 'What time is it?', sentence: 'What time is it?', image: 'images/custom/ch68_what_time.webp' },
      s_seven: { word: 'Seven o\'clock', sentence: 'It is seven o\'clock.', image: 'images/custom/ch68_seven.webp' },
      s_three: { word: 'Three o\'clock', sentence: 'It is three o\'clock.', image: 'images/custom/ch68_three.webp' },
      s_twelve: { word: 'Twelve o\'clock', sentence: 'It is twelve o\'clock.', image: 'images/custom/ch68_twelve.webp' },
      s_half: { word: 'Half past eight', sentence: 'It is half past eight.', image: 'images/custom/ch68_half.webp' },
      s_ten_thirty: { word: 'Ten thirty', sentence: 'It is ten thirty.', image: 'images/custom/ch68_ten_thirty.webp' },
      s_quarter_past: { word: 'Quarter past nine', sentence: 'It is quarter past nine.', image: 'images/custom/ch68_quarter_past.webp' },
      s_quarter_to: { word: 'Quarter to ten', sentence: 'It is quarter to ten.', image: 'images/custom/ch68_quarter_to.webp' },
      s_late: { word: 'I am late!', sentence: 'Sorry, I am late.', image: 'images/custom/ch68_late.webp' }
    },
    batches: [
      ['s_what_time', 's_seven', 's_three'],
      ['s_twelve', 's_half', 's_ten_thirty'],
      ['s_quarter_past', 's_quarter_to', 's_late']
    ],
    transitions: [
      { icon: '⏰', title: 'Harika!', subtitle: 'Saati sormayı ve tam saatleri öğrendin.', next: 'Buçuklar' },
      { icon: '🕣', title: 'Süper!', subtitle: 'Buçukları söyleyebiliyorsun.', next: 'Çeyrekler' }
    ],
    wordPrompts: ['What time is it?', 'Choose the right time', 'What do you see?'],
    speakPrompts: ['Say the time', 'Say it clearly']
  },
  69: {
    // Günlük rutin: sabahtan akşama (kelime = eylem, cümle = I ... at ...)
    items: {
      r_wake: { word: 'Wake up', sentence: 'I wake up at seven.', image: 'images/custom/ch69_wake.webp' },
      r_teeth: { word: 'Brush my teeth', sentence: 'I brush my teeth.', image: 'images/custom/ch69_teeth.webp' },
      r_dressed: { word: 'Get dressed', sentence: 'I get dressed.', image: 'images/custom/ch69_dressed.webp' },
      r_breakfast: { word: 'Have breakfast', sentence: 'I have breakfast at eight.', image: 'images/custom/ch69_breakfast.webp' },
      r_go_work: { word: 'Go to work', sentence: 'I go to work.', image: 'images/custom/ch69_go_work.webp' },
      r_office: { word: 'In an office', sentence: 'I work in an office.', image: 'images/custom/ch69_office.webp' },
      r_home: { word: 'Come home', sentence: 'I come home at six.', image: 'images/custom/ch69_home.webp' },
      r_dinner: { word: 'Have dinner', sentence: 'We have dinner at seven.', image: 'images/custom/ch69_dinner.webp' },
      r_bed: { word: 'Go to bed', sentence: 'I go to bed at eleven.', image: 'images/custom/ch69_bed.webp' }
    },
    batches: [
      ['r_wake', 'r_teeth', 'r_dressed'],
      ['r_breakfast', 'r_go_work', 'r_office'],
      ['r_home', 'r_dinner', 'r_bed']
    ],
    transitions: [
      { icon: '🪥', title: 'Günaydın!', subtitle: 'Sabah rutinini anlatabiliyorsun.', next: 'Kahvaltı ve İş' },
      { icon: '💼', title: 'Süper!', subtitle: 'İşe gitmeyi anlattın.', next: 'Akşam' }
    ],
    wordPrompts: ['What does he do?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  70: {
    // Tekrar: 64-69 kelimeleri ve cümle yapıları (her 7'nin katında son 6 bölüm, js/game/questions.js)
    isReview: true,
    sonAltiTekrar: [64, 69],
    title: 'Grand Review 9',
    get allReviewItems() { return window.sonAltiTekrarOgeleri(64, 69); },
    get items() { return this.allReviewItems; },
    wordPrompts: ['What do you see?', 'Choose the right one', 'What do you say?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  71: {
    // Okuma 1: program okur, sonra 3 şıklı sorular (doğru şık listede ilk, ekranda karışık)
    paragrafMode: true,
    okuyan: 'program',
    paragraflar: [
      {
        gorsel: 'images/custom/ch71_p1.webp',
        cumleler: ['This is Ali.', 'He is from Turkey.', 'He is twenty years old.'],
        sorular: [
          { soru: 'Where is Ali from?', siklar: ['Turkey', 'Italy', 'Spain'], dogru: 0 },
          { soru: 'How old is Ali?', siklar: ['Twenty', 'Ten', 'Thirty'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch71_p2.webp',
        cumleler: ['Ali is a student.', 'He goes to school by bus.', 'His school is big.'],
        sorular: [
          { soru: 'What is Ali?', siklar: ['A student', 'A doctor', 'A teacher'], dogru: 0 },
          { soru: 'How does Ali go to school?', siklar: ['By bus', 'By car', 'By train'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch71_p3.webp',
        cumleler: ['Ali has a sister.', 'Her name is Elif.', 'She is a doctor.'],
        sorular: [
          { soru: 'What is his sister\'s name?', siklar: ['Elif', 'Mia', 'Leo'], dogru: 0 },
          { soru: 'What is Elif?', siklar: ['A doctor', 'A student', 'A cook'], dogru: 0 }
        ]
      }
    ],
    get items() { return window.paragrafOgeleri(this); }
  },
  72: {
    // Okuma 2: program okur, sonra 3 şıklı sorular (doğru şık listede ilk, ekranda karışık)
    paragrafMode: true,
    okuyan: 'program',
    paragraflar: [
      {
        gorsel: 'images/custom/ch72_p1.webp',
        cumleler: ['It is Sunday.', 'The family is at home.', 'Mother is in the kitchen.'],
        sorular: [
          { soru: 'What day is it?', siklar: ['Sunday', 'Monday', 'Friday'], dogru: 0 },
          { soru: 'Where is Mother?', siklar: ['In the kitchen', 'In the garden', 'In the bedroom'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch72_p2.webp',
        cumleler: ['Father reads a book in the living room.', 'The cat sleeps on the sofa.'],
        sorular: [
          { soru: 'What does Father do?', siklar: ['He reads a book', 'He cooks dinner', 'He watches TV'], dogru: 0 },
          { soru: 'Where is the cat?', siklar: ['On the sofa', 'Under the table', 'In the garden'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch72_p3.webp',
        cumleler: ['The children play in the garden.', 'It is sunny and hot.'],
        sorular: [
          { soru: 'Where do the children play?', siklar: ['In the garden', 'In the park', 'At school'], dogru: 0 },
          { soru: 'How is the weather?', siklar: ['Sunny and hot', 'Rainy', 'Snowy and cold'], dogru: 0 }
        ]
      }
    ],
    get items() { return window.paragrafOgeleri(this); }
  },
  73: {
    // Okuma 3: program okur, sonra 3 şıklı sorular (doğru şık listede ilk, ekranda karışık)
    paragrafMode: true,
    okuyan: 'program',
    paragraflar: [
      {
        gorsel: 'images/custom/ch73_p1.webp',
        cumleler: ['Elif goes to a café.', 'She is hungry.', 'She sits at a table.'],
        sorular: [
          { soru: 'Where does Elif go?', siklar: ['To a café', 'To a hospital', 'To a bank'], dogru: 0 },
          { soru: 'How is Elif?', siklar: ['Hungry', 'Sad', 'Angry'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch73_p2.webp',
        cumleler: ['The waiter comes to the table.', 'Elif says, "A tea and a cake, please."'],
        sorular: [
          { soru: 'Who comes to the table?', siklar: ['The waiter', 'The doctor', 'Her brother'], dogru: 0 },
          { soru: 'What does Elif want?', siklar: ['A tea and a cake', 'A coffee and a cookie', 'Water and soup'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch73_p3.webp',
        cumleler: ['The cake is very tasty.', 'Elif pays by card.', 'She is happy.'],
        sorular: [
          { soru: 'How is the cake?', siklar: ['Very tasty', 'Very bad', 'Very cold'], dogru: 0 },
          { soru: 'How does Elif pay?', siklar: ['By card', 'In cash', 'She does not pay'], dogru: 0 }
        ]
      }
    ],
    get items() { return window.paragrafOgeleri(this); }
  },
  74: {
    // Okuma 4: program okur, sonra 3 şıklı sorular (doğru şık listede ilk, ekranda karışık)
    paragrafMode: true,
    okuyan: 'program',
    paragraflar: [
      {
        gorsel: 'images/custom/ch74_p1.webp',
        cumleler: ['Today Ali goes to the supermarket.', 'He takes a basket.'],
        sorular: [
          { soru: 'Where does Ali go?', siklar: ['To the supermarket', 'To the cinema', 'To the station'], dogru: 0 },
          { soru: 'What does Ali take?', siklar: ['A basket', 'A bag', 'A box'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch74_p2.webp',
        cumleler: ['He buys a kilo of apples.', 'He also buys milk and bread.'],
        sorular: [
          { soru: 'What fruit does Ali buy?', siklar: ['Apples', 'Bananas', 'Grapes'], dogru: 0 },
          { soru: 'What else does Ali buy?', siklar: ['Milk and bread', 'Eggs and cheese', 'Tea and sugar'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch74_p3.webp',
        cumleler: ['The apples are cheap.', 'Ali pays in cash.', 'Then he goes home.'],
        sorular: [
          { soru: 'Are the apples expensive?', siklar: ['No, they are cheap', 'Yes, they are expensive', 'Yes, very expensive'], dogru: 0 },
          { soru: 'How does Ali pay?', siklar: ['In cash', 'By card', 'He does not pay'], dogru: 0 }
        ]
      }
    ],
    get items() { return window.paragrafOgeleri(this); }
  },
  75: {
    // Okuma 5: kullanıcı okur (mikrofonla takip), sonra 3 şıklı sorular (doğru şık listede ilk, ekranda karışık)
    paragrafMode: true,
    okuyan: 'kullanici',
    paragraflar: [
      {
        gorsel: 'images/custom/ch75_p1.webp',
        cumleler: ['I wake up at seven.', 'I brush my teeth and I have breakfast.'],
        sorular: [
          { soru: 'When do I wake up?', siklar: ['At seven', 'At eight', 'At eleven'], dogru: 0 },
          { soru: 'What do I have in the morning?', siklar: ['Breakfast', 'Dinner', 'A shower'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch75_p2.webp',
        cumleler: ['I go to work by bus.', 'I work in an office.'],
        sorular: [
          { soru: 'How do I go to work?', siklar: ['By bus', 'By bicycle', 'By taxi'], dogru: 0 },
          { soru: 'Where do I work?', siklar: ['In an office', 'In a hospital', 'In a school'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch75_p3.webp',
        cumleler: ['I come home at six.', 'We have dinner and I go to bed at eleven.'],
        sorular: [
          { soru: 'When do I come home?', siklar: ['At six', 'At seven', 'At twelve'], dogru: 0 },
          { soru: 'When do I go to bed?', siklar: ['At eleven', 'At nine', 'At ten'], dogru: 0 }
        ]
      }
    ],
    get items() { return window.paragrafOgeleri(this); }
  },
  76: {
    // Okuma 6: kullanıcı okur (mikrofonla takip), sonra 3 şıklı sorular (doğru şık listede ilk, ekranda karışık)
    paragrafMode: true,
    okuyan: 'kullanici',
    paragraflar: [
      {
        gorsel: 'images/custom/ch76_p1.webp',
        cumleler: ['Mia is in the city.', 'She wants to go to the pharmacy.'],
        sorular: [
          { soru: 'Where is Mia?', siklar: ['In the city', 'At home', 'At the beach'], dogru: 0 },
          { soru: 'Where does Mia want to go?', siklar: ['To the pharmacy', 'To the bank', 'To the museum'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch76_p2.webp',
        cumleler: ['She asks a man, "Where is the pharmacy?"', 'The man says, "Go straight and turn left."'],
        sorular: [
          { soru: 'Who does Mia ask?', siklar: ['A man', 'A girl', 'A doctor'], dogru: 0 },
          { soru: 'Where does Mia turn?', siklar: ['Left', 'Right', 'She does not turn'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch76_p3.webp',
        cumleler: ['The pharmacy is next to the bakery.', 'It is very near.', 'Mia says, "Thank you!"'],
        sorular: [
          { soru: 'Where is the pharmacy?', siklar: ['Next to the bakery', 'Next to the bank', 'Behind the school'], dogru: 0 },
          { soru: 'Is the pharmacy far?', siklar: ['No, it is very near', 'Yes, it is very far', 'Yes, it is far'], dogru: 0 }
        ]
      }
    ],
    get items() { return window.paragrafOgeleri(this); }
  },
  77: {
    // Okuma 7: kullanıcı okur (mikrofonla takip), sonra 3 şıklı sorular (doğru şık listede ilk, ekranda karışık)
    paragrafMode: true,
    okuyan: 'kullanici',
    paragraflar: [
      {
        gorsel: 'images/custom/ch77_p1.webp',
        cumleler: ['Leo and his family go to the sea.', 'They go by plane.'],
        sorular: [
          { soru: 'Where do they go?', siklar: ['To the sea', 'To the mountain', 'To the forest'], dogru: 0 },
          { soru: 'How do they go?', siklar: ['By plane', 'By train', 'By bus'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch77_p2.webp',
        cumleler: ['They have a reservation at a hotel.', 'Their room is big and it has a balcony.'],
        sorular: [
          { soru: 'Where do they stay?', siklar: ['At a hotel', 'At home', 'In a car'], dogru: 0 },
          { soru: 'How is their room?', siklar: ['Big, with a balcony', 'Small and dark', 'Big, with a garden'], dogru: 0 }
        ]
      },
      {
        gorsel: 'images/custom/ch77_p3.webp',
        cumleler: ['In the morning they have breakfast.', 'Then they swim in the sea.', 'Leo is very happy.'],
        sorular: [
          { soru: 'What do they do after breakfast?', siklar: ['They swim in the sea', 'They go to bed', 'They go to the cinema'], dogru: 0 },
          { soru: 'How is Leo?', siklar: ['Very happy', 'Very sad', 'Very tired'], dogru: 0 }
        ]
      }
    ],
    get items() { return window.paragrafOgeleri(this); }
  },
  78: {
    // Sıklık: always/usually/often/sometimes/never, every day, once a week (kelime = sıklık, cümle = I always ...)
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch78_sp1.webp", "cumleler": ["Tom always drinks tea in the morning.", "He never drinks coffee.", "He usually walks to work.", "He swims once a week."], "sorular": [{"soru": "What does Tom drink in the morning?", "siklar": ["Tea", "Coffee", "Milk"], "dogru": 0}, {"soru": "How often does Tom swim?", "siklar": ["Once a week", "Every day", "Never"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch78_sp2.webp", "cumleler": ["Anna usually walks to work.", "She cooks every day.", "She often reads books.", "She runs twice a week.", "On weekends she sleeps late."], "sorular": [{"soru": "How does Anna go to work?", "siklar": ["She walks.", "By bus.", "By car."], "dogru": 0}, {"soru": "When does Anna sleep late?", "siklar": ["On weekends", "Every day", "On Monday"], "dogru": 0}]}],
    items: {
      s_always: { word: 'Always', sentence: 'I always drink tea.', image: 'images/custom/ch78_always.webp' },
      s_usually: { word: 'Usually', sentence: 'I usually walk to work.', image: 'images/custom/ch78_usually.webp' },
      s_often: { word: 'Often', sentence: 'She often reads books.', image: 'images/custom/ch78_often.webp' },
      s_sometimes: { word: 'Sometimes', sentence: 'We sometimes eat pizza.', image: 'images/custom/ch78_sometimes.webp' },
      s_never: { word: 'Never', sentence: 'He never drinks coffee.', image: 'images/custom/ch78_never.webp' },
      s_everyday: { word: 'Every day', sentence: 'I cook every day.', image: 'images/custom/ch78_everyday.webp' },
      s_once: { word: 'Once a week', sentence: 'I swim once a week.', image: 'images/custom/ch78_once.webp' },
      s_twice: { word: 'Twice a week', sentence: 'She runs twice a week.', image: 'images/custom/ch78_twice.webp' },
      s_weekends: { word: 'On weekends', sentence: 'We sleep late on weekends.', image: 'images/custom/ch78_weekends.webp' }
    },
    batches: [
      ['s_always', 's_usually', 's_often'],
      ['s_sometimes', 's_never', 's_everyday'],
      ['s_once', 's_twice', 's_weekends']
    ],
    transitions: [
      { icon: '☕', title: 'Harika!', subtitle: 'Her zaman ve genellikle yaptıklarını söyleyebiliyorsun.', next: 'Bazen ve Asla' },
      { icon: '🙅', title: 'Süper!', subtitle: 'Bazen ve asla demeyi öğrendin.', next: 'Haftada Kaç Kez?' }
    ],
    wordPrompts: ['How often?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  79: {
    // Geniş zaman soru ve olumsuz: do/does, don't/doesn't, kısa cevaplar
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch79_sp1.webp", "cumleler": ["Do you like cats? Yes, I do.", "I have a cat.", "My sister doesn't like cats.", "She likes dogs.", "She has a dog."], "sorular": [{"soru": "Does the sister like cats?", "siklar": ["No, she doesn't.", "Yes, she does.", "Yes, I do."], "dogru": 0}, {"soru": "What does the sister like?", "siklar": ["Dogs", "Cats", "Snakes"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch79_sp2.webp", "cumleler": ["Ben doesn't eat meat.", "He eats salad.", "Does he drink milk? Yes, he does.", "He doesn't drink coffee."], "sorular": [{"soru": "What does Ben eat?", "siklar": ["Salad", "Meat", "Pizza"], "dogru": 0}, {"soru": "Does Ben drink milk?", "siklar": ["Yes, he does.", "No, he doesn't.", "No, I don't."], "dogru": 0}]}],
    items: {
      d_yesido: { word: 'Yes, I do.', sentence: 'Do you like cats? Yes, I do.', image: 'images/custom/ch79_yesido.webp' },
      d_noidont: { word: 'No, I don\'t.', sentence: 'Do you like snakes? No, I don\'t.', image: 'images/custom/ch79_noidont.webp' },
      d_dont: { word: 'I don\'t eat meat.', sentence: 'I don\'t eat meat.', image: 'images/custom/ch79_dont.webp' },
      d_doesnt: { word: 'She doesn\'t drink milk.', sentence: 'She doesn\'t drink milk.', image: 'images/custom/ch79_doesnt.webp' },
      d_speak: { word: 'Do you speak English?', sentence: 'Do you speak English?', image: 'images/custom/ch79_speak.webp' },
      d_work: { word: 'Does he work here?', sentence: 'Does he work here?', image: 'images/custom/ch79_work.webp' },
      d_yesshe: { word: 'Yes, she does.', sentence: 'Does she have a car? Yes, she does.', image: 'images/custom/ch79_yesshe.webp' },
      d_nohe: { word: 'No, he doesn\'t.', sentence: 'Does he play football? No, he doesn\'t.', image: 'images/custom/ch79_nohe.webp' },
      d_where: { word: 'Where do you live?', sentence: 'Where do you live?', image: 'images/custom/ch79_where.webp' }
    },
    batches: [
      ['d_yesido', 'd_noidont', 'd_dont'],
      ['d_doesnt', 'd_speak', 'd_work'],
      ['d_yesshe', 'd_nohe', 'd_where']
    ],
    transitions: [
      { icon: '👍', title: 'Harika!', subtitle: 'Do ile soru sorup kısa cevap verebiliyorsun.', next: 'Does ile Sorular' },
      { icon: '🙋', title: 'Süper!', subtitle: 'Does ile o (he/she) için soru sordun.', next: 'Kısa Cevaplar' }
    ],
    wordPrompts: ['What do you say?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  80: {
    // Sevdiklerim: like/love/enjoy/hate + -ing (kelime = kısa ifade, cümle = I like ...ing)
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch80_sp1.webp", "cumleler": ["Emma loves cooking.", "She likes reading too.", "She doesn't like running.", "She enjoys singing with her friends."], "sorular": [{"soru": "What does Emma love?", "siklar": ["Cooking", "Running", "Swimming"], "dogru": 0}, {"soru": "What doesn't Emma like?", "siklar": ["Running", "Reading", "Cooking"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch80_sp2.webp", "cumleler": ["I love traveling.", "I like walking in the park.", "I enjoy swimming in the sea.", "I hate waiting."], "sorular": [{"soru": "What do I hate?", "siklar": ["Waiting", "Walking", "Traveling"], "dogru": 0}, {"soru": "Where do I like walking?", "siklar": ["In the park", "At the hotel", "In the office"], "dogru": 0}]}],
    items: {
      l_reading: { word: 'Like reading', sentence: 'I like reading.', image: 'images/custom/ch80_reading.webp' },
      l_cooking: { word: 'Love cooking', sentence: 'I love cooking.', image: 'images/custom/ch80_cooking.webp' },
      l_dancing: { word: 'Like dancing', sentence: 'She likes dancing.', image: 'images/custom/ch80_dancing.webp' },
      l_swimming: { word: 'Love swimming', sentence: 'He loves swimming.', image: 'images/custom/ch80_swimming.webp' },
      l_running: { word: 'Don\'t like running', sentence: 'I don\'t like running.', image: 'images/custom/ch80_running.webp' },
      l_waiting: { word: 'Hate waiting', sentence: 'I hate waiting.', image: 'images/custom/ch80_waiting.webp' },
      l_singing: { word: 'Enjoy singing', sentence: 'We enjoy singing.', image: 'images/custom/ch80_singing.webp' },
      l_walking: { word: 'Like walking', sentence: 'They like walking in the park.', image: 'images/custom/ch80_walking.webp' },
      l_traveling: { word: 'Love traveling', sentence: 'I love traveling.', image: 'images/custom/ch80_traveling.webp' }
    },
    batches: [
      ['l_reading', 'l_cooking', 'l_dancing'],
      ['l_swimming', 'l_running', 'l_waiting'],
      ['l_singing', 'l_walking', 'l_traveling']
    ],
    transitions: [
      { icon: '📚', title: 'Harika!', subtitle: 'Sevdiğin şeyleri söyleyebiliyorsun.', next: 'Sevmediklerim' },
      { icon: '😤', title: 'Süper!', subtitle: 'Sevmediğin şeyleri de söyledin.', next: 'Keyif Aldıklarım' }
    ],
    wordPrompts: ['What does she like?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  81: {
    // Hobiler ve spor: play/go/do + etkinlik (kelime = ifade, cümle = I play ...)
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch81_sp1.webp", "cumleler": ["Sam plays football on Saturdays.", "His sister plays the guitar.", "Their dad plays chess.", "They go swimming on Sundays."], "sorular": [{"soru": "What does Sam play?", "siklar": ["Football", "Chess", "The guitar"], "dogru": 0}, {"soru": "When do they go swimming?", "siklar": ["On Sundays", "On Saturdays", "Every day"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch81_sp2.webp", "cumleler": ["Lisa does yoga every morning.", "She takes photos in the park.", "She draws pictures at home.", "She rides a bike to work."], "sorular": [{"soru": "When does Lisa do yoga?", "siklar": ["Every morning", "Every night", "On weekends"], "dogru": 0}, {"soru": "How does Lisa go to work?", "siklar": ["By bike", "By bus", "She walks."], "dogru": 0}]}],
    items: {
      h_football: { word: 'Play football', sentence: 'I play football.', image: 'images/custom/ch81_football.webp' },
      h_guitar: { word: 'Play the guitar', sentence: 'She plays the guitar.', image: 'images/custom/ch81_guitar.webp' },
      h_swimming: { word: 'Go swimming', sentence: 'We go swimming on Sundays.', image: 'images/custom/ch81_swimming.webp' },
      h_bike: { word: 'Ride a bike', sentence: 'He rides a bike.', image: 'images/custom/ch81_bike.webp' },
      h_running: { word: 'Go running', sentence: 'I go running in the park.', image: 'images/custom/ch81_running.webp' },
      h_chess: { word: 'Play chess', sentence: 'They play chess.', image: 'images/custom/ch81_chess.webp' },
      h_photos: { word: 'Take photos', sentence: 'She takes photos.', image: 'images/custom/ch81_photos.webp' },
      h_draw: { word: 'Draw pictures', sentence: 'He draws pictures.', image: 'images/custom/ch81_draw.webp' },
      h_yoga: { word: 'Do yoga', sentence: 'I do yoga every morning.', image: 'images/custom/ch81_yoga.webp' }
    },
    batches: [
      ['h_football', 'h_guitar', 'h_chess'],
      ['h_swimming', 'h_bike', 'h_running'],
      ['h_photos', 'h_draw', 'h_yoga']
    ],
    transitions: [
      { icon: '🎸', title: 'Harika!', subtitle: 'Play ile oyunları ve müziği söyleyebiliyorsun.', next: 'Go ile Sporlar' },
      { icon: '🚴', title: 'Süper!', subtitle: 'Go ile sporları öğrendin.', next: 'Diğer Hobiler' }
    ],
    wordPrompts: ['What is his hobby?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  82: {
    // Doktorda: rahatsızlıklar (kelime = rahatsızlık, cümle = I have a ...)
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch82_sp1.webp", "cumleler": ["Mark is at the doctor.", "He has a headache and a fever.", "He feels sick.", "The doctor says, \"Go to bed and drink water.\""], "sorular": [{"soru": "Where is Mark?", "siklar": ["At the doctor", "At school", "At home"], "dogru": 0}, {"soru": "What does Mark have?", "siklar": ["A headache and a fever", "A toothache", "A cough"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch82_sp2.webp", "cumleler": ["I have a cold.", "I have a cough and a sore throat.", "My head hurts.", "I go to the doctor."], "sorular": [{"soru": "What do I have?", "siklar": ["A cold", "A fever", "A toothache"], "dogru": 0}, {"soru": "What hurts?", "siklar": ["My head", "My arm", "My tooth"], "dogru": 0}]}],
    items: {
      dr_headache: { word: 'Headache', sentence: 'I have a headache.', image: 'images/custom/ch82_headache.webp' },
      dr_stomach: { word: 'Stomachache', sentence: 'I have a stomachache.', image: 'images/custom/ch82_stomach.webp' },
      dr_tooth: { word: 'Toothache', sentence: 'I have a toothache.', image: 'images/custom/ch82_tooth.webp' },
      dr_fever: { word: 'Fever', sentence: 'I have a fever.', image: 'images/custom/ch82_fever.webp' },
      dr_cold: { word: 'A cold', sentence: 'I have a cold.', image: 'images/custom/ch82_cold.webp' },
      dr_cough: { word: 'Cough', sentence: 'I have a cough.', image: 'images/custom/ch82_cough.webp' },
      dr_throat: { word: 'Sore throat', sentence: 'I have a sore throat.', image: 'images/custom/ch82_throat.webp' },
      dr_sick: { word: 'Feel sick', sentence: 'I feel sick.', image: 'images/custom/ch82_sick.webp' },
      dr_hurts: { word: 'It hurts', sentence: 'My arm hurts.', image: 'images/custom/ch82_hurts.webp' }
    },
    batches: [
      ['dr_headache', 'dr_stomach', 'dr_tooth'],
      ['dr_fever', 'dr_cold', 'dr_cough'],
      ['dr_throat', 'dr_sick', 'dr_hurts']
    ],
    transitions: [
      { icon: '🤕', title: 'Geçmiş olsun!', subtitle: 'Ağrılarını anlatabiliyorsun.', next: 'Ateş ve Soğuk Algınlığı' },
      { icon: '🤧', title: 'Süper!', subtitle: 'Hastalığını doktora söyleyebiliyorsun.', next: 'Nasıl Hissediyorsun?' }
    ],
    wordPrompts: ['What is wrong?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say it to the doctor', 'Say it clearly']
  },
  83: {
    // Eczane ve acil durum: ilaç, yardım istemek (kelime = kısa ifade, cümle = en basit cümle)
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch83_sp1.webp", "cumleler": ["A man is hurt in the street.", "A woman says, \"Help! Call an ambulance!\"", "The ambulance comes fast.", "It goes to the hospital."], "sorular": [{"soru": "What does the woman say?", "siklar": ["Call an ambulance!", "Call the police!", "I need medicine."], "dogru": 0}, {"soru": "Where does the ambulance go?", "siklar": ["To the hospital", "To the pharmacy", "To the hotel"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch83_sp2.webp", "cumleler": ["I am at the pharmacy.", "I have a cough.", "I need medicine.", "I take two pills a day."], "sorular": [{"soru": "Where am I?", "siklar": ["At the pharmacy", "At the hospital", "At the doctor"], "dogru": 0}, {"soru": "How many pills do I take?", "siklar": ["Two pills a day", "One pill a day", "Three pills a day"], "dogru": 0}]}],
    items: {
      e_medicine: { word: 'Medicine', sentence: 'I need medicine.', image: 'images/custom/ch83_medicine.webp' },
      e_pills: { word: 'Pills', sentence: 'Take two pills a day.', image: 'images/custom/ch83_pills.webp' },
      e_bandage: { word: 'Bandage', sentence: 'I need a bandage.', image: 'images/custom/ch83_bandage.webp' },
      e_allergic: { word: 'Allergic', sentence: 'I am allergic to nuts.', image: 'images/custom/ch83_allergic.webp' },
      e_hospital: { word: 'Hospital', sentence: 'Where is the hospital?', image: 'images/custom/ch83_hospital.webp' },
      e_ambulance: { word: 'Ambulance', sentence: 'Call an ambulance!', image: 'images/custom/ch83_ambulance.webp' },
      e_help: { word: 'Help!', sentence: 'Help me, please!', image: 'images/custom/ch83_help.webp' },
      e_police: { word: 'Police', sentence: 'Call the police!', image: 'images/custom/ch83_police.webp' },
      e_emergency: { word: 'Emergency', sentence: 'It is an emergency.', image: 'images/custom/ch83_emergency.webp' }
    },
    batches: [
      ['e_medicine', 'e_pills', 'e_bandage'],
      ['e_allergic', 'e_hospital', 'e_emergency'],
      ['e_ambulance', 'e_help', 'e_police']
    ],
    transitions: [
      { icon: '💊', title: 'Harika!', subtitle: 'Eczanede ne istediğini söyleyebiliyorsun.', next: 'Hastane' },
      { icon: '🏥', title: 'Süper!', subtitle: 'Hastaneyi sorabiliyorsun.', next: 'Yardım Çağırmak' }
    ],
    wordPrompts: ['What do you need?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say it clearly', 'Say the sentence']
  },
  84: {
    // Tekrar: 78-83 kelimeleri ve cümle yapıları (her 7'nin katında son 6 bölüm, js/game/questions.js)
    // Bölüm sonu paragrafları (js/game/paragraf.js): tekrar bölümünde hafıza oyunu yerine en başta
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch84_sp1.webp", "cumleler": ["Kate usually gets up early.", "She does yoga every morning.", "She doesn't like running.", "Today she has a headache.", "She goes to the pharmacy."], "sorular": [{"soru": "What does Kate do every morning?", "siklar": ["Yoga", "Running", "Swimming"], "dogru": 0}, {"soru": "Where does Kate go today?", "siklar": ["To the pharmacy", "To the hospital", "To the park"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch84_sp2.webp", "cumleler": ["Do you like sports? Yes, I do.", "I play football on Saturdays.", "I sometimes go swimming.", "I never play chess."], "sorular": [{"soru": "When do I play football?", "siklar": ["On Saturdays", "On Sundays", "Every day"], "dogru": 0}, {"soru": "What do I never play?", "siklar": ["Chess", "Football", "The guitar"], "dogru": 0}]}],
    isReview: true,
    sonAltiTekrar: [78, 83],
    title: 'Grand Review 10',
    get allReviewItems() { return window.sonAltiTekrarOgeleri(78, 83); },
    get items() { return this.allReviewItems; },
    wordPrompts: ['What do you see?', 'Choose the right one', 'What do you say?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  85: {
    // Anlamadığında: tekrar ettirme, yavaş konuşma, anlam sorma
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch85_sp1.webp", "cumleler": ["Mia is in London.", "A man says, \"Hello, can I help you?\"", "Mia says, \"Sorry? I don't understand.\"", "The man speaks slowly.", "Now Mia understands."], "sorular": [{"soru": "Where is Mia?", "siklar": ["In London", "In Paris", "In Rome"], "dogru": 0}, {"soru": "How does the man speak?", "siklar": ["Slowly", "Fast", "Loudly"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch85_sp2.webp", "cumleler": ["I speak a little English.", "I don't know every word.", "I say, \"Can you say it again, please?\"", "I learn new words every day."], "sorular": [{"soru": "How much English do I speak?", "siklar": ["A little English", "No English", "Very good English"], "dogru": 0}, {"soru": "What do I learn every day?", "siklar": ["New words", "New songs", "New games"], "dogru": 0}]}, {"tur": "dinle", "gorsel": "images/custom/ch85_sp3.webp", "cumleler": ["Leo is at school.", "The teacher says a new word.", "Leo asks, \"What does it mean?\"", "The teacher writes it on the board."], "sorular": [{"soru": "What does Leo ask?", "siklar": ["What does it mean?", "Where is the board?", "Can I go home?"], "dogru": 0}, {"soru": "Where does the teacher write the word?", "siklar": ["On the board", "In a book", "On the door"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch85_sp4.webp", "cumleler": ["Anna has a new friend.", "His name is Jan.", "Anna doesn't understand his name.", "She asks, \"Can you write it, please?\"", "Jan writes his name."], "sorular": [{"soru": "What is the friend's name?", "siklar": ["Jan", "Ali", "Tom"], "dogru": 0}, {"soru": "What does Jan do?", "siklar": ["He writes his name.", "He sings a song.", "He goes home."], "dogru": 0}]}],
    items: {
      a_sorry: { word: 'Sorry?', sentence: 'Sorry? I don\'t understand.', image: 'images/custom/ch85_sorry.webp' },
      a_again: { word: 'Again, please', sentence: 'Can you say it again, please?', image: 'images/custom/ch85_again.webp' },
      a_slowly: { word: 'Slowly, please', sentence: 'Please speak slowly.', image: 'images/custom/ch85_slowly.webp' },
      a_dontknow: { word: 'Don\'t know', sentence: 'I don\'t know.', image: 'images/custom/ch85_dontknow.webp' },
      a_spell: { word: 'Spell it', sentence: 'How do you spell it?', image: 'images/custom/ch85_spell.webp' },
      a_mean: { word: 'Meaning', sentence: 'What does it mean?', image: 'images/custom/ch85_mean.webp' },
      a_little: { word: 'A little English', sentence: 'I speak a little English.', image: 'images/custom/ch85_little.webp' },
      a_understand: { word: 'I understand', sentence: 'Yes, I understand.', image: 'images/custom/ch85_understand.webp' },
      a_write: { word: 'Write it', sentence: 'Can you write it, please?', image: 'images/custom/ch85_write.webp' }
    },
    batches: [
      ['a_sorry', 'a_again', 'a_slowly'],
      ['a_dontknow', 'a_understand', 'a_little'],
      ['a_spell', 'a_mean', 'a_write']
    ],
    transitions: [
      { icon: '🔁', title: 'Harika!', subtitle: 'Tekrar etmesini isteyebiliyorsun.', next: 'Anlıyorum, Anlamıyorum' },
      { icon: '👍', title: 'Süper!', subtitle: 'Ne kadar anladığını söyleyebiliyorsun.', next: 'Anlamını Sormak' }
    ],
    wordPrompts: ['What do you say?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say it clearly', 'Say the sentence']
  },
  86: {
    // Telefonda konuşma: tanıtma, birini isteme, mesaj bırakma
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch86_sp1.webp", "cumleler": ["The phone rings.", "Tom says, \"Hello, this is Tom.\"", "A woman says, \"Can I speak to Sara?\"", "Tom says, \"Hold on, please.\""], "sorular": [{"soru": "Who answers the phone?", "siklar": ["Tom", "Sara", "A woman"], "dogru": 0}, {"soru": "Who does the woman want to speak to?", "siklar": ["Sara", "Tom", "Anna"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch86_sp2.webp", "cumleler": ["I call my friend Ben.", "His mom answers the phone.", "She says, \"Ben is busy now.\"", "I leave a message."], "sorular": [{"soru": "Who answers the phone?", "siklar": ["Ben's mom", "Ben", "My mom"], "dogru": 0}, {"soru": "What do I leave?", "siklar": ["A message", "A book", "A phone"], "dogru": 0}]}, {"tur": "dinle", "gorsel": "images/custom/ch86_sp3.webp", "cumleler": ["A man calls Anna.", "He asks, \"Is this the bank?\"", "Anna says, \"Sorry, wrong number.\"", "The man says, \"Oh, sorry. Goodbye.\""], "sorular": [{"soru": "What does the man ask?", "siklar": ["Is this the bank?", "Is this the hotel?", "Is this Anna?"], "dogru": 0}, {"soru": "Is it the right number?", "siklar": ["No, it's a wrong number.", "Yes, it is.", "Yes, it's the bank."], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch86_sp4.webp", "cumleler": ["Lisa wants to call her friend.", "She asks, \"What is your phone number?\"", "Her friend says the number.", "Lisa writes it down.", "Now she can call her friend."], "sorular": [{"soru": "What does Lisa ask?", "siklar": ["What is your phone number?", "Where do you live?", "How are you?"], "dogru": 0}, {"soru": "What does Lisa do with the number?", "siklar": ["She writes it down.", "She forgets it.", "She sings it."], "dogru": 0}]}],
    items: {
      t_thisis: { word: 'This is Ali', sentence: 'Hello, this is Ali.', image: 'images/custom/ch86_thisis.webp' },
      t_speakto: { word: 'Speak to Anna', sentence: 'Can I speak to Anna?', image: 'images/custom/ch86_speakto.webp' },
      t_hold: { word: 'Hold on', sentence: 'Hold on, please.', image: 'images/custom/ch86_hold.webp' },
      t_callback: { word: 'Call me back', sentence: 'Can you call me back?', image: 'images/custom/ch86_callback.webp' },
      t_wrong: { word: 'Wrong number', sentence: 'Sorry, wrong number.', image: 'images/custom/ch86_wrong.webp' },
      t_number: { word: 'Phone number', sentence: 'What is your phone number?', image: 'images/custom/ch86_number.webp' },
      t_message: { word: 'Leave a message', sentence: 'Can I leave a message?', image: 'images/custom/ch86_message.webp' },
      t_busy: { word: 'Busy', sentence: 'She is busy now.', image: 'images/custom/ch86_busy.webp' },
      t_talksoon: { word: 'Talk soon', sentence: 'Bye, talk soon!', image: 'images/custom/ch86_talksoon.webp' }
    },
    batches: [
      ['t_thisis', 't_speakto', 't_hold'],
      ['t_busy', 't_message', 't_callback'],
      ['t_wrong', 't_number', 't_talksoon']
    ],
    transitions: [
      { icon: '☎️', title: 'Harika!', subtitle: 'Telefonda kendini tanıtıp birini isteyebiliyorsun.', next: 'Mesaj Bırakmak' },
      { icon: '📝', title: 'Süper!', subtitle: 'Mesaj bırakmayı öğrendin.', next: 'Numara' }
    ],
    wordPrompts: ['What do you say?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say it on the phone', 'Say it clearly']
  },
  87: {
    // Kibar istekler: would like, could you, can I borrow
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch87_sp1.webp", "cumleler": ["Ali is at a cafe.", "The waiter asks, \"Would you like some tea?\"", "Ali says, \"No, thank you. I would like a coffee, please.\"", "The waiter brings a coffee."], "sorular": [{"soru": "Where is Ali?", "siklar": ["At a cafe", "At school", "At home"], "dogru": 0}, {"soru": "What would Ali like?", "siklar": ["A coffee", "Some tea", "Some water"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch87_sp2.webp", "cumleler": ["It is hot in the room.", "I say, \"Could you open the window, please?\"", "My friend says, \"Sure, no problem.\"", "Now the room is nice."], "sorular": [{"soru": "What do I want?", "siklar": ["Open the window", "Close the door", "Turn on the TV"], "dogru": 0}, {"soru": "What does my friend say?", "siklar": ["Sure, no problem.", "No, thank you.", "I don't know."], "dogru": 0}]}, {"tur": "dinle", "gorsel": "images/custom/ch87_sp3.webp", "cumleler": ["We are at dinner.", "Dad says, \"Could you pass the salt, please?\"", "I pass the salt.", "Dad says, \"Thank you!\""], "sorular": [{"soru": "What does Dad want?", "siklar": ["The salt", "The water", "The bread"], "dogru": 0}, {"soru": "What does Dad say?", "siklar": ["Thank you!", "Goodbye!", "Sorry!"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch87_sp4.webp", "cumleler": ["I am at school.", "I don't have a pen.", "I ask my friend, \"Can I borrow your pen?\"", "She says, \"Yes, of course.\"", "I say, \"Thank you!\""], "sorular": [{"soru": "What don't I have?", "siklar": ["A pen", "A book", "A bag"], "dogru": 0}, {"soru": "Who helps me?", "siklar": ["My friend", "My teacher", "My mom"], "dogru": 0}]}],
    items: {
      p_wouldlike: { word: 'I would like', sentence: 'I would like a coffee, please.', image: 'images/custom/ch87_wouldlike.webp' },
      p_wouldyou: { word: 'Would you like', sentence: 'Would you like some tea?', image: 'images/custom/ch87_wouldyou.webp' },
      p_yesplease: { word: 'Yes, please.', sentence: 'Yes, please. Thank you.', image: 'images/custom/ch87_yesplease.webp' },
      p_nothanks: { word: 'No, thank you.', sentence: 'No, thank you. I\'m fine.', image: 'images/custom/ch87_nothanks.webp' },
      p_help: { word: 'Could you help?', sentence: 'Could you help me, please?', image: 'images/custom/ch87_help.webp' },
      p_window: { word: 'Open the window', sentence: 'Could you open the window, please?', image: 'images/custom/ch87_window.webp' },
      p_salt: { word: 'Pass the salt', sentence: 'Could you pass the salt, please?', image: 'images/custom/ch87_salt.webp' },
      p_borrow: { word: 'Borrow a pen', sentence: 'Can I borrow your pen?', image: 'images/custom/ch87_borrow.webp' },
      p_sure: { word: 'Sure!', sentence: 'Sure, no problem.', image: 'images/custom/ch87_sure.webp' }
    },
    batches: [
      ['p_wouldlike', 'p_wouldyou', 'p_yesplease'],
      ['p_nothanks', 'p_help', 'p_window'],
      ['p_salt', 'p_borrow', 'p_sure']
    ],
    transitions: [
      { icon: '☕', title: 'Harika!', subtitle: 'Kibarca bir şey isteyebiliyorsun.', next: 'Yardım İstemek' },
      { icon: '🪟', title: 'Süper!', subtitle: 'Could you ile rica etmeyi öğrendin.', next: 'Ödünç Almak' }
    ],
    wordPrompts: ['What do you say?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say it politely', 'Say it clearly']
  },
  88: {
    // Şimdiki zaman: am/is/are + -ing (kelime = eylem, cümle = ... is ...ing)
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch88_sp1.webp", "cumleler": ["It is Sunday.", "It is raining.", "Mom is cooking dinner.", "Dad is reading a book.", "The baby is sleeping."], "sorular": [{"soru": "What is the weather like?", "siklar": ["It is raining.", "It is sunny.", "It is snowing."], "dogru": 0}, {"soru": "What is Mom doing?", "siklar": ["She is cooking dinner.", "She is sleeping.", "She is reading a book."], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch88_sp2.webp", "cumleler": ["I am at home now.", "I am studying English.", "My brother is watching TV.", "My cat is sleeping on the sofa."], "sorular": [{"soru": "What am I doing?", "siklar": ["I am studying English.", "I am watching TV.", "I am sleeping."], "dogru": 0}, {"soru": "Where is the cat sleeping?", "siklar": ["On the sofa", "On the bed", "In the garden"], "dogru": 0}]}, {"tur": "dinle", "gorsel": "images/custom/ch88_sp3.webp", "cumleler": ["Anna calls her friend.", "Her friend asks, \"What are you doing?\"", "Anna says, \"I am waiting for the bus.\"", "The bus is late."], "sorular": [{"soru": "What is Anna doing?", "siklar": ["She is waiting for the bus.", "She is eating.", "She is studying."], "dogru": 0}, {"soru": "What is late?", "siklar": ["The bus", "The train", "Her friend"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch88_sp4.webp", "cumleler": ["We are in the park.", "The children are playing.", "Some people are walking.", "We are eating ice cream."], "sorular": [{"soru": "Where are we?", "siklar": ["In the park", "At school", "At home"], "dogru": 0}, {"soru": "What are we eating?", "siklar": ["Ice cream", "Pizza", "Salad"], "dogru": 0}]}],
    items: {
      c_eating: { word: 'Eating', sentence: 'I am eating.', image: 'images/custom/ch88_eating.webp' },
      c_sleeping: { word: 'Sleeping', sentence: 'The baby is sleeping.', image: 'images/custom/ch88_sleeping.webp' },
      c_raining: { word: 'Raining', sentence: 'It is raining.', image: 'images/custom/ch88_raining.webp' },
      c_cooking: { word: 'Cooking dinner', sentence: 'Mom is cooking dinner.', image: 'images/custom/ch88_cooking.webp' },
      c_watching: { word: 'Watching TV', sentence: 'We are watching TV.', image: 'images/custom/ch88_watching.webp' },
      c_playing: { word: 'Playing', sentence: 'The children are playing.', image: 'images/custom/ch88_playing.webp' },
      c_waiting: { word: 'Waiting for the bus', sentence: 'She is waiting for the bus.', image: 'images/custom/ch88_waiting.webp' },
      c_whatdoing: { word: 'What are you doing?', sentence: 'What are you doing now?', image: 'images/custom/ch88_whatdoing.webp' },
      c_studying: { word: 'Studying', sentence: 'I am studying English.', image: 'images/custom/ch88_studying.webp' }
    },
    batches: [
      ['c_eating', 'c_sleeping', 'c_raining'],
      ['c_cooking', 'c_watching', 'c_playing'],
      ['c_waiting', 'c_studying', 'c_whatdoing']
    ],
    transitions: [
      { icon: '🍽️', title: 'Harika!', subtitle: 'Şu an olanları söyleyebiliyorsun.', next: 'Evde Şu An' },
      { icon: '📺', title: 'Süper!', subtitle: 'Biz ve onlar için de söyledin.', next: 'Ne Yapıyorsun?' }
    ],
    wordPrompts: ['What is happening?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  89: {
    // Geçmiş zaman was/were: olumlu, olumsuz, soru
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch89_sp1.webp", "cumleler": ["Yesterday was Saturday.", "It was cold.", "I was at home.", "I was very tired."], "sorular": [{"soru": "What day was yesterday?", "siklar": ["Saturday", "Monday", "Sunday"], "dogru": 0}, {"soru": "Where was I?", "siklar": ["At home", "At school", "At work"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch89_sp2.webp", "cumleler": ["Last week we were on holiday.", "The weather was sunny.", "We were very happy.", "The hotel was nice."], "sorular": [{"soru": "How was the weather?", "siklar": ["It was sunny.", "It was cold.", "It was rainy."], "dogru": 0}, {"soru": "How was the hotel?", "siklar": ["It was nice.", "It was bad.", "It was small."], "dogru": 0}]}, {"tur": "dinle", "gorsel": "images/custom/ch89_sp3.webp", "cumleler": ["Tom wasn't at work yesterday.", "He was sick.", "His friends were at the office.", "They weren't happy without Tom."], "sorular": [{"soru": "Why wasn't Tom at work?", "siklar": ["He was sick.", "He was on holiday.", "He was at school."], "dogru": 0}, {"soru": "Where were his friends?", "siklar": ["At the office", "At the park", "At home"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch89_sp4.webp", "cumleler": ["Mom asks, \"Where were you yesterday?\"", "I say, \"I was at school.\"", "Then I was at the park.", "My friends were there too."], "sorular": [{"soru": "Where was I first?", "siklar": ["At school", "At the park", "At home"], "dogru": 0}, {"soru": "Who was at the park too?", "siklar": ["My friends", "My mom", "My teacher"], "dogru": 0}]}],
    items: {
      w_tired: { word: 'Was tired', sentence: 'I was tired yesterday.', image: 'images/custom/ch89_tired.webp' },
      w_home: { word: 'Was at home', sentence: 'She was at home.', image: 'images/custom/ch89_home.webp' },
      w_happy: { word: 'Were happy', sentence: 'We were happy.', image: 'images/custom/ch89_happy.webp' },
      w_cold: { word: 'Was cold', sentence: 'It was cold yesterday.', image: 'images/custom/ch89_cold.webp' },
      w_school: { word: 'Were at school', sentence: 'They were at school.', image: 'images/custom/ch89_school.webp' },
      w_where: { word: 'Where were you?', sentence: 'Where were you yesterday?', image: 'images/custom/ch89_where.webp' },
      w_wasnt: { word: 'Wasn\'t at work', sentence: 'He wasn\'t at work.', image: 'images/custom/ch89_wasnt.webp' },
      w_werent: { word: 'Weren\'t hungry', sentence: 'They weren\'t hungry.', image: 'images/custom/ch89_werent.webp' },
      w_sunny: { word: 'Was sunny', sentence: 'The weather was sunny.', image: 'images/custom/ch89_sunny.webp' }
    },
    batches: [
      ['w_tired', 'w_home', 'w_happy'],
      ['w_cold', 'w_sunny', 'w_school'],
      ['w_wasnt', 'w_werent', 'w_where']
    ],
    transitions: [
      { icon: '😴', title: 'Harika!', subtitle: 'Dün nasıl olduğunu söyleyebiliyorsun.', next: 'Hava ve Yerler' },
      { icon: '☀️', title: 'Süper!', subtitle: 'Dünkü havayı anlattın.', next: 'Değildi ve Neredeydin?' }
    ],
    wordPrompts: ['What was it like?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  90: {
    // Geçmiş zaman düzenli fiiller: -ed (kelime = fiil, cümle = I ...ed ...)
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch90_sp1.webp", "cumleler": ["Yesterday I cleaned my room.", "Then I called my mom.", "In the evening I watched a film.", "I liked it very much."], "sorular": [{"soru": "Who did I call?", "siklar": ["My mom", "My friend", "My teacher"], "dogru": 0}, {"soru": "What did I watch?", "siklar": ["A film", "A football match", "The news"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch90_sp2.webp", "cumleler": ["Last Sunday we visited our grandma.", "She cooked dinner for us.", "We played games.", "We walked in the garden."], "sorular": [{"soru": "Who did we visit?", "siklar": ["Our grandma", "Our teacher", "Our friend"], "dogru": 0}, {"soru": "Where did we walk?", "siklar": ["In the garden", "In the city", "At school"], "dogru": 0}]}, {"tur": "dinle", "gorsel": "images/custom/ch90_sp3.webp", "cumleler": ["Sara worked all day yesterday.", "She walked home in the evening.", "She listened to music.", "Then she cooked pasta."], "sorular": [{"soru": "How did Sara go home?", "siklar": ["She walked.", "By bus.", "By car."], "dogru": 0}, {"soru": "What did Sara cook?", "siklar": ["Pasta", "Soup", "Pizza"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch90_sp4.webp", "cumleler": ["Last summer I visited London.", "I walked a lot.", "I visited many places.", "I liked the city."], "sorular": [{"soru": "What city did I visit?", "siklar": ["London", "Paris", "Rome"], "dogru": 0}, {"soru": "Did I like the city?", "siklar": ["Yes, I did.", "No, I didn't.", "I don't know."], "dogru": 0}]}],
    items: {
      e_watched: { word: 'Watched', sentence: 'I watched a film.', image: 'images/custom/ch90_watched.webp' },
      e_played: { word: 'Played', sentence: 'We played football.', image: 'images/custom/ch90_played.webp' },
      e_cooked: { word: 'Cooked', sentence: 'She cooked dinner.', image: 'images/custom/ch90_cooked.webp' },
      e_walked: { word: 'Walked', sentence: 'They walked to the park.', image: 'images/custom/ch90_walked.webp' },
      e_called: { word: 'Called', sentence: 'I called my mom.', image: 'images/custom/ch90_called.webp' },
      e_cleaned: { word: 'Cleaned', sentence: 'He cleaned his room.', image: 'images/custom/ch90_cleaned.webp' },
      e_visited: { word: 'Visited', sentence: 'We visited our grandma.', image: 'images/custom/ch90_visited.webp' },
      e_listened: { word: 'Listened', sentence: 'I listened to music.', image: 'images/custom/ch90_listened.webp' },
      e_worked: { word: 'Worked', sentence: 'I worked yesterday.', image: 'images/custom/ch90_worked.webp' }
    },
    batches: [
      ['e_watched', 'e_played', 'e_cooked'],
      ['e_walked', 'e_called', 'e_cleaned'],
      ['e_visited', 'e_listened', 'e_worked']
    ],
    transitions: [
      { icon: '🎬', title: 'Harika!', subtitle: 'Dün yaptıklarını söyleyebiliyorsun.', next: 'Daha Fazla Geçmiş' },
      { icon: '📞', title: 'Süper!', subtitle: '-ed ile geçmişi anlatıyorsun.', next: 'Ziyaret ve İş' }
    ],
    wordPrompts: ['What did he do?', 'Choose the right one', 'What do you see?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  },
  91: {
    // Tekrar: 85-90 kelimeleri ve cümle yapıları (her 7'nin katında son 6 bölüm, js/game/questions.js)
    // Bölüm sonu paragrafları (js/game/paragraf.js): 'dinle' = yalnız dinlenir, 'oku' = program okur, sonra kullanıcı okur
    sonParagraflar: [{"tur": "dinle", "gorsel": "images/custom/ch91_sp1.webp", "cumleler": ["Yesterday I was at work.", "My friend Ben called me.", "He asked, \"Could you help me, please?\"", "I helped him after work."], "sorular": [{"soru": "Who called me?", "siklar": ["Ben", "Tom", "Anna"], "dogru": 0}, {"soru": "When did I help Ben?", "siklar": ["After work", "In the morning", "On Sunday"], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch91_sp2.webp", "cumleler": ["Now I am at a cafe.", "I am waiting for my sister.", "I would like a cup of tea.", "The waiter is very kind."], "sorular": [{"soru": "Who am I waiting for?", "siklar": ["My sister", "My brother", "My mom"], "dogru": 0}, {"soru": "What would I like?", "siklar": ["A cup of tea", "A coffee", "Some water"], "dogru": 0}]}, {"tur": "dinle", "gorsel": "images/custom/ch91_sp3.webp", "cumleler": ["A tourist asks me something.", "I don't understand.", "I say, \"Sorry? Please speak slowly.\"", "He speaks slowly.", "Now I understand him."], "sorular": [{"soru": "What do I say?", "siklar": ["Please speak slowly.", "Hold on, please.", "Wrong number."], "dogru": 0}, {"soru": "Do I understand him now?", "siklar": ["Yes, I do.", "No, I don't.", "I don't know."], "dogru": 0}]}, {"tur": "oku", "gorsel": "images/custom/ch91_sp4.webp", "cumleler": ["Last night it was cold.", "We were at home.", "We watched TV and played games.", "It was a nice evening."], "sorular": [{"soru": "How was the weather last night?", "siklar": ["It was cold.", "It was hot.", "It was sunny."], "dogru": 0}, {"soru": "What did we watch?", "siklar": ["TV", "A film at the cinema", "A football match"], "dogru": 0}]}],
    isReview: true,
    sonAltiTekrar: [85, 90],
    title: 'Grand Review 11',
    get allReviewItems() { return window.sonAltiTekrarOgeleri(85, 90); },
    get items() { return this.allReviewItems; },
    wordPrompts: ['What do you see?', 'Choose the right one', 'What do you say?'],
    speakPrompts: ['Say the sentence', 'Say it clearly']
  }
};

// 7'nin katı tekrar bölümleri (63, 70, 77...): son 6 bölümün kelimeleri ve cümleleri.
// Kelime öğesi "k_ch61_n_pharmacy" (Pharmacy), cümle öğesi "c_ch61_n_pharmacy" (There is a pharmacy.).
// Kelime öğelerine sentence konmaz: 3+ kelimelik istekler ("Green beans, please.") kadın sese geçmesin.
const sonAltiHavuz = {};
window.sonAltiTekrarOgeleri = function(bas, son) {
  const anahtar = bas + '-' + son;
  if (sonAltiHavuz[anahtar]) return sonAltiHavuz[anahtar];
  const items = {};
  for (let n = bas; n <= son; n++) {
    const ch = window.CHAPTER_DATA[n];
    if (!ch || ch.isReview || ch.paragrafMode || !ch.items) continue;
    Object.entries(ch.items).forEach(([k, v]) => {
      if (!v.image) return;
      const ortak = { image: v.image, sourceChapter: n, originalKey: k };
      if (v.word !== v.sentence) items[`k_ch${n}_${k}`] = { ...ortak, word: v.word, tur: 'kelime' };
      if (v.sentence) items[`c_ch${n}_${k}`] = { ...ortak, word: v.sentence, sentence: v.sentence, tur: 'cumle' };
    });
  }
  return (sonAltiHavuz[anahtar] = items);
};

// Okuma bölümleri (71-77, js/game/paragraf.js): paragraf cümleleri öğe olarak da durur
// (ses önyükleme, kadın ses kuralı ve ses üretimi için). Okuma bölümleri tekrar havuzlarına girmez.
window.paragrafOgeleri = function(ch) {
  const items = {};
  ch.paragraflar.forEach((p, pi) => p.cumleler.forEach((c, ci) => {
    items[`p${pi + 1}_c${ci + 1}`] = { word: c, sentence: c, image: p.gorsel };
  }));
  return items;
};

// Karışık tekrar (53-56) öğeleri: 1-52'deki bütün kelime/ifadeler tek havuzda.
// Soruları ve tekrar önerisini js/game/karisik-tekrar.js üretir.
let karisikHavuz = null;
window.karisikTekrarOgeleri = function() {
  if (karisikHavuz) return karisikHavuz;
  const items = {};
  for (let n = 1; n <= 52; n++) {
    const ch = window.CHAPTER_DATA[n];
    if (!ch || ch.isReview || !ch.items) continue;     // tekrar bölümleri zaten başka bölümlerin kopyası
    Object.entries(ch.items).forEach(([k, v]) => {
      // Soru-cevap bölümlerinde görseli anlatan cümle cevaptır ("My father is at work.")
      const metin = ch.isQAMode ? v.sentence : v.word;
      const gorsel = v.image || v.emoji || v.isCalendar || v.isMonth;
      if (!metin || !gorsel) return;
      const d = { ...v, word: metin, sentence: metin, sourceChapter: n, originalKey: k };
      delete d.options;
      items[`ch${n}_${k}`] = d;
    });
  }
  karisikHavuz = items;
  return items;
};

window.CHAPTERS = [
  { id: 1, emoji: '🎨', name: 'Colors', words: 'Red, Blue, Green + 7 more', locked: false },
  { id: 2, emoji: '🔢', name: 'Numbers', words: '1–10', locked: false },
  { id: 3, emoji: '🍎', name: 'Fruits & Vegetables', words: 'Apple, Banana + 8 more', locked: false },
  { id: 4, emoji: '🐾', name: 'Animals', words: 'Cat, Dog + 8 more', locked: false },
  { id: 5, emoji: '👕', name: 'Clothing', words: 'Shirt, Hat + 8 more', locked: false },
  { id: 6, emoji: '🦵', name: 'Body Parts', words: 'Head, Hand + 8 more', locked: false },
  { id: 7, emoji: '🏆', name: 'Grand Review 1', words: 'Tüm bölümlerden tekrar', locked: false },
  { id: 8, emoji: '🍔', name: 'Food & Drinks', words: 'Bread, Water, Pizza + 7 more', locked: false },
  { id: 9, emoji: '👨‍👩‍👧‍👦', name: 'Family', words: 'Mother, Father + 5 more', locked: false },
  { id: 10, emoji: '🛏️', name: 'House Items', words: 'Bed, Chair + 8 more', locked: false },
  { id: 11, emoji: '🚗', name: 'Vehicles', words: 'Car, Bus + 8 more', locked: false },
  { id: 12, emoji: '🏫', name: 'Places', words: 'School, Park + 8 more', locked: false },
  { id: 13, emoji: '👮', name: 'Occupations', words: 'Doctor, Teacher + 8 more', locked: false },
  { id: 14, emoji: '🏆', name: 'Grand Review 2', words: 'Tüm bölümlerden tekrar', locked: false },
  { id: 15, emoji: '🗣️', name: 'Basic Sentences', words: 'Cümle tamamlama ve diyaloglar', locked: false },
  { id: 16, emoji: '🗣️', name: 'Repeat After Me', words: 'Yavaş söyle, tekrar et', locked: false },
  { id: 17, emoji: '✏️', name: 'Sentence Builder', words: 'Early words in easy sentences', locked: false },
  { id: 18, emoji: '🦁', name: 'Pet Actions', words: 'Simple sentences with pets', locked: false },
  { id: 19, emoji: '🏠', name: 'Family Life', words: 'Daily life at home', locked: false },
  { id: 20, emoji: '🛋️', name: 'Home Things', words: 'Simple home sentences', locked: false },
  { id: 21, emoji: '🏆', name: 'Grand Review 3', words: '15-20. bölümler özeti', locked: false },
  { id: 22, emoji: '👥', name: 'Pronouns & Possessives', words: 'he, she, it, his, her, their...', locked: false },
  { id: 23, emoji: '🗣️', name: 'Pronouns', words: 'he, she, it, they, we, you, I', locked: false },
  { id: 24, emoji: '🔑', name: 'Possessives', words: 'my, your, his, her, its, their...', locked: false },
  { id: 25, emoji: '🚗', name: 'Transport Talk', words: 'Vehicle sentences to repeat', locked: false },
  { id: 26, emoji: '🏃', name: 'Daily Verbs 1', words: 'I eat, she walks...', locked: false },
  { id: 27, emoji: '🛠️', name: 'Daily Verbs 2', words: 'I work, she cleans...', locked: false },
  { id: 28, emoji: '🏁', name: 'Grand Review 4', words: '22-27. bölümler özeti', locked: false },
  { id: 29, emoji: '👋', name: 'Greetings', words: 'Temel selamlaşma cümleleri', locked: false },
  { id: 30, emoji: '🔢', name: 'Numbers 11-20', words: '11-20 arası sayılar', locked: false },
  { id: 31, emoji: '🔢', name: 'Numbers 20-100', words: '10\'ar 10\'ar sayma', locked: false },
  { id: 32, emoji: '🌍', name: 'Meeting People', words: 'Kişisel bilgiler ve diyaloglar', locked: false },
  { id: 33, emoji: '💬', name: 'Questions & Answers 1', words: 'Where is he from? What is his name? + 6 more', locked: false },
  { id: 34, emoji: '❓', name: 'Questions & Answers 2', words: 'Whose bag is this? Are they happy? + 6 more', locked: false },
  { id: 35, emoji: '🏆', name: 'Grand Review 5', words: '29-34 arası tüm konular', locked: false },
  { id: 36, emoji: '📏', name: 'Adjectives 1', words: 'Big, Small, Good, Bad...', locked: false },
  { id: 37, emoji: '⚖️', name: 'Adjectives 2', words: 'Hot, Cold, Old, Young...', locked: false },
  { id: 38, emoji: '📅', name: 'Days of the Week', words: 'Haftanın günleri', locked: false },
  { id: 39, emoji: '🗓️', name: 'Months', words: 'Yılın ayları', locked: false },
  { id: 40, emoji: '❓', name: 'Adjectives Q&A', words: 'Sıfatlarla ilgili soru-cevap', locked: false },
  { id: 41, emoji: '🧩', name: 'Time Q&A', words: 'Gün/Ay soru-cevap ve eşleştirme', locked: false },
  { id: 42, emoji: '🏆', name: 'Grand Review 6', words: '36-41 arası tüm konular', locked: false },
  { id: 43, emoji: '🏃', name: 'Actions', words: 'Run, Jump, Eat, Sleep...', locked: false },
  { id: 44, emoji: '📍', name: 'Prepositions of Place', words: 'In, On, Under, Next to...', locked: false },
  { id: 45, emoji: '☁️', name: 'Weather', words: 'Rainy, Sunny, Snowy...', locked: false },
  { id: 46, emoji: '😡', name: 'Feelings', words: 'Angry, Tired, Bored...', locked: false },
  { id: 47, emoji: '🌲', name: 'Nature', words: 'River, Mountain, Forest...', locked: false },
  { id: 48, emoji: '❓', name: 'Mixed Q&A', words: 'Eylemler ve yerler soru-cevap', locked: false },
  { id: 49, emoji: '🏁', name: 'Grand Review 7', words: 'Bölüm 43-48 tekrarı', locked: false },
  { id: 50, emoji: '🔄', name: 'Big Review: Units 1-28', words: 'Genel tekrar I', locked: false },
  { id: 51, emoji: '🔄', name: 'Big Review: Units 29-49', words: 'Genel tekrar II', locked: false },
  { id: 52, emoji: '👑', name: 'Master Test', words: 'Final Master Review', locked: false },
  { id: 53, emoji: '🎲', name: 'Mixed Review 1', words: '1-52. bölümlerden karışık kelime ve ifadeler', locked: false },
  { id: 54, emoji: '🔀', name: 'Mixed Review 2', words: '1-52. bölümlerden karışık kelime ve ifadeler', locked: false },
  { id: 55, emoji: '🧠', name: 'Mixed Review 3', words: '1-52. bölümlerden karışık kelime ve ifadeler', locked: false },
  { id: 56, emoji: '🎯', name: 'Mixed Review 4', words: '1-52. bölümlerden karışık kelime ve ifadeler', locked: false },
  { id: 57, emoji: '🍽️', name: 'At the Restaurant', words: 'Soup, rice, pasta, please + menü ve hesap', locked: false },
  { id: 58, emoji: '☕', name: 'At the Café', words: 'Coffee, tea, cookie, cake, water...', locked: false },
  { id: 59, emoji: '🏠', name: 'Rooms of the House', words: 'Kitchen, Bathroom, Bedroom + 6 more', locked: false },
  { id: 60, emoji: '🛋️', name: 'At Home', words: 'I sleep in my room, We eat in the kitchen...', locked: false },
  { id: 61, emoji: '🏘️', name: 'In the Neighborhood', words: 'Pharmacy, Bakery, Bus stop + "There is…"', locked: false },
  { id: 62, emoji: '🧭', name: 'Asking for Directions', words: 'Turn left, Turn right, Go straight...', locked: false },
  { id: 63, emoji: '🏆', name: 'Grand Review 8', words: 'Restoran, kafe, ev, mahalle ve yol tarifi', locked: false },
  { id: 64, emoji: '🛒', name: 'At the Supermarket', words: 'A bottle of water, a kilo of apples, cash, card...', locked: false },
  { id: 65, emoji: '👗', name: 'Clothes Shopping', words: 'Can I try it on? Too big, too small...', locked: false },
  { id: 66, emoji: '🎫', name: 'Tickets & Transport', words: 'A ticket, please. When does the bus leave?', locked: false },
  { id: 67, emoji: '🏨', name: 'At the Hotel', words: 'I have a reservation, room, key, breakfast...', locked: false },
  { id: 68, emoji: '⏰', name: 'What Time Is It?', words: 'What time is it? Seven o\'clock, half past eight...', locked: false },
  { id: 69, emoji: '🌅', name: 'Daily Routine', words: 'I wake up at seven, I go to work...', locked: false },
  { id: 70, emoji: '🏆', name: 'Grand Review 9', words: 'Market, kıyafet, bilet, otel, saat ve günlük rutin', locked: false },
  { id: 71, emoji: '📖', name: 'Reading 1: Ali', words: 'Dinle, oku ve soruları cevapla', locked: false },
  { id: 72, emoji: '📖', name: 'Reading 2: At Home', words: 'Dinle, oku ve soruları cevapla', locked: false },
  { id: 73, emoji: '📖', name: 'Reading 3: At the Café', words: 'Dinle, oku ve soruları cevapla', locked: false },
  { id: 74, emoji: '📖', name: 'Reading 4: At the Supermarket', words: 'Dinle, oku ve soruları cevapla', locked: false },
  { id: 75, emoji: '🎤', name: 'Reading 5: My Day', words: 'Sen oku, sonra soruları cevapla', locked: false },
  { id: 76, emoji: '🎤', name: 'Reading 6: In the City', words: 'Sen oku, sonra soruları cevapla', locked: false },
  { id: 77, emoji: '🎤', name: 'Reading 7: On Holiday', words: 'Sen oku, sonra soruları cevapla', locked: false },
  { id: 78, emoji: '🔁', name: 'How Often?', words: 'Always, usually, sometimes, never...', locked: false },
  { id: 79, emoji: '❓', name: 'Questions & Negatives', words: 'Do you...? Yes, I do. I don\'t...', locked: false },
  { id: 80, emoji: '❤️', name: 'Things I Like', words: 'I like reading, I love cooking...', locked: false },
  { id: 81, emoji: '⚽', name: 'Hobbies & Sports', words: 'Play football, go swimming, do yoga...', locked: false },
  { id: 82, emoji: '🩺', name: 'At the Doctor\'s', words: 'I have a headache, I feel sick...', locked: false },
  { id: 83, emoji: '🚑', name: 'Pharmacy & Emergencies', words: 'Medicine, call an ambulance, help!...', locked: false },
  { id: 84, emoji: '🏆', name: 'Grand Review 10', words: 'Sıklık, do/does, like+-ing, hobiler, doktor, eczane', locked: false },
  { id: 85, emoji: '🤔', name: 'Sorry, I Don\'t Understand', words: 'Sorry? Can you say it again? Slowly, please...', locked: false },
  { id: 86, emoji: '📞', name: 'On the Phone', words: 'Hello, this is Ali. Hold on, please...', locked: false },
  { id: 87, emoji: '🙏', name: 'Polite Requests', words: 'I would like..., Could you...?', locked: false },
  { id: 88, emoji: '⏳', name: 'What Are You Doing Now?', words: 'I am eating, it is raining...', locked: false },
  { id: 89, emoji: '🕰️', name: 'Where Were You Yesterday?', words: 'I was tired, we were happy...', locked: false },
  { id: 90, emoji: '📅', name: 'What Did You Do Yesterday?', words: 'I watched a film, we played football...', locked: false },
  { id: 91, emoji: '🏆', name: 'Grand Review 11', words: 'Anlamadım, telefon, kibar istekler, şimdiki zaman, was/were, -ed', locked: false }
];

window.REWARDS = [
  {
    id: 'lang_3',
    name: '3 Günlük Dil Paketi',
    desc: 'Seçilen başka bir dilde 3 günlük ilerleme hakkı.',
    price: 25000,
    icon: '🌍'
  },
  {
    id: 'lang_7',
    name: '7 Günlük Dil Paketi',
    desc: 'Seçilen başka bir dilde 7 günlük ilerleme hakkı.',
    price: 50000,
    icon: '🗺️'
  },
  {
    id: 'lang_14',
    name: '14 Günlük Dil Paketi',
    desc: 'Seçilen başka bir dilde 14 günlük ilerleme hakkı.',
    price: 90000,
    icon: '🚀'
  },
  {
    id: 'books_all',
    name: 'İngilizce Kitap Seti',
    desc: '10 farklı seviyede dijital hikaye kitabı koleksiyonu.',
    price: 90000,
    icon: '📚'
  }
];

