import { FlavorProfileValue } from '../App';

const ICE_KEYWORDS = /\b(ice|iced|icy|freeze|frozen|frost|chill|chilled|cool|coolada|koolada|arctic|polar|glacial|subzero|snow|slush|lush ice|menthol|mint)\b/i;
const TOBACCO_KEYWORDS = /\b(tobacco|ry4|cuban|cigar|virginia|burley|american blend|gold leaf|bacco|flue|turkish|latakia|black note|don juan tabaco)\b/i;
const MINT_KEYWORDS = /\b(mint|menthol|spearmint|peppermint|wintergreen|arctic air|polar breeze|jewel mint|cool mint|sweet mint|mighty mint)\b/i;
const CREAMY_KEYWORDS = /\b(milk|cream|creamy|ice cream|milkshake|yogurt|yoghurt|cereal|vanilla bean|butterscotch cream|whipped|gelato|pudding|mousse)\b/i;
const DESSERT_KEYWORDS = /\b(custard|cake|cheesecake|pie|tart|cookie|cookies|donut|doughnut|pastry|waffle|pancake|crumble|brownie|muffin|churro|tiramisu|baklava|cobbler|macaron|cupcake|biscuit|jam monster|butter toast)\b/i;
const BEVERAGE_KEYWORDS = /\b(coffee|espresso|latte|cappuccino|mocha|macchiato|cold brew|tea|iced tea|matcha|cola|soda|lemonade|pink lemonade|energy|red bull|smoothie|mojito|pina colada|piña colada|punch|root beer|ginger ale|boba)\b/i;
const CANDY_KEYWORDS = /\b(candy|gummy|gummies|sour|belt|belts|bubblegum|bubble gum|cotton candy|lollipop|skittles|rainbow|taffy|jelly|sherbet|pixy|nerds|sweet tart|hard candy|blue razz)\b/i;
const NUTTY_SPICED_KEYWORDS = /\b(hazelnut|peanut|almond|pistachio|walnut|pecan|nut|nutty|praline|cinnamon|clove|chai|cardamom|spiced|spice|gingerbread)\b/i;
const FRUIT_KEYWORDS = /\b(mango|apple|grape|watermelon|strawberry|blueberry|raspberry|blackberry|berry|berries|peach|pear|pineapple|kiwi|melon|honeydew|cantaloupe|lychee|guava|passion|papaya|cherry|lemon|lime|orange|citrus|grapefruit|banana|dragonfruit|pomegranate|plum|apricot|coconut|tropical|lush|razz|pom|cranberry|blackcurrant|currant|tangerine|blood orange)\b/i;

export function detectFlavorProfile(flavorName: string): {
  profile: FlavorProfileValue;
  confidence: 'high' | 'medium' | 'fallback';
} {
  const text = flavorName.trim();
  if (!text) return { profile: 'Fruity Ice', confidence: 'fallback' };

  const hasIce = ICE_KEYWORDS.test(text);
  const hasTobacco = TOBACCO_KEYWORDS.test(text);
  const hasFruit = FRUIT_KEYWORDS.test(text);

  // 1. Tobacco (with or without menthol/ice)
  if (hasTobacco) {
    return {
      profile: hasIce || MINT_KEYWORDS.test(text) ? 'Menthol Tobacco' : 'Tobacco (Non-Ice)',
      confidence: 'high'
    };
  }

  // 2. Beverages (check before Fruity Ice so "Iced Coffee" or "Peach Iced Tea" stays Beverage)
  if (BEVERAGE_KEYWORDS.test(text)) {
    return { profile: 'Beverages (Ice & Non-Ice)', confidence: 'high' };
  }

  // 3. Creamy & Milky (check before Fruity Ice so "Vanilla Ice Cream" doesn't trigger Ice)
  if (CREAMY_KEYWORDS.test(text)) {
    return { profile: 'Creamy & Milky', confidence: 'high' };
  }

  // 4. Dessert & Bakery (e.g., "Lemon Tart", "Strawberry Cheesecake")
  if (DESSERT_KEYWORDS.test(text)) {
    return { profile: 'Dessert & Bakery', confidence: 'high' };
  }

  // 5. Candy & Confectionery
  if (CANDY_KEYWORDS.test(text)) {
    return { profile: 'Candy & Confectionery (Ice & Non-Ice)', confidence: 'high' };
  }

  // 6. Nutty & Spiced
  if (NUTTY_SPICED_KEYWORDS.test(text)) {
    return { profile: 'Nutty & Spiced', confidence: 'high' };
  }

  // 7. Pure Mint & Menthol (no fruit mentioned)
  if (MINT_KEYWORDS.test(text) && !hasFruit) {
    return { profile: 'Mint & Menthol', confidence: 'high' };
  }

  // 8. Fruity Ice vs Fruity (Non-Ice)
  if (hasFruit) {
    return {
      profile: hasIce ? 'Fruity Ice' : 'Fruity (Non-Ice)',
      confidence: 'high'
    };
  }

  // 9. Generic ice/freeze name with no other cues
  if (hasIce) {
    return { profile: 'Fruity Ice', confidence: 'medium' };
  }

  return { profile: 'Fruity (Non-Ice)', confidence: 'fallback' };
}
