import { StorefrontLayout } from "@/components/storefront/layout";
import { ProductCard } from "@/components/storefront/product-card";
import { useGetFeaturedProducts } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { data: featuredProducts, isLoading } = useGetFeaturedProducts();

  return (
    <StorefrontLayout>
      <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/placeholder-1.png"
            alt="Hero background"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-5xl md:text-7xl font-serif mb-6 tracking-wide"
          >
            Timeless Elegance
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="text-lg md:text-xl font-light mb-10 max-w-xl mx-auto"
          >
            Discover our curated collection of gold-plated jewelry and premium watches.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
          >
            <Link href="/shop">
              <Button size="lg" className="bg-white text-black hover:bg-white/90 rounded-none px-8 py-6 text-sm tracking-widest uppercase font-semibold">
                Explore Collection
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-serif tracking-wide">Featured Pieces</h2>
            <Link href="/shop" className="text-sm tracking-widest uppercase text-muted-foreground hover:text-primary transition-colors pb-1 border-b border-transparent hover:border-primary">
              View All
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse space-y-4">
                  <div className="bg-muted aspect-[3/4]" />
                  <div className="h-4 bg-muted w-2/3" />
                  <div className="h-4 bg-muted w-1/3" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {featuredProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-24 bg-muted">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="aspect-[4/5] relative">
              <img src="/placeholder-2.png" alt="Luxury watch" className="w-full h-full object-cover" />
            </div>
            <div className="space-y-6">
              <h2 className="text-4xl font-serif tracking-wide">The Art of Time</h2>
              <p className="text-muted-foreground leading-relaxed text-lg font-light">
                Our luxury watch collection blends classic design with modern precision. Every piece is crafted to make a statement while standing the test of time.
              </p>
              <div className="pt-4">
                <Link href="/shop?categoryId=2">
                  <Button variant="outline" className="rounded-none px-8 py-6 text-sm tracking-widest uppercase font-semibold">
                    Shop Watches
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}
