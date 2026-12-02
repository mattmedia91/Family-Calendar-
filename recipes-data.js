const DEFAULT_DAILY_TASKS = [
  "Make bed & get dressed",
  "Brush teeth & brush hair",
  "Pack / unpack school bag & lunchbox",
  "Daily household chore (clear dishes, wipe table, or tidy room)",
  "20 minutes of reading or outdoor play"
];

const INITIAL_RECIPES = [
  {
    id: "rec-sourdough",
    title: "3-Ingredient Organic Sourdough Bread",
    tags: ["Kid Favorites", "Lunchbox Ready", "Savory"],
    prepTime: "20 mins active + rise",
    ameliaJob: "Weigh or scoop the organic flour and stir the bubbly starter into warm water.",
    ingredients: [
      "500g organic unbleached bread flour (glyphosate-free)",
      "350g filtered room-temperature water",
      "100g active sourdough starter",
      "10g fine sea salt"
    ],
    instructions: [
      "Whisk active starter and filtered water in a large bowl until milky.",
      "Add organic flour and sea salt; mix until no dry flour remains and rest 45 minutes.",
      "Perform 3 sets of stretch-and-folds spaced 30 minutes apart, then bulk ferment until doubled.",
      "Shape into a loaf, chill overnight in a floured basket, and bake in a preheated Dutch oven at 450°F for 20 mins covered and 20 mins uncovered."
    ]
  },
  {
    id: "rec-goldfish",
    title: "Homemade Sharp Cheddar 'Goldfish' Crackers",
    tags: ["Kid Favorites", "Lunchbox Ready", "Savory"],
    prepTime: "25 mins",
    ameliaJob: "Press the mini fish or star cutter into the rolled dough and poke tiny eye holes with a toothpick.",
    ingredients: [
      "2 cups freshly shredded sharp cheddar cheese",
      "4 tbsp cold grass-fed butter, cubed",
      "1 cup organic unbleached all-purpose flour",
      "1/2 tsp fine sea salt",
      "1/4 tsp organic sweet paprika",
      "2 tbsp cold filtered water"
    ],
    instructions: [
      "Pulse shredded cheddar, cold butter, flour, sea salt, and paprika in a food processor until crumbly.",
      "Add cold water 1 tablespoon at a time until a smooth dough ball forms.",
      "Roll dough out to 1/8-inch thickness on parchment paper and stamp shapes with a mini cutter.",
      "Bake at 350°F for 12–15 minutes until crisp and golden around the edges."
    ]
  },
  {
    id: "rec-granola-bars",
    title: "No-Bake Chocolate Chip Granola Bars",
    tags: ["Kid Favorites", "No-Bake", "Lunchbox Ready", "Sweet"],
    prepTime: "15 mins",
    ameliaJob: "Pour the organic oats and dye-free chocolate chips into the bowl and press the mixture flat in the pan.",
    ingredients: [
      "2 1/2 cups certified organic rolled oats (glyphosate-free)",
      "1/2 cup raw local honey",
      "1/3 cup grass-fed butter or unrefined coconut oil",
      "1/2 cup organic sunflower seed butter or almond butter",
      "1 tsp pure vanilla extract",
      "1/4 tsp sea salt",
      "1/3 cup dye-free dark chocolate chips (Hu or Enjoy Life)"
    ],
    instructions: [
      "Gently warm raw honey, butter/coconut oil, and seed butter in a saucepan over low heat until smooth.",
      "Stir in vanilla extract and sea salt, then pour over organic rolled oats in a mixing bowl.",
      "Let cool for 3 minutes so chocolate won't melt completely, then fold in dark chocolate chips.",
      "Press firmly into a parchment-lined 8x8 pan, chill 1 hour, and slice into bars."
    ]
  },
  {
    id: "rec-sweet-tea",
    title: "Raw Honey Brewed Sweet Tea",
    tags: ["Kid Favorites", "No-Bake", "Sweet"],
    prepTime: "10 mins",
    ameliaJob: "Count the tea bags into the pitcher and stir in the raw honey once the tea cools slightly.",
    ingredients: [
      "6 organic black tea bags (or caffeine-free organic rooibos for evening)",
      "4 cups boiling filtered water",
      "1/3 cup raw local honey",
      "4 cups cold filtered water + ice",
      "Fresh organic lemon slices"
    ],
    instructions: [
      "Steep organic tea bags in 4 cups hot water for 7–10 minutes, then remove bags.",
      "Allow tea to cool to warm (not boiling) to preserve raw honey enzymes, then whisk in raw honey.",
      "Pour into a glass pitcher with 4 cups cold filtered water and fresh lemon slices."
    ]
  },
  {
    id: "rec-choc-icecream",
    title: "Homemade Rich Chocolate Ice Cream",
    tags: ["Kid Favorites", "Sweet"],
    prepTime: "20 mins + freeze",
    ameliaJob: "Whisk the raw cacao powder and vanilla into the warm cream mixture.",
    ingredients: [
      "2 cups grass-fed heavy whipping cream",
      "1 cup whole organic milk",
      "4 pasture-raised egg yolks",
      "1/2 cup raw local honey or pure maple syrup",
      "1/3 cup organic raw cacao powder",
      "2 tsp pure vanilla extract",
      "Pinch of sea salt"
    ],
    instructions: [
      "Whisk egg yolks, honey/maple syrup, cacao powder, and sea salt in a bowl until smooth.",
      "Warm heavy cream and milk in a saucepan over medium heat until steaming (do not boil).",
      "Slowly ladle warm cream into the egg mixture while whisking, return to pot for 2 minutes until slightly thickened.",
      "Chill completely in the fridge, stir in vanilla, and churn in an ice cream maker (or freeze in a shallow pan, stirring every 45 minutes)."
    ]
  },
  {
    id: "rec-fruit-leather",
    title: "Homemade Strawberry & Berry Fruit Leather",
    tags: ["Kid Favorites", "Lunchbox Ready", "Sweet"],
    prepTime: "10 mins + bake",
    ameliaJob: "Hull the fresh berries and spread the berry puree evenly across the parchment sheet.",
    ingredients: [
      "3 cups organic strawberries, blueberries, or raspberries",
      "2 tbsp raw local honey",
      "1 tbsp fresh lemon juice"
    ],
    instructions: [
      "Blend berries, raw honey, and lemon juice until completely smooth.",
      "Spread thinly (about 1/8 inch) onto a rimmed baking sheet lined with parchment paper.",
      "Bake at your oven's lowest setting (170°F) for 3–4 hours until tacky but no longer wet in the center.",
      "Cool, peel off parchment, slice into strips, and roll up."
    ]
  },
  {
    id: "rec-yogurt-bark",
    title: "Frozen Greek Yogurt & Berry Bark",
    tags: ["Kid Favorites", "No-Bake", "Sweet"],
    prepTime: "10 mins + freeze",
    ameliaJob: "Decorate the yogurt layer with sliced berries and dark chocolate chips.",
    ingredients: [
      "2 cups whole-milk plain organic Greek yogurt",
      "3 tbsp raw local honey",
      "1 tsp pure vanilla extract",
      "1/2 cup sliced organic strawberries & blueberries",
      "2 tbsp dye-free dark chocolate chips"
    ],
    instructions: [
      "Stir Greek yogurt, raw honey, and vanilla extract together in a bowl.",
      "Spread onto a parchment-lined baking sheet to 1/4-inch thickness.",
      "Scatter berries and chocolate chips on top and freeze for 3 hours until solid.",
      "Break into bark pieces and store in a freezer container."
    ]
  },
  {
    id: "rec-apple-chips",
    title: "Crispy Cinnamon Apple Chips",
    tags: ["Kid Favorites", "Lunchbox Ready", "Sweet"],
    prepTime: "10 mins + bake",
    ameliaJob: "Arrange the apple rings in a single layer on the baking trays and sprinkle with Ceylon cinnamon.",
    ingredients: [
      "3 crisp organic apples (Honeycrisp or Fuji), cored and thinly sliced",
      "1 tsp organic Ceylon cinnamon"
    ],
    instructions: [
      "Arrange thin apple slices in a single layer on parchment-lined baking sheets.",
      "Dust lightly with Ceylon cinnamon.",
      "Bake at 225°F for 2 hours, flipping halfway through, then let cool on the tray to crisp up."
    ]
  },
  {
    id: "rec-beef-jerky",
    title: "Oven-Baked Clean Steak / Beef Jerky Strips",
    tags: ["Lunchbox Ready", "Savory"],
    prepTime: "15 mins + bake",
    ameliaJob: "Whisk the clean spice marinade together with a fork.",
    ingredients: [
      "1.5 lbs grass-fed flank steak or top round, trimmed and sliced thin against the grain",
      "2 tbsp coconut aminos",
      "1 tbsp apple cider vinegar",
      "1 tsp garlic powder",
      "1/2 tsp onion powder",
      "1/2 tsp sea salt"
    ],
    instructions: [
      "Toss steak strips with coconut aminos, apple cider vinegar, and spices; marinate 1 hour in fridge.",
      "Lay strips on a wire rack set over a foil-lined baking sheet.",
      "Bake at 175°F for 3–4 hours until dry and chewy but still pliable."
    ]
  },
  {
    id: "rec-pretzel-bites",
    title: "Soft Sourdough Butter Pretzel Bites",
    tags: ["Kid Favorites", "Lunchbox Ready", "Savory"],
    prepTime: "30 mins",
    ameliaJob: "Roll the dough into ropes, snip bite-sized pillows with kitchen scissors, and brush with melted butter.",
    ingredients: [
      "2 cups organic unbleached flour",
      "1/2 cup active sourdough starter (or discard)",
      "1/2 cup warm filtered water",
      "2 tbsp melted grass-fed butter (plus extra for brushing)",
      "1 tsp sea salt + coarse sea salt for topping",
      "2 tbsp baking soda (for boiling water bath)"
    ],
    instructions: [
      "Knead flour, sourdough starter, warm water, melted butter, and 1 tsp salt into a smooth dough; rest 30 mins.",
      "Roll into ropes, cut into 1-inch bites, and boil 30 seconds in 4 cups water mixed with 2 tbsp baking soda.",
      "Place on parchment, brush with grass-fed butter, sprinkle coarse salt, and bake at 425°F for 12–14 mins."
    ]
  },
  {
    id: "rec-clean-popcorn",
    title: "Coconut Oil & Grass-Fed Butter Popcorn",
    tags: ["Kid Favorites", "No-Bake", "Savory"],
    prepTime: "8 mins",
    ameliaJob: "Drizzle the melted grass-fed butter and sprinkle fine sea salt over the warm bowl.",
    ingredients: [
      "1/2 cup organic non-GMO popcorn kernels",
      "2 tbsp unrefined coconut oil",
      "2 tbsp melted grass-fed butter",
      "1/2 tsp fine sea salt"
    ],
    instructions: [
      "Heat coconut oil with 3 test kernels in a heavy pot over medium-high heat until they pop.",
      "Pour in remaining kernels, cover with lid slightly ajar for steam, and shake gently until popping slows.",
      "Toss immediately with melted grass-fed butter and fine sea salt."
    ]
  },
  {
    id: "rec-banana-pops",
    title: "Frozen Chocolate-Dipped Banana Pops",
    tags: ["Kid Favorites", "No-Bake", "Sweet"],
    prepTime: "15 mins + freeze",
    ameliaJob: "Push popsicle sticks into the banana halves and roll them in shredded coconut or crushed seeds.",
    ingredients: [
      "4 ripe organic bananas, peeled and cut in half",
      "1 cup dye-free dark chocolate chips",
      "1 tbsp unrefined coconut oil",
      "Toppings: unsweetened shredded coconut or crushed pumpkin seeds"
    ],
    instructions: [
      "Insert wooden sticks into banana halves and freeze on parchment for 1 hour.",
      "Melt dark chocolate chips and coconut oil gently over low heat.",
      "Dip frozen bananas into chocolate, roll in toppings, and freeze 20 minutes to set."
    ]
  },
  {
    id: "rec-pumpkin-seeds",
    title: "Cinnamon-Honey Roasted Pumpkin Seeds",
    tags: ["Lunchbox Ready", "Savory", "Sweet"],
    prepTime: "20 mins",
    ameliaJob: "Toss the raw pumpkin seeds with melted butter, honey, and cinnamon until coated.",
    ingredients: [
      "2 cups raw organic pumpkin seeds (pepitas)",
      "1 tbsp melted grass-fed butter",
      "1 tbsp raw local honey",
      "1/2 tsp Ceylon cinnamon",
      "1/4 tsp sea salt"
    ],
    instructions: [
      "Toss pumpkin seeds with melted butter, raw honey, cinnamon, and sea salt.",
      "Spread evenly on a parchment-lined baking sheet.",
      "Bake at 325°F for 15–18 minutes, stirring halfway, until fragrant and crisp."
    ]
  },
  {
    id: "rec-egg-muffins",
    title: "Mini Egg, Cheddar & Veggie Muffin Bites",
    tags: ["Kid Favorites", "Lunchbox Ready", "Savory"],
    prepTime: "25 mins",
    ameliaJob: "Crack the pasture-raised eggs into the bowl and whisk them fluffy.",
    ingredients: [
      "8 pasture-raised eggs",
      "1/4 cup whole organic milk",
      "3/4 cup shredded sharp cheddar cheese",
      "1/2 cup finely diced bell pepper & baby spinach",
      "1/2 tsp sea salt & pinch of black pepper"
    ],
    instructions: [
      "Whisk eggs, milk, sea salt, and pepper together.",
      "Divide diced veggies and cheddar into a buttered 12-cup muffin tin and pour egg mixture over top.",
      "Bake at 350°F for 18–20 minutes until puffed and set; pack warm or cold in school lunches."
    ]
  },
  {
    id: "rec-ants-log",
    title: "Upgraded Ants-on-a-Log",
    tags: ["Kid Favorites", "No-Bake", "Lunchbox Ready"],
    prepTime: "5 mins",
    ameliaJob: "Spread the seed butter into the celery boats and line up the organic raisins or cacao nibs.",
    ingredients: [
      "4 stalks organic celery, washed and cut into 3-inch sticks",
      "1/3 cup organic sunflower seed butter or almond butter",
      "3 tbsp organic unsweetened raisins or raw cacao nibs"
    ],
    instructions: [
      "Fill the groove of each organic celery stick with sunflower seed or almond butter.",
      "Top with organic raisins or cacao nibs for crunch and pack in an airtight lunch container."
    ]
  }
];

