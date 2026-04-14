"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2, Plus } from "lucide-react";
import { BlogPost } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import ImageUpload from "@/components/admin/ImageUpload";
import GalleryUpload from "@/components/admin/GalleryUpload";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BlogFormProps {
  initialData?: BlogPost;
  mode: "create" | "edit";
}

const CATEGORIES = [
  "Khách sạn",
  "Du thuyền",
  "Du lịch",
  "Mẹo du lịch",
  "Review",
];

function slugify(text: string): string {
  const diacriticsMap: Record<string, string> = {
    a: "aàáảãạăắằẳẵặâấầẩẫậ",
    d: "dđ",
    e: "eèéẻẽẹêếềểễệ",
    i: "iìíỉĩị",
    o: "oòóỏõọôốồổỗộơớờởỡợ",
    u: "uùúủũụưứừửữự",
    y: "yỳýỷỹỵ",
  };

  let result = text.toLowerCase();

  for (const [latin, chars] of Object.entries(diacriticsMap)) {
    for (const char of chars) {
      result = result.replaceAll(char, latin);
    }
  }

  return result
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function BlogForm({ initialData, mode }: BlogFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [excerpt, setExcerpt] = useState(initialData?.excerpt ?? "");
  const [content, setContent] = useState<string[]>(
    initialData?.content?.length ? initialData.content : [""]
  );
  const [image, setImage] = useState(initialData?.image ?? "");
  const [gallery, setGallery] = useState<string[]>(
    initialData?.gallery?.length ? initialData.gallery : [""]
  );
  const [category, setCategory] = useState(initialData?.category ?? "");
  const [date, setDate] = useState(initialData?.date ?? "");
  const [author, setAuthor] = useState(initialData?.author ?? "");
  const [readTime, setReadTime] = useState(initialData?.readTime ?? "");
  const [tagsInput, setTagsInput] = useState(
    initialData?.tags?.join(", ") ?? ""
  );
  const [relatedSlugsInput, setRelatedSlugsInput] = useState(
    initialData?.relatedSlugs?.join(", ") ?? ""
  );

  // Auto-generate slug from title unless manually edited
  useEffect(() => {
    if (!slugManuallyEdited && title) {
      setSlug(slugify(title));
    }
  }, [title, slugManuallyEdited]);

  const handleSlugChange = (value: string) => {
    setSlugManuallyEdited(true);
    setSlug(value);
  };

  // Content paragraphs management
  const addContentParagraph = () => setContent([...content, ""]);
  const removeContentParagraph = (index: number) => {
    if (content.length <= 1) return;
    setContent(content.filter((_, i) => i !== index));
  };
  const updateContentParagraph = (index: number, value: string) => {
    const updated = [...content];
    updated[index] = value;
    setContent(updated);
  };

  // Gallery management
  const addGalleryItem = () => setGallery([...gallery, ""]);
  const removeGalleryItem = (index: number) => {
    if (gallery.length <= 1) return;
    setGallery(gallery.filter((_, i) => i !== index));
  };
  const updateGalleryItem = (index: number, value: string) => {
    const updated = [...gallery];
    updated[index] = value;
    setGallery(updated);
  };

  const parseTags = (input: string): string[] =>
    input
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Tieu de khong duoc de trong");
      return;
    }

    setSubmitting(true);

    const payload = {
      title: title.trim(),
      slug: slug.trim() || slugify(title),
      excerpt: excerpt.trim(),
      content: content.filter((p) => p.trim() !== ""),
      image: image.trim(),
      gallery: gallery.filter((g) => g.trim() !== ""),
      category,
      date: date.trim(),
      author: author.trim(),
      readTime: readTime.trim(),
      tags: parseTags(tagsInput),
      relatedSlugs: parseTags(relatedSlugsInput),
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/blogs"
          : `/api/admin/blogs/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Co loi xay ra");
      }

      toast.success(
        mode === "create"
          ? "Tao bai viet thanh cong"
          : "Cap nhat bai viet thanh cong"
      );
      router.push("/admin/blog");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Co loi xay ra khi luu bai viet"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column - Main content (2/3) */}
        <div className="space-y-6 lg:col-span-2">
          {/* Title & Slug */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle>Thong tin co ban</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Tieu de *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nhap tieu de bai viet"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="tu-dong-tao-tu-tieu-de"
                />
                <p className="text-xs text-gray-500">
                  Tu dong tao tu tieu de. Co the chinh sua thu cong.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="excerpt">Mo ta ngan</Label>
                <Textarea
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Mo ta ngan gon cho bai viet"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Content paragraphs */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle>Noi dung bai viet</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {content.map((paragraph, index) => (
                <div key={index} className="flex items-start gap-2">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs text-gray-500">
                      Doan {index + 1}
                    </Label>
                    <Textarea
                      value={paragraph}
                      onChange={(e) =>
                        updateContentParagraph(index, e.target.value)
                      }
                      placeholder={`Noi dung doan ${index + 1}`}
                      rows={4}
                    />
                  </div>
                  {content.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="mt-6"
                      onClick={() => removeContentParagraph(index)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addContentParagraph}
              >
                <Plus className="h-4 w-4" />
                Them doan
              </Button>
            </CardContent>
          </Card>

          {/* Images */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle>Hình ảnh</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <ImageUpload
                value={image}
                onChange={setImage}
                label="Ảnh đại diện"
              />
              <GalleryUpload
                value={gallery.filter((g) => g.trim() !== "")}
                onChange={setGallery}
                label="Thư viện ảnh"
                max={10}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right column - Metadata (1/3) */}
        <div className="space-y-6">
          {/* Category & Date */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle>Phan loai</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Danh muc</Label>
                <Select value={category} onValueChange={(val) => setCategory(val ?? "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chon danh muc" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Ngay dang</Label>
                <Input
                  id="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="15 thang 3, 2026"
                />
              </div>
            </CardContent>
          </Card>

          {/* Author & Read time */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle>Tac gia</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="author">Ten tac gia</Label>
                <Input
                  id="author"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Nhap ten tac gia"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="readTime">Thoi gian doc</Label>
                <Input
                  id="readTime"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="8 phut doc"
                />
              </div>
            </CardContent>
          </Card>

          {/* Tags */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle>The & Lien ket</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="du lich, ha long, du thuyen"
                />
                <p className="text-xs text-gray-500">
                  Cac tag cach nhau boi dau phay
                </p>
                {parseTags(tagsInput).length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {parseTags(tagsInput).map((tag, i) => (
                      <Badge key={i} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="relatedSlugs">Bai viet lien quan</Label>
                <Input
                  id="relatedSlugs"
                  value={relatedSlugsInput}
                  onChange={(e) => setRelatedSlugsInput(e.target.value)}
                  placeholder="slug-1, slug-2"
                />
                <p className="text-xs text-gray-500">
                  Slug cac bai viet lien quan, cach nhau boi dau phay
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Submit button */}
          <Card className="bg-white">
            <CardContent className="pt-4">
              <Button
                type="submit"
                className="w-full bg-teal-600 text-white hover:bg-teal-700"
                disabled={submitting}
              >
                {submitting
                  ? "Dang luu..."
                  : mode === "create"
                    ? "Tao bai viet"
                    : "Cap nhat bai viet"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
