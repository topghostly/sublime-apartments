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
import { getListedApartments } from "@/lib/data/apartments";
import { getPosts } from "@/lib/data/blog";

export default async function Home() {
  const [apartments, posts] = await Promise.all([getListedApartments(), getPosts()]);
  // The featured apartment: the first one listed. Its sections hide if none is listed yet.
  const featured = apartments[0];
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
      {featured && (
        <>
          <Intro apartment={featured} />
          <Gallery apartment={featured} />
          <Amenities apartment={featured} />
          <Catalog apartments={apartments} />
        </>
      )}
      <HowItWorks />
      <Location />
      {posts.length > 0 && <BlogTeaser posts={posts} />}
      {featured && <ClosingCta />}
    </>
  );
}
