// Specific Wikimedia Commons search queries mapped per deck & slide topic
// Every slide gets an exact, relevant query so each slide receives a distinct, authentic image + source attribution.

const DECK_QUERIES = {
  'deck-tri-dhamma-00': [
    'Dharmachakra wheel Buddhism temple Thailand',
    'Vajirananavarorasa',
    'Wat Bowonniwet Vihara Bangkok'
  ],
  'deck-tri-dhamma-01': [
    'Thai monk meditation forest Wat Pah',
    'Phra Buddha Chinnarat Phitsanulok',
    'Wat Suthat Thepwararam Bangkok',
    'Thai Buddhist family temple merit making'
  ],
  'deck-tri-dhamma-02': [
    'Phra Pathom Chedi Nakhon Pathom',
    'Dharmachakra stone Wat Phra Pathom Chedi',
    'Wat Arun Bangkok sunset river',
    'White lotus flower pond Thailand',
    'Buddhist alms giving Thailand morning',
    'Wat Ratchanatdaram Loha Prasat Bangkok',
    'Wat Phra That Doi Suthep Chiang Mai',
    'Bodhi leaf sunrise Thailand temple'
  ],
  'deck-tri-dhamma-03': [
    'Sarnath Deer Park Buddha teaching',
    'Sukhothai Historical Park Wat Mahathat Buddha',
    'Phra Achana Wat Si Chum Sukhothai',
    'Wat Phra That Phanom Nakhon Phanom',
    'Wat Chedi Luang Chiang Mai',
    'Ayutthaya Wat Chaiwatthanaram',
    'Golden Dharma Wheel Thailand temple',
    'Balance scale statue justice',
    'Thai Buddhist monk mindfulness walking'
  ],
  'deck-tri-dhamma-04': [
    'Angulimala Buddha mural Thailand',
    'Wat Pho Bangkok ordination hall Buddha',
    'Buddhist monks chanting sermon hall Thailand',
    'Wat Mahathat Bangkok Vipassana',
    'Thai temple mural Jataka painting',
    'Old age meditation skeleton Buddhist mural Thailand',
    'Thai temple preaching pulpit Thammasat'
  ],
  'deck-tri-dhamma-05': [
    'Thai novices bowing respect monk temple',
    'Monks dining together Thai monastery'
  ],
  'deck-tri-dhamma-06': [
    'Gold treasure Buddha relic stupa Thailand',
    'Ayutthaya Wat Phra Si Sanphet'
  ],
  'deck-tri-dhamma-07': [
    'Eight spoked Dharma wheel Gandhara',
    'Walking meditation Buddhist monk',
    'Wat Rong Khun Chiang Rai'
  ],
  'deck-tri-dhamma-08': [
    'Kamma Hell Heaven mural Thai temple',
    'Thai rice farmer harvest gold field',
    'Thai market traditional commerce',
    'Thai youth Wai elders Songkran',
    'Thai Buddhist laymen temple merit',
    'Thai traditional wooden house family',
    'Ancient Thai coins museum',
    'Upasaka white robe temple meditation Thailand',
    'Thailand Wat Saket Golden Mount',
    'Buddhist teacher student Wat',
    'Kalyanamitta Buddhist monks walking',
    'Thai temple peaceful courtyard'
  ],
  'deck-tri-dhamma-09': [
    'Emerald Buddha Wat Phra Kaew Bangkok',
    'Wat Phra That Hariphunchai Lamphun',
    'Thai Buddhist library Hor Trai water',
    'Thai Buddha statue loving kindness',
    'Thai Buddhist lay devotees listening sermon',
    'Wat Phra That Lampang Luang'
  ],
  'deck-tri-dhamma-10': [
    'Tak Bat morning alms Thai monks',
    'Candles lotus flowers offering Thailand temple'
  ],

  // พุทธประวัติ (16 decks)
  'deck-tri-buddha-00': [
    'National Museum Bangkok Buddha statue',
    'Samantapasadika or Pathamasambodhi manuscript Thailand',
    'Wat Phutthaisawan Ayutthaya mural',
    'Royal Thai monastery mural Ramakien Buddhaisawan'
  ],
  'deck-tri-buddha-01': [
    'Ancient India Jambudvipa Gandhara relief',
    'Mahajanapada ancient Indian ruins Nalanda'
  ],
  'deck-tri-buddha-02': [
    'Kapilavastu Tilaurakot Nepal ruins',
    'Queen Maya dream Gandhara relief'
  ],
  'deck-tri-buddha-03': [
    'Lumbini Maya Devi Temple pond Nepal',
    'Ashoka Pillar Lumbini Nepal',
    'Queen Maya birth of Siddhartha Gandhara relief'
  ],
  'deck-tri-buddha-04': [
    'Great Departure Prince Siddhartha Kanthaka Gandhara',
    'Cutting hair Siddhartha Borobudur relief'
  ],
  'deck-tri-buddha-05': [
    'Fasting Siddhartha Lahore Museum Gandhara',
    'Sujata offering milk rice Buddha relief',
    'Mahabodhi Temple Bodh Gaya India',
    'Sacred Bodhi Tree Bodh Gaya'
  ],
  'deck-tri-buddha-06': [
    'Vajrasana diamond throne Bodh Gaya',
    'Mucalinda Naga Buddha statue',
    'Dhamek Stupa Sarnath Varanasi',
    'Sarnath Museum Buddha first sermon Gupta'
  ],
  'deck-tri-buddha-07': [
    'Chaukhandi Stupa Sarnath India',
    'Uruvela Niranjara river Bodh Gaya'
  ],
  'deck-tri-buddha-08': [
    'Venuvana Vihara Rajgir pond Bihar',
    'Sariputta Moggallana relics Sanchi'
  ],
  'deck-tri-buddha-09': [
    'Magha Puja candlelit procession Thailand',
    'Gridhakuta Vulture Peak Rajgir'
  ],
  'deck-tri-buddha-10': [
    'Kapilavastu stupa Piprahwa India',
    'Nanda Rahula Buddha relief Amaravati'
  ],
  'deck-tri-buddha-11': [
    'Anathapindika Jetavana medallion Bharhut',
    'Jetavana Sravasti ruins Uttar Pradesh'
  ],
  'deck-tri-buddha-12': [
    'Vaishali Relic Stupa Bihar India',
    'Ashoka Pillar Vaishali Kutagarasala',
    'Four Buddhist pilgrimage sites collage stupa',
    'Parinirvana Temple Kushinagar Reclining Buddha',
    'Kushinagar Mahaparinirvana Stupa India'
  ],
  'deck-tri-buddha-13': [
    'Ramabhar Stupa Kushinagar cremation',
    'Great Stupa Sanchi Madhya Pradesh'
  ],
  'deck-tri-buddha-14': [
    'Animesh Lochan Chaitya Bodh Gaya',
    'Ratnachakrama Bodh Gaya jewel walk',
    'Sattapanni Cave Rajgir First Council',
    'Vesali Buddhist stupa monastery ruins',
    'Ashoka Pillar Lauriya Nandangarh India',
    'Sanchi Stupa Gateway Ashoka',
    'Palm leaf Tipitaka manuscript Sri Lanka'
  ],
  'deck-tri-buddha-15': [
    'Buddhist monk walking meditation forest Thailand',
    'Sariputta Moggallana Sanchi stupa relics',
    'Ananda Stupa Vaishali India',
    'Standing Buddha statue Sukhothai',
    'Kanthaka Siddhartha relief Amaravati',
    'Novice Buddhist monk Thailand temple',
    'Ancient Buddhist monk mural Bagan'
  ],

  // ศาสนพิธี (6 decks)
  'deck-tri-ceremony-01': [
    'Wat Benchamabophit ordination hall Bangkok',
    'Thai Buddhist altar Toh Mu Bucha flowers',
    'Incense sticks candles Thai Buddhist altar'
  ],
  'deck-tri-ceremony-02': [
    'Thai Wai greeting Buddhist respect',
    'Prostration Benjangkapradit Thai temple',
    'Thai food offering monks temple merit',
    'Pouring water Kruat Nam Thai Buddhist'
  ],
  'deck-tri-ceremony-03': [
    'Vesak Day celebration candles Thailand Wat',
    'Asalha Puja candlelit Wat Thailand',
    'Ubon Ratchathani Candle Festival Khao Phansa'
  ],
  'deck-tri-ceremony-04': [
    'Thai monks chanting Sai Sin thread ceremony',
    'Thai temple hall Buddhist ceremony monks seated'
  ],
  'deck-tri-ceremony-05': [
    'Kathina robe offering Thai Buddhist temple',
    'Sangha Dana monks receiving offerings Thailand'
  ],
  'deck-tri-ceremony-06': [
    'Thai Buddhist ordination novice temple',
    'Thai monks praying Pali chanting book'
  ],

  // วินัย (4 decks)
  'deck-tri-vinai-01': [
    'Pancasila lotus flowers Thai temple',
    'Thai monk receiving precepts ceremony',
    'Five precepts Buddhist stone carving',
    'Doves peace nature sanctuary Thailand temple',
    'Monk alms bowl wooden stand Thailand',
    'Thai temple wooden door guardian',
    'Lotus bud blooming morning Thailand',
    'Clear calm pond reflection Thai temple'
  ],
  'deck-tri-vinai-02': [
    'Compassionate Buddha blessing hand mudra',
    'Loving kindness Maitri Buddha Gandhara',
    'Thai craftsman traditional workshop',
    'Thai traditional temple wedding merit',
    'Pali scripture palm leaf gilt chest Thailand',
    'Mindfulness bell Thai temple courtyard'
  ],
  'deck-tri-vinai-03': [
    'Ubosot boundary stones Sema Wat Thailand',
    'Three baskets Buddhist Tipitaka cabinet Hor Trai',
    'Thai Buddhist monk robes Kasaya folded',
    'Wat Pho stone inscription pavilion Bangkok',
    'Buddhist monk study Pali classroom Thailand',
    'Monastic Uposatha hall Wat Suthat',
    'Thai Buddhist sangha council assembly'
  ],
  'deck-tri-vinai-04': [
    'Ancient Thai monastery wooden kuti hut',
    'Saffron robe Tricivara Buddhist monk',
    'Buddhist monk brass alms bowl Thailand',
    'Morning alms round Thai village',
    'Monk walking calmly Thai temple garden',
    'Ubosot temple hall interior Wat Thailand',
    'Siamrath Thai Tipitaka bookshelves'
  ],

  // กระทู้ธรรม (3 decks)
  'deck-tri-kratu-01': [
    'Palm leaf scripture Khoi Thai manuscript',
    'Thai examination hall Buddhist monks',
    'National Library Thailand ancient manuscript',
    'Wat Rakhang Khositaram scripture library',
    'Thai calligraphy golden ink Khoi book'
  ],
  'deck-tri-kratu-02': [
    'Offering lotus flowers shrine Thailand',
    'Thai Buddhist mural hell warning',
    'Merit making pouring water Thai temple',
    'Vipassana meditation hall Thai monastery',
    'White robes meditation Thai temple'
  ],
  'deck-tri-kratu-03': [
    'Ancient Thai folding book Samut Khoi',
    'Dhamma examination Wat Samphanthawong',
    'Thai Dhammapada illustrated book',
    'Gold leaf Buddha image Thai temple'
  ]
};

module.exports = { DECK_QUERIES };
