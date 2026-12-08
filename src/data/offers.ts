export type OfferPrice = {
  id: string;
  label: string;
  regular: number;
  offer: number;
  unit: string;
  note?: string;
};

export type OfferDay = {
  day: number;
  date: string;
  title: string;
  description: string;
  overnight: string;
};

export type OfferImage = {
  src: string;
  alt: string;
};

export type OfferPlace = {
  name: string;
  note: string;
};

export type GroupOffer = {
  slug: string;
  title: string;
  eyebrow: string;
  dates: string;
  pickup: string;
  vehicle: string;
  summary: string;
  description: string;
  image: OfferImage;
  gallery: OfferImage[];
  places: OfferPlace[];
  prices: OfferPrice[];
  inclusions: string[];
  days: OfferDay[];
  notes: string[];
};

export const newYearManaliOffer: GroupOffer = {
  slug: "new-year-manali",
  title: "Ring in the New Year in Manali",
  eyebrow: "New Year offer",
  dates: "30 Dec 2026 – 3 Jan 2027",
  pickup: "Delhi pickup on 30 Dec",
  vehicle: "Traveller",
  summary:
    "Delhi to Manali by traveller for New Year, with Sissu and Atal Tunnel on the way in. Two nights in a 3/4-star hotel. College ID is mandatory for the student rate.",
  description:
    "A fixed group departure from Delhi. You travel by traveller, stay two nights in a 3/4-star hotel, and the route into Manali goes through Atal Tunnel with a stop at Sissu. The New Year price is ₹4,500 per student and ₹5,500 per non-student. The regular price is ₹6,500 per student and ₹7,500 per non-student. College ID is mandatory for the student rate — carry it on the trip.",
  image: {
    src: "/offers/new-year-manali.jpg",
    alt: "Friends around a bonfire above Manali at night, with snow peaks and town lights behind them",
  },
  gallery: [
    {
      src: "/offers/new-year-campfire.png",
      alt: "New Year group around a bonfire with Manali lights behind them",
    },
    {
      src: "/offers/new-year-campfire-poster.png",
      alt: "New Year Manali offer with the group by the fire and tents on either side",
    },
    {
      src: "/offers/new-year-traveller.png",
      alt: "White traveller on the snow road from Delhi towards Manali",
    },
    {
      src: "/offers/new-year-sights.png",
      alt: "Snow peaks, the Kasol river, and the Manikaran temple",
    },
  ],
  places: [
    { name: "Solang Valley", note: "Valley outing on 1 Jan." },
    { name: "Hadimba Mandir", note: "Temple visit in Manali on 31 Dec." },
    { name: "Mall Road", note: "Town stop in Manali the same evening." },
    { name: "Sissu", note: "Stop on the drive in, after the tunnel." },
    { name: "Atal Tunnel", note: "The traveller crosses it on the way to Manali." },
    { name: "Snow Point", note: "Covered with the Solang Valley outing." },
    { name: "Kasol", note: "On the return journey on 2 Jan." },
    { name: "Manikaran", note: "With Kasol, as time and the road allow." },
  ],
  prices: [
    {
      id: "student",
      label: "Student",
      regular: 6500,
      offer: 4500,
      unit: "per student",
      note: "College ID mandatory",
    },
    {
      id: "general",
      label: "Non-student",
      regular: 7500,
      offer: 5500,
      unit: "per non-student",
    },
  ],
  inclusions: [
    "Traveller from Delhi and back, including the drive through Atal Tunnel and the stop at Sissu.",
    "2-night stay in a 3/4-star hotel.",
    "2 buffet breakfasts and 2 dinners.",
    "DJ night.",
    "Bonfire.",
    "Sightseeing at Solang Valley, Hadimba Mandir, Mall Road, Sissu, Atal Tunnel, Snow Point, Kasol and Manikaran.",
  ],
  days: [
    {
      day: 1,
      date: "30 Dec 2026",
      title: "Delhi pickup",
      description:
        "Pickup from Delhi. The group leaves by traveller and travels overnight towards Manali.",
      overnight: "On the traveller",
    },
    {
      day: 2,
      date: "31 Dec 2026",
      title: "Atal Tunnel, Sissu and Manali",
      description:
        "The traveller crosses Atal Tunnel and stops at Sissu, then continues to Manali. Check in at the hotel. Local time covers Hadimba Temple and Mall Road. The evening is the New Year DJ night.",
      overnight: "Manali",
    },
    {
      day: 3,
      date: "1 Jan 2027",
      title: "Solang and Snow Point",
      description:
        "After breakfast, the day is for Solang Valley and Snow Point. Back in Manali for the bonfire in the evening.",
      overnight: "Manali",
    },
    {
      day: 4,
      date: "2 Jan 2027",
      title: "Kasol and Manikaran",
      description:
        "Check out after breakfast. Visit Kasol and Manikaran as time and the road allow, then the traveller starts back towards Delhi.",
      overnight: "On the traveller",
    },
    {
      day: 5,
      date: "3 Jan 2027",
      title: "Delhi drop",
      description: "Arrive in Delhi and drop at the pickup point agreed before departure.",
      overnight: "Tour ends in Delhi",
    },
  ],
  notes: [
    "College ID is mandatory for every traveller on the student rate. Carry the ID you booked with.",
    "The regular price is ₹6,500 per student and ₹7,500 per non-student. This New Year departure is ₹4,500 per student and ₹5,500 per non-student.",
    "Prices are per person for this fixed 30 Dec 2026 – 3 Jan 2027 departure.",
    "Time at Sissu, Atal Tunnel, Solang, Snow Point, Kasol and Manikaran depends on weather, traffic and local conditions.",
    "Monument tickets, adventure activities and meals other than the 2 breakfasts and 2 dinners are extra.",
  ],
};
