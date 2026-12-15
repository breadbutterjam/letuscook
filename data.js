/* =====================================================================
   Jipbo prototype: sample data. Every cook, price and rating is invented.
   pal = [plate background, bowl A, bowl B, bowl C] for the illustration.
   cu  = cuisine keys Basil can match on.
   ===================================================================== */
const COOKS = [
  {
    id: 'sunita', name: 'Sunita Sharma', kitchen: "Sunita's Kitchen", cuisine: 'Punjabi', cu: ['punjabi'],
    area: 'Sector 62', diet: 'veg', tags: ['Pure veg'], meals: ['breakfast', 'lunch', 'dinner'], cap: 20, rating: 4.8,
    pal: ['#f4d9a8', '#d9822b', '#8a3b12', '#e8b04a'],
    about: 'Cooking for a family of six for thirty years. Slow-cooked dal makhani, fresh rotis and paneer set at home.',
    menu: [
      { id: 'dm', name: 'Dal makhani thali', desc: 'Dal makhani, jeera rice, 2 rotis, salad', price: 220, serves: 1, meals: ['lunch', 'dinner'] },
      { id: 'rc', name: 'Rajma chawal', desc: 'Rajma, steamed rice, onion salad', price: 160, serves: 1, meals: ['lunch', 'dinner'] },
      { id: 'pb', name: 'Paneer butter masala combo', desc: 'Paneer butter masala, 2 rotis, rice', price: 240, serves: 1, meals: ['lunch', 'dinner'] },
      { id: 'ap', name: 'Aloo paratha (2) with curd', desc: 'Stuffed parathas, curd, pickle', price: 110, serves: 1, meals: ['breakfast'] },
      { id: 'ck', name: 'Chole kulche', desc: 'Spiced chole, two kulche, onions', price: 130, serves: 1, meals: ['breakfast'] }
    ]
  },
  {
    id: 'meena', name: 'Meena Iyer', kitchen: "Amma's Tiffin", cuisine: 'Tamil', cu: ['south'],
    area: 'Sector 63', diet: 'veg', tags: ['Pure veg'], meals: ['breakfast', 'lunch'], cap: 12, rating: 4.9,
    pal: ['#cfe6c2', '#5f9a3e', '#e6b93a', '#f0efe2'],
    about: 'Home-style Tamil breakfast and lunch from a Chennai family recipe book. Fresh batter every morning.',
    menu: [
      { id: 'idl', name: 'Idli sambar (4)', desc: 'Steamed idlis, sambar, two chutneys', price: 90, serves: 1, meals: ['breakfast'] },
      { id: 'mdo', name: 'Masala dosa', desc: 'Crisp dosa, potato masala, sambar, chutney', price: 120, serves: 1, meals: ['breakfast'] },
      { id: 'cr', name: 'Curd rice meal', desc: 'Curd rice, pickle, poriyal, papad', price: 150, serves: 1, meals: ['lunch'] },
      { id: 'sr', name: 'Sambar rice meal', desc: 'Sambar rice, two poriyals, rasam, papad', price: 170, serves: 1, meals: ['lunch'] }
    ]
  },
  {
    id: 'rukhsana', name: 'Rukhsana Khan', kitchen: "Rukhsana's Dastarkhwan", cuisine: 'Awadhi', cu: ['awadhi', 'biryani'],
    area: 'Sector 50', diet: 'nonveg', tags: ['Non-veg'], meals: ['lunch', 'dinner'], cap: 40, rating: 4.7,
    pal: ['#e9cfc2', '#a8431f', '#d8a24a', '#6d2b17'],
    about: 'Dum biryani and slow korma the way her family in Lucknow makes them. Cooks for parties of up to forty.',
    menu: [
      { id: 'cb', name: 'Chicken biryani', desc: 'Dum biryani, raita, salan', price: 280, serves: 1, meals: ['lunch', 'dinner'] },
      { id: 'vb', name: 'Veg biryani', desc: 'Dum veg biryani, raita, salan', price: 220, serves: 1, meals: ['lunch', 'dinner'] },
      { id: 'mk', name: 'Mutton korma with sheermal (2)', desc: 'Slow-cooked korma, two sheermal', price: 380, serves: 1, meals: ['lunch', 'dinner'] },
      { id: 'pt', name: 'Biryani party tray (serves 10)', desc: 'Chicken or veg dum biryani, raita, salan', price: 2600, serves: 10, meals: ['lunch', 'dinner'] }
    ]
  },
  {
    id: 'kamla', name: 'Kamla Devi', kitchen: "Kamla's Rasoi", cuisine: 'Ghar ka khana', cu: ['homestyle'],
    area: 'Sector 71', diet: 'veg', tags: ['Pure veg'], meals: ['breakfast', 'lunch', 'dinner'], cap: 15, rating: 4.6,
    pal: ['#f0e0b8', '#7a8f2f', '#c8742a', '#b0522a'],
    about: 'Everyday food from a UP and Bihar kitchen: simple dal, seasonal sabzi, rotis off the tawa.',
    menu: [
      { id: 'dt', name: 'Dal, sabzi, roti, rice thali', desc: 'Seasonal sabzi, dal tadka, 3 rotis, rice', price: 130, serves: 1, meals: ['lunch', 'dinner'] },
      { id: 'lc', name: 'Litti chokha (3)', desc: 'Sattu litti, baingan chokha, chutney', price: 150, serves: 1, meals: ['lunch', 'dinner'] },
      { id: 'ps', name: 'Poori sabzi', desc: 'Four pooris, aloo sabzi, halwa', price: 90, serves: 1, meals: ['breakfast'] }
    ]
  },
  {
    id: 'priya', name: 'Priya Shah', kitchen: "Priya's Satvik Kitchen", cuisine: 'Gujarati, Jain', cu: ['gujarati'],
    area: 'Sector 52', diet: 'veg', tags: ['Pure veg', 'Jain'], meals: ['breakfast', 'lunch', 'dinner'], cap: 12, rating: 4.8,
    pal: ['#e5dcf0', '#8a5fb0', '#e0a93d', '#c75b7a'],
    about: 'Gujarati thalis made without onion or garlic, with a separate Jain-only kitchen setup.',
    menu: [
      { id: 'gt', name: 'Gujarati thali (Jain)', desc: 'Dal, kadhi, 2 sabzis, rotli, rice, sweet', price: 240, serves: 1, meals: ['lunch', 'dinner'] },
      { id: 'kk', name: 'Khichdi kadhi', desc: 'Moong dal khichdi, kadhi, papad', price: 180, serves: 1, meals: ['lunch', 'dinner'] },
      { id: 'th', name: 'Thepla with chhunda and curd', desc: 'Methi thepla (4), chhunda, curd', price: 110, serves: 1, meals: ['breakfast'] }
    ]
  },
  {
    id: 'ananya', name: 'Ananya Rao', kitchen: 'Green Bowl by Ananya', cuisine: 'Healthy', cu: ['healthy'],
    area: 'Sector 76', diet: 'veg', tags: ['Pure veg'], meals: ['breakfast', 'lunch'], cap: 10, rating: 4.7,
    pal: ['#d6ebe0', '#3f8f6a', '#e3b54a', '#8fc16a'],
    about: 'Light, high-protein bowls and millet breakfasts. Less oil, more vegetables, made in small batches.',
    menu: [
      { id: 'qb', name: 'Quinoa power bowl', desc: 'Quinoa, roasted veg, chickpeas, tahini', price: 220, serves: 1, meals: ['lunch'] },
      { id: 'pp', name: 'Grilled paneer salad bowl', desc: 'Paneer, greens, seeds, lemon dressing', price: 250, serves: 1, meals: ['lunch'] },
      { id: 'mu', name: 'Millet upma', desc: 'Foxtail millet upma, coconut chutney', price: 140, serves: 1, meals: ['breakfast'] },
      { id: 'oo', name: 'Overnight oats', desc: 'Oats, chia, fruit, almond milk', price: 130, serves: 1, meals: ['breakfast'] }
    ]
  }
];

