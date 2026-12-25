import { uiTranslations } from "./translations.ts";

export type AppLanguage =
  | "en"
  | "hi"
  | "bn"
  | "mr"
  | "te"
  | "ta"
  | "gu"
  | "ur"
  | "kn"
  | "or"
  | "ml";

export const appLanguages: AppLanguage[] = [
  "en",
  "hi",
  "bn",
  "mr",
  "te",
  "ta",
  "gu",
  "ur",
  "kn",
  "or",
  "ml",
];

export const appLanguageNames: Record<AppLanguage, string> = {
  en: "English",
  hi: "हिन्दी",
  bn: "বাংলা",
  mr: "मराठी",
  te: "తెలుగు",
  ta: "தமிழ்",
  gu: "ગુજરાતી",
  ur: "اردو",
  kn: "ಕನ್ನಡ",
  or: "ଓଡ଼ିଆ",
  ml: "മലയാളം",
};

export const messages = {
  Coach: ["भाषा साथी", "ভাষা সঙ্গী"],
  "Ask about a phrase": ["किसी वाक्यांश के बारे में पूछें", "কোনো বাক্যাংশ নিয়ে জিজ্ঞেস করুন"],
  "Practise everyday phrases, ask what a word means, or translate something for your route.": [
    "रोज़मर्रा के वाक्यांशों का अभ्यास करें, किसी शब्द का अर्थ पूछें या अपने सफ़र के लिए अनुवाद करें।",
    "দৈনন্দিন বাক্যাংশ অনুশীলন করুন, শব্দের অর্থ জিজ্ঞেস করুন বা যাত্রার জন্য অনুবাদ করুন।",
  ],
  'Translate “How much is the fare?”': ['“किराया कितना है?” का अनुवाद करें', '“ভাড়া কত?” অনুবাদ করুন'],
  "How do I greet a driver politely?": ["ड्राइवर का विनम्रता से अभिवादन कैसे करूँ?", "চালককে ভদ্রভাবে কীভাবে অভিবাদন জানাব?"],
  Send: ["भेजें", "পাঠান"],
  "New chat": ["नई चैट", "নতুন চ্যাট"],
  "Clear this chat?": ["यह चैट मिटाएँ?", "এই চ্যাট মুছে ফেলবেন?"],
  "Thinking…": ["सोच रहा हूँ…", "ভাবছি…"],
  "I can help with everyday phrases, meanings, and translations for your Parley route.": [
    "मैं आपके Parley सफ़र के लिए रोज़मर्रा के वाक्यांशों, अर्थों और अनुवादों में मदद कर सकता हूँ।",
    "আপনার Parley যাত্রার দৈনন্দিন বাক্যাংশ, অর্থ ও অনুবাদে সাহায্য করতে পারি।",
  ],
  "The coach is unavailable right now. Try again shortly.": [
    "भाषा साथी अभी उपलब्ध नहीं है। थोड़ी देर बाद फिर कोशिश करें।",
    "ভাষা সঙ্গী এখন উপলব্ধ নয়। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
  ],
  "Your recent chat stays in this browser. Messages are sent to Sarvam for replies.": [
    "हाल की चैट इस ब्राउज़र में रहती है। जवाब के लिए संदेश Sarvam को भेजे जाते हैं।",
    "সাম্প্রতিক চ্যাট এই ব্রাউজারে থাকে। উত্তরের জন্য বার্তা Sarvam-এ পাঠানো হয়।",
  ],
  Revise: ["दोहराएँ", "ঝালিয়ে নিন"],
  "Start quick quiz": ["छोटी प्रश्नोत्तरी शुरू करें", "ছোট কুইজ শুরু করুন"],
  "1 random ticket": ["यादृच्छिक रूप से चुना 1 टिकट", "এলোমেলোভাবে বাছা ১টি টিকিট"],
  "{count} random tickets": ["यादृच्छिक रूप से चुने {count} टिकट", "এলোমেলোভাবে বাছা {count}টি টিকিট"],
  "Quick quiz": ["छोटी प्रश्नोत्तरी", "ছোট কুইজ"],
  "Earned {date}": ["{date} को मिला", "{date} তারিখে অর্জিত"],
  "Earned date unavailable": ["मिलने की तारीख उपलब्ध नहीं", "অর্জনের তারিখ জানা নেই"],
  "Close": ["बंद करें", "বন্ধ করুন"],
  "Correct": ["सही", "সঠিক"],
  "Correct answer": ["सही जवाब", "সঠিক উত্তর"],
  "Show answer": ["जवाब देखें", "উত্তর দেখুন"],
  "Quiz complete": ["प्रश्नोत्तरी पूरी हुई", "কুইজ শেষ"],
  "{score} of {total} correct": ["{total} में से {score} सही", "{total}টির মধ্যে {score}টি সঠিক"],
  "In {language}, say “{roman}” to mean “{meaning}”.": [
    "{language} में “{roman}” का मतलब “{meaning}” है।",
    "{language}-এ “{roman}” মানে “{meaning}”।",
  ],

  Sound: ["ध्वनि", "শব্দ"],
  Listen: ["सुनिए", "শুনুন"],
  "Where is the station?": ["स्टेशन कहाँ है?", "স্টেশন কোথায়?"],
  "Thank you": ["धन्यवाद", "ধন্যবাদ"],
  "Sorry": ["माफ़ कीजिए", "মাফ করবেন"],
  "Mum and Dad": ["माँ और पापा", "মা আর বাবা"],
  "Test {number}": ["परीक्षा {number}", "পরীক্ষা {number}"],
  "Test passed!": ["परीक्षा पास!", "পরীক্ষায় পাশ!"],
  "Translate from memory": ["याद से अनुवाद करें", "মনে করে অনুবাদ করুন"],
  "{score}/3 first tries": ["पहली कोशिश में {score}/3", "প্রথম চেষ্টায় {score}/3"],
  "{done} of {total} complete": ["{total} में से {done} पूरे", "{total}টির মধ্যে {done}টি শেষ"],
  "Three lessons, then a test": ["तीन पाठ, फिर परीक्षा", "তিনটি পাঠ, তারপর পরীক্ষা"],

  "No, thank you": ["नहीं, धन्यवाद", "না, ধন্যবাদ"],
  "You first": ["पहले आप", "আগে আপনি"],
  "May I come in?": ["क्या मैं अंदर आ सकता हूँ?", "ভিতরে আসতে পারি?"],
  "Would you like tea?": ["चाय लेंगे?", "চা খাবেন?"],
  "Please sit": ["बैठिए", "বসুন"],
  "Please come in": ["अंदर आइए", "ভিতরে আসুন"],
  "Daughter": ["बेटी", "মেয়ে"],
  "Son": ["बेटा", "ছেলে"],
  "Mother’s brother": ["मामा", "মামা"],
  "My family": ["मेरा परिवार", "আমার পরিবার"],
  "Younger brother": ["छोटा भाई", "ছোট ভাই"],
  "Younger sister": ["छोटी बहन", "ছোট বোন"],
  "See you again": ["फिर मिलेंगे", "আবার দেখা হবে"],
  "Let it go": ["जाने दो", "ছেড়ে দাও"],
  "Really?": ["सच में?", "সত্যি?"],
  "All good": ["सब बढ़िया", "সব ভালো"],
  "How are things?": ["क्या हाल है?", "কেমন চলছে?"],
  "Stop here": ["यहाँ रोकें", "এখানে থামুন"],
  "How far is it?": ["कितनी दूर है?", "কত দূর?"],
  "One ticket": ["एक टिकट", "একটি টিকিট"],
  "Go straight": ["सीधे जाएँ", "সোজা যান"],
  "Turn right": ["दाएँ मुड़ें", "ডান দিকে ঘুরুন"],
  "Turn left": ["बाएँ मुड़ें", "বাঁ দিকে ঘুরুন"],
  "Chapters": ["अध्याय", "অধ্যায়"],
  "Getting around": ["आना-जाना", "চলাফেরা"],
  "Local sayings": ["स्थानीय बोलचाल और कहावतें", "স্থানীয় বুলি"],
  "Family relations": ["परिवार के रिश्ते", "পারিবারিক সম্পর্ক"],
  "Customs": ["रीति-रिवाज", "রীতিনীতি"],
  "Directions": ["रास्ता पूछना", "পথ জিজ্ঞাসা"],
  "Parents": ["माता-पिता", "বাবা-মা"],
  "Older sister": ["बड़ी बहन", "দিদি"],
  "Older brother": ["बड़े भाई", "দাদা"],
  "Thanks": ["धन्यवाद", "ধন্যবাদ"],
  "Apologies": ["माफ़ी", "ক্ষমা চাওয়া"],
  "Local expression": ["स्थानीय बोलचाल", "স্থানীয় কথাবার্তা"],
  "Everyday saying": ["रोज़ की बातचीत", "দৈনন্দিন কথা"],
  "Travel jargon": ["सफ़र की शब्दावली", "যাতায়াতের শব্দ"],
  "Custom and etiquette": ["रीति और शिष्टाचार", "রীতি ও ভদ্রতা"],
  Idiom: ["मुहावरा", "বাগ্‌ধারা"],
  Proverb: ["कहावत", "প্রবাদ"],
  "Practice joke": ["अभ्यास के लिए मज़ाक", "অনুশীলনের রসিকতা"],
  Source: ["स्रोत", "সূত্র"],
  Back: ["वापस", "ফিরে যান"],
  Continue: ["आगे बढ़ें", "এগিয়ে যান"],
  "Back to lessons": ["पाठ पर लौटें", "পাঠে ফিরুন"],
  "Check answer": ["जाँचें", "মিলিয়ে নিন"],
  "Try again": ["फिर कोशिश करें", "আবার চেষ্টা করুন"],
  "Next piece": ["अगला हिस्सा", "পরের অংশ"],
  "Starts with": ["इससे शुरू होता है", "এটি দিয়ে শুরু"],
  Answer: ["जवाब", "উত্তর"],
  "Latin letters or": ["रोमन लिपि या", "রোমান হরফ বা"],
  "I used this today": ["आज मैंने यह कहा", "আজ এটি বলেছি"],
  "Used in {city}": ["{city} में इस्तेमाल किया", "{city}-এ ব্যবহার করেছেন"],
  "Practice progress": ["अभ्यास की प्रगति", "অনুশীলনের অগ্রগতি"],
  "What do you speak?": ["आप कौन-सी भाषा बोलते हैं?", "আপনি কোন ভাষায় কথা বলেন?"],
  "Which language should the app use?": [
    "ऐप किस भाषा में चाहिए?",
    "অ্যাপটি কোন ভাষায় দেখতে চান?",
  ],
  "Where do you want to go?": ["कहाँ जाना चाहते हैं?", "কোথায় যেতে চান?"],
  "We’ll use it to teach you a new language.": [
    "हम इसी भाषा की मदद से आपको नई भाषा सिखाएँगे।",
    "এই ভাষার সাহায্যেই নতুন ভাষা শেখাব।",
  ],
  "Change app language": ["ऐप की भाषा बदलें", "অ্যাপের ভাষা বদলান"],
  Kannada: ["कन्नड़", "কন্নড়"],
  Bengali: ["बंगाली", "বাংলা"],
  Hindi: ["हिन्दी", "হিন্দি"],
  "Best {score}/5": ["सबसे अच्छा स्कोर {score}/5", "সেরা স্কোর {score}/5"],
  Replay: ["फिर खेलें", "আবার খেলুন"],
  Start: ["शुरू करें", "শুরু করুন"],
  "My tickets": ["मेरे टिकट", "আমার টিকিট"],
  "Your route": ["आपका रास्ता", "আপনার পথ"],
  Completed: ["पूरा", "সম্পন্ন"],
  Locked: ["बंद", "বন্ধ"],
  "{step} of {total}": ["{total} में से {step}", "{total}টির মধ্যে {step}"],
  "Meet the phrase": ["वाक्यांश से परिचय", "বাক্যাংশটি চিনুন"],
  "Make the connection": ["समानता पहचानें", "মিল খুঁজে নিন"],
  "What does it mean?": ["इसका क्या मतलब है?", "এর অর্থ কী?"],
  "Put it together": ["वाक्यांश बनाएँ", "বাক্যাংশটি সাজান"],
  "Type the phrase": ["वाक्यांश टाइप करें", "বাক্যাংশটি টাইপ করুন"],
  "Try that phrase again": ["वह वाक्यांश फिर से लिखें", "বাক্যাংশটি আবার লিখুন"],
  "From memory": ["याद से लिखें", "মনে করে লিখুন"],
  "Recall an earlier phrase": [
    "पहले का वाक्यांश याद करें",
    "আগের একটি বাক্যাংশ মনে করুন",
  ],
  "Ask for a lower fare.": ["किराया कम करने को कहें।", "ভাড়া কমাতে বলুন।"],
  "Tap the pieces in order": [
    "टुकड़ों को सही क्रम में चुनें",
    "অংশগুলো ক্রম অনুযায়ী বেছে নিন",
  ],
  "To agree, say": ["सहमत होने के लिए कहें", "রাজি হলে বলুন"],
  "To object, say": ["आपत्ति जताने के लिए कहें", "আপত্তি জানাতে বলুন"],
  "How does that sound?": ["यह किराया कैसा लगा?", "এই ভাড়া কেমন লাগছে?"],
  "Deal?": ["मंज़ूर है?", "রাজি?"],
  "Practice fare": ["अभ्यास का किराया", "অনুশীলনের ভাড়া"],
  "₹{amount} lower": ["₹{amount} कम", "₹{amount} কম"],
  "No thanks, walk away": ["नहीं, धन्यवाद। सफ़र छोड़ें", "না, ধন্যবাদ। চলে যান"],
  "Change route": ["रास्ता बदलें", "পথ বদলান"],
  "Ticket earned!": ["टिकट मिल गया!", "টিকিট পেয়েছেন!"],
  "Ride complete!": ["सफ़र पूरा!", "যাত্রা শেষ!"],
  "Walked away": ["सफ़र छोड़ दिया", "চলে গেছেন"],
  "{score}/5 first tries": ["पहली कोशिश में {score}/5", "প্রথম চেষ্টায় {score}/5"],
  "Finish your first lesson to earn a ticket.": [
    "टिकट पाने के लिए पहला पाठ पूरा करें।",
    "টিকিট পেতে প্রথম পাঠটি শেষ করুন।",
  ],
  "Hello!": ["नमस्ते!", "নমস্কার!"],
  "Hop in!": ["बैठिए!", "উঠে বসুন!"],
  "Meter on.": ["मीटर चालू है।", "মিটার চালু।"],
  "Here’s my quote.": ["यह रहा किराया।", "এই হল ভাড়া।"],
  "₹{amount} off!": ["₹{amount} की छूट!", "₹{amount} ছাড়!"],
  "You got it!": ["बिलकुल सही!", "ঠিক বলেছেন!"],
  "Well put!": ["अच्छा लिखा!", "ভালো লিখেছেন!"],
  "Nice work!": ["बहुत अच्छे!", "খুব ভালো!"],
  "Your turn!": ["अब आपकी बारी!", "এবার আপনার পালা!"],
  "Say hello": ["अभिवादन करें", "অভিবাদন জানান"],
  "Name your stop": ["अपनी मंज़िल बताएँ", "গন্তব্য বলুন"],
  "Ask for the meter": ["मीटर लगाने को कहें", "মিটার চালু করতে বলুন"],
  "Ask the fare": ["किराया पूछें", "ভাড়া জিজ্ঞেস করুন"],
  "Ask for less": ["किराया कम करवाएँ", "ভাড়া কমাতে বলুন"],
  "Agree on the fare": ["किराया तय करें", "ভাড়া ঠিক করুন"],
  "Take the ride": ["सफ़र करें", "যাত্রা করুন"],
  "Ride on your own": ["अकेले सफ़र करें", "একা যাত্রা করুন"],
  "The driver greets you.": [
    "ड्राइवर आपका अभिवादन करता है।",
    "চালক আপনাকে অভিবাদন জানালেন।",
  ],
  "Where are you going?": ["आप कहाँ जा रहे हैं?", "কোথায় যাবেন?"],
  "Ask to use the meter.": ["मीटर लगाने को कहें।", "মিটার চালু করতে বলুন।"],
  "Ask what the ride costs.": ["पूछें कि किराया कितना है।", "ভাড়া কত জিজ্ঞেস করুন।"],
  "The quote feels high.": ["किराया ज़्यादा लग रहा है।", "ভাড়া বেশি মনে হচ্ছে।"],
} as const;

export function translate(
  language: AppLanguage,
  message: keyof typeof messages,
  values?: Record<string, string | number>,
) {
  const text =
    language === "en"
      ? message
      : language === "hi"
        ? messages[message][0]
        : language === "bn"
          ? messages[message][1]
          : (uiTranslations[message]?.[language] ?? message);
  return text.replace(/\{(\w+)\}/g, (token, name) =>
    String(values?.[name] ?? token),
  );
}
