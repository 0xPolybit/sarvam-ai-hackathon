import type { LanguageCode } from "./languages.ts";
import { newTargets } from "./targets/index.ts";
import { cityTranslations, vocabNotes } from "./translations.ts";
import type { AppLanguage, translate } from "./ui.ts";

type LocalText = Partial<Record<AppLanguage, string>> & { en: string };

type Entry = {
  category: Parameters<typeof translate>[1];
  meaning?: LocalText;
  phrase: string;
  roman: string;
  note: LocalText;
  source?: string;
  reply?: string;
  replyRoman?: string;
};

const cityPhrases: Record<"kn" | "hi" | "bn", Entry[]> = {
  kn: [
    {
      category: "Local expression",
      meaning: {
        en: "Please make room",
        hi: "ज़रा जगह दीजिए",
        bn: "একটু জায়গা দিন",
      },
      phrase: "ಸ್ವಲ್ಪ ಅಡ್ಜಸ್ಟ್ ಮಾಡಿ",
      roman: "Swalpa adjust maadi",
      note: {
        en: "“Please make a little room.” Use this Kannada–English phrase to ask someone to shift over on a crowded bench.",
        hi: "“ज़रा जगह दीजिए।” भीड़ वाली बेंच पर किसी से थोड़ा खिसकने को कहने के लिए यह कन्नड़-अंग्रेज़ी वाक्य बोलें।",
        bn: "“একটু জায়গা দিন।” ভিড়ের বেঞ্চে কাউকে একটু সরে বসতে বলার জন্য এই কন্নড়-ইংরেজি বাক্যটি ব্যবহার করুন।",
      },
      source: "https://www.swalpa.org/phrases/adjust_maadi/",
    },
    {
      category: "Everyday saying",
      meaning: {
        en: "Say it once more",
        hi: "एक बार फिर कहिए",
        bn: "আর একবার বলুন",
      },
      phrase: "ಇನ್ನೊಂದು ಸಲ ಹೇಳಿ",
      roman: "Innondu sala heli",
      note: {
        en: "“Please say it once more.” Try it when you missed a destination or a price.",
        hi: "“एक बार फिर कहिए।” जगह का नाम या दाम सुनाई न दे तो यह कहें।",
        bn: "“আর একবার বলুন।” জায়গার নাম বা দাম শুনতে না পেলে বলুন।",
      },
      source: "https://govanico.com/kannada/phrases/help",
    },
    {
      category: "Travel jargon",
      meaning: { en: "Next stop", hi: "अगला स्टॉप", bn: "পরের স্টপ" },
      phrase: "ಮುಂದಿನ ಸ್ಟಾಪ್",
      roman: "Mundina stop",
      note: {
        en: "“Next stop.” Mundina means “next”. Listen for the place name that goes with it.",
        hi: "“अगला स्टॉप।” Mundina का मतलब “अगला” है। इसके साथ आने वाला जगह का नाम सुनें।",
        bn: "“পরের স্টপ।” Mundina মানে “পরের”। এর সঙ্গে যে জায়গার নাম বলা হয়, সেটি খেয়াল করুন।",
      },
      source:
        "https://newsable.asianetnews.com/amp/karnataka/these-kannada-phrases-will-help-you-travel-on-bengaluru-roads",
    },
    {
      category: "Custom and etiquette",
      meaning: {
        en: "Please speak slowly",
        hi: "कृपया धीरे बोलें",
        bn: "দয়া করে আস্তে বলুন",
      },
      phrase: "ದಯವಿಟ್ಟು ನಿಧಾನವಾಗಿ ಮಾತಾಡಿ",
      roman: "Dayavittu nidhaanavaagi maataadi",
      note: {
        en: "“Please speak slowly.” Dayavittu adds “please”, and maataadi is a polite form to use with someone you’ve just met.",
        hi: "“कृपया धीरे बोलिए।” Dayavittu का अर्थ “कृपया” है। किसी नए परिचित से विनम्रता से कहने के लिए maataadi बोलें।",
        bn: "“দয়া করে ধীরে বলুন।” Dayavittu মানে “দয়া করে”। নতুন পরিচিত কাউকে ভদ্রভাবে বলতে maataadi ব্যবহার করুন।",
      },
      source: "https://govanico.com/kannada/phrases/help",
    },
    {
      category: "Idiom",
      meaning: { en: "To worry", hi: "चिंता करना", bn: "চিন্তা করা" },
      phrase: "ತಲೆ ಕೆಡಿಸಿಕೊಳ್ಳು",
      roman: "Tale kedisikollu",
      note: {
        en: "Literally, “to spoil your head”. It means to fret or get worked up over something.",
        hi: "शाब्दिक अर्थ “अपना सिर बिगाड़ना” है। बोलचाल में इसका मतलब किसी बात को लेकर बहुत चिंता करना है।",
        bn: "আক্ষরিক অর্থ “নিজের মাথা নষ্ট করা”। কথায় এর মানে কোনো বিষয় নিয়ে খুব দুশ্চিন্তা করা।",
      },
      source:
        "https://open-exam-prep.com/study-guides/in-ka-vao/kannada/kannada-vocab-literature",
    },
    {
      category: "Proverb",
      meaning: {
        en: "Live within your means",
        hi: "चादर देखकर पैर फैलाओ",
        bn: "সাধ্য বুঝে খরচ করো",
      },
      phrase: "ಹಾಸಿಗೆ ಇದ್ದಷ್ಟು ಕಾಲು ಚಾಚು",
      roman: "Haasige iddashtu kaalu chaachu",
      note: {
        en: "“Stretch your legs only as far as the bed goes.” The advice is to live within your means, especially when spending money.",
        hi: "“बिस्तर जितना हो, उतने ही पैर फैलाओ।” मतलब अपनी हैसियत के भीतर रहकर खर्च करो।",
        bn: "“বিছানা যতটা লম্বা, পা ততটাই ছড়াও।” কথাটির মানে সামর্থ্যের মধ্যে থেকে খরচ করা।",
      },
      source: "https://www.kannadasethu.com/haasige-iddashtu-kaalu-chaachu/",
    },
    {
      category: "Practice joke",
      meaning: {
        en: "When is the bus coming?",
        hi: "बस कब आएगी?",
        bn: "বাস কখন আসবে?",
      },
      phrase: "ಬಸ್ ಯಾವಾಗ ಬರುತ್ತೆ?",
      roman: "Bus yaavaaga barutte?",
      note: {
        en: "“When’s the bus coming?” “Before my coffee gets cold, I hope!” The joke is that the rider has a cup of coffee instead of a timetable.",
        hi: "“बस कब आएगी?” “उम्मीद है मेरी कॉफ़ी ठंडी होने से पहले!” मज़ाक यह है कि यात्री समय-सारणी की जगह कॉफ़ी से समय का अंदाज़ा लगा रहा है।",
        bn: "“বাস কখন আসবে?” “আশা করি আমার কফি ঠান্ডা হওয়ার আগে!” সময়সূচির বদলে কফি ঠান্ডা হওয়া দিয়ে সময় মাপাটাই রসিকতা।",
      },
      reply: "ನನ್ನ ಕಾಫಿ ತಣ್ಣಗಾಗೋ ಮುಂಚೆ ಬಂದರೆ ಸಾಕು!",
      replyRoman: "Nanna kaafi tannagaago munche bandare saaku!",
    },
  ],
  hi: [
    {
      category: "Local expression",
      meaning: {
        en: "Excuse me, please listen",
        hi: "भैया, ज़रा सुनिए",
        bn: "দাদা, একটু শুনবেন",
      },
      phrase: "भैया, ज़रा सुनिए।",
      roman: "Bhaiya, zara suniye.",
      note: {
        en: "“Excuse me, could you listen for a moment?” Bhaiya literally means elder brother and can be a familiar way to address a man. Zara suniye also works on its own.",
        hi: "किसी का ध्यान खींचने के लिए “ज़रा सुनिए” कहें। “भैया” का शाब्दिक मतलब बड़ा भाई है और यह अपनापन दिखाता है।",
        bn: "“দাদা, একটু শুনবেন?” Bhaiya আক্ষরিক অর্থে বড় ভাই। পরিচিত ভঙ্গিতে সম্বোধনের জন্য বলা হয়। শুধু “ज़रा सुनिए” বলেও দৃষ্টি আকর্ষণ করা যায়।",
      },
      source: "https://en.wikivoyage.org/wiki/Hindi_phrasebook",
    },
    {
      category: "Everyday saying",
      meaning: { en: "No problem", hi: "कोई बात नहीं", bn: "কোনো ব্যাপার না" },
      phrase: "कोई बात नहीं।",
      roman: "Koi baat nahi.",
      note: {
        en: "“No problem.” Say it after a small apology, such as when someone arrives a few minutes late.",
        hi: "किसी की छोटी-सी भूल या देर पर माफ़ी सुनकर यह कह सकते हैं।",
        bn: "“কোনো অসুবিধা নেই।” কেউ সামান্য দেরি করে ক্ষমা চাইলে বলতে পারেন।",
      },
      source: "https://en.wikivoyage.org/wiki/Hindi_phrasebook",
    },
    {
      category: "Travel jargon",
      meaning: { en: "Next station", hi: "अगला स्टेशन", bn: "পরবর্তী স্টেশন" },
      phrase: "अगला स्टेशन",
      roman: "Agla station",
      note: {
        en: "“Next station.” Listen for the station name after this phrase in a Metro announcement.",
        hi: "मेट्रो की घोषणा में “अगला स्टेशन” के बाद आने वाले स्टेशन का नाम सुनें।",
        bn: "“পরের স্টেশন।” মেট্রোর ঘোষণায় এই কথার পরে স্টেশনের নামটি খেয়াল করুন।",
      },
      source: "https://delhimetrorail.info/Guide/safetyguidelines_english.pdf",
    },
    {
      category: "Custom and etiquette",
      meaning: {
        en: "Let people get off first",
        hi: "पहले उतरने दीजिए",
        bn: "আগে নামতে দিন",
      },
      phrase: "पहले उतरने दीजिए।",
      roman: "Pehle utarne dijiye.",
      note: {
        en: "“Let people get off first.” On the Metro, stand aside and give people space to exit before boarding.",
        hi: "मेट्रो में चढ़ने से पहले दरवाज़े के बगल में रुकें और उतरने वालों को रास्ता दें।",
        bn: "“আগে নামতে দিন।” মেট্রোয় ওঠার আগে দরজার পাশে দাঁড়িয়ে নামার যাত্রীদের জায়গা দিন।",
      },
      source: "https://delhimetrorail.info/Guide/safetyguidelines_english.pdf",
    },
    {
      category: "Idiom",
      meaning: {
        en: "Something is suspicious",
        hi: "कुछ गड़बड़ है",
        bn: "কিছু একটা গোলমাল আছে",
      },
      phrase: "दाल में कुछ काला है।",
      roman: "Daal mein kuch kaala hai.",
      note: {
        en: "Literally, “there’s something black in the dal”. It means something seems suspicious, like a deal that sounds too good to be true.",
        hi: "इसका मतलब है कि किसी बात में शक की गुंजाइश है, जैसे कोई सौदा सुनने में हद से ज़्यादा अच्छा लगे।",
        bn: "আক্ষরিক অর্থ “ডালে কালো কিছু আছে”। কথায় এর মানে কিছু একটা সন্দেহজনক, যেমন অবিশ্বাস্য রকমের ভালো কোনো প্রস্তাব।",
      },
      source: "https://ide.rgu.ac.in/docs/UG_HindI.pdf#page=114",
    },
    {
      category: "Proverb",
      meaning: {
        en: "Blame others for your own mistake",
        hi: "अपनी गलती दूसरों पर डालना",
        bn: "নিজের দোষ অন্যের ওপর চাপানো",
      },
      phrase: "नाच न जाने आँगन टेढ़ा।",
      roman: "Naach na jaane, aangan tedha.",
      note: {
        en: "“Can’t dance, so blame the crooked courtyard.” It teases someone for blaming their tools or surroundings for their own mistake. Use it with care.",
        hi: "अपनी कमी छिपाने के लिए दूसरों या हालात पर दोष मढ़ने वाले पर यह कहावत कही जाती है। यह चुभ सकती है।",
        bn: "“নাচতে না জানলে উঠোন বাঁকা।” নিজের ভুলের জন্য পরিস্থিতিকে দোষ দিলে এই প্রবাদটি বলা হয়। কথাটি খোঁচার মতো শোনাতে পারে।",
      },
      source:
        "https://www.kannuruniversity.ac.in/media/documents/ug_hindi_common_admn_14.pdf#page=45",
    },
    {
      category: "Practice joke",
      meaning: {
        en: "Did you get a seat on the metro today?",
        hi: "आज मेट्रो में सीट मिली?",
        bn: "আজ মেট্রোতে বসার জায়গা পেয়েছ?",
      },
      phrase: "आज मेट्रो में सीट मिली?",
      roman: "Aaj metro mein seat mili?",
      note: {
        en: "“Did you get a seat on the Metro today?” “Yes, in my dream.” The answer plays on the relief of finally getting a seat.",
        hi: "“आज मेट्रो में सीट मिली?” “हाँ, सपने में।” मज़ाक यह है कि जिस सीट का इंतज़ार था, वह सिर्फ़ सपने में मिली।",
        bn: "“আজ মেট্রোয় বসার জায়গা পেয়েছ?” “হ্যাঁ, স্বপ্নে।” এত কাঙ্ক্ষিত সিটটা শুধু স্বপ্নেই জুটেছে, এটাই রসিকতা।",
      },
      reply: "हाँ, सपने में!",
      replyRoman: "Haan, sapne mein!",
    },
  ],
  bn: [
    {
      category: "Local expression",
      meaning: {
        en: "A chat with friends",
        hi: "दोस्तों के साथ गपशप",
        bn: "বন্ধুদের সঙ্গে আড্ডা",
      },
      phrase: "আড্ডা",
      roman: "Adda",
      note: {
        en: "An informal hangout centred on conversation. In Kolkata you might hear friends make plans to meet over tea for an adda.",
        hi: "दोस्तों की अनौपचारिक बैठकी, जहाँ बातचीत मुख्य चीज़ है। कोलकाता में दोस्त चाय पर आड्डा करने का कार्यक्रम बना सकते हैं।",
        bn: "গল্পগুজবের জন্য অনানুষ্ঠানিক জমায়েত। কলকাতায় বন্ধুরা চা খেতে খেতে আড্ডা দেওয়ার পরিকল্পনা করতে পারেন।",
      },
      source: "https://www.dictionary.com/browse/adda",
    },
    {
      category: "Everyday saying",
      meaning: {
        en: "Could you say that again?",
        hi: "फिर से कहेंगे?",
        bn: "আর একবার বলবেন?",
      },
      phrase: "আর একবার বলবেন?",
      roman: "Ar ekbar bolben?",
      note: {
        en: "“Could you say that again?” Bolben is a polite form, useful with a shopkeeper or someone giving directions.",
        hi: "“क्या आप एक बार फिर कहेंगे?” Bolben विनम्र रूप है। दुकानदार या रास्ता बताने वाले से कह सकते हैं।",
        bn: "কিছু শুনতে না পেলে ভদ্রভাবে আবার বলতে অনুরোধ করার উপায়। দোকানে বা রাস্তা জিজ্ঞেস করার সময় কাজে লাগে।",
      },
      source: "https://en.wikivoyage.org/wiki/Bengali_phrasebook",
    },
    {
      category: "Travel jargon",
      meaning: { en: "Next station", hi: "अगला स्टेशन", bn: "পরবর্তী স্টেশন" },
      phrase: "পরবর্তী স্টেশন",
      roman: "Poroborti station",
      note: {
        en: "“Next station.” On the Kolkata Metro, listen for the station name in the announcement.",
        hi: "“अगला स्टेशन।” कोलकाता मेट्रो की घोषणा में इसके साथ आने वाला स्टेशन का नाम सुनें।",
        bn: "“পরের স্টেশন।” কলকাতা মেট্রোর ঘোষণায় এর সঙ্গে যে স্টেশনের নাম বলা হয়, সেটি শুনুন।",
      },
      source:
        "https://eisamay.com/west-bengal-news/kolkata-news/kolkata-metro-will-may-be-add-new-voice-in-their-announcement-system/articleshow/106950020.cms",
    },
    {
      category: "Custom and etiquette",
      meaning: {
        en: "Will you go see the pandals?",
        hi: "पंडाल देखने जाएँगे?",
        bn: "প্যান্ডেল দেখতে যাবেন?",
      },
      phrase: "প্যান্ডেল দেখতে যাবেন?",
      roman: "Pandel dekhte jaben?",
      note: {
        en: "“Will you go see the pandals?” During Durga Puja in Kolkata, people visit the temporary festival structures and their displays. This is a friendly way to ask about someone’s plans.",
        hi: "“क्या आप पंडाल देखने जाएँगे?” कोलकाता में दुर्गा पूजा के दौरान लोग अस्थायी पंडाल और उनकी सजावट देखने जाते हैं। किसी की योजना पूछने का यह दोस्ताना तरीका है।",
        bn: "কলকাতায় দুর্গাপুজোর সময় অনেকেই অস্থায়ী প্যান্ডেল ও তার সাজসজ্জা দেখতে যান। কারও পরিকল্পনা জানতে বন্ধুত্বপূর্ণভাবে এই প্রশ্নটি করুন।",
      },
      source: "https://ich.unesco.org/en/RL/durga-puja-in-kolkata-00703",
    },
    {
      category: "Idiom",
      meaning: {
        en: "Two tasks in one go",
        hi: "एक तीर से दो निशाने",
        bn: "এক ঢিলে দুই পাখি",
      },
      phrase: "এক ঢিলে দুই পাখি মারা",
      roman: "Ek dhile dui pakhi mara",
      note: {
        en: "“Hit two birds with one stone.” Use it when one outing serves two purposes, like picking up groceries on the way home.",
        hi: "“एक तीर से दो निशाने।” एक काम से दो मकसद पूरे होने पर कहें, जैसे घर लौटते समय सामान भी ले लेना।",
        bn: "এক কাজেই দুই উদ্দেশ্য পূরণ হওয়া। যেমন বাড়ি ফেরার পথে বাজারটাও সেরে নেওয়া।",
      },
      source:
        "https://accessibledictionary.gov.bd/bengali-to-bengali/?alp=&page=450",
    },
    {
      category: "Proverb",
      meaning: {
        en: "Greed can cost you everything",
        hi: "ज़्यादा लालच से सब खो देना",
        bn: "অতি লোভে সব হারানো",
      },
      phrase: "অতি লোভে তাঁতি নষ্ট।",
      roman: "Oti lobhe tanti noshto.",
      note: {
        en: "“Too much greed ruins the weaver.” It warns that chasing more can cost you what you already have.",
        hi: "“ज़्यादा लालच बुनकर को बर्बाद करता है।” ज़्यादा पाने के चक्कर में जो पास है, उसे भी खो सकते हैं।",
        bn: "বেশি পাওয়ার লোভে যা আছে, তাও হারাতে হতে পারে। কাউকে অতিরিক্ত লোভের ফল বোঝাতে বলা হয়।",
      },
      source: "https://translation.utdallas.edu/say-what-utd-in-translation/",
    },
    {
      category: "Practice joke",
      meaning: {
        en: "Who’s buying tea today?",
        hi: "आज चाय कौन पिलाएगा?",
        bn: "আজ চা কে খাওয়াবে?",
      },
      phrase: "আজ চা কে খাওয়াবে?",
      roman: "Aj cha ke khaowabe?",
      note: {
        en: "“Who’s buying the tea today?” “You… I’m buying the biscuits!” The speaker splits the treat to avoid paying for the tea.",
        hi: "“आज चाय कौन पिलाएगा?” “तुम… बिस्कुट मैं खिलाऊँगा!” बोलने वाला चाय का खर्च टालने के लिए दावत बाँट रहा है।",
        bn: "“আজ চা কে খাওয়াবে?” “তুমি… বিস্কুট আমি খাওয়াব!” চায়ের খরচ এড়াতে আপ্যায়নটা ভাগ করাই রসিকতা।",
      },
      reply: "তুমি… বিস্কুট আমি খাওয়াব!",
      replyRoman: "Tumi… biskut ami khaowabo!",
    },
  ],
};
export const chapters = {
  "Getting around": [
    "Everyday saying",
    "Travel jargon",
    "Directions",
    "Turn left",
    "Turn right",
    "Go straight",
    "One ticket",
    "How far is it?",
    "Stop here",
  ],
  "Local sayings": [
    "Local expression",
    "How are things?",
    "All good",
    "Really?",
    "Idiom",
    "Let it go",
    "Proverb",
    "Practice joke",
    "See you again",
  ],
  "Family relations": [
    "Parents",
    "Older sister",
    "Older brother",
    "Younger sister",
    "Younger brother",
    "My family",
    "Mother’s brother",
    "Son",
    "Daughter",
  ],
  Customs: [
    "Custom and etiquette",
    "Thanks",
    "Apologies",
    "Please come in",
    "Please sit",
    "Would you like tea?",
    "May I come in?",
    "You first",
    "No, thank you",
  ],
} as const;

