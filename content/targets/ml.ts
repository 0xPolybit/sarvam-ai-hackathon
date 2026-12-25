import type { TargetData } from "./types.ts";

export const ml: TargetData = {
  ride: [
    {
      native: "നമസ്കാരം",
      roman: "Namaskaram",
      alternatives: [],
      meaning: { en: "Hello" },
    },
    {
      native: "എറണാകുളം വരെ പോകണം",
      roman: "Ernakulam vare pokanam",
      alternatives: [],
      meaning: { en: "I need to go to {place}" },
    },
    {
      native: "മീറ്റർ ഇടൂ",
      roman: "Meter idoo",
      alternatives: [],
      meaning: { en: "Please turn on the meter" },
    },
    {
      native: "നിരക്ക് എത്ര?",
      roman: "Nirakku ethra?",
      alternatives: [],
      meaning: { en: "How much is the fare?" },
    },
    {
      native: "കുറച്ച് കുറയ്ക്കൂ",
      roman: "Kurachu kuraikku",
      alternatives: [],
      meaning: { en: "Please lower it a little" },
    },
    {
      native: "ശരി",
      roman: "Shari",
      alternatives: [],
      meaning: { en: "Okay" },
    },
    {
      native: "വളരെ കൂടുതൽ",
      roman: "Valare kooduthal",
      alternatives: [],
      meaning: { en: "That’s too much" },
    },
  ],
  city: {
    "Local expression": {
      phrase: "എന്താ മച്ചാൻ?",
      roman: "Enthaa machan?",
      meaning: { en: "What’s up, buddy?" },
      note: {
        en: "A casual way to greet a close friend in Kochi. Machan is used like “mate”.",
      },
    },
    "Everyday saying": {
      phrase: "എങ്ങനെ ഉണ്ട്?",
      roman: "Engane undu?",
      meaning: { en: "How are things?" },
      note: {
        en: "A friendly way to check in with someone you know.",
      },
    },
    "Travel jargon": {
      phrase: "അടുത്ത സ്റ്റേഷൻ",
      roman: "Adutha station",
      meaning: { en: "Next station" },
      note: {
        en: "Listen for the station name that follows in a bus or metro announcement.",
      },
    },
    "Custom and etiquette": {
      phrase: "ആദ്യം ഇറങ്ങട്ടെ",
      roman: "Aadyam irangatte",
      meaning: { en: "Let people get off first" },
      note: {
        en: "Stand aside and give passengers space to exit before you board.",
      },
    },
    Idiom: {
      phrase: "തലകറക്കം",
      roman: "Thala karakkam",
      meaning: { en: "Dizziness or confusion" },
      note: {
        en: "Literally “head spinning”. It can mean feeling dizzy or being overwhelmed by a situation.",
      },
    },
    Proverb: {
      phrase: "അതിമോഹം അധഃപതനം",
      roman: "Atimoham adhahpathanam",
      meaning: { en: "Too much greed leads to downfall" },
      note: {
        en: "It warns that chasing more than you need can make you lose what you have.",
      },
    },
    "Practice joke": {
      phrase: "ഇന്ന് ചായ ആര് വാങ്ങും?",
      roman: "Innu chaaya aar vaangum?",
      meaning: { en: "Who’s buying tea today?" },
      note: {
        en: "“Who’s buying the tea today?” “You… I’ll bring the biscuits!” The speaker splits the treat to avoid paying for the tea.",
      },
      reply: "നീ… ബിസ്കറ്റ് ഞാൻ വാങ്ങാം!",
      replyRoman: "Nee… biscuit njan vaangam!",
    },
  },
  vocab: {
    "No, thank you": { phrase: "വേണ്ട, നന്ദി", roman: "Venda, nandi" },
    "You first": { phrase: "നിങ്ങൾ ആദ്യം", roman: "Ningal aadyam" },
    "May I come in?": { phrase: "അകത്ത് വരാമോ?", roman: "Akathu varaamo?" },
    "Would you like tea?": { phrase: "ചായ കുടിക്കുമോ?", roman: "Chaaya kudikkumo?" },
    "Please sit": { phrase: "ഇരിക്കൂ", roman: "Irikku" },
    "Please come in": { phrase: "അകത്തേക്ക് വരൂ", roman: "Akathekku varoo" },
    Daughter: { phrase: "മകൾ", roman: "Makal" },
    Son: { phrase: "മകൻ", roman: "Makan" },
    "Mother’s brother": { phrase: "മാമൻ", roman: "Maman" },
    "My family": { phrase: "എന്റെ കുടുംബം", roman: "Ente kudumbam" },
    "Younger brother": { phrase: "അനിയൻ", roman: "Aniyan" },
    "Younger sister": { phrase: "അനിയത്തി", roman: "Aniyathi" },
    "See you again": { phrase: "വീണ്ടും കാണാം", roman: "Veendum kaanam" },
    "Let it go": { phrase: "വിട്ടേക്ക്", roman: "Vittek" },
    "Really?": { phrase: "ശരിക്കും?", roman: "Sharikkum?" },
    "All good": { phrase: "എല്ലാം നന്നായിട്ടുണ്ട്", roman: "Ellam nannaayittundu" },
    "How are things?": { phrase: "എന്തൊക്കെയുണ്ട് വിശേഷം?", roman: "Enthokkeyundu vishesham?" },
    "Stop here": { phrase: "ഇവിടെ നിർത്തൂ", roman: "Ivite nirthoo" },
    "How far is it?": { phrase: "എത്ര ദൂരം?", roman: "Ethra dooram?" },
    "One ticket": { phrase: "ഒരു ടിക്കറ്റ്", roman: "Oru ticket" },
    "Go straight": { phrase: "നേരെ പോകൂ", roman: "Nere pokoo" },
    "Turn right": { phrase: "വലത്തോട്ട് തിരിയൂ", roman: "Valathottu thiriyoo" },
    "Turn left": { phrase: "ഇടത്തോട്ട് തിരിയൂ", roman: "Idathottu thiriyoo" },
    Directions: { phrase: "സ്റ്റേഷൻ എവിടെയാണ്?", roman: "Station evideyaanu?" },
    Parents: { phrase: "അമ്മയും അച്ഛനും", roman: "Ammayum achanum" },
    "Older sister": { phrase: "ചേച്ചി", roman: "Chechi" },
    "Older brother": { phrase: "ചേട്ടൻ", roman: "Chettan" },
    Thanks: { phrase: "നന്ദി", roman: "Nandi" },
    Apologies: { phrase: "ക്ഷമിക്കണം", roman: "Kshamikkanam" },
  },
};
