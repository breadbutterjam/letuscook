/* =====================================================================
   Jipbo prototype: product rules and copy you may want to change.
   Everything here is an assumption to confirm with the product team.
   ===================================================================== */
const CONFIG = {
  /* ---- Service ---- */
  city: 'Noida',
  horizonDays: 2,               // how many days ahead a customer can book (0 = today)
  deliveryFee: 40,              // flat fee in rupees (placeholder)
  defaultArea: 'Sector 62',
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

  /* ---- Delivery areas: rough x, y in km, used only to sort cooks by distance ---- */
  areas: {
    'Sector 62': [0, 0], 'Sector 63': [1.2, -0.7], 'Sector 50': [-0.6, -3.6], 'Sector 52': [-1.5, -3.1],
    'Sector 71': [2.5, -4.2], 'Sector 76': [3.6, -4.6], 'Indirapuram': [-8.4, 2.9], 'Vaishali': [-9.6, 1.2]
  },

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
