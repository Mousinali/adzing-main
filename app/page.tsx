import HeroOpening from "@/components/HeroOpening";
import WhatWeDo from "@/components/WhatWeDo";
import Features from "@/components/Features";
import Process from "@/components/Process";
import WhyUs from "@/components/WhyUs";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
    <main>
      <HeroOpening />
      <WhatWeDo />
      <Features />
      <Process />
      <WhyUs />
      <Contact />
    </main>
    <Footer />
    </>
  );
}
