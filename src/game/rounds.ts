import type { RecipeRound } from "./types";

/**
 * Eight recipes, each quoted from a public-domain edition that is linked in the
 * reveal. `decade` is the decade the recipe was first printed in, `year` the
 * edition the quote comes from; the undated Tudor print gets "about 1550".
 */
export const ROUNDS: RecipeRound[] = [
  {
    id: "prunes",
    dish: "Prune tart",
    decade: 1550,
    year: 1550,
    yearLabel: "about 1550",
    source:
      "A Proper Newe Booke of Cokerye, undated (about 1545–1570), reprinted 1913 and edited by Catherine Frances Frere",
    sourceUrl: "https://archive.org/details/b21530191",
    ingredients: [
      "Prunes, dried",
      "A splash of red wine",
      "Manchet (fine white bread)",
      "4 egg yolks",
      "Sugar",
    ],
    quote:
      "Take prunes and set them upon a chafer wyth a little red wyne and putte therto a manshet and let them boyle together, then drawe them thorowe a streyner with the yolkes of foure egges and season it up wyth suger and so bake it.",
    why: "Not one ingredient comes from the Americas, and the sugar is still a spice-trade luxury rather than a sack from the Caribbean: this is English cooking before the sugar flood. The print itself carries no date; the 1913 editor puts it before 1575, scholarship around 1545.",
    learn:
      "Prunes reached the English table through France (prune), sugar was a status symbol in the sixteenth century, and a 'manshet' was the finest loaf a bakery sold.",
    tooEarly:
      "Sugar here is still counted out with the spices and the bread is manchet, the finest loaf a bakery sold: this kitchen belongs to the first generation of English printed cookery, not the last.",
    tooLate:
      "No ingredient on this table comes from the Americas: no tomato, no potato, no vanilla, no chocolate. The sugar is still a spice-trade luxury, a century before the sugar flood.",
  },
  {
    id: "posset",
    dish: "Sack posset",
    decade: 1660,
    year: 1669,
    yearLabel: "1669",
    source:
      "Sir Kenelm Digby, The Closet of the Eminently Learned Sir Kenelme Digbie Kt. Opened (1669)",
    sourceUrl: "https://archive.org/details/theclosetofsirke16441gut",
    ingredients: [
      "2 quarts sweet cream (about 2.3 l)",
      "9–10 egg yolks and 4 whites",
      "½ pint of sack (sherry)",
      "¾ pound sugar (about 340 g)",
      "3–4 nutmegs",
      "Cinnamon sticks",
      "Ambergris",
    ],
    quote:
      "Boil two wine-quarts of Sweet-cream in a Possnet; ... beat the yolks of nine or ten fresh Eggs, and the whites of four with it ... let half a pint of Sack or White muscadin boil a very little ... with three quarters of a pound of Sugar, and three or four quartered Nutmegs, and as many pretty big pieces of sticks of Cinnamon.",
    why: "Three quarters of a pound of sugar to two quarts of cream: sugar only gets cheap enough to spoon into a drink once Caribbean sugar floods Europe. 'Sack' is sherry, which became a fashionable drink in the seventeenth century, and ambergris as a perfume points at the luxury trade.",
    learn:
      "Posset was England's national drink of hot cream with wine or ale; in the seventeenth century it was drunk from its own posset pot, and a recipe for it belonged in every housewife's manuscript.",
    tooEarly:
      "Three quarters of a pound of sugar to two quarts of cream: sugar that cheap only arrives with the Caribbean plantations, in the second half of the seventeenth century.",
    tooLate:
      "Sack and muscadin are the sweet wines that came into fashion with the later seventeenth-century table, and the drink is heated on a chafing dish of coals rather than on a stove.",
  },
  {
    id: "currey",
    dish: "Currey after the Indian way",
    decade: 1740,
    year: 1747,
    yearLabel: "1747",
    source:
      "Hannah Glasse, The Art of Cookery Made Plain and Easy (first printed 1747; the 1748 edition is quoted here)",
    sourceUrl:
      "https://archive.org/details/bim_eighteenth-century_the-art-of-cookery-made_glasse-hannah_1748",
    ingredients: [
      "2 chickens or rabbits",
      "3–4 small onions",
      "30 peppercorns",
      "1 large spoonful of rice",
      "Coriander seeds, roasted",
      "Salt",
      "1 pint water",
      "Fresh butter",
    ],
    quote:
      "TAKE two Fowls or Rabbits, cut them into small Pieces, and three or four small Onions ... thirty Pepper Corns, and a large Spoonful of Rice, brown some Coriander Seeds over the Fire in a clean Shovel, and beat them to Powder ... let them stew softly till the Meat is enough.",
    why: "Coriander, pepper and rice, but no turmeric and no chilli: the English 'currey' is an imitation of Indian cooking made from the home spice cupboard, without the yellow colour of later recipes. It is the first curry recipe printed in English.",
    learn:
      "'Currey' is the anglicised form of Tamil 'kari'. Hannah Glasse's recipe of 1747 is the first known English curry text, and it is not yellow, because turmeric only came in later.",
    tooEarly:
      "No turmeric, no chilli, no coconut: this curry is a home cook's imitation made from a London spice cupboard. Think the middle of the eighteenth century, not the century before.",
    tooLate:
      "Coriander, pepper and rice with no turmeric and no chilli: this is the first curry printed in English, from the middle of the eighteenth century, before the British had a kitchen in India.",
  },
  {
    id: "pompkin",
    dish: "Pompkin (pumpkin pie)",
    decade: 1790,
    year: 1796,
    yearLabel: "1796",
    source: "Amelia Simmons, American Cookery (1796)",
    sourceUrl: "https://archive.org/details/americancookery12815gut",
    ingredients: [
      "1 quart stewed pumpkin",
      "3 pints cream",
      "9 beaten eggs",
      "Sugar",
      "Mace",
      "Nutmeg",
      "Ginger",
      "Pie paste; variant 2 with molasses",
    ],
    quote:
      "No. 1. One quart stewed and strained, 3 pints cream, 9 beaten eggs, sugar, mace, nutmeg and ginger, laid into paste No. 7 or 3, and with a dough spur, cross and chequer it, and baked in dishes three quarters of an hour.",
    why: "Pumpkin as a pie filling, molasses as the sweetener and a paste scored crosswise with a dough spur: this is New England cooking just after independence. No baking powder, no oven temperature, and a recipe English books do not have.",
    learn:
      "Simmons's 'American Cookery' of 1796 counts as the first cookbook written by an American woman. She brings corn, pumpkin and molasses into English-language cooking: ingredients nobody in London used.",
    tooEarly:
      "Pumpkin, molasses and a paste scored with a dough spur: this is New England baking from just after the colonies became a country, not the colonial kitchen of a century before.",
    tooLate:
      "No baking powder, no measured cups, and a pie the English books do not have: an American book from the eighteenth century, before the cooking school and its spoons.",
  },
  {
    id: "ochra",
    dish: "Ochra soup",
    decade: 1820,
    year: 1824,
    yearLabel: "1824",
    source: "Mary Randolph, The Virginia House-Wife (1824)",
    sourceUrl: "https://archive.org/details/thevirginiahouse12519gut",
    ingredients: [
      "2 double handfuls of young okra",
      "2 chopped onions",
      "1 gallon water",
      "Lima beans",
      "3 cimlins (young pumpkins)",
      "Chicken or a veal shank",
      "Smoked bacon",
      "6 tomatoes, peeled",
      "Butter and flour to bind",
      "Rice",
    ],
    quote:
      "Get two double handsful of young ochra, wash and slice it thin, add two onions chopped fine, put it into a gallon of water ... At 12 o'clock, put in a handful of Lima beans; at half-past one o'clock, add three young cimlins ... and six tomatos, with the skin taken off.",
    why: "Okra, lima beans and tomatoes in one pot, and clock times instead of temperatures: tomatoes were only accepted as food in English-language cooking around 1800, and okra points at the cooking of the people brought from West Africa to the American South.",
    learn:
      "Randolph's 'Virginia House-Wife' (1824) is one of the most influential cookbooks of the American South. African ingredients (okra), native ones (lima bean, pumpkin) and English technique meet in it.",
    tooEarly:
      "Okra is an African vegetable that came to the American South through the Caribbean, and the tomatoes here are already trusted: this is southern cooking of the early nineteenth century.",
    tooLate:
      "The soup still measures in gallons and handsful and cooks by the clock instead of by the stove: an American house book from before the Civil War.",
  },
  {
    id: "mock-turtle",
    dish: "Mock turtle soup",
    decade: 1860,
    year: 1861,
    yearLabel: "1861",
    source:
      "Isabella Beeton, The Book of Household Management (first edition 1861; the 1869 edition is quoted here)",
    sourceUrl: "https://archive.org/details/b21527805",
    ingredients: [
      "½ calf's head",
      "½ pound butter",
      "½ pound lean ham",
      "Parsley, thyme, marjoram, basil",
      "2 onions, 2 shallots, mushrooms",
      "Flour",
      "1 bottle of Madeira or sherry",
      "Forcemeat balls",
      "Cayenne, salt, mace",
      "Juice of 1 lemon and 1 Seville orange",
      "3 quarts stock",
    ],
    quote:
      "Ingredients. — ½ a calf's head, ½ lb. of butter, ½ lb. of lean ham ... a few chopped mushrooms (when obtainable), 2 shallots ... 1 bottle of Madeira or sherry, force-meat balls, cayenne, salt and mace to taste, the juice of 1 lemon and 1 Seville orange ...",
    why: "A calf's head plays the turtle: the dish is the middle-class imitation of a luxury for which real sea turtles were shipped from the Caribbean. Madeira, forcemeat balls and quantities for twelve people are Victorian household cooking with servants.",
    learn:
      "Green sea turtle was a status symbol of the English upper class in the eighteenth and nineteenth centuries; 'mock turtle' is the middle-class imitation made from veal. The turtle in 'Alice in Wonderland' (1865) is exactly this soup.",
    tooEarly:
      "A calf's head standing in for green turtle, Madeira by the bottle, quantities for twelve: a Victorian household with servants, not a Georgian one.",
    tooLate:
      "Forcemeat balls, a tammy to strain through and a printed recipe for a household of twelve: mid-Victorian cooking, before the Edwardian kitchen.",
  },
  {
    id: "biscuit",
    dish: "Baking-powder biscuits",
    decade: 1890,
    year: 1896,
    yearLabel: "1896",
    source: "Fannie Merritt Farmer, The Boston Cooking-School Cook Book (1896)",
    sourceUrl: "https://archive.org/details/bwb_S0-CJG-167",
    ingredients: [
      "2 cups flour",
      "4 teaspoons baking powder",
      "1 tablespoon lard",
      "1 tablespoon butter",
      "¾ cup milk and water",
      "1 teaspoon salt",
    ],
    quote:
      "2 cups flour. 1 tablespoon lard. 4 teaspoons baking powder. ¾ cup milk and water in equal parts. 1 teaspoon salt. 1 tablespoon butter. Mix dry ingredients, and sift twice.",
    why: "Baking powder as the raising agent, cups and teaspoons instead of pounds and ounces, and the instruction to sift twice: this is the kitchen of the level measuring spoon, which is what Farmer became famous for. Baking powder only exists from the 1850s, and in every shop from the 1880s.",
    learn:
      "Fannie Farmer standardised level cups and spoons; before her, '1 cup' meant something different to every cook. Her book of 1896 became the bible of the American home kitchen, and the basis of today's recipe language.",
    tooEarly:
      "Baking powder by the teaspoon and flour measured in cups: the cooking-school kitchen of the late nineteenth century, not the colonial one.",
    tooLate:
      "The oven is still described in words, 'hot', and neither margarine nor a domestic refrigerator belongs to this kitchen yet: the end of the nineteenth century, not the twentieth.",
  },
  {
    id: "war-bread",
    dish: "War bread",
    decade: 1910,
    year: 1918,
    yearLabel: "1918",
    source:
      "C. Houston Goudiss and Alberta M. Goudiss, Foods That Will Win the War and How to Cook Them (1918), with the U.S. Food Administration",
    sourceUrl: "https://archive.org/details/foodsthatwillwin15464gut",
    ingredients: [
      "2 cups boiling water",
      "2 tablespoons sugar",
      "1½ teaspoons salt",
      "¼ cup lukewarm water",
      "2 tablespoons fat",
      "6 cups rye flour",
      "1½ cups whole-wheat flour",
      "1 cake yeast",
    ],
    quote:
      "WAR BREAD. 2 cups boiling water, 2 tablespoons sugar, 1½ teaspoons salt, ¼ cup lukewarm water, 2 tablespoons fat, 6 cups rye flour, 1½ cups whole wheat flour, 1 cake yeast.",
    why: "Six cups of rye flour and no white flour: the recipe comes from the food administration of the First World War, when wheat was reserved for soldiers and allies. Books like this were meant to get households to keep 'wheatless days'.",
    learn:
      "The U.S. Food Administration called for wheatless and meatless days in 1917/18. This book turns the appeals into recipes: propaganda in cooking form, printed for households rather than for cooks.",
    tooEarly:
      "Six cups of rye and no white flour at all: this loaf belongs to the wheatless days of the First World War, not to the rye breads of earlier centuries.",
    tooLate:
      "The loaf rises with a cake of compressed yeast from the shop and bakes in a 'moderately hot oven': a wartime booklet from before the gas range became the rule.",
  },
];
