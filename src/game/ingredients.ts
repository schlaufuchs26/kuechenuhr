export interface IngredientEntry {
  name: string;
  since: string;
  note: string;
}

/**
 * The open reference card behind the non-specialist route: when an ingredient
 * reached European kitchens. Dates are "about" dates from food history; the
 * game only needs them to rule centuries out, not to date a dish exactly.
 */
export const INGREDIENT_TIMELINE: IngredientEntry[] = [
  {
    name: "Pepper",
    since: "antiquity",
    note: "trade from India through Arabia and Venice",
  },
  {
    name: "Cinnamon, clove, nutmeg",
    since: "Middle Ages",
    note: "spice trade, expensive and in small amounts",
  },
  {
    name: "Sugar",
    since: "from about 1650 in bulk",
    note: "Caribbean plantations make it cheap",
  },
  {
    name: "Maize",
    since: "from about 1520",
    note: "from Mexico via Spain to Europe",
  },
  {
    name: "Chilli and paprika",
    since: "from about 1520",
    note: "in Hungary only in the seventeenth century",
  },
  {
    name: "Turkey",
    since: "from about 1520",
    note: "from Mexico, soon popular in England",
  },
  {
    name: "Vanilla",
    since: "from about 1520",
    note: "from Mexico, long only in chocolate",
  },
  {
    name: "Cacao bean",
    since: "from 1528",
    note: "drinking chocolate in England from the 1650s",
  },
  {
    name: "Tomato",
    since: "from about 1550",
    note: "accepted as food in England only around 1750",
  },
  {
    name: "Potato",
    since: "from about 1570",
    note: "a staple only in the late eighteenth century",
  },
  {
    name: "Coffee",
    since: "from about 1600",
    note: "coffee houses from 1650",
  },
  {
    name: "Tea",
    since: "from about 1610",
    note: "via the Dutch, a luxury at first",
  },
  {
    name: "Baking soda",
    since: "from about 1800",
    note: "an industrially made raising agent",
  },
  {
    name: "Tin can",
    since: "from about 1810",
    note: "Napoleon's army food, in households from 1860",
  },
  {
    name: "Baking powder",
    since: "from about 1850",
    note: "tinned, in every shop from the 1880s",
  },
  {
    name: "Condensed milk",
    since: "1856",
    note: "Gail Borden, for the army and the city",
  },
  {
    name: "Margarine",
    since: "1869",
    note: "a substitute for butter, first for the navy",
  },
  {
    name: "White flour in bulk",
    since: "from about 1870",
    note: "industrial milling with roller mills",
  },
  {
    name: "Compressed yeast",
    since: "from about 1870",
    note: "pressed yeast instead of sourdough or brewer's yeast",
  },
  {
    name: "Domestic refrigerator",
    since: "from about 1920",
    note: "before that, icebox and larder",
  },
];