const CLEAN_BRAND_GUIDE = [
  {
    title: "Glyphosate-Free & Organic Grains",
    text: "Buy certified organic rolled oats (One Degree Organic Sprouted Oats) and organic unbleached flour (King Arthur Organic or Bob's Red Mill Organic) to avoid pre-harvest glyphosate desiccant residues.",
    avoid: false
  },
  {
    title: "Dye-Free Chocolate & Natural Sweeteners",
    text: "Stock Hu Kitchen or Enjoy Life dark chocolate chips, organic raw cacao powder, raw local honey, and 100% pure maple syrup.",
    avoid: false
  },
  {
    title: "Clean Cooking Fats & Dairy",
    text: "Use grass-fed butter (Kerrygold), unrefined virgin coconut oil, cold-pressed olive oil, beef tallow, and pasture-raised eggs.",
    avoid: false
  },
  {
    title: "Red-Flag Pantry Avoid List",
    text: "Never buy: Red 40, Yellow 5/6, Blue 1, canola/soybean/corn/sunflower oils, high-fructose corn syrup, BHA/BHT/TBHQ, or sodium-nitrite deli meats.",
    avoid: true
  }
];

const SAMPLE_CLEAN_WEEK = {
  lunches: {
    Mon: "Bento Box: 2 hard-boiled pasture eggs, cubed sharp cheddar, Honeycrisp apple slices & homemade cheddar crackers",
    Tue: "Thermos: Leftover ground beef & jasmine rice skillet + cucumber rounds & berries",
    Wed: "Sourdough Sandwich: Thick-cut 3-ingredient sourdough with home-roasted beef, grass-fed butter & cheddar",
    Thu: "Protein Box: Cold baked chicken drumsticks/strips, carrot sticks, raw honey yogurt dip & granola bar",
    Fri: "Mini Egg & Cheddar Muffin Bites, upgraded ants-on-a-log celery sticks & homemade fruit leather"
  },
  dinners: {
    Mon: "Grass-fed ground beef & jasmine rice skillet with organic green beans",
    Tue: "Whole roasted pasture-raised chicken, roasted sweet potatoes & steamed broccoli with grass-fed butter",
    Wed: "Homemade whole chicken & vegetable soup served with toasted 3-ingredient sourdough",
    Thu: "Pan-seared grass-fed steak strips, crispy tallow-roasted potatoes & side salad",
    Fri: "Homemade burger patties on toasted sourdough buns with sharp cheddar & oven fries",
    Sat: "Wild-caught salmon fillets, buttered jasmine rice & roasted asparagus",
    Sun: "Slow-simmered beef meatballs in organic marinara over spaghetti squash or organic pasta"
  },
  groceryItems: [
    { name: "Pasture-raised eggs (2 dozen)", category: "Pastured Meats & Eggs" },
    { name: "Grass-fed ground beef (2 lbs)", category: "Pastured Meats & Eggs" },
    { name: "Whole organic chicken", category: "Pastured Meats & Eggs" },
    { name: "Grass-fed steak / roast beef (2 lbs)", category: "Pastured Meats & Eggs" },
    { name: "Wild-caught salmon fillets", category: "Pastured Meats & Eggs" },
    { name: "Grass-fed butter (Kerrygold)", category: "Grass-Fed Dairy" },
    { name: "Block sharp cheddar cheese", category: "Grass-Fed Dairy" },
    { name: "Whole-milk plain organic Greek yogurt", category: "Grass-Fed Dairy" },
    { name: "Organic Honeycrisp apples & berries", category: "Produce" },
    { name: "Organic cucumbers, carrots & celery", category: "Produce" },
    { name: "Sweet potatoes, broccoli & green beans", category: "Produce" },
    { name: "Certified organic rolled oats", category: "Organic Grains & Pantry" },
    { name: "Organic unbleached flour", category: "Organic Grains & Pantry" },
    { name: "Organic jasmine rice", category: "Organic Grains & Pantry" },
    { name: "Raw local honey", category: "Natural Sweeteners & Fats" },
    { name: "Unrefined virgin coconut oil", category: "Natural Sweeteners & Fats" }
  ]
};

const CLEAN_SWAP_RULES = [
  { pattern: /vegetable oil|canola|soybean oil|corn oil|sunflower oil|margarine|shortening/i, swap: "Swap industrial seed oils/margarine for grass-fed butter, unrefined coconut oil, or extra-virgin olive oil." },
  { pattern: /white sugar|granulated sugar|caster sugar|brown sugar|corn syrup|icing sugar/i, swap: "Swap refined sugar/corn syrup for raw local honey, 100% pure maple syrup, or coconut sugar." },
  { pattern: /food coloring|red 40|yellow 5|blue 1|dye/i, swap: "Omit artificial food dyes—use pureed berries, raw cacao, or turmeric for natural color." },
  { pattern: /all-purpose flour|plain flour|white flour/i, swap: "Use certified organic unbleached flour to avoid enriched synthetic vitamins and glyphosate residues." },
  { pattern: /ham|bacon|sausage|deli|pepperoni|salami/i, swap: "Choose uncured, nitrate-free pastured meats or home-roasted beef/chicken." }
];
