import { useRoute, useLocation } from "wouter";
import { AdminLayout } from "@/components/admin/layout";
import {
  useGetOrder,
  useUpdateOrder,
  getGetOrderQueryKey,
  getListOrdersQueryKey,
  getGetOrderStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, ImageOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface OrderItem {
  productId: number;
  productTitle: string;
  productImage: string | null;
  quantity: number;
  price: number;
}

export default function AdminOrderDetail() {
  const [, params] = useRoute("/admin/orders/:id");
  const [, setLocation] = useLocation();
  const id = params?.id ? parseInt(params.id) : 0;
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: order, isLoading } = useGetOrder(id, {
    query: { enabled: !!id, queryKey: getGetOrderQueryKey(id) },
  });
  const updateMutation = useUpdateOrder();

  const handleStatusChange = (status: string) => {
    updateMutation.mutate({ id, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetOrderQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetOrderStatsQueryKey() });
        toast({ title: "Order status updated" });
      },
      onError: () => toast({ title: "Failed to update status", variant: "destructive" }),
    });
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleString("fr-MA", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="space-y-4 animate-pulse">
          <div className="h-8 w-48 bg-muted rounded" />
          <div className="h-64 w-full bg-muted rounded" />
        </div>
      </AdminLayout>
    );
  }

  if (!order) {
    return (
      <AdminLayout>
        <div className="text-center text-muted-foreground py-24">Order not found.</div>
      </AdminLayout>
    );
  }

  const items = order.items as unknown as OrderItem[];

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/admin/orders")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Order #{order.id}</h1>
            <p className="text-muted-foreground mt-1">{formatDate(order.createdAt)}</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Select value={order.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border rounded-lg p-5 space-y-3">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Customer</h2>
            <div className="space-y-2">
              <div><span className="text-sm text-muted-foreground">Name:</span> <span className="font-medium">{order.customerName}</span></div>
              <div><span className="text-sm text-muted-foreground">Phone:</span> <span className="font-medium">{order.customerPhone}</span></div>
              {order.customerAddress && (
                <div><span className="text-sm text-muted-foreground">Address:</span> <span className="font-medium">{order.customerAddress}</span></div>
              )}
            </div>
          </div>

          <div className="border rounded-lg p-5 space-y-3">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Payment</h2>
            <div className="space-y-2">
              <div>
                <span className="text-sm text-muted-foreground">Method:</span>{" "}
                <Badge variant="outline">
                  {order.paymentMethod === "whatsapp" ? "WhatsApp" : "Cash on Delivery"}
                </Badge>
              </div>
              <div><span className="text-sm text-muted-foreground">Total:</span> <span className="text-xl font-bold text-primary">{order.totalAmount.toFixed(2)} MAD</span></div>
            </div>
          </div>
        </div>

        {order.notes && (
          <div className="border rounded-lg p-5">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">Notes</h2>
            <p className="text-sm">{order.notes}</p>
          </div>
        )}

        <div>
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-3">Items</h2>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-14">Image</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead className="text-right">Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      {item.productImage ? (
                        <img src={item.productImage} alt={item.productTitle} className="h-10 w-10 rounded object-cover" />
                      ) : (
                        <div className="h-10 w-10 rounded bg-muted flex items-center justify-center">
                          <ImageOff className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{item.productTitle}</TableCell>
                    <TableCell>{item.price.toFixed(2)} MAD</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell className="text-right font-medium">{(item.price * item.quantity).toFixed(2)} MAD</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={4} className="text-right font-semibold">Total</TableCell>
                  <TableCell className="text-right font-bold text-primary">{order.totalAmount.toFixed(2)} MAD</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
