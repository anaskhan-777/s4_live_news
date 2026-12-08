export interface UpDistrictSeed {
  slug: string;
  name_en: string;
  name_hi: string;
  division_hi: string;
  aliases?: string[];
}

export const UP_DISTRICTS: UpDistrictSeed[] = [
  { slug: "agra", name_en: "Agra", name_hi: "आगरा", division_hi: "आगरा मंडल" },
  { slug: "aligarh", name_en: "Aligarh", name_hi: "अलीगढ़", division_hi: "अलीगढ़ मंडल" },
  { slug: "ambedkar-nagar", name_en: "Ambedkar Nagar", name_hi: "अंबेडकर नगर", division_hi: "अयोध्या मंडल", aliases: ["ambedkarnagar", "अम्बेडकर नगर", "अकबरपुर"] },
  { slug: "amethi", name_en: "Amethi", name_hi: "अमेठी", division_hi: "अयोध्या मंडल" },
  { slug: "amroha", name_en: "Amroha", name_hi: "अमरोहा", division_hi: "मुरादाबाद मंडल" },
  { slug: "auraiya", name_en: "Auraiya", name_hi: "औरैया", division_hi: "कानपुर मंडल" },
  { slug: "ayodhya", name_en: "Ayodhya", name_hi: "अयोध्या", division_hi: "अयोध्या मंडल", aliases: ["faizabad", "फैजाबाद"] },
  { slug: "azamgarh", name_en: "Azamgarh", name_hi: "आजमगढ़", division_hi: "आजमगढ़ मंडल" },
  { slug: "baghpat", name_en: "Baghpat", name_hi: "बागपत", division_hi: "मेरठ मंडल" },
  { slug: "bahraich", name_en: "Bahraich", name_hi: "बहराइच", division_hi: "देवीपाटन मंडल" },
  { slug: "ballia", name_en: "Ballia", name_hi: "बलिया", division_hi: "आजमगढ़ मंडल" },
  { slug: "balrampur", name_en: "Balrampur", name_hi: "बलरामपुर", division_hi: "देवीपाटन मंडल" },
  { slug: "banda", name_en: "Banda", name_hi: "बांदा", division_hi: "चित्रकूट मंडल" },
  { slug: "barabanki", name_en: "Barabanki", name_hi: "बाराबंकी", division_hi: "अयोध्या मंडल" },
  { slug: "bareilly", name_en: "Bareilly", name_hi: "बरेली", division_hi: "बरेली मंडल" },
  { slug: "basti", name_en: "Basti", name_hi: "बस्ती", division_hi: "बस्ती मंडल" },
  { slug: "bhadohi", name_en: "Bhadohi", name_hi: "भदोही", division_hi: "मिर्जापुर मंडल", aliases: ["sant ravidas nagar", "ज्ञानपुर"] },
  { slug: "bijnor", name_en: "Bijnor", name_hi: "बिजनौर", division_hi: "मुरादाबाद मंडल" },
  { slug: "budaun", name_en: "Budaun", name_hi: "बदायूं", division_hi: "बरेली मंडल", aliases: ["badaun", "बदायूँ"] },
  { slug: "bulandshahr", name_en: "Bulandshahr", name_hi: "बुलंदशहर", division_hi: "मेरठ मंडल", aliases: ["बुलन्दशहर"] },
  { slug: "chandauli", name_en: "Chandauli", name_hi: "चंदौली", division_hi: "वाराणसी मंडल", aliases: ["चन्दौली"] },
  { slug: "chitrakoot", name_en: "Chitrakoot", name_hi: "चित्रकूट", division_hi: "चित्रकूट मंडल" },
  { slug: "deoria", name_en: "Deoria", name_hi: "देवरिया", division_hi: "गोरखपुर मंडल" },
  { slug: "etah", name_en: "Etah", name_hi: "एटा", division_hi: "अलीगढ़ मंडल" },
  { slug: "etawah", name_en: "Etawah", name_hi: "इटावा", division_hi: "कानपुर मंडल" },
  { slug: "farrukhabad", name_en: "Farrukhabad", name_hi: "फर्रुखाबाद", division_hi: "कानपुर मंडल" },
  { slug: "fatehpur", name_en: "Fatehpur", name_hi: "फतेहपुर", division_hi: "प्रयागराज मंडल" },
  { slug: "firozabad", name_en: "Firozabad", name_hi: "फिरोजाबाद", division_hi: "आगरा मंडल", aliases: ["फ़िरोज़ाबाद"] },
  { slug: "gautam-buddha-nagar", name_en: "Gautam Buddha Nagar", name_hi: "गौतम बुद्ध नगर", division_hi: "मेरठ मंडल", aliases: ["noida", "greater noida", "नोएडा", "ग्रेटर नोएडा"] },
  { slug: "ghaziabad", name_en: "Ghaziabad", name_hi: "गाजियाबाद", division_hi: "मेरठ मंडल", aliases: ["ग़ाज़ियाबाद"] },
  { slug: "ghazipur", name_en: "Ghazipur", name_hi: "गाजीपुर", division_hi: "वाराणसी मंडल", aliases: ["ग़ाज़ीपुर"] },
  { slug: "gonda", name_en: "Gonda", name_hi: "गोंडा", division_hi: "देवीपाटन मंडल" },
  { slug: "gorakhpur", name_en: "Gorakhpur", name_hi: "गोरखपुर", division_hi: "गोरखपुर मंडल" },
  { slug: "hamirpur", name_en: "Hamirpur", name_hi: "हमीरपुर", division_hi: "चित्रकूट मंडल" },
  { slug: "hapur", name_en: "Hapur", name_hi: "हापुड़", division_hi: "मेरठ मंडल" },
  { slug: "hardoi", name_en: "Hardoi", name_hi: "हरदोई", division_hi: "लखनऊ मंडल" },
  { slug: "hathras", name_en: "Hathras", name_hi: "हाथरस", division_hi: "अलीगढ़ मंडल" },
  { slug: "jalaun", name_en: "Jalaun", name_hi: "जालौन", division_hi: "झांसी मंडल", aliases: ["orai", "उरई"] },
  { slug: "jaunpur", name_en: "Jaunpur", name_hi: "जौनपुर", division_hi: "वाराणसी मंडल" },
  { slug: "jhansi", name_en: "Jhansi", name_hi: "झांसी", division_hi: "झांसी मंडल", aliases: ["झाँसी"] },
  { slug: "kannauj", name_en: "Kannauj", name_hi: "कन्नौज", division_hi: "कानपुर मंडल" },
  { slug: "kanpur-dehat", name_en: "Kanpur Dehat", name_hi: "कानपुर देहात", division_hi: "कानपुर मंडल" },
  { slug: "kanpur-nagar", name_en: "Kanpur Nagar", name_hi: "कानपुर नगर", division_hi: "कानपुर मंडल", aliases: ["kanpur", "कानपुर"] },
  { slug: "kasganj", name_en: "Kasganj", name_hi: "कासगंज", division_hi: "अलीगढ़ मंडल" },
  { slug: "kaushambi", name_en: "Kaushambi", name_hi: "कौशांबी", division_hi: "प्रयागराज मंडल", aliases: ["कौशाम्बी"] },
  { slug: "kushinagar", name_en: "Kushinagar", name_hi: "कुशीनगर", division_hi: "गोरखपुर मंडल", aliases: ["padrauna", "पडरौना"] },
  { slug: "lakhimpur-kheri", name_en: "Lakhimpur Kheri", name_hi: "लखीमपुर खीरी", division_hi: "लखनऊ मंडल", aliases: ["lakhimpur", "kheri", "लखीमपुर", "खीरी"] },
  { slug: "lalitpur", name_en: "Lalitpur", name_hi: "ललितपुर", division_hi: "झांसी मंडल" },
  { slug: "lucknow", name_en: "Lucknow", name_hi: "लखनऊ", division_hi: "लखनऊ मंडल" },
  { slug: "maharajganj", name_en: "Maharajganj", name_hi: "महाराजगंज", division_hi: "गोरखपुर मंडल", aliases: ["महराजगंज"] },
  { slug: "mahoba", name_en: "Mahoba", name_hi: "महोबा", division_hi: "चित्रकूट मंडल" },
  { slug: "mainpuri", name_en: "Mainpuri", name_hi: "मैनपुरी", division_hi: "आगरा मंडल" },
  { slug: "mathura", name_en: "Mathura", name_hi: "मथुरा", division_hi: "आगरा मंडल", aliases: ["vrindavan", "वृंदावन"] },
  { slug: "mau", name_en: "Mau", name_hi: "मऊ", division_hi: "आजमगढ़ मंडल" },
  { slug: "meerut", name_en: "Meerut", name_hi: "मेरठ", division_hi: "मेरठ मंडल" },
  { slug: "mirzapur", name_en: "Mirzapur", name_hi: "मिर्जापुर", division_hi: "मिर्जापुर मंडल", aliases: ["मिर्ज़ापुर"] },
  { slug: "moradabad", name_en: "Moradabad", name_hi: "मुरादाबाद", division_hi: "मुरादाबाद मंडल" },
  { slug: "muzaffarnagar", name_en: "Muzaffarnagar", name_hi: "मुजफ्फरनगर", division_hi: "सहारनपुर मंडल", aliases: ["मुज़फ़्फ़रनगर"] },
  { slug: "pilibhit", name_en: "Pilibhit", name_hi: "पीलीभीत", division_hi: "बरेली मंडल" },
  { slug: "pratapgarh", name_en: "Pratapgarh", name_hi: "प्रतापगढ़", division_hi: "प्रयागराज मंडल" },
  { slug: "prayagraj", name_en: "Prayagraj", name_hi: "प्रयागराज", division_hi: "प्रयागराज मंडल", aliases: ["allahabad", "इलाहाबाद"] },
  { slug: "rae-bareli", name_en: "Rae Bareli", name_hi: "रायबरेली", division_hi: "लखनऊ मंडल", aliases: ["raebareli"] },
  { slug: "rampur", name_en: "Rampur", name_hi: "रामपुर", division_hi: "मुरादाबाद मंडल" },
  { slug: "saharanpur", name_en: "Saharanpur", name_hi: "सहारनपुर", division_hi: "सहारनपुर मंडल" },
  { slug: "sambhal", name_en: "Sambhal", name_hi: "संभल", division_hi: "मुरादाबाद मंडल", aliases: ["सम्भल"] },
  { slug: "sant-kabir-nagar", name_en: "Sant Kabir Nagar", name_hi: "संत कबीर नगर", division_hi: "बस्ती मंडल", aliases: ["khalilabad", "खलीलाबाद"] },
  { slug: "shahjahanpur", name_en: "Shahjahanpur", name_hi: "शाहजहांपुर", division_hi: "बरेली मंडल", aliases: ["शाहजहाँपुर"] },
  { slug: "shamli", name_en: "Shamli", name_hi: "शामली", division_hi: "सहारनपुर मंडल" },
  { slug: "shravasti", name_en: "Shravasti", name_hi: "श्रावस्ती", division_hi: "देवीपाटन मंडल", aliases: ["bhinga"] },
  { slug: "siddharthnagar", name_en: "Siddharthnagar", name_hi: "सिद्धार्थनगर", division_hi: "बस्ती मंडल", aliases: ["naugarh"] },
  { slug: "sitapur", name_en: "Sitapur", name_hi: "सीतापुर", division_hi: "लखनऊ मंडल" },
  { slug: "sonbhadra", name_en: "Sonbhadra", name_hi: "सोनभद्र", division_hi: "मिर्जापुर मंडल", aliases: ["robertsganj"] },
  { slug: "sultanpur", name_en: "Sultanpur", name_hi: "सुलतानपुर", division_hi: "अयोध्या मंडल", aliases: ["सुल्तानपुर"] },
  { slug: "unnao", name_en: "Unnao", name_hi: "उन्नाव", division_hi: "लखनऊ मंडल" },
  { slug: "varanasi", name_en: "Varanasi", name_hi: "वाराणसी", division_hi: "वाराणसी मंडल", aliases: ["banaras", "kashi", "बनारस", "काशी"] },
];