export type Chapter = keyof typeof chapters;
export type Target = LanguageCode;

export const vocabulary = {
  "No, thank you": {
    kn: { phrase: "ಬೇಡ, ಧನ್ಯವಾದಗಳು", roman: "Beda, dhanyavaadagalu" },
    hi: { phrase: "नहीं, धन्यवाद", roman: "Nahin, dhanyavaad" },
    bn: { phrase: "না, ধন্যবাদ", roman: "Na, dhonnobad" },
    note: {
      en: "Decline an offer politely.",
      hi: "विनम्रता से मना करें।",
      bn: "ভদ্রভাবে প্রস্তাব ফিরিয়ে দিন।",
    },
  },
  "You first": {
    kn: { phrase: "ಮೊದಲು ನೀವು", roman: "Modalu neevu" },
    hi: { phrase: "पहले आप", roman: "Pehle aap" },
    bn: { phrase: "আগে আপনি", roman: "Age apni" },
    note: {
      en: "Let someone go ahead at a doorway.",
      hi: "दरवाज़े पर किसी को पहले जाने दें।",
      bn: "দরজায় অন্যকে আগে যেতে দিন।",
    },
  },
  "May I come in?": {
    kn: { phrase: "ಒಳಗೆ ಬರಬಹುದಾ?", roman: "Olage barabahuda?" },
    hi: { phrase: "अंदर आऊँ?", roman: "Andar aaun?" },
    bn: { phrase: "ভিতরে আসতে পারি?", roman: "Bhitore ashte pari?" },
    note: {
      en: "Ask permission before entering a room.",
      hi: "कमरे में आने से पहले अनुमति माँगें।",
      bn: "ঘরে ঢোকার আগে অনুমতি নিন।",
    },
  },
  "Would you like tea?": {
    kn: { phrase: "ಚಹಾ ಬೇಕಾ?", roman: "Chaha beka?" },
    hi: { phrase: "चाय लेंगे?", roman: "Chai lenge?" },
    bn: { phrase: "চা খাবেন?", roman: "Cha khaben?" },
    note: {
      en: "Offer tea after your guest sits down.",
      hi: "बैठने के बाद मेहमान को चाय दें।",
      bn: "অতিথি বসলে তিনি চা খাবেন কি না জিজ্ঞেস করুন।",
    },
  },
  "Please sit": {
    kn: { phrase: "ಕುಳಿತುಕೊಳ್ಳಿ", roman: "Kulithukolli" },
    hi: { phrase: "बैठिए", roman: "Baithiye" },
    bn: { phrase: "বসুন", roman: "Boshun" },
    note: {
      en: "Offer your guest a seat.",
      hi: "मेहमान को बैठने के लिए कहें।",
      bn: "অতিথিকে বসতে বলুন।",
    },
  },
  "Please come in": {
    kn: { phrase: "ಒಳಗೆ ಬನ್ನಿ", roman: "Olage banni" },
    hi: { phrase: "अंदर आइए", roman: "Andar aaiye" },
    bn: { phrase: "ভিতরে আসুন", roman: "Bhitore ashun" },
    note: {
      en: "Welcome a guest at the door.",
      hi: "दरवाज़े पर अतिथि का स्वागत करें।",
      bn: "দরজায় অতিথিকে স্বাগত জানান।",
    },
  },
  Daughter: {
    kn: { phrase: "ಮಗಳು", roman: "Magalu" },
    hi: { phrase: "बेटी", roman: "Beti" },
    bn: { phrase: "মেয়ে", roman: "Meye" },
    note: {
      en: "Use this word when introducing your daughter.",
      hi: "अपनी बेटी का परिचय देते समय बोलें।",
      bn: "নিজের মেয়ের পরিচয় দিতে বলুন।",
    },
  },
  Son: {
    kn: { phrase: "ಮಗ", roman: "Maga" },
    hi: { phrase: "बेटा", roman: "Beta" },
    bn: { phrase: "ছেলে", roman: "Chhele" },
    note: {
      en: "Use this word when introducing your son.",
      hi: "अपने बेटे का परिचय देते समय बोलें।",
      bn: "নিজের ছেলের পরিচয় দিতে বলুন।",
    },
  },
  "Mother’s brother": {
    kn: { phrase: "ಮಾವ", roman: "Maava" },
    hi: { phrase: "मामा", roman: "Mama" },
    bn: { phrase: "মামা", roman: "Mama" },
    note: {
      en: "A way to refer to your maternal uncle.",
      hi: "अपनी माँ के भाई के लिए यह शब्द बोलें।",
      bn: "মায়ের ভাইকে এভাবে ডাকতে পারেন।",
    },
  },
  "My family": {
    kn: { phrase: "ನನ್ನ ಕುಟುಂಬ", roman: "Nanna kutumba" },
    hi: { phrase: "मेरा परिवार", roman: "Mera parivaar" },
    bn: { phrase: "আমার পরিবার", roman: "Amar poribar" },
    note: {
      en: "Use this when showing a family photo.",
      hi: "परिवार की तस्वीर दिखाते समय बोलें।",
      bn: "পরিবারের ছবি দেখানোর সময় বলুন।",
    },
  },
  "Younger brother": {
    kn: { phrase: "ತಮ್ಮ", roman: "Tamma" },
    hi: { phrase: "छोटा भाई", roman: "Chhota bhai" },
    bn: { phrase: "ছোট ভাই", roman: "Chhoto bhai" },
    note: {
      en: "Introduce a brother younger than you.",
      hi: "अपने से छोटे भाई का परिचय दें।",
      bn: "আপনার চেয়ে ছোট ভাইয়ের পরিচয় দিন।",
    },
  },
  "Younger sister": {
    kn: { phrase: "ತಂಗಿ", roman: "Tangi" },
    hi: { phrase: "छोटी बहन", roman: "Chhoti behen" },
    bn: { phrase: "ছোট বোন", roman: "Chhoto bon" },
    note: {
      en: "Introduce a sister younger than you.",
      hi: "अपने से छोटी बहन का परिचय दें।",
      bn: "আপনার চেয়ে ছোট বোনের পরিচয় দিন।",
    },
  },
  "See you again": {
    kn: { phrase: "ಮತ್ತೆ ಸಿಗೋಣ", roman: "Matte sigona" },
    hi: { phrase: "फिर मिलेंगे", roman: "Phir milenge" },
    bn: { phrase: "আবার দেখা হবে", roman: "Abar dekha hobe" },
    note: {
      en: "Say goodbye when you expect to meet again.",
      hi: "दोबारा मिलने की उम्मीद के साथ विदा लें।",
      bn: "আবার দেখা হবে বলে বিদায় নিন।",
    },
  },
  "Let it go": {
    kn: { phrase: "ಬಿಡು", roman: "Bidu" },
    hi: { phrase: "जाने दो", roman: "Jaane do" },
    bn: { phrase: "ছেড়ে দাও", roman: "Chhere dao" },
    note: {
      en: "Tell a friend to drop a small disagreement.",
      hi: "दोस्त से छोटी बहस छोड़ने को कहें।",
      bn: "বন্ধুকে ছোটখাটো তর্ক থামাতে বলুন।",
    },
  },
  "Really?": {
    kn: { phrase: "ನಿಜವಾಗಲೂ?", roman: "Nijavaagalu?" },
    hi: { phrase: "सच में?", roman: "Sach mein?" },
    bn: { phrase: "সত্যি?", roman: "Shotti?" },
    note: {
      en: "Show surprise at unexpected news.",
      hi: "अनपेक्षित खबर पर हैरानी जताएँ।",
      bn: "অপ্রত্যাশিত খবরে অবাক হলে বলুন।",
    },
  },
  "All good": {
    kn: { phrase: "ಎಲ್ಲ ಚೆನ್ನಾಗಿದೆ", roman: "Ella chennagide" },
    hi: { phrase: "सब बढ़िया", roman: "Sab badhiya" },
    bn: { phrase: "সব ভালো", roman: "Shob bhalo" },
    note: {
      en: "A cheerful reply when a friend asks how you are.",
      hi: "हाल पूछने पर खुशी से जवाब दें।",
      bn: "বন্ধু খবর নিলে খুশি মনে উত্তর দিন।",
    },
  },
  "How are things?": {
    kn: { phrase: "ಹೇಗಿದೆ ಎಲ್ಲ?", roman: "Hegide ella?" },
    hi: { phrase: "क्या हाल है?", roman: "Kya haal hai?" },
    bn: { phrase: "কী খবর?", roman: "Ki khobor?" },
    note: {
      en: "Catch up with a friend.",
      hi: "दोस्त का हाल पूछें।",
      bn: "বন্ধুর খবর নিন।",
    },
  },
  "Stop here": {
    kn: { phrase: "ಇಲ್ಲಿ ನಿಲ್ಲಿಸಿ", roman: "Illi nillisi" },
    hi: { phrase: "यहाँ रोकिए", roman: "Yahaan rokiye" },
    bn: { phrase: "এখানে থামুন", roman: "Ekhane thamun" },
    note: {
      en: "Tell the driver you have arrived.",
      hi: "मंज़िल पर चालक को रुकने को कहें।",
      bn: "গন্তব্যে চালককে থামতে বলুন।",
    },
  },
  "How far is it?": {
    kn: { phrase: "ಎಷ್ಟು ದೂರ?", roman: "Eshtu doora?" },
    hi: { phrase: "कितनी दूर है?", roman: "Kitni door hai?" },
    bn: { phrase: "কত দূর?", roman: "Koto dur?" },
    note: {
      en: "Check the distance before deciding to walk.",
      hi: "पैदल जाने से पहले दूरी पूछें।",
      bn: "হাঁটার আগে দূরত্ব জেনে নিন।",
    },
  },
  "One ticket": {
    kn: { phrase: "ಒಂದು ಟಿಕೆಟ್", roman: "Ondu ticket" },
    hi: { phrase: "एक टिकट", roman: "Ek ticket" },
    bn: { phrase: "একটা টিকিট", roman: "Ekta ticket" },
    note: {
      en: "Ask the conductor for a single ticket.",
      hi: "कंडक्टर से एक टिकट माँगें।",
      bn: "কন্ডাক্টরের কাছে একটি টিকিট চান।",
    },
  },
  "Go straight": {
    kn: { phrase: "ನೇರವಾಗಿ ಹೋಗಿ", roman: "Neravaagi hogi" },
    hi: { phrase: "सीधे जाइए", roman: "Seedhe jaiye" },
    bn: { phrase: "সোজা যান", roman: "Soja jaan" },
    note: {
      en: "Keep going without turning.",
      hi: "बिना मुड़े आगे जाने को कहें।",
      bn: "না ঘুরে এগিয়ে যেতে বলুন।",
    },
  },
  "Turn right": {
    kn: { phrase: "ಬಲಕ್ಕೆ ತಿರುಗಿ", roman: "Balakke tirugi" },
    hi: { phrase: "दाएँ मुड़िए", roman: "Daayen mudiye" },
    bn: { phrase: "ডান দিকে ঘুরুন", roman: "Dan dike ghurun" },
    note: {
      en: "Use this just before the turn.",
      hi: "मोड़ से ठीक पहले बोलें।",
      bn: "মোড়ের একটু আগে বলুন।",
    },
  },
  "Turn left": {
    kn: { phrase: "ಎಡಕ್ಕೆ ತಿರುಗಿ", roman: "Edakke tirugi" },
    hi: { phrase: "बाएँ मुड़िए", roman: "Baayen mudiye" },
    bn: { phrase: "বাঁ দিকে ঘুরুন", roman: "Ba dike ghurun" },
    note: {
      en: "Give a driver directions at a junction.",
      hi: "चौराहे पर चालक को रास्ता बताएँ।",
      bn: "মোড়ে চালককে পথ দেখান।",
    },
  },
  Directions: {
    kn: { phrase: "ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?", roman: "Nildaana ellide?" },
    hi: { phrase: "स्टेशन कहाँ है?", roman: "Station kahaan hai?" },
    bn: { phrase: "স্টেশন কোথায়?", roman: "Station kothay?" },
    note: {
      en: "“Where is the station?” Ask a passerby for directions.",
      hi: "“स्टेशन कहाँ है?” किसी राहगीर से रास्ता पूछें।",
      bn: "“স্টেশন কোথায়?” পথ জানতে কাউকে জিজ্ঞাসা করুন।",
    },
  },
  Parents: {
    kn: { phrase: "ಅಮ್ಮ ಮತ್ತು ಅಪ್ಪ", roman: "Amma mattu appa" },
    hi: { phrase: "माँ और पापा", roman: "Maa aur papa" },
    bn: { phrase: "মা আর বাবা", roman: "Ma ar baba" },
    note: {
      en: "“Mum and Dad.” Use these familiar words for your parents.",
      hi: "“माँ और पापा।” अपने माता-पिता की बात करते समय ये शब्द बोलें।",
      bn: "“মা আর বাবা।” নিজের বাবা-মায়ের কথা বলতে এই শব্দগুলো ব্যবহার করুন।",
    },
  },
  "Older sister": {
    kn: { phrase: "ಅಕ್ಕ", roman: "Akka" },
    hi: { phrase: "दीदी", roman: "Didi" },
    bn: { phrase: "দিদি", roman: "Didi" },
    note: {
      en: "“Older sister.” You can call your big sister this directly.",
      hi: "“बड़ी बहन।” अपनी बड़ी बहन को ऐसे बुला सकते हैं।",
      bn: "“বড় বোন।” নিজের দিদিকে এভাবে ডাকতে পারেন।",
    },
  },
  "Older brother": {
    kn: { phrase: "ಅಣ್ಣ", roman: "Anna" },
    hi: { phrase: "भैया", roman: "Bhaiya" },
    bn: { phrase: "দাদা", roman: "Dada" },
    note: {
      en: "“Older brother.” Try calling your big brother this in place of his name.",
      hi: "“बड़े भाई।” अपने बड़े भाई को नाम की जगह ऐसे बुलाएँ।",
      bn: "“বড় ভাই।” নাম ধরে না ডেকে দাদাকে এভাবে ডাকতে পারেন।",
    },
  },
  Thanks: {
    kn: { phrase: "ಧನ್ಯವಾದಗಳು", roman: "Dhanyavaadagalu" },
    hi: { phrase: "शुक्रिया", roman: "Shukriya" },
    bn: { phrase: "ধন্যবাদ", roman: "Dhonnobad" },
    note: {
      en: "“Thank you.” Say it after someone helps you find your stop.",
      hi: "“शुक्रिया।” जब कोई रास्ता बताए तो उसे धन्यवाद दें।",
      bn: "“ধন্যবাদ।” কেউ পথ দেখিয়ে দিলে তাঁকে এভাবে ধন্যবাদ দিন।",
    },
  },
  Apologies: {
    kn: { phrase: "ಕ್ಷಮಿಸಿ", roman: "Kshamisi" },
    hi: { phrase: "माफ़ कीजिए", roman: "Maaf kijiye" },
    bn: { phrase: "মাফ করবেন", roman: "Maaf korben" },
    note: {
      en: "“Sorry.” Use this if you bump into someone on a bus.",
      hi: "“माफ़ कीजिए।” बस में किसी से गलती से टकरा जाएँ तो ऐसा कहें।",
      bn: "“মাফ করবেন।” বাসে ভুল করে কাউকে ধাক্কা দিলে এভাবে ক্ষমা চান।",
    },
  },
};

