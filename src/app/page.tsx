import { HeroSlider } from "@/components/home/HeroSlider";
import {
  BestsellersSection,
  BrandStorySection,
  NewArrivalsSection,
  ShopByStyleSection,
  TestimonialsSection,
  TrustStripSection,
  WatchAndBuySection,
} from "@/components/home/HomeSections";
import { getHeroBanners } from "@/lib/services/storefront";

export default function HomePage() {
  const banners = getHeroBanners();

  return (
    <>
      <HeroSlider banners={banners} />
      <TrustStripSection />
      <ShopByStyleSection />
      <BestsellersSection />
      <BrandStorySection />
      <TestimonialsSection />
      <NewArrivalsSection />
      <WatchAndBuySection />
    </>
  );
}