export interface UpCategorySeed {
  slug: string;
  name_hi: string;
  name_en: string;
  description_hi: string;
  sort_order: number;
  show_in_nav: number;
  show_on_home: number;
  keywords: string[];
}

export const UP_CATEGORIES: UpCategorySeed[] = [
  {
    slug: "breaking-news",
    name_hi: "ब्रेकिंग न्यूज़",
    name_en: "Breaking News",
    description_hi: "उत्तर प्रदेश की ताज़ा और बड़ी ब्रेकिंग खबरें",
    sort_order: 1,
    show_in_nav: 0,
    show_on_home: 1,
    keywords: ["ब्रेकिंग", "breaking", "अलर्ट", "ताज़ा अपडेट"],
  },
  {
    slug: "rajniti",
    name_hi: "राजनीति",
    name_en: "Politics",
    description_hi: "उत्तर प्रदेश विधानसभा, सरकार, चुनाव और राजनीतिक घटनाक्रम",
    sort_order: 2,
    show_in_nav: 1,
    show_on_home: 1,
    keywords: ["मुख्यमंत्री", "योगी", "विधानसभा", "चुनाव", "सपा", "भाजपा", "कांग्रेस", "बसपा", "राजनीति", "मंत्री", "संसद", "विधायक", "politics", "cm yogi"],
  },
  {
    slug: "apradh",
    name_hi: "अपराध",
    name_en: "Crime",
    description_hi: "यूपी पुलिस कार्रवाई, कानून-व्यवस्था और अपराध समाचार",
    sort_order: 3,
    show_in_nav: 1,
    show_on_home: 1,
    keywords: ["पुलिस", "गिरफ्तार", "एनकाउंटर", "हत्या", "चोरी", "ठगी", "साइबर", "अपराध", "एफआईआर", "एसएसपी", "एसपी", "police", "crime", "arrest"],
  },
  {
    slug: "sarkari-yojanaen",
    name_hi: "सरकारी योजनाएं",
    name_en: "Government Schemes",
    description_hi: "उत्तर प्रदेश सरकार की कल्याणकारी योजनाएं, कैबिनेट फैसले और प्रशासनिक आदेश",
    sort_order: 4,
    show_in_nav: 1,
    show_on_home: 1,
    keywords: ["योजना", "कैबिनेट", "शासनादेश", "डीएम", "प्रशासन", "सरकारी", "अनुदान", "राशन", "पेंशन", "आवास", "scheme", "government", "yojana"],
  },
  {
    slug: "shiksha",
    name_hi: "शिक्षा",
    name_en: "Education",
    description_hi: "यूपी बोर्ड, विश्वविद्यालय, स्कूल, कॉलेज और परीक्षा अपडेट",
    sort_order: 5,
    show_in_nav: 1,
    show_on_home: 1,
    keywords: ["यूपी बोर्ड", "परीक्षा", "रिजल्ट", "स्कूल", "कॉलेज", "विश्वविद्यालय", "छात्र", "शिक्षा", "प्रवेश", "board", "exam", "university", "education"],
  },
  {
    slug: "rojgar",
    name_hi: "रोजगार",
    name_en: "Employment",
    description_hi: "यूपीपीएससी, यूपीएसएसएससी, पुलिस भर्ती और रोजगार समाचार",
    sort_order: 6,
    show_in_nav: 1,
    show_on_home: 1,
    keywords: ["भर्ती", "नौकरी", "रोजगार", "UPPSC", "UPSSSC", "आवेदन", "वैकेंसी", "पद", "चयन", "recruitment", "vacancy", "jobs"],
  },
  {
    slug: "swasthya",
    name_hi: "स्वास्थ्य",
    name_en: "Health",
    description_hi: "अस्पताल, मेडिकल कॉलेज, स्वास्थ्य सेवाएं और जनस्वास्थ्य अपडेट",
    sort_order: 7,
    show_in_nav: 0,
    show_on_home: 1,
    keywords: ["अस्पताल", "डॉक्टर", "मेडिकल", "स्वास्थ्य", "डेंगू", "मरीज", "टीकाकरण", "सीएमओ", "health", "hospital", "medical"],
  },
  {
    slug: "kisan-krishi",
    name_hi: "किसान और कृषि",
    name_en: "Farmers & Agriculture",
    description_hi: "गन्ना मूल्य, एमएसपी, मंडी भाव, सिंचाई और कृषि समाचार",
    sort_order: 8,
    show_in_nav: 0,
    show_on_home: 1,
    keywords: ["किसान", "गन्ना", "धान", "गेहूं", "मंडी", "कृषि", "सिंचाई", "खाद", "उर्वरक", "एमएसपी", "farmer", "agriculture"],
  },
  {
    slug: "sadak-vikas",
    name_hi: "सड़क और विकास",
    name_en: "Roads & Development",
    description_hi: "एक्सप्रेसवे, हाईवे, मेट्रो, रेलवे, पुल और बुनियादी ढांचा विकास",
    sort_order: 9,
    show_in_nav: 0,
    show_on_home: 1,
    keywords: ["एक्सप्रेसवे", "हाईवे", "सड़क", "मेट्रो", "रेलवे", "फ्लाइओवर", "विकास", "एयरपोर्ट", "expressway", "highway", "metro", "infrastructure"],
  },
  {
    slug: "mausam-aapda",
    name_hi: "मौसम और आपदा",
    name_en: "Weather & Disaster",
    description_hi: "यूपी मौसम पूर्वानुमान, बारिश, कोहरा, शीतलहर, बाढ़ और आपदा अलर्ट",
    sort_order: 10,
    show_in_nav: 0,
    show_on_home: 1,
    keywords: ["मौसम", "बारिश", "कोहरा", "शीतलहर", "लू", "बाढ़", "अलर्ट", "आईएमडी", "weather", "rain", "fog", "imd"],
  },
  {
    slug: "vyapar",
    name_hi: "व्यापार",
    name_en: "Business",
    description_hi: "यूपी उद्योग, ओडीओपी, एमएसएमई, निवेश और व्यापार जगत",
    sort_order: 11,
    show_in_nav: 1,
    show_on_home: 1,
    keywords: ["व्यापार", "निवेश", "उद्योग", "ओडीओपी", "एमएसएमई", "बाजार", "जीएसटी", "कारोबार", "business", "industry", "investment"],
  },
  {
    slug: "dharmik-sanskritik",
    name_hi: "धार्मिक और सांस्कृतिक समाचार",
    name_en: "Religious & Cultural",
    description_hi: "अयोध्या, काशी, मथुरा, प्रयागराज महाकुंभ, मेले और सांस्कृतिक आयोजन",
    sort_order: 12,
    show_in_nav: 0,
    show_on_home: 1,
    keywords: ["मंदिर", "धार्मिक", "काशी", "राम मंदिर", "कुंभ", "महाकुंभ", "पर्व", "त्योहार", "संस्कृति", "महोत्सव", "temple", "culture", "kumbh"],
  },
  {
    slug: "jan-samasyayen",
    name_hi: "स्थानीय जनसमस्याएं",
    name_en: "Public Issues",
    description_hi: "बिजली, पानी, सफाई, ट्रैफिक और नागरिकों की स्थानीय समस्याएं",
    sort_order: 13,
    show_in_nav: 1,
    show_on_home: 1,
    keywords: ["बिजली", "पेयजल", "जलभराव", "जाम", "नगर निगम", "सफाई", "जनसमस्या", "शिकायत", "अतिक्रमण", "water", "power", "civic"],
  },
  {
    slug: "khel",
    name_hi: "खेल",
    name_en: "Sports",
    description_hi: "यूपी के खिलाड़ी, क्रिकेट, हॉकी, कुश्ती, एथलेटिक्स और टूर्नामेंट",
    sort_order: 14,
    show_in_nav: 1,
    show_on_home: 1,
    keywords: ["क्रिकेट", "खेल", "स्टेडियम", "टूर्नामेंट", "हॉकी", "कुश्ती", "पदक", "खिलाड़ी", "sports", "cricket"],
  },
  {
    slug: "up-samachar",
    name_hi: "अन्य उत्तर प्रदेश समाचार",
    name_en: "Other UP News",
    description_hi: "उत्तर प्रदेश के सभी 75 जिलों से जुड़ी अन्य महत्वपूर्ण खबरें",
    sort_order: 15,
    show_in_nav: 0,
    show_on_home: 1,
    keywords: ["उत्तर प्रदेश", "यूपी", "uttar pradesh"],
  },
];

