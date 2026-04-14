"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  Mail,
  Phone,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  MessageSquare,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Contact, ContactStatus } from "@/types";

const STATUS_CONFIG: Record<
  ContactStatus,
  { label: string; color: string; icon: typeof Clock }
> = {
  new: { label: "Mới", color: "bg-blue-100 text-blue-700", icon: Clock },
  read: { label: "Đã đọc", color: "bg-yellow-100 text-yellow-700", icon: Eye },
  resolved: {
    label: "Đã xử lý",
    color: "bg-teal-100 text-teal-700",
    icon: CheckCircle,
  },
};

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/contacts");
      if (!res.ok) throw new Error();
      const data: Contact[] = await res.json();
      setContacts(data.sort((a, b) => b.id - a.id));
    } catch {
      toast.error("Không thể tải danh sách liên hệ");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const updateStatus = async (id: number, status: ContactStatus) => {
    try {
      const res = await fetch(`/api/admin/contacts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success("Cập nhật trạng thái thành công");
      fetchContacts();
    } catch {
      toast.error("Không thể cập nhật trạng thái");
    }
  };

  const deleteContact = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xóa liên hệ này?")) return;
    try {
      const res = await fetch(`/api/admin/contacts/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      toast.success("Xóa liên hệ thành công");
      if (selectedContact?.id === id) setSelectedContact(null);
      fetchContacts();
    } catch {
      toast.error("Không thể xóa liên hệ");
    }
  };

  const filtered =
    filterStatus === "all"
      ? contacts
      : contacts.filter((c) => c.status === filterStatus);

  const stats = {
    total: contacts.length,
    new: contacts.filter((c) => c.status === "new").length,
    read: contacts.filter((c) => c.status === "read").length,
    resolved: contacts.filter((c) => c.status === "resolved").length,
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý liên hệ</h1>
        <p className="mt-1 text-sm text-gray-500">
          {contacts.length} liên hệ
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Tổng" value={stats.total} color="bg-gray-100 text-gray-700" />
        <StatCard label="Mới" value={stats.new} color="bg-blue-100 text-blue-700" />
        <StatCard label="Đã đọc" value={stats.read} color="bg-yellow-100 text-yellow-700" />
        <StatCard label="Đã xử lý" value={stats.resolved} color="bg-teal-100 text-teal-700" />
      </div>

      {/* Filter */}
      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm text-gray-600">Lọc:</span>
        <Select
          value={filterStatus}
          onValueChange={(val) => { if (val) setFilterStatus(val); }}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="new">Mới</SelectItem>
            <SelectItem value="read">Đã đọc</SelectItem>
            <SelectItem value="resolved">Đã xử lý</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Content */}
      <div className="flex gap-6">
        {/* Contact list */}
        <div className="flex-1">
          {loading ? (
            <div className="text-center py-12 text-muted-foreground">
              Đang tải...
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              Chưa có liên hệ nào
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((contact) => {
                const statusCfg = STATUS_CONFIG[contact.status];
                const isSelected = selectedContact?.id === contact.id;

                return (
                  <div
                    key={contact.id}
                    onClick={() => {
                      setSelectedContact(contact);
                      if (contact.status === "new") {
                        updateStatus(contact.id, "read");
                      }
                    }}
                    className={`bg-white rounded-xl ring-1 p-4 shadow-sm cursor-pointer transition-colors ${
                      isSelected
                        ? "ring-teal-500 bg-teal-50/30"
                        : "ring-gray-200 hover:ring-gray-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold text-sm text-gray-900">
                            {contact.name}
                          </span>
                          <Badge className={`${statusCfg.color} text-xs`}>
                            {statusCfg.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 mb-1">
                          {contact.subject}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {contact.message}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Select
                          value={contact.status}
                          onValueChange={(val) => {
                            if (val) updateStatus(contact.id, val as ContactStatus);
                          }}
                        >
                          <SelectTrigger className="w-[110px] text-xs h-7">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new">Mới</SelectItem>
                            <SelectItem value="read">Đã đọc</SelectItem>
                            <SelectItem value="resolved">Đã xử lý</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteContact(contact.id);
                          }}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-2">
                      {new Date(contact.createdAt).toLocaleString("vi-VN")}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selectedContact && (
          <div className="hidden lg:block w-96 shrink-0">
            <div className="bg-white rounded-xl ring-1 ring-gray-200 shadow-sm sticky top-8">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-semibold text-gray-900 text-sm">
                  Chi tiết liên hệ
                </h3>
                <button
                  onClick={() => setSelectedContact(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <p className="text-xs text-gray-400">Họ tên</p>
                  <p className="text-sm font-medium text-gray-900">
                    {selectedContact.name}
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <Phone size={11} /> Điện thoại
                    </p>
                    <p className="text-sm text-gray-700">
                      {selectedContact.phone}
                    </p>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <Mail size={11} /> Email
                    </p>
                    <p className="text-sm text-gray-700 truncate">
                      {selectedContact.email}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Chủ đề</p>
                  <p className="text-sm font-medium text-gray-900">
                    {selectedContact.subject}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <MessageSquare size={11} /> Nội dung
                  </p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap mt-1">
                    {selectedContact.message}
                  </p>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-xs text-gray-400">
                    Ngày gửi:{" "}
                    {new Date(selectedContact.createdAt).toLocaleString("vi-VN")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className={`rounded-xl p-4 ${color}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs mt-1 opacity-80">{label}</p>
    </div>
  );
}
