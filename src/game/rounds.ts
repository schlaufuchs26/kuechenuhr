import type { RecipeRound } from "./types";

/**
 * Eight recipes, each quoted from a public-domain edition that is linked in the
 * reveal. `decade` is the decade the recipe was first printed in, `year` the
 * edition the quote comes from; the undated Tudor print gets "um 1550".
 */
export const ROUNDS: RecipeRound[] = [
  {
    id: "prunes",
    dish: "Pflaumentorte",
    decade: 1550,
    year: 1550,
    yearLabel: "um 1550",
    source:
      "A Proper Newe Booke of Cokerye, undatiert (um 1545–1570), Nachdruck 1913 hg. von Catherine Frances Frere",
    sourceUrl: "https://archive.org/details/b21530191",
    ingredients: [
      "Pflaumen, getrocknet",
      "Ein Schuss Rotwein",
      "Manchet (feines Weißbrot)",
      "4 Eigelb",
      "Zucker",
    ],
    quote:
      "Take prunes and set them upon a chafer wyth a little red wyne and putte therto a manshet and let them boyle together, then drawe them thorowe a streyner with the yolkes of foure egges and season it up wyth suger and so bake it.",
    why: "Kein einziger Bestandteil stammt aus Amerika, und Zucker ist noch eine Zutat aus dem Gewürzhandel, nicht aus dem Sack: das ist englische Küche vor dem Zuckerstrom aus der Karibik. Der Druck selbst trägt kein Datum; der Herausgeber von 1913 datiert ihn vor 1575, die Forschung um 1545.",
    learn:
      "Pflaumen kamen über Frankreich (prune) auf den englischen Tisch, Zucker war im 16. Jahrhundert ein Statussymbol, und ein 'manshet' war das feinste Brot, das eine Bäckerei hatte.",
    hints: [
      {
        kind: "zutaten",
        text: "Keine Zutat stammt aus Amerika: Tomate, Kartoffel, Vanille und Schokolade fehlen vollständig. Die Kolumbianische Tauschbörse hat die englische Küche noch nicht erreicht.",
      },
      {
        kind: "technik",
        text: "Gebacken wird in einem gemauerten Ofen ohne Thermometer; 'and so bake it' ist die ganze Anweisung. Temperaturen gibt es in diesem Buch nicht.",
      },
      {
        kind: "text",
        text: "'wyth', 'putte', 'streyner', 'suger': Tudor-Schreibung, ein Jahrhundert vor der Vereinheitlichung der englischen Rechtschreibung.",
      },
    ],
  },
  {
    id: "posset",
    dish: "Sack-Posset",
    decade: 1660,
    year: 1669,
    yearLabel: "1669",
    source:
      "Sir Kenelm Digby, The Closet of the Eminently Learned Sir Kenelme Digbie Kt. Opened (1669)",
    sourceUrl: "https://archive.org/details/theclosetofsirke16441gut",
    ingredients: [
      "2 Quart süße Sahne (ca. 2,3 l)",
      "9–10 Eigelb und 4 Eiweiß",
      "½ Pint Sack (Sherry)",
      "¾ Pfund Zucker (ca. 340 g)",
      "3–4 Muskatnüsse",
      "Zimtstangen",
      "Ambra (Ambergris)",
    ],
    quote:
      "Boil two wine-quarts of Sweet-cream in a Possnet; ... beat the yolks of nine or ten fresh Eggs, and the whites of four with it ... let half a pint of Sack or White muscadin boil a very little ... with three quarters of a pound of Sugar, and three or four quartered Nutmegs, and as many pretty big pieces of sticks of Cinnamon.",
    why: "Ein halbes Pfund Zucker auf zwei Liter Sahne: erst als karibischer Zucker Europa überschwemmt, wird Zucker so billig, dass man ihn löffelweise in Getränke rührt. 'Sack' ist Sherry, der im 17. Jahrhundert zum Modegetränk wird, und Ambra als Duftstoff verweist auf den Luxushandel.",
    learn:
      "Posset war das englische Nationalgetränk aus heißer Sahne mit Wein oder Ale; im 17. Jahrhundert trank man es aus einem eigenen Posset-Topf, und ein Rezept dafür gehörte in jedes Manuskript einer Hausfrau.",
    hints: [
      {
        kind: "zutaten",
        text: "Zucker in rauen Mengen: ein knappes halbes Kilo auf zwei Liter Sahne. Das ist erst möglich, als karibischer Zucker Europa überschwemmt – im späten 17. Jahrhundert.",
      },
      {
        kind: "technik",
        text: "Erhitzt wird auf einem 'chafing-dish of coals', einem Kohlenbecken am Tisch; einen Herd mit Platte gibt es nicht.",
      },
      {
        kind: "text",
        text: "'Sack' heißt Sherry, 'muscadin' ist ein süßer Muskatwein. Diese Weinnamen kommen im 17. Jahrhundert in Mode.",
      },
    ],
  },
  {
    id: "currey",
    dish: "Curry auf indische Art",
    decade: 1740,
    year: 1747,
    yearLabel: "1747",
    source:
      "Hannah Glasse, The Art of Cookery Made Plain and Easy (Erstdruck 1747; hier die Ausgabe 1748)",
    sourceUrl:
      "https://archive.org/details/bim_eighteenth-century_the-art-of-cookery-made_glasse-hannah_1748",
    ingredients: [
      "2 Hühner oder Kaninchen",
      "3–4 kleine Zwiebeln",
      "30 Pfefferkörner",
      "1 großer Löffel Reis",
      "Koriandersamen, geröstet",
      "Salz",
      "1 Pint Wasser",
      "Frische Butter",
    ],
    quote:
      "TAKE two Fowls or Rabbits, cut them into small Pieces, and three or four small Onions ... thirty Pepper Corns, and a large Spoonful of Rice, brown some Coriander Seeds over the Fire in a clean Shovel, and beat them to Powder ... let them stew softly till the Meat is enough.",
    why: "Koriander, Pfeffer und Reis, aber kein Kurkuma und kein Chili: das englische 'currey' ist eine Nachahmung indischer Küche aus dem heimischen Gewürzschrank, ohne die gelbe Farbe späterer Rezepte. Es ist das erste gedruckte Curry-Rezept auf Englisch.",
    learn:
      "'Currey' ist die anglisierte Form des tamilischen 'kari'. Hannah Glasses Rezept von 1747 ist der erste bekannte englische Curry-Text – und er ist nicht gelb, weil Kurkuma erst später dazukam.",
    hints: [
      {
        kind: "zutaten",
        text: "Kein Chili, kein Kurkuma: die Schärfe kommt aus 30 Pfefferkörnern, die Würze aus geröstetem Koriander.",
      },
      {
        kind: "technik",
        text: "Gekocht wird in einem 'Sauce-pan' über offenem Feuer; gemessen wird in Löffeln und Händen, nicht in Gramm.",
      },
      {
        kind: "text",
        text: "Langes ſ in 'ſmall' und 'ſtew': englische Bücher drucken so bis um 1800.",
      },
    ],
  },
  {
    id: "pompkin",
    dish: "Pompkin (Kürbiskuchen)",
    decade: 1790,
    year: 1796,
    yearLabel: "1796",
    source: "Amelia Simmons, American Cookery (1796)",
    sourceUrl: "https://archive.org/details/americancookery12815gut",
    ingredients: [
      "1 Quart gestampfter Kürbis",
      "3 Pints Sahne",
      "9 geschlagene Eier",
      "Zucker",
      "Muskatblüte (Mace)",
      "Muskatnuss",
      "Ingwer",
      "Tortenteig; Variante 2 mit Melasse",
    ],
    quote:
      "No. 1. One quart stewed and strained, 3 pints cream, 9 beaten eggs, sugar, mace, nutmeg and ginger, laid into paste No. 7 or 3, and with a dough spur, cross and chequer it, and baked in dishes three quarters of an hour.",
    why: "Kürbis als Tortenfüllung, Melasse als Süßungsmittel und ein Teig, der mit dem Teigrädchen kreuzweise geritzt wird: das ist die Küche Neuenglands kurz nach der Unabhängigkeit. Kein Backpulver, keine Temperaturangabe – und ein Rezept, das in englischen Büchern fehlt.",
    learn:
      "Simmons' 'American Cookery' von 1796 gilt als erstes von einer Amerikanerin verfasstes Kochbuch. Sie bringt Mais, Kürbis und Melasse in die englischsprachige Küche – Zutaten, die in London niemand verwendete.",
    hints: [
      {
        kind: "zutaten",
        text: "Kürbis, Mais und Melasse sind Zutaten der amerikanischen Küche, die in englischen Kochbüchern nicht vorkommen.",
      },
      {
        kind: "technik",
        text: "Der Teig wird mit einem 'dough spur' (Teigrädchen) kreuzweise geritzt, gebacken wird nach Zeit – 'three quarters of an hour' –, nicht nach Grad.",
      },
      {
        kind: "text",
        text: "'receipt' heißt hier noch Rezept, und die Schreibweise ist die eines amerikanischen Drucks aus dem 18. Jahrhundert.",
      },
    ],
  },
  {
    id: "ochra",
    dish: "Okra-Suppe",
    decade: 1820,
    year: 1824,
    yearLabel: "1824",
    source: "Mary Randolph, The Virginia House-Wife (1824)",
    sourceUrl: "https://archive.org/details/thevirginiahouse12519gut",
    ingredients: [
      "2 doppelte Hände voll junger Okra",
      "2 gehackte Zwiebeln",
      "1 Gallone Wasser",
      "Lima-Bohnen",
      "3 Cimlins (junge Kürbisse)",
      "Huhn oder Kalbshaxe",
      "Räucherspeck",
      "6 Tomaten, enthäutet",
      "Butter und Mehl zum Binden",
      "Reis",
    ],
    quote:
      "Get two double handsful of young ochra, wash and slice it thin, add two onions chopped fine, put it into a gallon of water ... At 12 o'clock, put in a handful of Lima beans; at half-past one o'clock, add three young cimlins ... and six tomatos, with the skin taken off.",
    why: "Okra, Lima-Bohnen und Tomaten in einer Suppe, dazu Uhrzeiten statt Temperaturangaben: Tomaten sind in der englischsprachigen Küche erst um 1800 als Essen akzeptiert, und Okra verweist auf die Küche der Verschleppten aus Westafrika im Süden der USA.",
    learn:
      "Randolphs 'Virginia House-Wife' (1824) ist eines der einflussreichsten Kochbücher des amerikanischen Südens. Afrikanische Zutaten (Okra), indigene (Lima-Bohne, Kürbis) und englische Technik treffen darin aufeinander.",
    hints: [
      {
        kind: "zutaten",
        text: "Okra ist eine afrikanische Gemüsepflanze, die über die Karibik in den Süden der USA kam; Tomaten galten dort lange als verdächtig und wurden erst um 1800 gegessen.",
      },
      {
        kind: "technik",
        text: "Gekocht wird stundenlang im Tontopf oder Eisentopf über offenem Feuer; die Uhrzeit ersetzt das Thermometer.",
      },
      {
        kind: "text",
        text: "'ochra', 'cimlins', 'tomatos': amerikanische Schreibweisen und Wörter aus dem Süden der USA.",
      },
    ],
  },
  {
    id: "mock-turtle",
    dish: "Falsche Schildkrötensuppe",
    decade: 1860,
    year: 1861,
    yearLabel: "1861",
    source:
      "Isabella Beeton, The Book of Household Management (Erstausgabe 1861; hier die Ausgabe 1869)",
    sourceUrl: "https://archive.org/details/b21527805",
    ingredients: [
      "½ Kalbskopf",
      "½ Pfund Butter",
      "½ Pfund magerer Schinken",
      "Petersilie, Thymian, Majoran, Basilikum",
      "2 Zwiebeln, 2 Schalotten, Champignons",
      "Mehl",
      "1 Flasche Madeira oder Sherry",
      "Fleischklößchen (forcemeat)",
      "Cayennepfeffer, Salz, Muskat",
      "Saft von 1 Zitrone und 1 Sevilla-Orange",
      "3 Quart Kraftbrühe",
    ],
    quote:
      "Ingredients. — ½ a calf's head, ½ lb. of butter, ½ lb. of lean ham ... a few chopped mushrooms (when obtainable), 2 shallots ... 1 bottle of Madeira or sherry, force-meat balls, cayenne, salt and mace to taste, the juice of 1 lemon and 1 Seville orange ...",
    why: "Ein Kalbskopf spielt die Schildkröte: das Gericht ist die bürgerliche Nachahmung eines Luxusessens, für das echte Meeresschildkröten aus der Karibik importiert wurden. Madeira, forcemeat balls und Mengen für zwölf Personen sind viktorianische Haushaltsküche mit Dienerschaft.",
    learn:
      "Grüne Meeresschildkröte war im 18. und 19. Jahrhundert ein Statussymbol der englischen Oberschicht; 'Mock Turtle' ist die bürgerliche Nachahmung aus Kalbfleisch. Die Schildkröte in 'Alice in Wonderland' (1865) ist genau diese Suppe.",
    hints: [
      {
        kind: "zutaten",
        text: "Ein Kalbskopf spielt die Hauptrolle: das Gericht ahmt etwas nach, das nur noch Reiche aßen – eine echte Meeresschildkröte aus der Karibik.",
      },
      {
        kind: "technik",
        text: "Stundenlanges Kochen, durch ein 'tammy' (Haarsieb) gestrichen, Mengen für zwölf Personen: ein Haushalt mit Dienerschaft.",
      },
      {
        kind: "text",
        text: "'force-meat balls', 'when obtainable', Madeira: die Kochsprache der viktorianischen Bürgerküche.",
      },
    ],
  },
  {
    id: "biscuit",
    dish: "Backpulver-Brötchen",
    decade: 1890,
    year: 1896,
    yearLabel: "1896",
    source: "Fannie Merritt Farmer, The Boston Cooking-School Cook Book (1896)",
    sourceUrl: "https://archive.org/details/bwb_S0-CJG-167",
    ingredients: [
      "2 Tassen Mehl",
      "4 Teelöffel Backpulver",
      "1 Esslöffel Schmalz",
      "1 Esslöffel Butter",
      "¾ Tasse Milch und Wasser",
      "1 Teelöffel Salz",
    ],
    quote:
      "2 cups flour. 1 tablespoon lard. 4 teaspoons baking powder. ¾ cup milk and water in equal parts. 1 teaspoon salt. 1 tablespoon butter. Mix dry ingredients, and sift twice.",
    why: "Backpulver als Triebmittel, Tassen und Teelöffel statt Pfund und Unze, und die Anweisung, zweimal zu sieben: das ist die Küche der gestrichenen Messlöffel, für die Farmer berühmt wurde. Backpulver gibt es erst seit den 1850er Jahren, in jedem Laden seit den 1880ern.",
    learn:
      "Fannie Farmer standardisierte gestrichene Tassen und Löffel; vorher hieß '1 cup' bei jeder Köchin etwas anderes. Ihr Buch von 1896 wurde zur Bibel der amerikanischen Hausküche – und zur Grundlage der heutigen Rezeptsprache.",
    hints: [
      {
        kind: "zutaten",
        text: "Backpulver ist ein Industrieprodukt des 19. Jahrhunderts: erst nach 1850 in Dosen, in den 1880er Jahren in jedem Laden.",
      },
      {
        kind: "technik",
        text: "'bake in hot oven twelve to fifteen minutes': die Hitze wird mit Worten beschrieben, nicht in Grad.",
      },
      {
        kind: "text",
        text: "'Mix dry ingredients, and sift twice': die knappe Anweisungssprache einer Kochschule, mit Tassen und Teelöffeln.",
      },
    ],
  },
  {
    id: "war-bread",
    dish: "Kriegsbrot",
    decade: 1910,
    year: 1918,
    yearLabel: "1918",
    source:
      "C. Houston Goudiss und Alberta M. Goudiss, Foods That Will Win the War and How to Cook Them (1918), mit dem U.S. Food Administration",
    sourceUrl: "https://archive.org/details/foodsthatwillwin15464gut",
    ingredients: [
      "2 Tassen kochendes Wasser",
      "2 Esslöffel Zucker",
      "1½ Teelöffel Salz",
      "¼ Tasse lauwarmes Wasser",
      "2 Esslöffel Fett",
      "6 Tassen Roggenmehl",
      "1½ Tassen Vollkornweizenmehl",
      "1 Würfel Hefe",
    ],
    quote:
      "WAR BREAD. 2 cups boiling water, 2 tablespoons sugar, 1½ teaspoons salt, ¼ cup lukewarm water, 2 tablespoons fat, 6 cups rye flour, 1½ cups whole wheat flour, 1 cake yeast.",
    why: "Sechs Tassen Roggenmehl und kein Weißmehl: das Rezept stammt aus der Lebensmittelbewirtschaftung des Ersten Weltkriegs, als Weizen für Soldaten und Verbündete reserviert war. Rezeptbücher wie dieses sollten Haushalte dazu bringen, 'wheatless days' einzuhalten.",
    learn:
      "Die U.S. Food Administration rief 1917/18 zu wheatless und meatless days auf. Dieses Buch übersetzt die Sparappelle in Rezepte – Propaganda in Kochform, gedruckt für Haushalte, nicht für Köche.",
    hints: [
      {
        kind: "zutaten",
        text: "Sechs Tassen Roggenmehl und kein Weißmehl: ein Brot, das Weizen spart.",
      },
      {
        kind: "technik",
        text: "'1 cake yeast' – Würfelhefe aus dem Laden, wie sie um 1900 üblich wurde; gebacken wird 40 Minuten im 'moderately hot oven'.",
      },
      {
        kind: "text",
        text: "'War Bread', 'Thirds Bread', 'wheatless days': der Name des Rezepts ist Programm.",
      },
    ],
  },
];