/* Sample customers shown in the cook's order list. [first name, area, quantity, menu index] */
const SEED_CUSTOMERS = [['Neha', 'Sector 63', 2, 0], ['Rohit', 'Sector 62', 1, 1], ['Isha', 'Sector 71', 3, 0]];

/* Notes shown in the Prototype panel: decisions made, assumptions, open questions. */
const NOTES = {
  decisions: [
    'Starter prompts on the home page fill the input. Nothing is sent until the customer presses send. Quick replies inside a chat answer a question Basil just asked, so those send straight away.',
    'Each screen has one scroll area. The chat scrolls inside itself and the page behind it stays still. The logo always goes home.',
    'The cut-off for a slot is shown before the customer commits: in chat, on the cook profile and at checkout.',
    'The cook auto-accepts. The customer can cancel free until the cut-off. If the customer or the cook cancels, the money is refunded and Basil offers the next closest matching cook.',
    'A refund from a cancelled order is applied to the replacement order, instead of going back to UPI and being charged again.',
    'Phone numbers typed into the order chat are hidden. Both sides stay on Jipbo.',
    'After the cut-off the cook sees one consolidated prep list for the slot, then marks each order ready.',
    'Home page: a jump bar appears after the hero so people know what else is on the page. One theme across all pages.'
  ],
  assumptions: [
    'Breakfast and lunch cut-off at 8:00 pm the evening before. Dinner at 12:00 pm the same day.',
    'Delivery windows and pickup times (see config.js). Flat ₹40 delivery fee.',
    'Customers can book up to two days ahead.',
    'All cooks, prices, ratings and distances are invented.'
  ],
  open: [
    'If no replacement cook is available after a cancellation, do we refund and stop, or widen the area?',
    'Can the cook decline an order before the cut-off, or only cancel it?',
    'What happens when a cook marks nothing ready by pickup time?',
    'Can a customer change the menu or headcount after paying, before the cut-off?',
    'How do bulk orders (10+) differ: deposit, longer notice, minimum order?',
    'How and when are cooks paid out, and do they see it before it happens?'
  ]
};
