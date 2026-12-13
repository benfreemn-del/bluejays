/**
 * Honey Bee Pizzeria & Grinders, Hoodsport WA. Every fact here comes from
 * their current site (honeybee.pizza, menu copied word for word with prices,
 * 2026-12-12), their Facebook page, and their MapQuest listing (hours).
 * Hours are UNCONFIRMED until Laura checks them: one directory lists
 * Saturday 9 to 7 instead of 12 to 7.
 */

export const ASSET = "/clients/honeybee-pizzeria";

export const BUSINESS = {
  name: "Honey Bee Pizzeria & Grinders",
  short: "Honey Bee",
  phone: "(360) 932-2969",
  tel: "tel:+13609322969",
  street: "27001 N US Hwy 101",
  city: "Hoodsport",
  region: "WA",
  zip: "98548",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=Honey+Bee+Pizzeria+27001+N+US+Hwy+101+Hoodsport+WA+98548",
  mapsEmbed:
    "https://www.google.com/maps?q=27001+N+US+Hwy+101,+Hoodsport,+WA+98548&output=embed",
  facebook: "https://www.facebook.com/HoneyBeePizzariaGrinders/",
  tagline: "Locally owned pizzeria specializing in house smoked meats, house made sauces and rotating specials.",
};

export const HOURS = [
  { day: "Monday", time: "Closed" },
  { day: "Tuesday", time: "Closed" },
  { day: "Wednesday", time: "3 to 7 PM" },
  { day: "Thursday", time: "3 to 7 PM" },
  { day: "Friday", time: "12 to 7 PM" },
  { day: "Saturday", time: "12 to 7 PM" },
  { day: "Sunday", time: "9 AM to 7 PM" },
];

/** Schema.org openingHours strings (same data as HOURS). */
export const OPENING_HOURS = ["We-Th 15:00-19:00", "Fr-Sa 12:00-19:00", "Su 09:00-19:00"];

export type MenuItem = { name: string; price: string; desc?: string; tag?: string };
export type MenuSection = { id: string; title: string; note?: string; items: MenuItem[] };

export const MENU: MenuSection[] = [
  {
    id: "pizzas",
    title: "Sourdough Pizzas",
    note:
      "A 12 inch artisan sourdough pie cut into six slices. Our no-cook red sauce is made with certified Italian San Marzano tomatoes, and we make our own garlic cream sauce for select pizzas. Every pizza gets fresh mozzarella and a blend of Italian cheeses. Gluten-free cauliflower crust, add $4.",
    items: [
      { name: "Pickled!", price: "21", tag: "Fan favorite", desc: "Garlic cream sauce, fresh mozz, cheese blend, bacon, red onion, candied jalapeños, pepperoncini and dill pickles." },
      { name: "The Hood Canal", price: "23", tag: "Meat lover's", desc: "Red sauce, fresh mozz, cheese blend, sausage, pepperoni, genoa salami, bacon and smoked ham." },
      { name: "Chicken Garlic Supreme", price: "22", desc: "Garlic cream sauce, fresh mozz, cheese blend, chicken breast, bacon, red and green onions, and mushrooms." },
      { name: "Blast of Pepperoni", price: "20", desc: "Red sauce, fresh mozz, cheese blend, loaded with three types of premium pepperoni and black olives." },
      { name: "Waikiki Beach", price: "21", desc: "A Hawaiian with red sauce, fresh mozz, cheese blend, smoked ham, bacon, pineapple and candied jalapeños, topped with green onions." },
      { name: "Olympic Supreme", price: "22", tag: "Formerly Little Jim's Combo", desc: "Red sauce, fresh mozz, cheese blend, pepperoni, sausage, mushroom, olive, green pepper and red onion." },
      { name: "Mediterranean Veggie", price: "22", desc: "Red sauce, cheese blend, kalamata olive, red onion, artichoke heart and sundried tomatoes, with sunflower seeds and a balsamic drizzle after the bake." },
      { name: "Classic Veggie", price: "19", desc: "Red sauce, fresh mozz, cheese blend, green pepper, olive, mushroom, red onion and tomato." },
      { name: "The Margherita", price: "16", desc: "Red sauce, fresh mozzarella, Italian cheese blend and fresh basil, topped with fresh sliced tomatoes after the bake." },
      { name: "Build Your Own", price: "18", desc: "Red or garlic cream sauce, fresh mozz, cheese blend and up to four toppings of your choice." },
      { name: "Pizza Special", price: "20", tag: "Rotating", desc: "Ask about our rotating pizza special. Always something seasonal and unexpected." },
      { name: "Plain Pepperoni", price: "17.50" },
      { name: "Cheese Pizza", price: "15.50" },
    ],
  },
  {
    id: "grinders",
    title: "Grinders",
    note:
      "A lightly toasted sourdough roll filled with our thinly sliced, in-house smoked meats and premium cheeses, finished with our Italian salad mix (lettuce, pepperoncini and red onion in a creamy vinaigrette) and fresh tomato. Chips included.",
    items: [
      { name: "Italian Combo", price: "18", tag: "Everyone's favorite", desc: "Layered salami, pepperoni and smoked ham with provolone." },
      { name: "Pastrami", price: "18", desc: "Sliced smoky pastrami and provolone." },
      { name: "Chicken Club", price: "17", desc: "Smoked chicken, ham and bacon with provolone." },
      { name: "Hot Hawaiian", price: "16", desc: "Sliced smoked chicken breast, diced pineapple, candied jalapeño and provolone." },
      { name: "Veggie", price: "15", desc: "Mushroom, artichoke heart, roasted red pepper, kalamata olive and provolone." },
    ],
  },
  {
    id: "starters",
    title: "Starters & Salads",
    items: [
      { name: "Motorcycle Bread", price: "9", desc: "Our cheesy garlic bread: a sourdough bun loaded with garlic cream sauce, provolone and mozzarella, toasted to perfection." },
      { name: "Antipasto for Two", price: "16", desc: "Thinly sliced cured meats, creamy provolone and a caprese stack of tomato, mozzarella and basil, with marinated artichoke hearts and kalamata olives." },
      { name: "Classic Wedge Salad", price: "11", desc: "Iceberg piled with crumbled bacon, blue cheese, tomatoes and red onion, with blue cheese dressing on the side." },
      { name: "Honey Bee Salad", price: "9", desc: "Mixed greens, red onion, roma tomato, black olives and pepperoncini, vinaigrette on the side. Serves two." },
    ],
  },
  {
    id: "sunday-bunday",
    title: "Sunday Bunday",
    note: "Sundays from 9 AM until they sell out. Pre-orders are welcome until 6 PM Saturday.",
    items: [
      { name: "Original Cinnamon Roll", price: "5", desc: "With cream cheese frosting." },
      { name: "Sweet & Savory Rolls", price: "6" },
    ],
  },
];

