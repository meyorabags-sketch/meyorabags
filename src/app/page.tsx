import { HeroSlider } from "@/components/home/HeroSlider";
import {
  BestsellersSection,
  BrandStorySection,
  CommunityGallerySection,
  MadeForMomentSection,
  NewArrivalsSection,
  ReviewsTab,
  ShopByStyleSection,
  TestimonialsSection,
  TrustStripSection,
  WholesaleCtaSection,
  WatchAndBuySection,
} from "@/components/home/HomeSections";
import { getHeroBanners } from "@/lib/services/storefront";

export default function HomePage() {
  const banners = getHeroBanners();

  return (
    <>
      <HeroSlider banners={banners} />
      <ReviewsTab />
      <TrustStripSection />
      <ShopByStyleSection />
      <NewArrivalsSection />
      <MadeForMomentSection />
      <BestsellersSection />
      <WatchAndBuySection />
      <WholesaleCtaSection />
      <BrandStorySection />
      <TestimonialsSection />
      <CommunityGallerySection />
    </>
  );
}