const meaningLabels = {
  Directions: "Where is the station?",
  Thanks: "Thank you",
  Apologies: "Sorry",
  Parents: "Mum and Dad",
} as const;

export function chapterMeaningLabel(category: Entry["category"]) {
  return meaningLabels[category as keyof typeof meaningLabels] ?? category;
}

export function chapterStops(target: Target, chapter: Chapter): Entry[] {
  return chapters[chapter].map((category) => {
    if (category in vocabulary) {
      const entry = vocabulary[category as keyof typeof vocabulary];
      const note = { ...entry.note, ...(vocabNotes[category] ?? {}) };
      if (target === "kn" || target === "hi" || target === "bn")
        return { category, ...entry[target], note };
      const local = newTargets[target].vocab[category];
      return { category, ...local, note };
    }
    const entry =
      target === "kn" || target === "hi" || target === "bn"
        ? cityPhrases[target].find((item) => item.category === category)!
        : { category, ...newTargets[target].city[category] };
    const translated = cityTranslations[target]?.[category];
    return {
      ...entry,
      meaning: entry.meaning
        ? { ...entry.meaning, ...(translated?.meaning ?? {}) }
        : entry.meaning,
      note: { ...entry.note, ...(translated?.note ?? {}) },
    };
  });
}

export const isTest = (index: number) => index % 4 === 3;
export const lessonIndex = (index: number) =>
  Math.floor(index / 4) * 3 + (isTest(index) ? 0 : index % 4);
export const moduleCount = (chapter: Chapter) =>
  (chapters[chapter].length / 3) * 4 + (chapter === "Getting around" ? 10 : 0);

// Getting around starts with two groups of ride phrases and ends with two practice rides.
export const rideStart = moduleCount("Getting around") - 2;
export const isRide = (chapter: Chapter, index: number) =>
  chapter === "Getting around" && index >= rideStart;
export const lessonModule = (lesson: number) => lesson + Math.floor(lesson / 3);
