import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";

export function ProductCard({ product }: { product: Product }) {
  const imageUrl = product.images?.[0] || "/placeholder-1.png";
  const isOnSale = product.discountedPrice !== null && product.discountedPrice < product.price;

  return (
    <Link href={`/products/${product.id}`} className="group block outline-none">
      <div className="relative overflow-hidden bg-muted aspect-[3/4]">
        <img
          src={imageUrl}
          alt={product.title}
          className="object-cover w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {isOnSale && (
          <div className="absolute top-2 right-2 bg-destructive text-destructive-foreground px-2 py-1 text-xs font-semibold tracking-wider uppercase">
            Sale
          </div>
        )}
        {!product.inStock && (
          <div className="absolute inset-0 bg-background/50 flex items-center justify-center backdrop-blur-[2px]">
            <span className="bg-background text-foreground px-4 py-2 text-sm font-semibold tracking-wider uppercase border border-border">
              Out of Stock
            </span>
          </div>
        )}
      </div>
      <div className="mt-4 space-y-1">
        <h3 className="font-serif text-lg leading-tight truncate">{product.title}</h3>
        <div className="flex items-center gap-2 text-sm">
          {isOnSale ? (
            <>
              <span className="text-primary font-semibold">${product.discountedPrice}</span>
              <span className="text-muted-foreground line-through">${product.price}</span>
            </>
          ) : (
            <span className="text-foreground font-semibold">${product.price}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
