import { cities, type LanguageCode } from "./languages.ts";

export const cultureInterests = ["sights", "buildings", "food"] as const;
export type CultureInterest = (typeof cultureInterests)[number];

export type CulturePlace = {
  id: string;
  interest: CultureInterest;
  name: string;
  area: string;
  expect: string;
  source: string;
};

export const culturePlaces: Record<LanguageCode, CulturePlace[]> = {
  kn: [
    {
      id: "lalbagh",
      interest: "sights",
      name: "Lalbagh Botanical Garden",
      area: "Mavalli",
      expect: "Start at the Glass House, then head toward the lake. The flower shows around Republic Day and Independence Day are part of Bengaluru’s public garden culture.",
      source: "https://www.incredibleindia.gov.in/en/karnataka/bengaluru/lalbagh",
    },
    {
      id: "bengaluru-palace",
      interest: "buildings",
      name: "Bangalore Palace",
      area: "Vasanth Nagar",
      expect: "Look for carved woodwork and how the palace combines European and Indian design. The rooms give a glimpse of Mysore royal life.",
      source: "https://bengaluruurban.nic.in/en/tourist-place/bangalore-palace/",
    },
    {
      id: "mtr",
      interest: "food",
      name: "Mavalli Tiffin Rooms",
      area: "14 Lalbagh Road",
      expect: "Try a masala dosa at the original MTR. In Bengaluru, tiffin often means a light meal or snack, including dishes such as idli and dosa.",
      source: "https://karnatakatourism.org/en/experiences/mtr/",
    },
  ],
  hi: [
    {
      id: "red-fort",
      interest: "sights",
      name: "Red Fort",
      area: "Chandni Chowk",
      expect: "Look beyond the red sandstone walls to the Mughal palace complex. The fort is also where India’s Independence Day flag ceremony takes place.",
      source: "https://www.delhitourism.gov.in/heritage/world_heritage_monuments.html",
    },
    {
      id: "humayun-tomb",
      interest: "buildings",
      name: "Humayun’s Tomb",
      area: "Nizamuddin East",
      expect: "Walk the garden paths and look at how they frame the tomb. Local craft and Persian garden design come together in this Mughal complex.",
      source: "https://www.incredibleindia.gov.in/en/delhi/delhi/humayuns-tomb",
    },
    {
      id: "dilli-haat",
      interest: "food",
      name: "Dilli Haat INA",
      area: "INA Market",
      expect: "Browse craft stalls, then choose a regional food stall. You can try dishes from several parts of India in the same market.",
      source: "https://www.delhitourism.gov.in/tourist_place/dilli_haat_INA.html",
    },
  ],
  bn: [
    {
      id: "victoria",
      interest: "sights",
      name: "Victoria Memorial Hall",
      area: "Maidan",
      expect: "Walk through the gardens and leave time for the galleries to see how the white marble monument fits into Kolkata’s colonial history.",
      source: "https://wbtourism.gov.in/assets/pdf/brochure/PackageTourBooklet.pdf#page=45",
    },
    {
      id: "indian-museum",
      interest: "buildings",
      name: "Indian Museum",
      area: "Jawaharlal Nehru Road",
      expect: "Pick a few galleries to explore slowly. The collection brings together art, archaeology and natural history in one of India’s oldest museums.",
      source: "https://wbtourism.gov.in/assets/pdf/brochure/PackageTourBooklet.pdf#page=45",
    },
    {
      id: "flurys",
      interest: "food",
      name: "Flurys",
      area: "18A Park Street",
      expect: "Have tea and a pastry at the original Park Street tearoom. The Swiss-founded bakery is a window into Kolkata’s long-standing café culture.",
      source: "https://www.flurys.com/pages/our-legacy",
    },
  ],
  mr: [
    {
      id: "gateway",
      interest: "sights",
      name: "Gateway of India",
      area: "Apollo Bunder",
      expect: "Walk down to the harbour and view the arch from the waterfront. Its position is a reminder of how visitors once arrived in Mumbai by sea.",
      source: "https://mumbaicity.gov.in/en/tourist-place/gateway-of-india/",
    },
    {
      id: "csmt",
      interest: "buildings",
      name: "Chhatrapati Shivaji Maharaj Terminus",
      area: "Fort",
      expect: "Look up at the stone carvings on this working railway station. The building pairs Victorian Gothic forms with Indian craftsmanship.",
      source: "https://whc.unesco.org/en/list/945/",
    },
    {
      id: "britannia",
      interest: "food",
      name: "Britannia & Co.",
      area: "Ballard Estate",
      expect: "Look for the berry pulao, a rice dish topped with tart berries. The menu offers a taste of the Indian and Persian influences in Mumbai’s Parsi cooking.",
      source: "https://www.cntraveler.com/restaurants/mumbai/britannia-and-co",
    },
  ],
  te: [
    {
      id: "charminar",
      interest: "sights",
      name: "Charminar",
      area: "Old City",
      expect: "Watch how the streets converge at the four-minaret landmark. Nearby Laad Bazaar is a good place to look for lacquer bangles.",
      source: "https://www.incredibleindia.gov.in/en/telangana/hyderabad/charminar",
    },
    {
      id: "golconda",
      interest: "buildings",
      name: "Golconda Fort",
      area: "Ibrahim Bagh",
      expect: "Start near the entrance dome and ask about the fort’s acoustics. The route uphill takes you through layered fortifications and halls.",
      source: "https://tourism.telangana.gov.in/attractions/golconda-fort",
    },
    {
      id: "paradise",
      interest: "food",
      name: "Paradise Restaurant",
      area: "Paradise Circle, Secunderabad",
      expect: "Try Hyderabadi biryani at the Secunderabad branch. The site also has a café and bakery, so you can stop for a snack as well as a meal.",
      source: "https://www.paradisefoodcourt.in/restaurants-in-hyderabad.html",
    },
  ],
  ta: [
    {
      id: "marina",
      interest: "sights",
      name: "Marina Beach",
      area: "Triplicane waterfront",
      expect: "Go for the promenade and look for evening food and craft stalls. The beach is an everyday gathering place for Chennai residents.",
      source: "https://chennai.nic.in/tourism/places-of-interest/",
    },
    {
      id: "st-george",
      interest: "buildings",
      name: "Fort St. George",
      area: "Rajaji Salai",
      expect: "Look for the museum and historic buildings around the fort. Part of the complex still houses government offices, so follow visitor signs.",
      source: "https://chennai.nic.in/tourism/places-of-interest/",
    },
    {
      id: "ratna",
      interest: "food",
      name: "Ratna Cafe",
      area: "Triplicane High Road",
      expect: "Try idli with sambar and a cup of filter coffee. A quick tiffin breakfast is part of the neighbourhood’s daily rhythm.",
      source: "https://www.district.in/dining/chennai/ratna-cafe-triplicane",
    },
  ],
  gu: [
    {
      id: "sabarmati",
      interest: "sights",
      name: "Sabarmati Ashram",
      area: "Ashram Road",
      expect: "Walk the riverfront grounds and visit the exhibits about Gandhi and the independence movement. Allow time for a quiet look at the displays.",
      source: "https://www.gujarattourism.com/content/dam/gujrattourism/images/ebroucher/HeritageofAhmedabad.pdf#page=6",
    },
    {
      id: "adalaj",
      interest: "buildings",
      name: "Adalaj Stepwell",
      area: "Adalaj, Gandhinagar district",
      expect: "Follow the steps toward the well and look at the carvings on successive levels. Stepwells served as water sources and resting places for travellers.",
      source: "https://gandhinagar.nic.in/places-of-interest/",
    },
    {
      id: "agashiye",
      interest: "food",
      name: "Agashiye",
      area: "The House of MG, Lal Darwaja",
      expect: "Order a Gujarati thali to sample several dishes in one sitting. The menu varies, and the restaurant is housed in a restored haveli.",
      source: "https://houseofmg.com/eat/agashiye/",
    },
  ],
  ur: [
    {
      id: "rumi",
      interest: "sights",
      name: "Rumi Darwaza",
      area: "Hussainabad",
      expect: "View the gateway from the street and look for floral details in the brickwork. It is a useful starting point for spotting Nawabi architecture nearby.",
      source: "https://lucknow.nic.in/tourist-place/rumigate/",
    },
    {
      id: "imambara",
      interest: "buildings",
      name: "Bara Imambara",
      area: "Hussainabad",
      expect: "The complex includes a large hall and a stepwell. It is also a religious site, so follow signs and any instructions from attendants.",
      source: "https://www.nma.gov.in/showfile.php?lang=1&level=1&lid=1425&ls_id=1163&nma_type=0#page=8",
    },
    {
      id: "tunday",
      interest: "food",
      name: "Tunday Kababi",
      area: "Mohan Market, Aminabad",
      expect: "Try the soft, spiced galouti kebab with bread. This Aminabad stop gives you a taste of the kebab traditions of Awadhi cooking.",
      source: "https://www.tundaykababi.com/contact-us",
    },
  ],
  or: [
    {
      id: "caves",
      interest: "sights",
      name: "Udayagiri and Khandagiri Caves",
      area: "Khandagiri",
      expect: "Look for carved façades and inscriptions in the Jain caves. The two hills have different groups of caves and involve some uphill walking.",
      source: "https://odishatourism.gov.in/en/places/udayagiri-khandagiri-caves",
    },
    {
      id: "mukteswar",
      interest: "buildings",
      name: "Mukteswar Temple",
      area: "Old Town",
      expect: "Look for the carved arch and stone details. This is a temple visit, so follow posted guidance about footwear and where visitors may enter.",
      source: "https://odishatourism.gov.in/en/destinations/bhubaneswar",
    },
    {
      id: "dalma",
      interest: "food",
      name: "Dalma Restaurant",
      area: "Bhubaneswar",
      expect: "Ask what is on the Odia menu, such as dalma, a lentil-and-vegetable dish, or pakhala, rice served in water.",
      source: "https://dalma.restaurant/",
    },
  ],
  ml: [
    {
      id: "fort-kochi",
      interest: "sights",
      name: "Chinese Fishing Nets",
      area: "Vasco da Gama Square, Fort Kochi",
      expect: "Watch for the shore-operated fishing nets as you walk the waterfront. Nearby streets reflect the neighbourhood’s long history as a trading port.",
      source: "https://www.keralatourism.org/destination/fort-kochi/422/",
    },
    {
      id: "mattancherry",
      interest: "buildings",
      name: "Mattancherry Palace",
      area: "Mattancherry",
      expect: "Look for Kerala murals and the central courtyard. The palace brings together local building traditions and elements of European design.",
      source: "https://www.keralatourism.org/destination/mattancherry-palace-kochi/178/",
    },
    {
      id: "kashi",
      interest: "food",
      name: "Kashi Art Cafe",
      area: "Burgher Street, Fort Kochi",
      expect: "Stop for coffee and look at the art on display. The restored building offers a glimpse of how contemporary art is part of Fort Kochi’s café scene.",
      source: "https://findinkochi.com/kashi-art-cafe",
    },
  ],
};

export function placeQuery(target: LanguageCode, place: CulturePlace) {
  return [...new Set([place.name, place.area, cities[target].city]), "India"].join(", ");
}

export function cultureMapsUrl(target: LanguageCode, place: CulturePlace) {
  const params = new URLSearchParams({ api: "1", query: placeQuery(target, place) });
  return `https://www.google.com/maps/search/?${params}`;
}
