import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import BlogForm from "@/components/admin/BlogForm";

export default function BlogCreatePage() {
  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/blog">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Them bai viet moi
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Tao bai viet blog moi
          </p>
        </div>
      </div>

      {/* Form */}
      <BlogForm mode="create" />
    </div>
  );
}
