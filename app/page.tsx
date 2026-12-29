import { HeroSection } from '@/components/sections/hero-section';
import { HowItWorksSection } from '@/components/sections/how-it-works-section';
import { FeaturedEquipmentSection } from '@/components/sections/featured-equipment-section';
import { CTASection } from '@/components/sections/cta-section';

export default function Home() {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <HowItWorksSection />
      <FeaturedEquipmentSection />
      <CTASection />
    </div>
  );
}
