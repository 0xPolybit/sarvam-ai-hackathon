import type { LanguageCode } from "./languages.ts";

type Recipe = {
  id: string;
  name: string;
  servings: number;
  minutes: number;
  context: string;
  alt: string;
  source: string;
  ingredients: string[];
  steps: string[];
};

export const recipes: Record<LanguageCode, Recipe> = {
  kn: {
    "id": "dosa",
    "name": "Masala dosa",
    "servings": 4,
    "minutes": 35,
    "context": "A crisp rice-and-lentil crepe filled with spiced potatoes, part of Bengaluru’s tiffin tradition.",
    "alt": "Golden masala dosa with potato filling, sambar and coconut chutney.",
    "source": "https://www.indianhealthyrecipes.com/masala-dosa-recipe/",
    "ingredients": [
      "2 cups ready-to-use dosa batter",
      "300 g potatoes, cubed",
      "1 small onion, sliced",
      "1 tbsp oil, plus more for the pan",
      "½ tsp mustard seeds, ¼ tsp turmeric, 6 curry leaves",
      "1 green chilli and salt to taste"
    ],
    "steps": [
      "Boil the potatoes until tender, drain and roughly mash.",
      "Heat the oil and let the mustard seeds pop. Add curry leaves, onion and chilli. Soften the onion, then stir in turmeric, salt and potato.",
      "Spread a ladle of batter thinly on a hot lightly oiled pan. Cook until the underside is golden, add the filling and fold. Repeat with the remaining batter."
    ]
  },
  hi: {
    "id": "chole",
    "name": "Chole bhature",
    "servings": 4,
    "minutes": 60,
    "context": "Spiced chickpeas and puffy fried bread make a classic Delhi breakfast or lunch with Punjabi roots.",
    "alt": "Puffed bhature with chickpea curry and sliced red onion.",
    "source": "https://www.indianhealthyrecipes.com/bhatura/",
    "ingredients": [
      "2 cups cooked chickpeas",
      "1 onion and 2 tomatoes, chopped",
      "2 tsp chole masala, 1 tsp grated ginger, salt",
      "1½ cups all-purpose flour, ¼ cup plain yogurt",
      "½ tsp baking powder, water as needed, oil for frying"
    ],
    "steps": [
      "Fry the onion and ginger in a little oil. Add tomatoes, chole masala and salt. Add chickpeas and ½ cup water, then simmer for about 15 minutes.",
      "Mix flour, yogurt, baking powder and a pinch of salt. Add water gradually to form a soft dough. Knead and rest covered for 20 minutes.",
      "Divide into 8 balls and roll into thin ovals. Fry one at a time in hot oil until puffed and golden. Drain and serve with the chickpeas."
    ]
  },
  bn: {
    "id": "shorshe",
    "name": "Shorshe maach",
    "servings": 2,
    "minutes": 30,
    "context": "This Bengali fish curry gets its bite from mustard paste and green chilli. Serve it with steamed rice.",
    "alt": "Fish steaks in yellow mustard sauce beside steamed rice.",
    "source": "https://indianexpress.com/article/lifestyle/food-wine/video-shorshe-maach-recipe-durga-puja-home-5406129/lite/",
    "ingredients": [
      "300 g fish steaks or firm fish fillets",
      "2 tbsp yellow mustard seeds",
      "2 green chillies",
      "½ tsp turmeric, ¼ tsp nigella seeds, salt",
      "1 tbsp neutral cooking oil or food-grade mustard oil"
    ],
    "steps": [
      "Soak the mustard seeds for 15 minutes, then blend with one chilli, a pinch of salt and enough water to make a smooth paste.",
      "Rub the fish with salt and half the turmeric. Heat the oil, add the nigella and remaining chilli, then stir in the paste, remaining turmeric and ½ cup water.",
      "Simmer briefly, slide in the fish and cook gently until the thickest part reaches 63°C (145°F). Serve with rice."
    ]
  },
  mr: {
    "id": "vada",
    "name": "Vada pav",
    "servings": 4,
    "minutes": 40,
    "context": "Mumbai’s grab-and-go snack pairs a crisp potato fritter with a soft pav and dry garlic chutney.",
    "alt": "Potato fritter in a soft pav bun with dry garlic chutney and a green chilli.",
    "source": "https://www.indianhealthyrecipes.com/vada-pav-recipe/",
    "ingredients": [
      "4 pav buns and 4 tsp dry garlic chutney",
      "350 g boiled potatoes, mashed",
      "½ cup besan (gram flour)",
      "½ tsp mustard seeds, ¼ tsp turmeric, 6 curry leaves",
      "1 green chilli, 1 garlic clove, salt and oil for frying"
    ],
    "steps": [
      "Heat a little oil and add mustard seeds, curry leaves, chopped chilli and crushed garlic. Stir into the potatoes with turmeric and salt, then shape into four patties.",
      "Whisk besan with salt and enough water to make a batter thick enough to coat the patties. Dip each one and fry in hot oil until crisp and golden.",
      "Split each pav, sprinkle in the chutney and tuck in a hot fritter."
    ]
  },
  te: {
    "id": "biryani",
    "name": "Hyderabadi chicken dum biryani",
    "servings": 4,
    "minutes": 75,
    "context": "This home-style pakki biryani cooks the chicken first, then finishes it with layers of fragrant rice in a tightly covered pot.",
    "alt": "Basmati rice with chicken, saffron and fried onions in a handi.",
    "source": "https://www.indianhealthyrecipes.com/chicken-dum-biryani/",
    "ingredients": [
      "500 g boneless chicken thighs, diced",
      "1½ cups basmati rice",
      "½ cup plain yogurt, 1 tbsp ginger-garlic paste",
      "2 tsp biryani masala, 1 tsp salt or to taste",
      "1 large onion, thinly sliced, and 2 tbsp oil",
      "¼ cup chopped mint, 1 tbsp ghee, saffron steeped in 2 tbsp warm milk"
    ],
    "steps": [
      "Mix chicken with yogurt, ginger-garlic paste, biryani masala and salt. Rest in the fridge for 20 minutes.",
      "Brown the onion in oil and set half aside. Add chicken and its marinade to the pan and simmer until the chicken reaches 74°C (165°F). Meanwhile, boil the rice until nearly tender and drain.",
      "Layer the rice over the chicken in a heavy pot. Add mint, reserved onion, ghee and saffron milk. Cover tightly, steam on low for 15 minutes and rest off the heat for 10 minutes."
    ]
  },
  ta: {
    "id": "pongal",
    "name": "Ven pongal",
    "servings": 3,
    "minutes": 35,
    "context": "This savoury Tamil rice-and-lentil dish is a breakfast staple. Black pepper, cumin and ghee give it its familiar aroma.",
    "alt": "Soft rice and moong dal with cashews, curry leaves and black pepper.",
    "source": "https://www.indianhealthyrecipes.com/pongal-recipe-venn-pongal/",
    "ingredients": [
      "½ cup short-grain rice and ⅓ cup split yellow moong dal",
      "3 cups water, plus more as needed",
      "2 tbsp ghee, 10 cashews",
      "1 tsp cumin, ½ tsp crushed black pepper",
      "1 tsp grated ginger, 8 curry leaves and salt"
    ],
    "steps": [
      "Rinse the rice and dal. Simmer with water and salt until both are soft, about 25 minutes. Stir and add hot water if needed for a porridge-like texture.",
      "Toast the cashews in ghee until golden. Add cumin, pepper, ginger and curry leaves, and cook briefly until fragrant.",
      "Fold the tempering through the rice and serve warm with coconut chutney or sambar."
    ]
  },
  gu: {
    "id": "dhokla",
    "name": "Khaman",
    "servings": 4,
    "minutes": 35,
    "context": "These soft Gujarati besan cakes are steamed and finished with a sweet-tangy mustard tempering.",
    "alt": "Yellow steamed khaman squares dotted with mustard seeds, herbs and curry leaves.",
    "source": "https://www.vegrecipesofindia.com/khaman-dhokla-microwave-recipe/",
    "ingredients": [
      "1 cup besan, ¾ cup water",
      "1 tbsp lemon juice, 1 tsp sugar, ½ tsp salt",
      "1 tsp plain fruit salt (Eno), a pinch of turmeric",
      "1 tbsp oil, ½ tsp mustard seeds, 6 curry leaves",
      "¼ cup water, 1 tsp sugar and coriander for topping"
    ],
    "steps": [
      "Preheat a steamer and grease a shallow tin. Whisk the besan with water, lemon juice, sugar, salt and turmeric until smooth.",
      "Stir in the fruit salt at the last moment, pour immediately into the tin and steam for 15–20 minutes, until a skewer comes out clean.",
      "Fry the mustard seeds and curry leaves in oil. Take off the heat, carefully add the topping water and sugar, then spoon over the cut cakes and finish with coriander."
    ]
  },
  ur: {
    "id": "tehri",
    "name": "Awadhi vegetable tehri",
    "servings": 3,
    "minutes": 45,
    "context": "A fragrant yellow rice dish with potatoes and seasonal vegetables, associated with home cooking in Lucknow and across Uttar Pradesh.",
    "alt": "Turmeric-yellow rice with potatoes, peas and cauliflower.",
    "source": "https://www.vegrecipesofindia.com/vegetable-tahiri-recipe-tehri-recipe/",
    "ingredients": [
      "1 cup basmati rice",
      "1 small potato, diced, 1 cup cauliflower florets, ⅓ cup peas",
      "1 onion, thinly sliced",
      "1 tbsp ghee, 1 tsp cumin, 1 bay leaf",
      "½ tsp turmeric, ½ tsp garam masala, salt",
      "1¾ cups water"
    ],
    "steps": [
      "Rinse and drain the rice. Heat ghee in a heavy pan and bloom the cumin and bay leaf. Fry the onion until lightly golden.",
      "Stir in potatoes, cauliflower, peas, turmeric, garam masala and salt. Add the rice and water.",
      "Bring to a boil, cover and simmer gently until the water is absorbed and the rice is tender. Rest covered for 10 minutes before fluffing."
    ]
  },
  or: {
    "id": "dalma",
    "name": "Dalma",
    "servings": 3,
    "minutes": 40,
    "context": "Odia dalma combines lentils and vegetables in one pot, often served with rice as part of a home meal.",
    "alt": "A bowl of yellow lentils with pumpkin and raw banana, served with rice.",
    "source": "https://www.archanaskitchen.com/recipe/oriya-special-dalma-recipe-lentils-cooked-with-vegetables-raw-papaya",
    "ingredients": [
      "¾ cup toor dal",
      "1 cup cubed pumpkin and 1 small peeled raw banana, diced",
      "3 cups water, ½ tsp turmeric, salt",
      "1 tbsp ghee, 1 tsp cumin, 1 dried red chilli",
      "½ tsp roasted ground cumin for serving"
    ],
    "steps": [
      "Rinse the lentils. Simmer with water and turmeric until they are nearly tender, adding hot water if the pot dries out.",
      "Add pumpkin, raw banana and salt. Cook gently until the vegetables and lentils are tender.",
      "Heat ghee separately. Sizzle the cumin and dried chilli, stir into the dal and finish with roasted cumin. Serve with rice."
    ]
  },
  ml: {
    "id": "appam",
    "name": "Appam with vegetable stew",
    "servings": 4,
    "minutes": 40,
    "context": "Lacy rice pancakes and a mild coconut-milk stew are a Kerala breakfast pairing. This version starts with ready-to-use batter.",
    "alt": "Lacy white appam beside creamy coconut vegetable stew.",
    "source": "https://www.saffrontrail.com/kerala-vegetable-stew-ishtew-and-aapam-recipe/",
    "ingredients": [
      "2 cups ready-to-use fermented appam batter",
      "1 potato, 1 carrot and ½ cup peas",
      "1 small onion, 1 tsp sliced ginger, 1 slit green chilli",
      "1 tbsp coconut oil, 6 curry leaves, 2 green cardamom pods",
      "1 cup unsweetened coconut milk, ½ cup water and salt"
    ],
    "steps": [
      "Warm the coconut oil. Soften the sliced onion, ginger and chilli with curry leaves and cardamom. Add diced vegetables, water and salt, and simmer until tender.",
      "Stir in coconut milk and warm gently without a hard boil.",
      "Pour a small ladle of batter into a hot appam pan and swirl to coat the sides. Cover until the centre sets and the edges crisp. Repeat and serve with stew."
    ]
  },
};
