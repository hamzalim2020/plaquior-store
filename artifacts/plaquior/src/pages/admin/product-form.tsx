import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { AdminLayout } from "@/components/admin/layout";
import {
  useGetProduct,
  useCreateProduct,
  useUpdateProduct,
  useListCategories,
  getListProductsQueryKey,
  getGetProductQueryKey,
  getGetProductStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProductFormProps {
  editId?: number;
}

export default function ProductForm({ editId }: ProductFormProps) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: existingProduct } = useGetProduct(editId!, {
    query: { enabled: !!editId, queryKey: getGetProductQueryKey(editId!) },
  });
  const { data: categories } = useListCategories();

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountedPrice, setDiscountedPrice] = useState("");
  const [images, setImages] = useState<string[]>([""]);
  const [categoryId, setCategoryId] = useState<string>("none");
  const [inStock, setInStock] = useState(true);
  const [featured, setFeatured] = useState(false);

  useEffect(() => {
    if (existingProduct) {
      setTitle(existingProduct.title);
      setSlug(existingProduct.slug);
      setDescription(existingProduct.description ?? "");
      setPrice(String(existingProduct.price));
      setDiscountedPrice(existingProduct.discountedPrice ? String(existingProduct.discountedPrice) : "");
      setImages(existingProduct.images.length > 0 ? existingProduct.images : [""]);
      setCategoryId(existingProduct.categoryId ? String(existingProduct.categoryId) : "none");
      setInStock(existingProduct.inStock);
      setFeatured(existingProduct.featured);
    }
  }, [existingProduct]);

  const autoSlug = (t: string) =>
    t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!editId) setSlug(autoSlug(val));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title,
      slug,
      description: description || null,
      price: parseFloat(price),
      discountedPrice: discountedPrice ? parseFloat(discountedPrice) : null,
      images: images.filter(Boolean),
      categoryId: categoryId && categoryId !== "none" ? parseInt(categoryId) : null,
      inStock,
      featured,
    };

    if (editId) {
      updateMutation.mutate({ id: editId, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(editId) });
          queryClient.invalidateQueries({ queryKey: getGetProductStatsQueryKey() });
          toast({ title: "Product updated" });
          setLocation("/admin/products");
        },
        onError: () => toast({ title: "Failed to update product", variant: "destructive" }),
      });
    } else {
      createMutation.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetProductStatsQueryKey() });
          toast({ title: "Product created" });
          setLocation("/admin/products");
        },
        onError: () => toast({ title: "Failed to create product", variant: "destructive" }),
      });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <AdminLayout>
      <div className="max-w-2xl space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/admin/products")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {editId ? "Edit Product" : "New Product"}
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" value={title} onChange={(e) => handleTitleChange(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">Slug *</Label>
            <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price (MAD) *</Label>
              <Input id="price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discountedPrice">Discounted Price (MAD)</Label>
              <Input id="discountedPrice" type="number" step="0.01" value={discountedPrice} onChange={(e) => setDiscountedPrice(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Category</SelectItem>
                {categories?.map((cat) => (
                  <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>Product Images (URLs)</Label>
            {images.map((img, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder="https://..."
                  value={img}
                  onChange={(e) => {
                    const next = [...images];
                    next[i] = e.target.value;
                    setImages(next);
                  }}
                />
                {images.length > 1 && (
                  <Button type="button" size="icon" variant="ghost" onClick={() => setImages(images.filter((_, j) => j !== i))}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setImages([...images, ""])}>
              <Plus className="h-4 w-4 mr-2" /> Add Image
            </Button>
          </div>

          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <Switch id="inStock" checked={inStock} onCheckedChange={setInStock} />
              <Label htmlFor="inStock">In Stock</Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch id="featured" checked={featured} onCheckedChange={setFeatured} />
              <Label htmlFor="featured">Featured</Label>
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : editId ? "Save Changes" : "Create Product"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setLocation("/admin/products")}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

export function NewProduct() {
  return <ProductForm />;
}

export function EditProduct() {
  const [, params] = useRoute("/admin/products/:id/edit");
  const id = params?.id ? parseInt(params.id) : undefined;
  return <ProductForm editId={id} />;
}