export interface DiscoverySourceSeed {
  name: string;
  source_type: string;
  feed_url: string;
  default_district_slug?: string;
  default_category_slug?: string;
}

export const DEFAULT_DISCOVERY_SOURCES: DiscoverySourceSeed[] = [
  {
    name: "News18 Hindi — Uttar Pradesh",
    source_type: "verified_publisher",
    feed_url: "https://hindi.news18.com/commonfeeds/v1/hin/rss/uttar-pradesh.xml",
    default_category_slug: "up-samachar",
  },
  {
    name: "Amar Ujala — Uttar Pradesh",
    source_type: "verified_publisher",
    feed_url: "https://www.amarujala.com/rss/uttar-pradesh.xml",
    default_category_slug: "up-samachar",
  },
  {
    name: "ABP Live — Uttar Pradesh",
    source_type: "verified_publisher",
    feed_url: "https://www.abplive.com/states/up-uk/feed",
    default_category_slug: "up-samachar",
  },
  {
    name: "Amar Ujala — Lucknow",
    source_type: "district_feed",
    feed_url: "https://www.amarujala.com/rss/lucknow.xml",
    default_district_slug: "lucknow",
    default_category_slug: "up-samachar",
  },
  {
    name: "Amar Ujala — Varanasi",
    source_type: "district_feed",
    feed_url: "https://www.amarujala.com/rss/varanasi.xml",
    default_district_slug: "varanasi",
    default_category_slug: "up-samachar",
  },
  {
    name: "Amar Ujala — Kanpur",
    source_type: "district_feed",
    feed_url: "https://www.amarujala.com/rss/kanpur.xml",
    default_district_slug: "kanpur-nagar",
    default_category_slug: "up-samachar",
  },
  {
    name: "Amar Ujala — Agra",
    source_type: "district_feed",
    feed_url: "https://www.amarujala.com/rss/agra.xml",
    default_district_slug: "agra",
    default_category_slug: "up-samachar",
  },
  {
    name: "Amar Ujala — Meerut",
    source_type: "district_feed",
    feed_url: "https://www.amarujala.com/rss/meerut.xml",
    default_district_slug: "meerut",
    default_category_slug: "up-samachar",
  },
  {
    name: "Amar Ujala — Gorakhpur",
    source_type: "district_feed",
    feed_url: "https://www.amarujala.com/rss/gorakhpur.xml",
    default_district_slug: "gorakhpur",
    default_category_slug: "up-samachar",
  },
  {
    name: "Amar Ujala — Noida (Gautam Buddha Nagar)",
    source_type: "district_feed",
    feed_url: "https://www.amarujala.com/rss/noida.xml",
    default_district_slug: "gautam-buddha-nagar",
    default_category_slug: "up-samachar",
  },
  {
    name: "PIB India Press Releases (Hindi)",
    source_type: "govt_portal",
    feed_url: "https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3",
    default_category_slug: "sarkari-yojanaen",
  },
  {
    name: "Google News Hindi — Uttar Pradesh (48h)",
    source_type: "news_aggregator",
    feed_url: "https://news.google.com/rss/search?q=%E0%A4%89%E0%A4%A4%E0%A5%8D%E0%A4%A4%E0%A4%B0+%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%A6%E0%A5%87%E0%A4%B6+when:2d&hl=hi&gl=IN&ceid=IN:hi",
    default_category_slug: "up-samachar",
  },
  {
    name: "Google News Hindi — UP Govt & Schemes (48h)",
    source_type: "govt_portal",
    feed_url: "https://news.google.com/rss/search?q=%E0%A4%AF%E0%A5%82%E0%A4%AA%E0%A5%80+%E0%A4%B8%E0%A4%B0%E0%A4%95%E0%A4%BE%E0%A4%B0+%E0%A4%AF%E0%A5%8B%E0%A4%9C%E0%A4%A8%E0%A4%BE+when:2d&hl=hi&gl=IN&ceid=IN:hi",
    default_category_slug: "sarkari-yojanaen",
  },
  {
    name: "Google News Hindi — UP Police & Crime (48h)",
    source_type: "police_release",
    feed_url: "https://news.google.com/rss/search?q=%E0%A4%AF%E0%A5%82%E0%A4%AA%E0%A5%80+%E0%A4%AA%E0%A5%81%E0%A4%B2%E0%A4%BF%E0%A4%B8+when:2d&hl=hi&gl=IN&ceid=IN:hi",
    default_category_slug: "apradh",
  },
  {
    name: "Google News Hindi — UP Education & Jobs (48h)",
    source_type: "news_aggregator",
    feed_url: "https://news.google.com/rss/search?q=%E0%A4%89%E0%A4%A4%E0%A5%8D%E0%A4%A4%E0%A4%B0+%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%A6%E0%A5%87%E0%A4%B6+%E0%A4%B6%E0%A4%BF%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A4%BE+%E0%A4%AD%E0%A4%B0%E0%A5%8D%E0%A4%A4%E0%A5%80+when:2d&hl=hi&gl=IN&ceid=IN:hi",
    default_category_slug: "shiksha",
  },
  {
    name: "Google News Hindi — UP Farmers & Business (48h)",
    source_type: "news_aggregator",
    feed_url: "https://news.google.com/rss/search?q=%E0%A4%89%E0%A4%A4%E0%A5%8D%E0%A4%A4%E0%A4%B0+%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%A6%E0%A5%87%E0%A4%B6+%E0%A4%95%E0%A4%BF%E0%A4%B8%E0%A4%BE%E0%A4%A8+%E0%A4%B5%E0%A5%8D%E0%A4%AF%E0%A4%BE%E0%A4%AA%E0%A4%BE%E0%A4%B0+when:2d&hl=hi&gl=IN&ceid=IN:hi",
    default_category_slug: "kisan-krishi",
  },
  {
    name: "Google News Hindi — UP Weather & Health (48h)",
    source_type: "news_aggregator",
    feed_url: "https://news.google.com/rss/search?q=%E0%A4%89%E0%A4%A4%E0%A5%8D%E0%A4%A4%E0%A4%B0+%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%A6%E0%A5%87%E0%A4%B6+%E0%A4%AE%E0%A5%8C%E0%A4%B8%E0%A4%AE+%E0%A4%B8%E0%A5%8D%E0%A4%B5%E0%A4%BE%E0%A4%B8%E0%A5%8D%E0%A4%A5%E0%A5%8D%E0%A4%AF+when:2d&hl=hi&gl=IN&ceid=IN:hi",
    default_category_slug: "mausam-aapda",
  },
];

export function matchDistrictSlugFromText(text: string): string | null {
  const lower = text.toLowerCase();
  for (const d of UP_DISTRICTS) {
    if (text.includes(d.name_hi) || lower.includes(d.name_en.toLowerCase())) {
      return d.slug;
    }
    if (d.aliases) {
      for (const alias of d.aliases) {
        if (text.includes(alias) || lower.includes(alias.toLowerCase())) {
          return d.slug;
        }
      }
    }
  }
  return null;
}

export function matchCategorySlugFromText(text: string): string {
  const lower = text.toLowerCase();
  for (const cat of UP_CATEGORIES) {
    if (cat.slug === "breaking-news" || cat.slug === "up-samachar") continue;
    for (const kw of cat.keywords) {
      if (text.includes(kw) || lower.includes(kw.toLowerCase())) {
        return cat.slug;
      }
    }
  }
  return "up-samachar";
}
