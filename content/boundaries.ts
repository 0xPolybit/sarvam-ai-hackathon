import type { LanguageCode } from "./languages.ts";
import type { AppLanguage } from "./ui.ts";

type Line = [string, string];
type Phrases = [Line, Line, Line, Line];
const lines: Record<LanguageCode, Phrases> = {
  hi: [["नहीं, मुझे यह नहीं चाहिए।", "Nahin, mujhe yeh nahin chahiye."], ["मेरी दिलचस्पी नहीं है।", "Meri dilchaspi nahin hai."], ["मुझे अकेला छोड़ दीजिए।", "Mujhe akela chhod dijiye."], ["मुझे मत छूइए।", "Mujhe mat chhuiye."]],
  bn: [["না, আমি এটা চাই না।", "Na, ami eta chai na."], ["আমি আগ্রহী নই।", "Ami agrohi noi."], ["আমাকে একা থাকতে দিন।", "Amake eka thakte din."], ["আমাকে ছোঁবেন না।", "Amake chhoben na."]],
  mr: [["नको, मला हे नको आहे.", "Nako, mala he nako aahe."], ["मला रस नाही.", "Mala ras nahi."], ["मला एकटं सोडा.", "Mala ekta soda."], ["मला स्पर्श करू नका.", "Mala sparsh karu naka."]],
  te: [["లేదు, నాకు ఇది వద్దు.", "Ledu, naaku idi vaddu."], ["నాకు ఆసక్తి లేదు.", "Naaku aasakti ledu."], ["నన్ను ఒంటరిగా వదిలేయండి.", "Nannu ontarigaa vadileyandi."], ["నన్ను తాకకండి.", "Nannu taakakandi."]],
  ta: [["இல்லை, எனக்கு இது வேண்டாம்.", "Illai, enakku idhu vendaam."], ["எனக்கு விருப்பம் இல்லை.", "Enakku viruppam illai."], ["என்னைத் தனியாக விடுங்கள்.", "Ennaith thaniyaaga vidungal."], ["என்னைத் தொடாதீர்கள்.", "Ennaith thodaadheergal."]],
  gu: [["ના, મારે આ નથી જોઈતું.", "Na, mare aa nathi joitu."], ["મને રસ નથી.", "Mane ras nathi."], ["મને એકલા રહેવા દો.", "Mane ekla raheva do."], ["મને અડશો નહીં.", "Mane adasho nahi."]],
  ur: [["نہیں، مجھے یہ نہیں چاہیے۔", "Nahin, mujhe yeh nahin chahiye."], ["مجھے دلچسپی نہیں ہے۔", "Mujhe dilchaspi nahin hai."], ["مجھے اکیلا چھوڑ دیں۔", "Mujhe akela chhor dein."], ["مجھے مت چھوئیں۔", "Mujhe mat chhuen."]],
  kn: [["ಇಲ್ಲ, ನನಗೆ ಇದು ಬೇಡ.", "Illa, nanage idu beda."], ["ನನಗೆ ಆಸಕ್ತಿ ಇಲ್ಲ.", "Nanage aasakti illa."], ["ದಯವಿಟ್ಟು ನನ್ನನ್ನು ಒಂಟಿಯಾಗಿ ಬಿಡಿ.", "Dayavittu nannannu ontiyaagi bidi."], ["ನನ್ನನ್ನು ಮುಟ್ಟಬೇಡಿ.", "Nannannu muttabedi."]],
  or: [["ନା, ମୋର ଏହା ଦରକାର ନାହିଁ।", "Na, mora eha darakara nahin."], ["ମୋର ଆଗ୍ରହ ନାହିଁ।", "Mora agraha nahin."], ["ମୋତେ ଏକୁଟିଆ ଛାଡ଼ିଦିଅନ୍ତୁ।", "Mote ekutia chhadidiantu."], ["ମୋତେ ଛୁଅନ୍ତୁ ନାହିଁ।", "Mote chhuantu nahin."]],
  ml: [["വേണ്ട, എനിക്ക് ഇത് വേണ്ട.", "Venda, enikku ithu venda."], ["എനിക്ക് താൽപര്യമില്ല.", "Enikku thaalparyamilla."], ["എന്നെ തനിച്ച് വിടൂ.", "Enne thanichu vidu."], ["എന്നെ തൊടരുത്.", "Enne thodaruthu."]],
};

const meanings = ["No, I don’t want it.", "I’m not interested.", "Please leave me alone.", "Don’t touch me."];

export function boundaries(target: LanguageCode, language: AppLanguage) {
  return lines[target].map(([native, roman], index) => ({
    native, roman, bridge: "",
    meaning: language === "en" ? meanings[index] : lines[language][index][0],
  }));
}
