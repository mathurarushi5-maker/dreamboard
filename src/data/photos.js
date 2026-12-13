const u = (id) => `https://images.unsplash.com/photo-${id}`;

const raw = {
  Travel: [
    ['1507525428034-b723cf961d3e', 'Sunset beach'],
    ['1476514525535-07fb3b4ae5f1', 'Turquoise lake'],
    ['1500530855697-b586d89ba3ee', 'Desert road trip'],
    ['1523906834658-6e24ef2386f9', 'Venice'],
    ['1496442226666-8d4d0e62e6e9', 'New York'],
    ['1540541338287-41700207dee6', 'Resort pool'],
    ['1528360983277-13d401cdc186', 'Tokyo nights'],
    ['1488646953014-85cb44e25828', 'Plan the trip'],
    ['1501785888041-af3ef285b470', 'Lake boat'],
  ],
  'Home & Abundance': [
    ['1600585154340-be6161a56a0c', 'Dream house'],
    ['1586023492125-27b2c045efd7', 'Yellow chair'],
    ['1560448204-e02f11c3d0e2', 'Bright living room'],
    ['1513694203232-719a280e022f', 'Cosy corner'],
    ['1579621970563-ebec7560ff3e', 'Money grows'],
  ],
  'Career & Study': [
    ['1499951360447-b19be8fe80f5', 'Dream desk'],
    ['1522202176988-66273c2fd55f', 'Team wins'],
    ['1512820790803-83ca734da794', 'Read more'],
    ['1481627834876-b7833e8f5570', 'Library'],
    ['1502920917128-1aa500764cbd', 'Creative work'],
    ['1475924156734-496f6cac6ec1', 'On stage'],
  ],
  Wellness: [
    ['1544367567-0f2fcb009e0b', 'Sunset yoga'],
    ['1506126613408-eca07ce68773', 'Meditate'],
    ['1532712938310-34cb3982ef74', 'Beach yoga'],
    ['1571019613454-1cb2f99b2d8b', 'Move daily'],
    ['1517836357463-d25dfeac3438', 'Lift heavy'],
    ['1515886657613-9f3515b0c78f', 'Glow up'],
  ],
  'Love & Friends': [
    ['1529156069898-49953e39b3ac', 'Best friends'],
    ['1511632765486-a01980e01a18', 'Golden hour crew'],
    ['1518199266791-5375a83190b7', 'Heart bokeh'],
    ['1506368249639-73a05d6f6488', 'Walk together'],
  ],
  'Style & Treats': [
    ['1483985988355-763728e1935b', 'Shopping day'],
    ['1520006403909-838d6b92c22e', 'Wardrobe'],
    ['1490645935967-10de6ba17061', 'Healthy bowl'],
    ['1559181567-c3190ca9959b', 'Sweet cherries'],
  ],
  Dreamy: [
    ['1490750967868-88aa4486c946', 'Rainbow roses'],
    ['1508610048659-a06b669e3321', 'Bouquet'],
    ['1519681393784-d120267933ba', 'Milky way'],
    ['1531058020387-3be344556be6', 'Dusk sky'],
    ['1492684223066-81342ee5ff30', 'Confetti night'],
    ['1513151233558-d860c5398176', 'Confetti'],
    ['1506905925346-21bda4d32df4', 'Above the clouds'],
  ],
};

export const PHOTO_CATEGORIES = Object.entries(raw).map(([name, list]) => ({
  name,
  photos: list.map(([id, alt]) => ({
    id,
    alt,
    thumb: `${u(id)}?w=240&h=240&fit=crop&q=60`,
    src: `${u(id)}?w=1000&q=80`,
  })),
}));
