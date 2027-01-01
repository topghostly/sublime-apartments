import type { Img } from "./types";

// Every photo on the site: the client's own, taken at the property. Used by the pages, guides
// and apartments, so each photo's description is written once.

const at = (path: string, alt: string): Img => ({ src: `/images/${path}.webp`, alt });

export const building = {
  front: at(
    "building/front-evening",
    "The front of Sublime Apartments in the evening, with the outside lights on",
  ),
  courtyard: at("building/courtyard", "The compound, with the front doors of the flats on one side"),
  gate: at("building/gate", "Inside the gate, looking back at the building and the fence"),
  street: at("building/street", "Sublime Apartments from the road: a brown and grey building behind a fence"),
};

/** Four of the six two-bedroom flats. Each is named here by the painting in its living room. */
export const twoBedroom = {
  masksLiving: at(
    "2-bedroom/masks-living",
    "Living room with a round brown sofa, two chairs and a TV on the wall",
  ),
  masksBedroom: at(
    "2-bedroom/masks-bedroom",
    "Bedroom with a light brown bed, a wardrobe and a colourful painting",
  ),
  masksBedroom2: at("2-bedroom/masks-bedroom-2", "Second bedroom with a dark grey bed, AC and grey curtains"),
  masksDining: at("2-bedroom/masks-dining", "Dining table with gold chairs and a painting of masks"),
  masksBathroom: at(
    "2-bedroom/masks-bathroom",
    "White bathroom with a sink, a mirror, a toilet and a water heater",
  ),
  smartLock: at("2-bedroom/smart-lock", "Front door with a smart lock, seen from the living room"),
  skylineLiving: at(
    "2-bedroom/skyline-living",
    "Living room with a round cream sofa, a grey chair and tall paintings",
  ),
  skylineDining: at("2-bedroom/skyline-dining", "Dining table beside a painting of a city in the evening"),
  skylineBedroom: at(
    "2-bedroom/skyline-bedroom",
    "Bedroom with a cream bed, blue curtains and a colourful painting",
  ),
  skylineBed: at("2-bedroom/skyline-bed", "A neat bed with cream bedsheets"),
  musiciansLiving: at(
    "2-bedroom/musicians-living",
    "Living room with a long grey sofa, a round chair and a colourful painting",
  ),
  musiciansDining: at("2-bedroom/musicians-dining", "Dining table with gold chairs, next to the living room"),
  musiciansBedroom: at(
    "2-bedroom/musicians-bedroom",
    "Bedroom with a wide bed, AC and a red and blue painting",
  ),
  riverLiving: at("2-bedroom/river-living", "Living room with a big grey sofa facing the TV"),
  riverLounge: at("2-bedroom/river-lounge", "Grey sofa and TV, with the dining table at the back"),
  riverDining: at(
    "2-bedroom/river-dining",
    "Dining table beside a painting of a river, with the living room behind it",
  ),
  riverBedroom: at("2-bedroom/river-bedroom", "Bedroom with white bedsheets, long curtains and AC"),
};

export const miniFlat = {
  living: at("mini-flat/living", "Living room with a cream sofa and chair facing the TV"),
  lounge: at(
    "mini-flat/lounge",
    "Cream sofa and chair by the front door, with a colourful painting of a city",
  ),
  kitchen: at("mini-flat/kitchen", "Kitchen with a gas cooker, sink, microwave, fridge and washing machine"),
  bedroom: at("mini-flat/bedroom", "Bedroom with a grey bed, a wardrobe and a painting of flowers"),
  bedroomWindow: at("mini-flat/bedroom-window", "Grey bed beside two windows, with AC above"),
};

export const singleRoom = {
  room: at("single-room/room", "Private room with a big bed, a TV, a fridge and a microwave"),
  bed: at("single-room/bed", "Big bed with light grey bedsheets and a dark blue wall behind it"),
  wardrobe: at("single-room/wardrobe", "The bed, with a dark blue wardrobe, a fridge and a small table"),
};

/** One look at a two-bedroom flat: the painting it is known by and the rooms around it. */
export type Look = {
  /** Finishes the sentence "the two-bedroom flat with the ... painting". */
  name: string;
  painting: string;
  rooms: [Img, Img, Img];
};

// Photos of the other two flats have not been taken yet. The client has not said which flat
// number each of these is, so the site doesn't claim one.
export const looks: Look[] = [
  {
    name: "Musicians",
    painting: "/images/art/musicians.webp",
    rooms: [twoBedroom.musiciansLiving, twoBedroom.musiciansBedroom, twoBedroom.musiciansDining],
  },
  {
    name: "Masks",
    painting: "/images/art/masks.webp",
    rooms: [twoBedroom.masksLiving, twoBedroom.masksBedroom, twoBedroom.masksDining],
  },
  {
    name: "Skyline",
    painting: "/images/art/skyline.webp",
    rooms: [twoBedroom.skylineLiving, twoBedroom.skylineBedroom, twoBedroom.skylineDining],
  },
  {
    name: "River",
    painting: "/images/art/river.webp",
    rooms: [twoBedroom.riverLiving, twoBedroom.riverBedroom, twoBedroom.riverDining],
  },
];
