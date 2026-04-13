import React, { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useCart } from "@/lib/cart";
import { ShoppingBag, Menu, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const { totalItems } = useCart();
  const [location] = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <nav className="flex flex-col gap-6 mt-8">
                  <Link href="/" className="text-xl font-serif text-primary tracking-wide">Plaquior</Link>
                  <div className="flex flex-col gap-4 text-lg">
                    <Link href="/shop" className="hover:text-primary transition-colors">Shop All</Link>
                    <Link href="/shop?categoryId=1" className="hover:text-primary transition-colors">Necklaces</Link>
                    <Link href="/shop?categoryId=2" className="hover:text-primary transition-colors">Watches</Link>
                    <Link href="/shop?categoryId=3" className="hover:text-primary transition-colors">Rings</Link>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
            
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium tracking-wide">
              <Link href="/shop" className="hover:text-primary transition-colors">Shop</Link>
              <Link href="/shop?categoryId=1" className="hover:text-primary transition-colors">Necklaces</Link>
              <Link href="/shop?categoryId=2" className="hover:text-primary transition-colors">Watches</Link>
            </nav>
          </div>

          <Link href="/" className="absolute left-1/2 -translate-x-1/2 text-2xl font-serif text-primary tracking-widest font-semibold uppercase">
            PLAQUIOR
          </Link>

          <div className="flex items-center gap-2 md:gap-4">
            <Button variant="ghost" size="icon" className="hidden sm:flex text-foreground/80 hover:text-foreground">
              <Search className="h-5 w-5" />
              <span className="sr-only">Search</span>
            </Button>
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative text-foreground/80 hover:text-foreground">
                <ShoppingBag className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
                <span className="sr-only">Cart</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border bg-card text-card-foreground py-12 mt-12">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-left">
          <div className="md:col-span-2">
            <h3 className="font-serif text-xl text-primary mb-4 tracking-widest uppercase">Plaquior</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto md:mx-0">
              Curated affordable luxury. Gold-plated jewelry and premium watches designed to elevate your everyday style.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-sm tracking-widest uppercase">Shop</h4>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li><Link href="/shop" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><Link href="/shop?categoryId=1" className="hover:text-primary transition-colors">Necklaces</Link></li>
              <li><Link href="/shop?categoryId=2" className="hover:text-primary transition-colors">Watches</Link></li>
              <li><Link href="/shop?categoryId=3" className="hover:text-primary transition-colors">Rings</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-sm tracking-widest uppercase">Customer Care</h4>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li><span className="hover:text-primary transition-colors cursor-pointer">Contact Us</span></li>
              <li><span className="hover:text-primary transition-colors cursor-pointer">Shipping & Returns</span></li>
              <li><span className="hover:text-primary transition-colors cursor-pointer">FAQ</span></li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-8 border-t border-border text-center text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Plaquior. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
