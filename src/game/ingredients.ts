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
    name: "Pfeffer",
    since: "Antike",
    note: "Indienhandel über Arabien und Venedig",
  },
  {
    name: "Zimt, Nelke, Muskat",
    since: "Mittelalter",
    note: "Gewürzhandel, teuer und in kleinen Mengen",
  },
  {
    name: "Zucker",
    since: "ab ca. 1650 in Massen",
    note: "karibische Plantagen machen ihn billig",
  },
  {
    name: "Mais",
    since: "ab ca. 1520",
    note: "aus Mexiko über Spanien nach Europa",
  },
  {
    name: "Chili und Paprika",
    since: "ab ca. 1520",
    note: "in Ungarn erst im 17. Jahrhundert",
  },
  {
    name: "Truthahn",
    since: "ab ca. 1520",
    note: "aus Mexiko, in England schnell beliebt",
  },
  {
    name: "Vanille",
    since: "ab ca. 1520",
    note: "aus Mexiko, lange nur in der Schokolade",
  },
  {
    name: "Kakaobohne",
    since: "ab 1528",
    note: "Trinkschokolade in England ab den 1650ern",
  },
  {
    name: "Tomate",
    since: "ab ca. 1550",
    note: "in England erst um 1750 als Essen akzeptiert",
  },
  {
    name: "Kartoffel",
    since: "ab ca. 1570",
    note: "Grundnahrung erst im späten 18. Jahrhundert",
  },
  { name: "Kaffee", since: "ab ca. 1600", note: "Kaffeehäuser ab 1650" },
  {
    name: "Tee",
    since: "ab ca. 1610",
    note: "über die Niederländer, erst Luxusware",
  },
  {
    name: "Natron",
    since: "ab ca. 1800",
    note: "industriell hergestelltes Backtriebmittel",
  },
  {
    name: "Konservendose",
    since: "ab ca. 1810",
    note: "Napoleons Heeresverpflegung, in Haushalten ab 1860",
  },
  {
    name: "Backpulver",
    since: "ab ca. 1850",
    note: "Dosenware, in jedem Laden ab den 1880ern",
  },
  {
    name: "Kondensmilch",
    since: "1856",
    note: "Gail Borden, für die Armee und die Stadt",
  },
  {
    name: "Margarine",
    since: "1869",
    note: "Ersatz für Butter, zuerst für die Marine",
  },
  {
    name: "Weißmehl in Massen",
    since: "ab ca. 1870",
    note: "industrielle Müllerei mit Walzenstühlen",
  },
  {
    name: "Hefewürfel",
    since: "ab ca. 1870",
    note: "gepresste Hefe statt Sauerteig oder Bierhefe",
  },
  {
    name: "Kühlschrank im Haushalt",
    since: "ab ca. 1920",
    note: "vorher Eisschrank und Speisekammer",
  },
];
