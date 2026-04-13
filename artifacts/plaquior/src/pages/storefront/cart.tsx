import { StorefrontLayout } from "@/components/storefront/layout";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateOrder } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  customerPhone: z.string().min(8, "Phone is required"),
  customerAddress: z.string().min(5, "Address is required"),
  paymentMethod: z.enum(["whatsapp", "cod"]),
  notes: z.string().optional(),
});

export default function Cart() {
  const { items, updateQuantity, removeItem, totalPrice, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createOrder = useCreateOrder();

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      customerAddress: "",
      paymentMethod: "whatsapp",
      notes: "",
    },
  });

  const onSubmit = (data: z.infer<typeof checkoutSchema>) => {
    if (items.length === 0) return;

    createOrder.mutate({
      data: {
        ...data,
        items: items.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        }))
      }
    }, {
      onSuccess: (order) => {
        clearCart();
        
        if (data.paymentMethod === "whatsapp") {
          const itemsList = items.map(i => `${i.quantity}x ${i.product.title}`).join("%0A");
          const text = encodeURIComponent(
            `*New Order #${order.id}*\n\n` +
            `*Customer:* ${data.customerName}\n` +
            `*Phone:* ${data.customerPhone}\n` +
            `*Address:* ${data.customerAddress}\n\n` +
            `*Items:*\n${itemsList}\n\n` +
            `*Total:* $${totalPrice}\n\n` +
            (data.notes ? `*Notes:* ${data.notes}` : "")
          );
          window.open(`https://wa.me/212600000000?text=${text}`, "_blank");
        }
        
        setLocation("/order-confirmed");
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to place order. Please try again.",
          variant: "destructive"
        });
      }
    });
  };

  if (items.length === 0) {
    return (
      <StorefrontLayout>
        <div className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-4xl font-serif mb-6 tracking-wide">Your Cart</h1>
          <p className="text-muted-foreground mb-8">Your cart is currently empty.</p>
          <Link href="/shop">
            <Button className="rounded-none px-8 py-6 text-sm tracking-widest uppercase font-semibold">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <div className="container mx-auto px-4 py-12 md:py-24">
        <h1 className="text-4xl font-serif mb-12 tracking-wide">Checkout</h1>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-24">
          
          {/* Cart Items */}
          <div className="lg:col-span-7 space-y-8">
            <h2 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground border-b border-border pb-4">Order Summary</h2>
            
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.product.id} className="flex gap-6">
                  <div className="w-24 aspect-[3/4] bg-muted shrink-0">
                    <img 
                      src={item.product.images?.[0] || "/placeholder-1.png"} 
                      alt={item.product.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-serif text-lg leading-tight">{item.product.title}</h3>
                        <span className="font-medium">
                          ${(item.product.discountedPrice ?? item.product.price) * item.quantity}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">${item.product.discountedPrice ?? item.product.price} each</p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-border">
                        <button 
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="px-3 py-1 hover:bg-muted transition-colors"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-3 text-sm">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="px-3 py-1 hover:bg-muted transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button 
                        onClick={() => removeItem(item.product.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors text-sm flex items-center gap-1"
                      >
                        <Trash2 className="h-4 w-4" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${totalPrice}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span>Calculated at next step</span>
              </div>
              <div className="flex justify-between text-xl font-medium pt-4 border-t border-border">
                <span>Total</span>
                <span>${totalPrice}</span>
              </div>
            </div>
          </div>

          {/* Checkout Form */}
          <div className="lg:col-span-5">
            <div className="bg-card border border-border p-6 md:p-8">
              <h2 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-8">Shipping & Payment</h2>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Jane Doe" className="rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="customerPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="+1 234 567 890" className="rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="customerAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Address</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Full street address, city, zip code" className="rounded-none resize-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem className="space-y-3 pt-4 border-t border-border">
                        <FormLabel>Payment Method</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex flex-col space-y-1"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0 p-3 border border-border">
                              <FormControl>
                                <RadioGroupItem value="whatsapp" />
                              </FormControl>
                              <FormLabel className="font-normal cursor-pointer w-full">
                                Order via WhatsApp (Direct Contact)
                              </FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0 p-3 border border-border">
                              <FormControl>
                                <RadioGroupItem value="cod" />
                              </FormControl>
                              <FormLabel className="font-normal cursor-pointer w-full">
                                Cash on Delivery
                              </FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Order Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Special instructions for delivery" className="rounded-none resize-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    disabled={createOrder.isPending}
                    className="w-full rounded-none py-6 text-sm tracking-widest uppercase font-semibold mt-8"
                  >
                    {createOrder.isPending ? "Processing..." : "Place Order"}
                  </Button>
                </form>
              </Form>
            </div>
          </div>
          
        </div>
      </div>
    </StorefrontLayout>
  );
}
