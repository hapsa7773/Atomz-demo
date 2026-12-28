import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Rail from '@/components/Rail';
import Shop from '@/components/Shop';
import { NewArrivals, BestSellers, World, Story, Newsletter, Feed, Footer } from '@/components/Sections';
import Store from '@/components/Store';
import Overlays from '@/components/Overlays';

export default function Page() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Rail />
        <Shop />
        <NewArrivals />
        <BestSellers />
        <World />
        <Story />
        <Feed />
        <Newsletter />
      </main>
      <Footer />
      <Store />
      <Overlays />
    </>
  );
}
