/* =====================================================================
   Jipbo prototype: product rules and copy you may want to change.
   Everything here is an assumption to confirm with the product team.
   ===================================================================== */
const CONFIG = {
  /* ---- Service ---- */
  city: 'Noida',
  horizonDays: 2,               // how many days ahead a customer can book (0 = today)
  deliveryFee: 40,              // flat fee in rupees (placeholder)
  defaultArea: 'Sector 62',     // also the map centre until the customer shares a location (Starbucks, Sector 62)
  defaultAddress: 'B-214, Sector 62, Noida',

  /* ---- Meal slots ----
     cutoff.daysBefore: 1 = the evening before, 0 = same day.
     window = delivery window shown to the customer. pickup = when the
     delivery partner collects from the cook's door. */
  meals: {
    breakfast: { label: 'Breakfast', window: '8:00 – 9:00 am',   pickup: '7:30 am',  cutoff: { daysBefore: 1, time: '20:00' } },
    lunch:     { label: 'Lunch',     window: '12:30 – 1:30 pm',  pickup: '12:00 pm', cutoff: { daysBefore: 1, time: '20:00' } },
    dinner:    { label: 'Dinner',    window: '7:30 – 8:30 pm',   pickup: '7:00 pm',  cutoff: { daysBefore: 0, time: '12:00' } }
  },

  /* ---- Demo clock ----
     The prototype runs on a pretend time so cut-offs can be shown at any hour.
     'real' uses the actual time. */
  defaultClock: '15:00',
  clockPresets: [['09:00', '9:00 am'], ['15:00', '3:00 pm'], ['21:30', '9:30 pm'], ['real', 'Real time']],

  /* ---- Delivery areas: approximate centre [lat, lng]. Used to sort cooks by distance
     and as the "you are here" point on the map (the browser's own location is not
     available inside this prototype). ---- */
  areas: {
    'Sector 62': [28.621488, 77.358160], 'Sector 63': [28.6200, 77.3790], 'Sector 50': [28.5740, 77.3650], 'Sector 52': [28.5810, 77.3600],
    'Sector 71': [28.5910, 77.3840], 'Sector 76': [28.5860, 77.3910], 'Indirapuram': [28.6410, 77.3700], 'Vaishali': [28.6470, 77.3430]
  },

  /* ---- Map ----
     tileUrl: OpenStreetMap by default (light prototype use only, keep the attribution). Use a hosted tile
       service for launch. If tiles cannot load (offline, or a page that blocks outside images) the map
       falls back to a plain grid. null forces the grid. Moving to Google Maps later replaces map.js only.
     rings: distance circles around "You", in km. */
  map: { tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', minZoom: 11, maxZoom: 17, rings: [1, 2, 4] },

  /* ---- Copy ---- */
  starters: [
    'Veg thali for 4, tomorrow lunch',
    'Biryani for 10, day after tomorrow',
    'Healthy breakfast for 2 tomorrow',
    'Jain dinner for 3 tomorrow'
  ],
  inChatPlaceholder: 'Message Basil',
  stages: [
    ['Confirmed',        'Your cook has accepted. You can cancel for free until the cut-off.'],
    ['Kitchen planning', 'The cut-off has passed. Your cook is planning and shopping for the day.'],
    ['Ready for pickup', 'Packed and waiting for the delivery partner.'],
    ['On the way',       'With the delivery partner.'],
    ['Delivered',        'Enjoy your meal.']
  ]
};
