import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, ImagePlus, Loader2, Link } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string;

interface ImageEntry {
  url: string;
  uploading?: boolean;
  error?: boolean;
}

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
}

async function uploadToCloudinary(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);
  formData.append("folder", "plaquior");

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "Upload failed");
  }

  const data = await res.json();
  return data.secure_url as string;
}

export function ImageUploader({ images, onChange }: ImageUploaderProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [entries, setEntries] = useState<ImageEntry[]>(() =>
    images.length > 0 ? images.map((url) => ({ url })) : []
  );
  const [urlInput, setUrlInput] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);

  const syncToParent = (next: ImageEntry[]) => {
    onChange(next.filter((e) => e.url && !e.uploading && !e.error).map((e) => e.url));
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      toast({
        title: "Cloudinary not configured",
        description: "VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET must be set.",
        variant: "destructive",
      });
      return;
    }

    const newEntries: ImageEntry[] = Array.from(files).map(() => ({ url: "", uploading: true }));
    const startIndex = entries.length;
    const next = [...entries, ...newEntries];
    setEntries(next);

    await Promise.all(
      Array.from(files).map(async (file, i) => {
        try {
          const url = await uploadToCloudinary(file);
          setEntries((prev) => {
            const updated = [...prev];
            updated[startIndex + i] = { url };
            syncToParent(updated);
            return updated;
          });
        } catch (err) {
          toast({
            title: `Failed to upload ${file.name}`,
            description: err instanceof Error ? err.message : "Unknown error",
            variant: "destructive",
          });
          setEntries((prev) => {
            const updated = [...prev];
            updated[startIndex + i] = { url: "", error: true };
            return updated;
          });
        }
      })
    );
  };

  const removeEntry = (index: number) => {
    const next = entries.filter((_, i) => i !== index);
    setEntries(next);
    syncToParent(next);
  };

  const addUrlEntry = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const next = [...entries, { url: trimmed }];
    setEntries(next);
    syncToParent(next);
    setUrlInput("");
    setShowUrlInput(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const visibleEntries = entries.filter((e) => !e.error);

  return (
    <div className="space-y-4">
      <Label>Product Images</Label>

      {visibleEntries.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {visibleEntries.map((entry, i) => (
            <div
              key={i}
              className="relative group aspect-square rounded-md overflow-hidden border bg-muted"
            >
              {entry.uploading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <img
                  src={entry.url}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              )}
              {!entry.uploading && (
                <button
                  type="button"
                  onClick={() => removeEntry(entries.indexOf(entry))}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div
        className="border-2 border-dashed border-border rounded-md p-6 flex flex-col items-center gap-3 cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors"
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        <ImagePlus className="h-8 w-8 text-muted-foreground" />
        <div className="text-center">
          <p className="text-sm font-medium">Click to upload images</p>
          <p className="text-xs text-muted-foreground mt-1">or drag and drop · JPG, PNG, WEBP</p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
          <Upload className="h-4 w-4 mr-2" /> Choose Files
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {showUrlInput ? (
        <div className="flex gap-2">
          <Input
            placeholder="https://..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrlEntry(); } }}
            autoFocus
          />
          <Button type="button" size="sm" onClick={addUrlEntry} disabled={!urlInput.trim()}>
            Add
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => { setShowUrlInput(false); setUrlInput(""); }}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          onClick={() => setShowUrlInput(true)}
        >
          <Link className="h-4 w-4 mr-2" /> Add image by URL instead
        </Button>
      )}
    </div>
  );
}
