// Every video on the site: the client's own, cut by scripts/videos.sh. All of them are silent.
// Posters are the first frame, shown until the video has loaded (or instead of it, on a phone
// that is saving data).

import { miniFlat, singleRoom, twoBedroom } from "./photos";
import type { Img } from "./types";

const clip = (name: string, alt: string) => ({
  src: `/video/${name}.mp4`,
  poster: `/video/${name}.webp`,
  /** What the video shows, for people who can't see it. */
  alt,
});

export type Clip = ReturnType<typeof clip>;

export const clips = {
  building: clip("building", "Sublime Apartments seen from above, with the fence, the gate and the road"),
  gate: clip("gate", "The building from the road, then the gate, the compound and the front doors"),
  kitchen: clip("kitchen", "Gas cooker, microwave, fridge and washing machine in a mini flat"),
};

/** The top of the home page: a wide cut, and an upright one for phones. */
export const heroVideo = { wide: "/video/hero-wide.mp4", tall: "/video/hero-tall.mp4" };

export type ClipName = keyof typeof clips;

/** An upright video that walks through an apartment, one room after another. */
export type Tour = Clip & {
  /** Each room, in order, with the second it starts at and a photo of it if there is one. */
  rooms: { name: string; text: string; from: number; photo?: Img }[];
};

/** By apartment address (slug). An apartment without a video simply has no tour. */
export const tours: Record<string, Tour | undefined> = {
  "single-room-oba-ile": {
    ...clip("single-room", "A look around the single room: TV, fridge, wardrobe and bed"),
    rooms: [
      {
        name: "TV and fridge",
        text: "A TV on the wall, a fridge and a microwave.",
        from: 0,
        photo: singleRoom.room,
      },
      { name: "Wardrobe", text: "Space for your clothes and bags.", from: 2.3, photo: singleRoom.wardrobe },
      { name: "Bed", text: "A big bed for one or two people.", from: 4, photo: singleRoom.bed },
    ],
  },
  "mini-flat-oba-ile": {
    ...clip("mini-flat", "A look around a mini flat: living room, bedroom, kitchen and bathroom"),
    rooms: [
      {
        name: "Living room",
        text: "A sofa, chairs, AC and a TV on the wall.",
        from: 0,
        photo: miniFlat.living,
      },
      {
        name: "Bedroom",
        text: "A big bed, a wardrobe, a mirror and AC.",
        from: 4.1,
        photo: miniFlat.bedroom,
      },
      {
        name: "Kitchen",
        text: "A gas cooker, a microwave and a fridge.",
        from: 9.5,
        photo: miniFlat.kitchen,
      },
      {
        name: "Washing machine",
        text: "Wash your clothes inside the flat.",
        from: 14.37,
        photo: miniFlat.kitchen,
      },
      { name: "Bathroom", text: "A shower, a sink and a toilet.", from: 16.9 },
    ],
  },
  "2-bedroom-oba-ile": {
    ...clip("2-bedroom", "A look around a 2-bedroom apartment: living room, dining table and bedroom"),
    rooms: [
      {
        name: "Living room",
        text: "A long sofa with space for everybody.",
        from: 0,
        photo: twoBedroom.masksLiving,
      },
      { name: "Dining table", text: "Sit and eat together.", from: 3.47, photo: twoBedroom.masksDining },
      {
        name: "Bedroom",
        text: "There are two bedrooms. Both have AC.",
        from: 7.07,
        photo: twoBedroom.masksBedroom,
      },
    ],
  },
};
