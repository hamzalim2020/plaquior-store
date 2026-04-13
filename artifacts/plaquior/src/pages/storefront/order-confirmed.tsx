import { StorefrontLayout } from "@/components/storefront/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function OrderConfirmed() {
  return (
    <StorefrontLayout>
      <div className="container mx-auto px-4 py-24 md:py-32 flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="mb-8 text-primary"
        >
          <CheckCircle2 className="w-24 h-24 mx-auto" strokeWidth={1} />
        </motion.div>
        
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-4xl md:text-5xl font-serif mb-6 tracking-wide"
        >
          Order Confirmed
        </motion.h1>
        
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-muted-foreground text-lg mb-12 max-w-md mx-auto"
        >
          Thank you for choosing Plaquior. We have received your order and will contact you shortly to confirm delivery details.
        </motion.p>
        
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Link href="/shop">
            <Button className="rounded-none px-12 py-6 text-sm tracking-widest uppercase font-semibold">
              Continue Shopping
            </Button>
          </Link>
        </motion.div>
      </div>
    </StorefrontLayout>
  );
}
