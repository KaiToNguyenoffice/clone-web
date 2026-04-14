"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2 } from "lucide-react";

interface ItineraryItem {
  title: string;
  details: string;
}

interface ItineraryEditorProps {
  itinerary: ItineraryItem[];
  onChange: (itinerary: ItineraryItem[]) => void;
}

export default function ItineraryEditor({
  itinerary,
  onChange,
}: ItineraryEditorProps) {
  const handleAdd = () => {
    onChange([...itinerary, { title: "", details: "" }]);
  };

  const handleRemove = (index: number) => {
    onChange(itinerary.filter((_, i) => i !== index));
  };

  const handleChange = (
    index: number,
    field: keyof ItineraryItem,
    value: string
  ) => {
    const updated = itinerary.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      {itinerary.map((item, index) => (
        <div
          key={index}
          className="rounded-lg border border-gray-200 bg-gray-50 p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              Muc {index + 1}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => handleRemove(index)}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>

          <div className="space-y-3">
            <div>
              <Label className="mb-1 text-xs text-gray-500">Tieu de</Label>
              <Input
                value={item.title}
                onChange={(e) => handleChange(index, "title", e.target.value)}
                placeholder="Ngay 1: Ha Noi - Vinh Lan Ha"
              />
            </div>
            <div>
              <Label className="mb-1 text-xs text-gray-500">Chi tiet</Label>
              <Textarea
                value={item.details}
                onChange={(e) => handleChange(index, "details", e.target.value)}
                placeholder="Mo ta chi tiet lich trinh..."
                rows={3}
              />
            </div>
          </div>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        className="w-full border-dashed border-teal-300 text-teal-600 hover:bg-teal-50"
        onClick={handleAdd}
      >
        <Plus className="mr-1.5 h-4 w-4" />
        Them lich trinh
      </Button>
    </div>
  );
}
