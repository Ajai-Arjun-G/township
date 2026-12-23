/* The drawings people can put on a treat of their own, and the words that suggest one while they type.
   The keys are models in models.js. */
export const PICTURES={
 gift:['Gift box','gift|present|surprise'],
 croissant:['Croissant','croissant|pastry|pastries|danish'],
 bun:['Cinnamon bun','bun|cinnamon roll|donut|doughnut|cookie|biscuit'],
 tart:['Fruit tart','tart|cheesecake|brownie|dessert'],
 pancakes:['Pancakes','pancake|waffle|brunch|breakfast|dosa'],
 cake:['Cake','cake|cupcake|birthday'],
 pie:['Pie','pie|crumble'],
 softserve:['Ice cream','ice cream|soft serve|gelato|sundae|kulfi'],
 shake:['Milkshake','shake|milkshake|smoothie|lassi|boba|bubble tea|frappe|cold coffee|iced coffee'],
 chai:['Hot drink','chai|coffee|tea|latte|cappuccino|espresso|matcha|cocoa|hot chocolate'],
 cup:['Cold drink','cola|coke|soda|juice|drink|lemonade|beer|pepsi'],
 cheeseburger:['Burger','burger|cheeseburger|hamburger|sandwich'],
 fries:['Fries','fries|chips|snack'],
 nuggets:['Nuggets','nugget|chicken|wing|popcorn'],
 wrap:['Wrap','wrap|taco|burrito|kebab|shawarma|roti|frankie'],
 combo:['Meal on a tray','combo|meal|feast|thali|takeaway|takeout'],
 dine:['Dinner out','dinner|lunch|restaurant|pizza|pasta|biryani|sushi|ramen|noodle|dining'],
 cloche:['Fine dining','tasting menu|buffet|date night'],
 loaf:['Loaf','bread|loaf|toast|sourdough'],
 baguette:['Baguette','baguette'],
 grapes:['Grapes','grape|fruit|wine|berry|berries'],
 cheese:['Cheese','cheese|paneer'],
 film:['Film','film|movie|cinema|netflix|series|show|concert|ticket'],
 boxset:['Set of books','boxed set|box set|manga|comic'],
 hardback:['Hardback','hardback|hardcover|journal|notebook|sketchbook'],
 novel:['Book','book|novel|magazine|kindle'],
 tulip:['Flowers','flower|tulip|rose|bouquet|plant|garden|succulent'],
 mitt:['Oven gloves','glove|mitt|apron'],
 bowl:['Baking set','bowl|baking|whisk|pan|utensil|kitchen'],
 oven:['Oven','oven|air fryer|microwave|toaster'],
 cart:['Game cartridge','game|steam|dlc'],
 pad:['Controller','controller|gamepad|joystick'],
 handheld:['Handheld','switch|handheld|steam deck|phone|tablet|ipad'],
 console:['Console','console|ps5|playstation|xbox'],
 gem:['Diamond','diamond|gem|jewellery|jewelry|ring|necklace|earring']};
export const picture=m=>PICTURES[m]?m:'gift';
const WORDS=Object.entries(PICTURES).flatMap(([k,[,w]])=>w.split('|').map(q=>[k,q,new RegExp(`\\b${q}(s|es)?\\b`)]));
/* what the name sounds like, or nothing: the longest word that is in it decides */
export function suggest(name){const t=name.toLowerCase().replace(/-/g,' ');let best=null;for(const w of WORDS)if(w[2].test(t)&&(!best||w[1].length>best[1].length))best=w;return best&&best[0]}
