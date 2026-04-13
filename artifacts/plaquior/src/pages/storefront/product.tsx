import { StorefrontLayout } from "@/components/storefront/layout";
import { useGetProduct } from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { getGetProductQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { motion } from "framer-motion";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const { addItem } = useCart();
  const { toast } = useToast();
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: product, isLoading, isError } = useGetProduct(productId, {
    query: {
      enabled: !!productId,
      queryKey: getGetProductQueryKey(productId),
      retry: false
    }
  });

  if (isError) {
    setLocation("/not-found");
    return null;
  }

  if (isLoading || !product) {
    return (
      <StorefrontLayout>
        <div className="container mx-auto px-4 py-12 md:py-24 animate-pulse">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="bg-muted aspect-[3/4] w-full" />
            <div className="space-y-6 pt-8">
              <div className="h-8 bg-muted w-2/3" />
              <div className="h-6 bg-muted w-1/3" />
              <div className="h-32 bg-muted w-full" />
              <div className="h-12 bg-muted w-full" />
            </div>
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  const images = product.images?.length ? product.images : ["/placeholder-1.png"];
  const isOnSale = product.discountedPrice !== null && product.discountedPrice < product.price;
  const currentPrice = isOnSale ? product.discountedPrice! : product.price;

  const handleAddToCart = () => {
    addItem(product);
    toast({
      title: "Added to Cart",
      description: `${product.title} has been added to your cart.`,
    });
  };

  const handleWhatsAppOrder = () => {
    const text = encodeURIComponent(`Hi, I'm interested in ordering the ${product.title} ($${currentPrice}). Is it still available?`);
    window.open(`https://wa.me/212600000000?text=${text}`, "_blank");
  };

  return (
    <StorefrontLayout>
      <div className="container mx-auto px-4 py-12 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-24">
          
          {/* Images */}
          <div className="space-y-4">
            <div className="bg-muted aspect-[3/4] relative overflow-hidden">
              <motion.img
                key={selectedImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                src={images[selectedImage]}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              {isOnSale && (
                <div className="absolute top-4 right-4 bg-destructive text-destructive-foreground px-3 py-1.5 text-xs font-semibold tracking-wider uppercase">
                  Sale
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`shrink-0 w-20 aspect-[3/4] relative overflow-hidden ${selectedImage === idx ? 'ring-2 ring-primary ring-offset-2' : 'opacity-60 hover:opacity-100 transition-opacity'}`}
                  >
                    <img src={img} alt={`${product.title} view ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col pt-4 md:pt-12">
            {product.categoryName && (
              <span className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4 block">
                {product.categoryName}
              </span>
            )}
            
            <h1 className="text-4xl md:text-5xl font-serif leading-tight mb-6">{product.title}</h1>
            
            <div className="flex items-center gap-4 text-2xl mb-8">
              {isOnSale ? (
                <>
                  <span className="text-primary font-medium">${product.discountedPrice}</span>
                  <span className="text-muted-foreground line-through text-lg">${product.price}</span>
                </>
              ) : (
                <span className="text-foreground font-medium">${product.price}</span>
              )}
            </div>

            <div className="prose prose-sm md:prose-base dark:prose-invert text-muted-foreground font-light leading-relaxed mb-10">
              <p>{product.description || "No description available."}</p>
            </div>

            <div className="space-y-6 mt-auto pb-12 border-b border-border">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${product.inStock ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm font-medium uppercase tracking-wider">
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <div className="grid gap-4">
                <Button 
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                  className="w-full rounded-none py-6 text-sm tracking-widest uppercase font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Add to Cart
                </Button>
                
                <Button 
                  onClick={handleWhatsAppOrder}
                  disabled={!product.inStock}
                  variant="outline"
                  className="w-full rounded-none py-6 text-sm tracking-widest uppercase font-semibold border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  Order via WhatsApp
                </Button>
              </div>
            </div>

            <div className="pt-8 text-sm text-muted-foreground space-y-2">
              <p>Free shipping on orders over $200</p>
              <p>30-day return policy</p>
            </div>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
