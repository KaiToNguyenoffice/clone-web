"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import ImageUpload from "@/components/admin/ImageUpload";
import type { Room } from "@/types";

interface RoomEditorProps {
  rooms: Room[];
  onChange: (rooms: Room[]) => void;
}

const emptyRoom: Room = {
  name: "",
  image: "",
  size: "",
  maxGuests: 2,
  price: 0,
  priceDisplay: "",
  features: [],
};

export default function RoomEditor({ rooms, onChange }: RoomEditorProps) {
  const [featureInputs, setFeatureInputs] = useState<Record<number, string>>(
    {}
  );

  const handleAdd = () => {
    onChange([...rooms, { ...emptyRoom }]);
  };

  const handleRemove = (index: number) => {
    onChange(rooms.filter((_, i) => i !== index));
    setFeatureInputs((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  const handleChange = (
    index: number,
    field: keyof Room,
    value: string | number | string[]
  ) => {
    const updated = rooms.map((room, i) =>
      i === index ? { ...room, [field]: value } : room
    );
    onChange(updated);
  };

  const addFeature = (index: number) => {
    const value = (featureInputs[index] ?? "").trim();
    if (!value) return;
    const room = rooms[index];
    handleChange(index, "features", [...room.features, value]);
    setFeatureInputs((prev) => ({ ...prev, [index]: "" }));
  };

  const removeFeature = (roomIndex: number, featureIndex: number) => {
    const room = rooms[roomIndex];
    handleChange(
      roomIndex,
      "features",
      room.features.filter((_, i) => i !== featureIndex)
    );
  };

  return (
    <div className="space-y-4">
      {rooms.map((room, index) => (
        <div
          key={index}
          className="rounded-lg border border-gray-200 bg-gray-50 p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              Phong {index + 1}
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

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Label className="mb-1 text-xs text-gray-500">Ten phong</Label>
              <Input
                value={room.name}
                onChange={(e) => handleChange(index, "name", e.target.value)}
                placeholder="Phong Deluxe"
              />
            </div>
            <div className="col-span-2">
              <ImageUpload
                value={room.image}
                onChange={(url) => handleChange(index, "image", url)}
                label="Hình ảnh phòng"
              />
            </div>
            <div>
              <Label className="mb-1 text-xs text-gray-500">Kich thuoc</Label>
              <Input
                value={room.size}
                onChange={(e) => handleChange(index, "size", e.target.value)}
                placeholder="25m2"
              />
            </div>
            <div>
              <Label className="mb-1 text-xs text-gray-500">
                So khach toi da
              </Label>
              <Input
                type="number"
                value={room.maxGuests}
                onChange={(e) =>
                  handleChange(index, "maxGuests", Number(e.target.value))
                }
                min={1}
              />
            </div>
            <div>
              <Label className="mb-1 text-xs text-gray-500">Gia (VND)</Label>
              <Input
                type="number"
                value={room.price}
                onChange={(e) =>
                  handleChange(index, "price", Number(e.target.value))
                }
                min={0}
              />
            </div>
            <div>
              <Label className="mb-1 text-xs text-gray-500">
                Gia hien thi
              </Label>
              <Input
                value={room.priceDisplay}
                onChange={(e) =>
                  handleChange(index, "priceDisplay", e.target.value)
                }
                placeholder="1.500.000 VND"
              />
            </div>

            <div className="col-span-2">
              <Label className="mb-1 text-xs text-gray-500">Tiện ích</Label>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {room.features.map((feature, fi) => (
                  <Badge
                    key={fi}
                    variant="secondary"
                    className="gap-1 bg-teal-100 text-teal-700"
                  >
                    {feature}
                    <button
                      type="button"
                      onClick={() => removeFeature(index, fi)}
                      className="ml-0.5 rounded-full hover:bg-teal-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={featureInputs[index] ?? ""}
                  onChange={(e) =>
                    setFeatureInputs((prev) => ({
                      ...prev,
                      [index]: e.target.value,
                    }))
                  }
                  placeholder="Thêm tiện ích..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addFeature(index);
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addFeature(index)}
                >
                  Thêm
                </Button>
              </div>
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
        Thêm phòng
      </Button>
    </div>
  );
}
