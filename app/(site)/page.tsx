import { Hero } from "@/components/home/hero";
import { BookingBar } from "@/components/booking/booking-bar";
import { Container } from "@/components/ui/container";
import {
  Amenities,
  BlogTeaser,
  Catalog,
  ClosingCta,
  Gallery,
  HowItWorks,
  Intro,
  Location,
} from "@/components/home/sections";
import { apartments } from "@/content/apartments";
import { blogPosts } from "@/content/blog";

export default function Home() {
  const residence = apartments[0];
  const bookable = apartments.map(({ slug, name, maxGuests, minNights, booked }) => ({
    slug,
    name,
    maxGuests,
    minNights,
    booked,
  }));

  return (
    <>
      <Hero />
      <Container className="relative z-10 -mt-24 md:-mt-28">
        <BookingBar apartments={bookable} className="shadow-[0_30px_80px_-30px_rgb(0_0_0/0.45)]" />
      </Container>
      <Intro apartment={residence} />
      <Gallery apartment={residence} />
      <Amenities apartment={residence} />
      <Catalog apartments={apartments} />
      <HowItWorks />
      <Location />
      <BlogTeaser posts={blogPosts} />
      <ClosingCta apartment={residence} />
    </>
  );
}
