
"use client";

import React, { useState, useMemo } from "react";
import {
  Megaphone,
  Filter,
  PlusCircle,
  MoreVertical,
  UserCheck,
  Eye,
  MessageSquare,
  Phone,
  Calendar,
  ChevronDown,
  Ticket,
} from "lucide-react";
import { Section, Modal } from "./ui-elements";
import type { User, Lead, Course, LeadContactLog, Campaign } from "@/lib/types";
import { hasPermissions } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";

const LeadStatusBadge = ({ status }: { status: Lead["status"] }) => {
  const colorClasses = {
    "Mới": "bg-blue-100 text-blue-800",
    "Đã liên hệ": "bg-purple-100 text-purple-800",
    "Hẹn test": "bg-yellow-100 text-yellow-800",
    "Đã chốt": "bg-green-100 text-green-800",
    "Không tiềm năng": "bg-gray-100 text-gray-800",
  };
  return (
    <span
      className={`px-2 py-1 text-xs font-semibold rounded-full ${colorClasses[status]}`}
    >
      {status}
    </span>
  );
};

export const LeadAddModal = ({
  onClose,
  onSave,
  salesStaff,
  campaigns,
}: {
  onClose: () => void;
  onSave: (newLead: Lead) => void;
  salesStaff: User[];
  campaigns: Campaign[];
}) => {
  const today = new Date().toISOString().slice(0, 10);
  const [formData, setFormData] = React.useState<Omit<Lead, 'id' | 'status' | 'lastContacted' | 'contactLogs'>>({
    name: "",
    phone: "",
    source: "Facebook" as Lead["source"],
    assignedTo: salesStaff.length > 0 ? salesStaff[0].name : "",
    voucherCode: "",
    campaignId: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value as any }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newLead: Lead = {
      id: `L${new Date().getTime()}`,
      ...formData,
      status: "Mới",
      lastContacted: today,
      contactLogs: [],
    };
    onSave(newLead);
  };

  const activeCampaigns = campaigns.filter(c => c.status === 'Active');

  return (
    <Modal title="Thêm học viên tiềm năng mới" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Họ và tên
            </label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Số điện thoại
            </label>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nguồn
            </label>
            <select
              name="source"
              value={formData.source}
              onChange={handleChange}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            >
              <option>Facebook</option>
              <option>Website</option>
              <option>Walk-in</option>
              <option>Referral</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Người phụ trách
            </label>
            <select
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            >
              {salesStaff.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">
              Thuộc chiến dịch
            </label>
            <select
              name="campaignId"
              value={formData.campaignId}
              onChange={handleChange}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="">Không thuộc chiến dịch nào</option>
              {activeCampaigns.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">
              Mã Voucher (nếu có)
            </label>
            <input
              name="voucherCode"
              value={formData.voucherCode}
              onChange={handleChange}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., WELCOME500K"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Thêm Lead
          </button>
        </div>
      </form>
    </Modal>
  );
};

export const CRMLeadsPage = ({
  staff,
  onAddLead,
  leads,
  onViewLead,
  onConvertLead,
  onUpdateLead,
  campaigns,
}: {
  staff: User[];
  onAddLead: () => void;
  leads: Lead[];
  onViewLead: (lead: Lead) => void;
  onConvertLead: (lead: Lead) => void;
  onUpdateLead: (lead: Lead) => void;
  campaigns: Campaign[];
}) => {
  const [statusFilter, setStatusFilter] = useState("all");
  const [assignedToFilter, setAssignedToFilter] = useState("all");

  const leadStatuses: Lead["status"][] = [
    "Mới",
    "Đã liên hệ",
    "Hẹn test",
    "Đã chốt",
    "Không tiềm năng",
  ];

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const statusMatch =
        statusFilter === "all" || lead.status === statusFilter;
      const assignedToMatch =
        assignedToFilter === "all" || lead.assignedTo === assignedToFilter;
      return statusMatch && assignedToMatch;
    });
  }, [leads, statusFilter, assignedToFilter]);

  return (
    <Section
      title="CRM Leads"
      icon={Megaphone}
      actions={
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-600" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-2 border border-gray-300 rounded-md text-sm bg-white"
            >
              <option value="all">Tất cả trạng thái</option>
              {leadStatuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <select
              value={assignedToFilter}
              onChange={(e) => setAssignedToFilter(e.target.value)}
              className="p-2 border border-gray-300 rounded-md text-sm bg-white"
            >
              <option value="all">Tất cả nhân viên</option>
              {staff.map(s => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>
          {hasPermissions(
            staff.find((s) => s.role.includes("ADMISSIONS") || s.role.includes("CEO")) ?? null,
            ["EDIT_CRM"]
          ) && (
              <button
                onClick={onAddLead}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
              >
                <PlusCircle size={16} />
                Thêm Lead
              </button>
            )}
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
            <tr>
              <th scope="col" className="px-6 py-3">
                Họ & Tên
              </th>
              <th scope="col" className="px-6 py-3">
                Số điện thoại
              </th>
              <th scope="col" className="px-6 py-3">
                Nguồn
              </th>
              <th scope="col" className="px-6 py-3">
                Người phụ trách
              </th>
              <th scope="col" className="px-6 py-3">
                Trạng thái
              </th>
              <th scope="col" className="px-6 py-3">
                Liên hệ cuối
              </th>
              <th scope="col" className="px-6 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.map((lead) => (
              <tr key={lead.id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-green-700 hover:underline">
                  <button onClick={() => onViewLead(lead)}>
                    {lead.name}
                  </button>
                </td>
                <td className="px-6 py-4">{lead.phone}</td>
                <td className="px-6 py-4">{lead.source}</td>
                <td className="px-6 py-4">{lead.assignedTo}</td>
                <td className="px-6 py-4">
                  <LeadStatusBadge status={lead.status} />
                </td>
                <td className="px-6 py-4">
                  {new Date(lead.lastContacted).toLocaleDateString("vi-VN")}
                </td>
                <td className="px-6 py-4 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-2 text-gray-500 rounded-md hover:bg-gray-100">
                        <MoreVertical size={16} />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => onViewLead(lead)}>
                        <Eye className="mr-2 h-4 w-4" />
                        <span>Xem chi tiết</span>
                      </DropdownMenuItem>
                      {(lead.status === 'Hẹn test' || lead.status === 'Đã liên hệ') && (
                        <DropdownMenuItem onSelect={() => onConvertLead(lead)}>
                          <UserCheck className="mr-2 h-4 w-4" />
                          <span>Chuyển thành học viên</span>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredLeads.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <p className="font-semibold">Không tìm thấy lead nào.</p>
            <p className="text-sm mt-1">Hãy thử tìm kiếm với bộ lọc khác.</p>
          </div>
        )}
      </div>
    </Section>
  );
};

export const LeadDetailModal = ({
  lead,
  campaigns,
  onClose,
  onUpdateLead,
  currentUser,
}: {
  lead: Lead;
  campaigns: Campaign[];
  onClose: () => void;
  onUpdateLead: (lead: Lead) => void;
  currentUser: User;
}) => {
  const leadStatuses: Lead["status"][] = ["Mới", "Đã liên hệ", "Hẹn test", "Đã chốt", "Không tiềm năng"];
  const [newNote, setNewNote] = useState('');
  const campaign = campaigns.find(c => c.id === lead.campaignId);

  const handleStatusChange = (newStatus: Lead['status']) => {
    const updatedLead: Lead = {
      ...lead,
      status: newStatus,
      lastContacted: new Date().toISOString(),
    };
    onUpdateLead(updatedLead);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    const note: LeadContactLog = {
      date: new Date().toISOString(),
      agentName: currentUser.name,
      note: newNote,
    };
    const updatedLead: Lead = {
      ...lead,
      contactLogs: [note, ...(lead.contactLogs || [])],
      lastContacted: new Date().toISOString(),
    };
    onUpdateLead(updatedLead);
    setNewNote('');
  };

  return (
    <Modal title={`Chi tiết Lead: ${lead.name}`} onClose={onClose}>
      <div className="flex flex-col md:flex-row gap-6 max-h-[70vh]">
        {/* Left Column - Info */}
        <div className="w-full md:w-1/3 space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg border">
            <p className="text-sm text-gray-500">Trạng thái</p>
            <div className="flex items-center gap-2 mt-1">
              <LeadStatusBadge status={lead.status} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="p-1.5 rounded-md hover:bg-gray-200"><ChevronDown size={16} /></button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {leadStatuses.map(s => (
                    <DropdownMenuItem key={s} onSelect={() => handleStatusChange(s)} disabled={s === lead.status}>
                      {s}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-gray-700">Thông tin liên hệ</h4>
            <div className="mt-2 space-y-1 text-sm">
              <p className="flex items-center gap-2"><Phone size={14} /> {lead.phone}</p>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-gray-700">Thông tin Lead</h4>
            <div className="mt-2 space-y-1 text-sm">
              <p><strong>Nguồn:</strong> {lead.source}</p>
              <p><strong>Phụ trách:</strong> {lead.assignedTo}</p>
              <p><strong>Liên hệ cuối:</strong> {new Date(lead.lastContacted).toLocaleString('vi-VN')}</p>
              {lead.voucherCode && <p className="flex items-center gap-1"><strong>Voucher:</strong> <span className="font-mono bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded text-xs">{lead.voucherCode}</span></p>}
              {campaign && <p className="flex items-center gap-1"><strong>Chiến dịch:</strong> <span className="font-semibold text-purple-700">{campaign.name}</span></p>}
            </div>
          </div>
        </div>

        {/* Right Column - Activity */}
        <div className="w-full md:w-2/3 flex flex-col">
          <h4 className="font-semibold text-gray-700 mb-2">Lịch sử tương tác</h4>
          <div className="flex-grow space-y-3 overflow-y-auto pr-2 border-t pt-3">
            {lead.contactLogs && lead.contactLogs.length > 0 ? (
              lead.contactLogs.map((log, index) => (
                <div key={index} className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-200 text-green-700 flex items-center justify-center font-bold text-sm">
                    {log.agentName.charAt(0)}
                  </div>
                  <div className="w-full">
                    <div className="flex justify-between items-center">
                      <p className="font-semibold text-sm text-gray-800">{log.agentName}</p>
                      <p className="text-xs text-gray-500">{new Date(log.date).toLocaleString('vi-VN')}</p>
                    </div>
                    <p className="text-sm text-gray-700 p-2 bg-gray-100 rounded-md mt-1">{log.note}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-center text-gray-500 py-6">Chưa có tương tác nào.</p>
            )}
          </div>
          <form onSubmit={handleAddNote} className="mt-4 flex-shrink-0">
            <textarea
              value={newNote}
              onChange={e => setNewNote(e.target.value)}
              placeholder="Thêm ghi chú tương tác..."
              rows={3}
              className="w-full p-2 border rounded-md text-sm"
            />
            <button type="submit" className="mt-2 w-full bg-green-600 text-white py-2 font-semibold rounded-lg hover:bg-green-700">
              Thêm ghi chú
            </button>
          </form>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3 border-t pt-4">
        <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Đóng</button>
      </div>
    </Modal>
  )
}

export const LeadConversionModal = ({ lead, courses, onClose, onSave }: { lead: Lead; courses: Course[], onClose: () => void; onSave: (lead: Lead, courseId: string) => void }) => {
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) {
      alert("Vui lòng chọn một khóa học.");
      return;
    }
    setIsSaving(true);
    onSave(lead, selectedCourseId);
  };

  return (
    <Modal title="Chuyển Lead thành Học viên" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg border">
          <p className="text-sm text-gray-600">Học viên tiềm năng</p>
          <p className="font-semibold text-lg text-gray-800">{lead.name}</p>
          <p className="text-sm text-gray-600">{lead.phone}</p>
        </div>
        <div>
          <label htmlFor="course" className="block text-sm font-medium text-gray-700">
            Đăng ký vào khóa học
          </label>
          <select
            id="course"
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            required
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
          >
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Học viên sẽ được thêm vào danh sách chờ của khóa học này.
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t pt-4">
          <button type="button" onClick={onClose} disabled={isSaving} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
            Hủy
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
          >
            <UserCheck size={16} />
            {isSaving ? 'Đang xử lý...' : 'Xác nhận & Chuyển đổi'}
          </button>
        </div>
      </form>
    </Modal>
  );
};