export const FEATURED = ["Pickled!", "The Hood Canal", "Chicken Garlic Supreme", "Blast of Pepperoni", "Waikiki Beach", "Mediterranean Veggie"];

export const findItem = (name: string) => {
  for (const s of MENU) for (const i of s.items) if (i.name === name) return i;
  throw new Error(`menu item missing: ${name}`);
};

/** Google Business Profile, read 2026-12-12: 4.8 stars, 170 reviews (157 five-star). Listed as women-owned. */
export const RATING = { stars: "4.8", count: 170, fiveStar: 157 };

/** Real Google reviews, the reviewers' own words (trimmed only at "…"). */
export const REVIEWS = [
  { name: "Stephen F.", when: "Google review", text: "I'm an Owner Operator and I've been all over the country, Chicago, NYC, you name it, and this is hands down some of the best pizza, if not the best pizza, I've ever had." },
  { name: "Austin H.", when: "Google review", text: "The owner, Laura, was so friendly. The pizza was delicious. Particularly enjoyed the pickle pizza. They get their candied jalapeños from a local farm stand." },
  { name: "Russell L.", when: "Google review", text: "Found out they serve homemade cinnamon rolls, which was fantastic! … The crust had no flop, great undercarriage and was crunchy on the outside yet soft inside. A must stop if traveling on the 101." },
  { name: "Gary E.", when: "Google review", text: "Who knew candied jalapeños were so good on a pizza. If they are open, do not drive by, it's worth the stop even if you're not hungry at the time." },
];

/** Customer photos from their Google profile (swap for Laura's own when she sends them). */
export const GALLERY = [
  { src: "olympic-supreme", alt: "Olympic Supreme pizza with an antipasto box" },
  { src: "house-smoked", alt: "House-smoked meats with green onion" },
  { src: "pizza-on-the-water", alt: "A pizza box open on the railing over Hood Canal" },
  { src: "grinders-and-fries", alt: "Two grinders and crinkle fries" },
  { src: "chicken-garlic", alt: "Chicken Garlic Supreme in the box" },
  { src: "open-at-night", alt: "Honey Bee lit up at night with the OPEN and PIZZA signs on" },
];
