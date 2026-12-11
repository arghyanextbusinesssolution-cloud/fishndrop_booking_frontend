import { VENUE_FACTS as V, type Faq } from "./venueSchema";

/**
 * /celebrate/<slug>/ — pages written for the questions people ask Google and AI assistants
 * ("birthday party venue in Brooklyn", "things to do in Brooklyn to celebrate", …).
 * Only approved facts (see backend/src/ai/knowledge.ts). Don't add claims about parking, outside food,
 * kids or dress code — those aren't confirmed.
 */

export interface CelebratePage {
  slug: string;
  /** Short name for links and breadcrumbs. */
  name: string;
  /** <title> and social title. */
  title: string;
  description: string;
  h1: string;
  intro: string;
  image: string;
  /** "Why Tropica" points specific to this occasion. */
  reasons: { title: string; text: string; href?: string; cta?: string }[];
  faqs: Faq[];
}

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Facts every page repeats, phrased as answers. */
const COMMON_FAQS: Faq[] = [
  {
    q: "How much does it cost to rent Tropica?",
    a: `Tropica is a flat ${money(V.basePrice)} for the whole venue for the first ${V.includedHours} hours, for any group up to ${V.standing} guests — the price doesn't change with your guest count. Extra hours are ${money(V.extraHourPrice)} each, up to ${V.maxHours} hours in total. A ${money(V.deposit)} deposit holds your date and counts toward the total; the balance is due 72 hours before the event.`
  },
  {
    q: "How many guests does Tropica hold?",
    a: `Up to ${V.seated} guests seated, or up to ${V.standing} guests standing (cocktail-style). There is no guest minimum.`
  },
  {
    q: "Where is Tropica?",
    a: `Tropica is at ${V.address}, in East New York, Brooklyn.`
  },
  {
    q: "What's included when I book?",
    a: `You get the whole venue to yourselves — no other parties — plus two large-screen TVs, two complimentary bottles of champagne, surround-sound speakers with Bluetooth or DJ hookup, and an on-site helper for cleanup and guest support.`
  },
  {
    q: "Can I add a DJ, photographer or catering?",
    a: `Yes. A DJ is ${money(V.djPrice)} for up to five hours, and photography is ${money(V.photographerPrice)} for two hours with about 50 edited photos. Catering is available through partner restaurants — Caribbean, soul food and Mexican — and is quoted separately. You're also welcome to bring your own decorations or decorator.`
  },
  {
    q: "What times can I book?",
    a: `Events can start on the hour from 10 AM to 11 PM and must end by 3 AM. Rentals run ${V.includedHours} to ${V.maxHours} hours.`
  },
  {
    q: "Can I see the venue before booking?",
    a: "Yes. Browse the photo gallery, ask our team for a virtual tour, or book an in-person walkthrough on our website."
  }
];

