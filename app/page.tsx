import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Services } from "@/components/Services";
import { Gallery } from "@/components/Gallery";
import { Experience } from "@/components/Experience";
import { Team } from "@/components/Team";
import { Testimonials } from "@/components/Testimonials";
import { Instagram } from "@/components/Instagram";
import { Location } from "@/components/Location";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="bg-brand-black text-brand-off">
      <Nav />
      <Hero />
      <About />
      <Services />
      <Gallery />
      <Experience />
      <Team />
      <Testimonials />
      <Instagram />
      <Location />
      <Footer />
    </main>
  );
}
