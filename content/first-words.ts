// The words the apartments were first saved with in the admin (December 2026). lib/website-words.ts
// compares against them to tell whether the team has written their own yet. Don't edit these.
export const firstWords: Record<
  string,
  { tagline: string; summary: string; description: string[]; amenities: string[]; houseRules: string[] }
> = {
  "2-bedroom-oba-ile": {
    tagline: "Two bedrooms, a living room and a full kitchen, for up to four guests.",
    summary:
      "A two-bedroom apartment in Oba Ile, Akure, with a living room, a fitted kitchen and a washing machine of its own. Electricity and internet run around the clock, and the doors open with a smart lock.",
    description: [
      "A two-bedroom apartment in a quiet, secure part of Oba Ile, just inside First Gate. It suits a family visiting Akure, colleagues on a work trip, or anyone who wants more room than a hotel gives them.",
      "The living room has a sofa, a dining table and a TV. The kitchen is fitted and has its own washing machine, so a longer stay is easy.",
      "Both bedrooms have air conditioning, and a water heater means hot showers. Electricity and internet are on 24 hours a day.",
    ],
    amenities: [
      "24-hour electricity",
      "24-hour internet",
      "Smart lock doors",
      "Air conditioning",
      "Water heater for hot showers",
      "Fitted kitchen",
      "Washing machine in the apartment",
      "TV in the living room",
      "Safe, secure environment",
      "Quiet, serene area",
    ],
    houseRules: [
      "Only the guests registered with us may stay, up to 4.",
      "No pets or animals, for any reason. If one is found, the booking ends without a refund.",
      "Please don't rearrange the furniture.",
      "No eating in the bedrooms.",
      "Clean the kitchen after you use it.",
      "Switch off the lights, water heater, air conditioning and electronics when you aren't using them or when you go out.",
      "Close the windows and lock the doors when you leave.",
      "Tell the house manager at least 30 minutes before you check out, so they can inspect the apartment. Without that, the security deposit may be kept.",
      "Leaving after 12 noon is charged as a full extra day.",
      "Any damage to the apartment is paid for in full before you leave.",
    ],
  },
  "mini-flat-oba-ile": {
    tagline: "A one-bedroom flat with its own living room and kitchen, for up to two guests.",
    summary:
      "A mini flat for up to two guests: a bedroom, a separate living room and a fitted kitchen with a washing machine. Electricity and internet run around the clock.",
    description: [
      "A mini flat is a one-bedroom flat with its own living room and kitchen, so you get a private bedroom and somewhere separate to sit, eat and work. It suits a couple, or one person staying in Akure for more than a night or two.",
      "The kitchen is fitted and has a washing machine, and the bedroom has air conditioning. A water heater means hot showers, and the doors open with a smart lock.",
      "Electricity and internet are on 24 hours a day, in a quiet, secure part of Oba Ile, just inside First Gate.",
    ],
    amenities: [
      "24-hour electricity",
      "24-hour internet",
      "Smart lock doors",
      "Air conditioning",
      "Water heater for hot showers",
      "Fitted kitchen",
      "Washing machine in the flat",
      "Safe, secure environment",
      "Quiet, serene area",
    ],
    houseRules: [
      "Only the guests registered with us may stay, up to 2.",
      "No pets or animals, for any reason. If one is found, the booking ends without a refund.",
      "Please don't rearrange the furniture.",
      "No eating in the bedrooms.",
      "Clean the kitchen after you use it.",
      "Switch off the lights, water heater, air conditioning and electronics when you aren't using them or when you go out.",
      "Close the windows and lock the doors when you leave.",
      "Tell the house manager at least 30 minutes before you check out, so they can inspect the apartment. Without that, the security deposit may be kept.",
      "Leaving after 12 noon is charged as a full extra day.",
      "Any damage to the apartment is paid for in full before you leave.",
    ],
  },
  "single-room-oba-ile": {
    tagline: "A private room for one or two guests, for a night or a short stay.",
    summary:
      "Our most affordable option: a private room for up to two guests, with air conditioning, a smart lock on the door, and electricity and internet around the clock.",
    description: [
      "A private room for a night or a short stay in Akure, for one person or a couple who need a comfortable bed rather than a whole flat.",
      "The room has air conditioning, a water heater for hot showers and a smart lock on the door. Electricity and internet are on 24 hours a day, in a quiet, secure part of Oba Ile, just inside First Gate.",
    ],
    amenities: [
      "24-hour electricity",
      "24-hour internet",
      "Smart lock doors",
      "Air conditioning",
      "Water heater for hot showers",
      "Safe, secure environment",
      "Quiet, serene area",
    ],
    houseRules: [
      "Only the guests registered with us may stay, up to 2.",
      "No pets or animals, for any reason. If one is found, the booking ends without a refund.",
      "Please don't rearrange the furniture.",
      "No eating in the bedrooms.",
      "Switch off the lights, water heater, air conditioning and electronics when you aren't using them or when you go out.",
      "Close the windows and lock the doors when you leave.",
      "Tell the house manager at least 30 minutes before you check out, so they can inspect the apartment. Without that, the security deposit may be kept.",
      "Leaving after 12 noon is charged as a full extra day.",
      "Any damage to the apartment is paid for in full before you leave.",
    ],
  },
};