export const CELEBRATE_PAGES: CelebratePage[] = [
  {
    slug: "birthday-party-venue-brooklyn",
    name: "Birthday Party Venue",
    title: "Birthday Party Venue in Brooklyn, NY | Private Space | Tropica",
    description: `Celebrate your birthday at Tropica, a private tropical-garden venue in Brooklyn. The whole space for up to ${V.standing} guests, ${money(V.basePrice)} for ${V.includedHours} hours, with TVs, sound system and champagne included.`,
    h1: "A Private Birthday Party Venue in Brooklyn",
    intro: `Tropica is a private event space in Brooklyn wrapped floor to ceiling in greenery and red blooms, under a warm timber roof strung with lights. Book the whole venue for your birthday — just your people, your music and your celebration, for up to ${V.standing} guests.`,
    image: "/home/tropica-garden-tables.jpg",
    reasons: [
      { title: "The whole space is yours", text: "No other parties and no strangers — Tropica is booked for one celebration at a time." },
      { title: "One flat price", text: `${money(V.basePrice)} for ${V.includedHours} hours whether you invite 10 friends or ${V.standing}. No per-person pricing.` },
      { title: "Party-ready", text: "Surround sound with Bluetooth or DJ hookup, two big-screen TVs for slideshows, and two bottles of champagne to toast with." },
      { title: "Late nights welcome", text: "Start as late as 11 PM and keep the party going until 3 AM." }
    ],
    faqs: [
      {
        q: "Is Tropica good for a milestone birthday like a 30th, 40th or 50th?",
        a: `Yes. The whole venue is private to your group, it fits up to ${V.seated} seated or ${V.standing} standing, and you can add a DJ, photographer and catering.`
      },
      ...COMMON_FAQS
    ]
  },
  {
    slug: "baby-shower-venue-brooklyn",
    name: "Baby & Bridal Shower Venue",
    title: "Baby Shower & Bridal Shower Venue in Brooklyn | Tropica",
    description: `Host your baby shower or bridal shower at Tropica, a private garden-style venue in Brooklyn. Seats ${V.seated}, up to ${V.standing} standing, ${money(V.basePrice)} for ${V.includedHours} hours. Bring your own decor.`,
    h1: "A Baby Shower & Bridal Shower Venue in Brooklyn",
    intro: `Tropica's lush garden setting — living greenery, velvet seating, marble-and-gold tables — makes a beautiful backdrop for a baby shower or bridal shower in Brooklyn. You book the whole venue, so it's a private, relaxed space for family and friends.`,
    image: "/home/tropica-venue.jpg",
    reasons: [
      { title: "Already decorated", text: "The greenery, lights and floral walls do most of the work — add your own theme on top." },
      { title: "Bring your decorator", text: "Outside decorations are welcome, and our team can quote custom decor if you'd like help." },
      { title: "Seated for games and gifts", text: `Seats up to ${V.seated} guests for games, gift opening and a meal.` },
      { title: "Food covered", text: "Partner catering in Caribbean, soul food or Mexican, plus a kitchen for refrigeration." }
    ],
    faqs: [
      {
        q: "Can we bring our own decorations for a baby shower?",
        a: "Yes. Outside decorations are allowed — bring your own or your decorator's. Tropica also offers custom decor, priced on request."
      },
      ...COMMON_FAQS
    ]
  },
  {
    slug: "private-event-space-brooklyn",
    name: "Private Event Space",
    title: "Private Event Space in Brooklyn, NY | Tropica Venue",
    description: `Rent Tropica, a private event space in Brooklyn for birthdays, showers, graduations, repasses and corporate events. Whole venue, up to ${V.standing} guests, from ${money(V.basePrice)} for ${V.includedHours} hours.`,
    h1: "Private Event Space for Rent in Brooklyn",
    intro: `Tropica is a private, tropical-garden event space at ${V.address}. Rent the whole venue for birthdays, showers, graduations, corporate and networking events, repasses and private celebrations — for up to ${V.seated} guests seated or ${V.standing} standing.`,
    image: "/home/tropica-lounge-aisle.jpg",
    reasons: [
      { title: "Truly private", text: "One booking at a time — the whole venue is yours for the length of your event." },
      { title: "Simple pricing", text: `${money(V.basePrice)} for ${V.includedHours} hours, ${money(V.extraHourPrice)} per extra hour, up to ${V.maxHours} hours. No guest minimum.` },
      { title: "Book online", text: "Check your date and reserve with a deposit on our website — no back-and-forth emails." },
      { title: "For every occasion", text: "From celebrations to repasses and celebrations of life, our team helps you plan with care." }
    ],
    faqs: [
      {
        q: "What kinds of events can I host at Tropica?",
        a: `Birthday parties, baby showers, bridal showers, graduations, corporate events, networking events, repasses, memorial gatherings, celebrations of life and other private celebrations.`
      },
      {
        q: "What if I have more than 50 guests?",
        a: `Tropica holds up to ${V.standing} guests standing. For larger groups, our team can help you look at partner venues — call ${V.phoneDisplay}.`
      },
      ...COMMON_FAQS
    ]
  },
  {
    slug: "corporate-event-venue-brooklyn",
    name: "Corporate & Networking Event Venue",
    title: "Corporate & Networking Event Venue in Brooklyn | Tropica",
    description: `Book Tropica for a team celebration, client dinner or networking night in Brooklyn. Private venue with two large-screen TVs and a sound system, up to ${V.standing} guests, from ${money(V.basePrice)}.`,
    h1: "A Corporate & Networking Event Venue in Brooklyn",
    intro: `Looking for somewhere memorable for a team party, client dinner, launch or networking night in Brooklyn? Tropica is a private garden-style venue with screens and sound ready to go — and you can sell tickets to a networking event right through Tropica.`,
    image: "/home/tropica-neon-window.jpg",
    reasons: [
      { title: "Present on two screens", text: "Two large-screen TVs for slides, videos and sponsor loops." },
      { title: "Sound included", text: "Surround-sound speakers with Bluetooth or DJ hookup." },
      { title: "Sell tickets with Tropica", text: "Running a ticketed networking event? Create it on Tropica, sell tickets or free RSVPs, and check guests in with QR codes." },
      { title: "Predictable cost", text: `One flat venue price — ${money(V.basePrice)} for ${V.includedHours} hours — for up to ${V.standing} guests.` }
    ],
    faqs: [
      {
        q: "Can I sell tickets to a networking event at Tropica?",
        a: "Yes. Create your event on Tropica, sell paid tickets or take free RSVPs, share your event link, and check guests in with QR codes. Tropica charges a 5% platform fee on paid tickets, plus Stripe processing."
      },
      ...COMMON_FAQS
    ]
  },
  {
    slug: "things-to-do-in-brooklyn-to-celebrate",
    name: "Ways to Celebrate in Brooklyn",
    title: "Things to Do in Brooklyn to Celebrate | Party Ideas | Tropica",
    description:
      "Looking for something to do in Brooklyn for a birthday, anniversary or special occasion? Rent a private garden venue, go to a ticketed event, or host your own party at Tropica.",
    h1: "Things to Do in Brooklyn to Celebrate",
    intro:
      "Have a birthday, promotion, anniversary or reunion coming up? Here are ways to celebrate at Tropica in Brooklyn — whether you want a whole private venue for your group or a night out at an event.",
    image: "/home/tropica-entrance.jpg",
    reasons: [
      {
        title: "Throw a private garden party",
        text: `Book the whole Tropica venue for your group — up to ${V.standing} guests, ${money(V.basePrice)} for ${V.includedHours} hours — with a DJ, photographer and catering available.`,
        href: "/book-venue/",
        cta: "Check your date"
      },
      { title: "Go to an event", text: "Browse upcoming ticketed parties and events listed on Tropica and buy tickets online.", href: "/events/", cta: "See events" },
      { title: "Plan an intimate dinner", text: "Reserve a table for a smaller celebration with friends or family.", href: "/book-table/", cta: "Reserve a table" },
      { title: "Host your own ticketed party", text: "Promoters and hosts can create an event, sell tickets or free RSVPs and check guests in with QR codes.", href: "/create-event/", cta: "Create an event" }
    ],
    faqs: [
      {
        q: "What's a good place in Brooklyn to celebrate a birthday with a group?",
        a: `Tropica, at ${V.address}, is a private tropical-garden venue you can book for your whole group — up to ${V.seated} seated or ${V.standing} standing — for ${money(V.basePrice)} for ${V.includedHours} hours.`
      },
      ...COMMON_FAQS
    ]
  }
];

export const getCelebratePage = (slug: string) => CELEBRATE_PAGES.find((p) => p.slug === slug);
