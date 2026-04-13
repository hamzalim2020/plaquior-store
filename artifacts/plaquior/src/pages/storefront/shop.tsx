import { StorefrontLayout } from "@/components/storefront/layout";
import { ProductCard } from "@/components/storefront/product-card";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Shop() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const categoryIdParam = searchParams.get("categoryId");
  
  const [categoryId, setCategoryId] = useState<number | null>(categoryIdParam ? parseInt(categoryIdParam) : null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: categories } = useListCategories();
  
  // Use a debounced search query for the API
  const [debouncedSearch, setDebouncedSearch] = useState("");
  
  const { data: products, isLoading } = useListProducts({
    ...(categoryId != null ? { categoryId } : {}),
    ...(inStockOnly ? { inStock: "true" } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });

  return (
    <StorefrontLayout>
      <div className="container mx-auto px-4 py-12 md:py-24">
        <h1 className="text-4xl md:text-5xl font-serif text-center mb-16 tracking-wide">Shop Collection</h1>
        
        <div className="flex flex-col md:flex-row gap-12">
          {/* Filters Sidebar */}
          <aside className="w-full md:w-64 space-y-10 shrink-0">
            <div className="space-y-4">
              <Label className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">Search</Label>
              <Input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  const val = e.target.value;
                  setTimeout(() => setDebouncedSearch(val), 500);
                }}
                className="rounded-none border-border bg-transparent"
              />
            </div>

            <div className="space-y-4">
              <Label className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">Categories</Label>
              <div className="space-y-3">
                <button
                  onClick={() => setCategoryId(null)}
                  className={`block text-sm ${categoryId === null ? "font-semibold text-primary" : "text-muted-foreground hover:text-foreground"}`}
                >
                  All Products
                </button>
                {categories?.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategoryId(cat.id)}
                    className={`block text-sm ${categoryId === cat.id ? "font-semibold text-primary" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">Availability</Label>
              <div className="flex items-center space-x-3">
                <Switch
                  id="in-stock"
                  checked={inStockOnly}
                  onCheckedChange={setInStockOnly}
                />
                <Label htmlFor="in-stock" className="text-sm font-normal cursor-pointer">In Stock Only</Label>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse space-y-4">
                    <div className="bg-muted aspect-[3/4]" />
                    <div className="h-4 bg-muted w-2/3" />
                    <div className="h-4 bg-muted w-1/3" />
                  </div>
                ))}
              </div>
            ) : products?.length === 0 ? (
              <div className="text-center py-24 bg-muted/50">
                <p className="text-muted-foreground text-lg">No products found matching your criteria.</p>
                <Button 
                  variant="outline" 
                  className="mt-6 rounded-none"
                  onClick={() => {
                    setCategoryId(null);
                    setInStockOnly(false);
                    setSearchQuery("");
                    setDebouncedSearch("");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
                {products?.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
