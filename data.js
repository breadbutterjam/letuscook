/* =====================================================================
   Jipbo prototype: sample data. Every cook, price and rating is invented.
   pal = [plate background, bowl A, bowl B, bowl C] for the illustration.
   cu  = cuisine keys Basil can match on.
   ===================================================================== */
/* Cooks (profiles, locations, menus, image paths) live in data/cooks.json.
   boot.js loads them into this list. In production this is the backend. */
let COOKS = [];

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
    'All cooks, prices, ratings and distances are invented. Cook and dish images are generated illustrations: swap the paths in data/cooks.json for real photos.',
    'Map pins sit near, not on, a cook\'s home. Cook locations here are invented; in production they would be rounded or offset on purpose to protect privacy.',
    'The map uses a plain grid base for now. Street tiles (OpenStreetMap, or Google Maps later) are one setting in config.js.'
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
