
"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  ClipboardCheck,
  XCircle,
  CheckCircle2,
  MessageCircle,
  Users,
  Info
} from "lucide-react";
import { Modal, Section } from "./ui-elements";
import type { LeaveRequest, User, Role, Permission, ClassInfo } from "@/lib/types";
import { hasPermissions, ScheduleParser } from "@/lib/utils";
import { departmentManagement } from "@/lib/rbac-config";

const LeaveRequestStatusBadge = ({
  status,
}: {
  status: LeaveRequest["status"];
}) => {
  const styles = {
    "Chờ duyệt": "bg-yellow-100 text-yellow-800",
    "Đã duyệt": "bg-green-100 text-green-800",
    "Bị từ chối": "bg-red-100 text-red-800",
  };
  return (
    <span
      className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`}
    >
      {status}
    </span>
  );
};

export const LeaveRequestPage = ({
  requests,
  allStaff,
  onViewDetails,
  onUpdateRequest,
  currentUser,
}: {
  requests: LeaveRequest[];
  allStaff: User[];
  onViewDetails: (request: LeaveRequest) => void;
  onUpdateRequest: (request: LeaveRequest) => void;
  currentUser: User | null;
}) => {
  const [statusFilter, setStatusFilter] = useState("all");

  const requestsToDisplay = useMemo(() => {
    if (!currentUser || !allStaff) return [];

    if (hasPermissions(currentUser, ['MANAGE_ALL_STAFF'])) {
        return requests;
    }

    const managedRoles: Role[] = [];
    for (const perm in departmentManagement) {
        const permission = perm as Permission;
        if (hasPermissions(currentUser, [permission])) {
            managedRoles.push(...departmentManagement[permission]);
        }
    }

    if (managedRoles.length > 0) {
        const uniqueManagedRoles = [...new Set(managedRoles)];
        const managedEmployeeIds = new Set(allStaff.filter(user => Array.isArray(user.role) && user.role.some(r => uniqueManagedRoles.includes(r))).map(user => user.id));
        managedEmployeeIds.add(currentUser.id);
        return requests.filter(req => managedEmployeeIds.has(req.employeeId));
    }

    return requests.filter(req => req.employeeId === currentUser.id);

  }, [requests, currentUser, allStaff]);


  const filteredRequests = useMemo(() => {
    if (statusFilter === "all") return requestsToDisplay;
    return requestsToDisplay.filter((r) => r.status === statusFilter);
  }, [requestsToDisplay, statusFilter]);

  const canApprove = hasPermissions(currentUser, ["APPROVE_LEAVE"]);

  return (
    <Section title="Đơn nghỉ & Duyệt" icon={ClipboardCheck}>
      <div className="flex items-center gap-4 mb-4">
        <label className="font-medium text-gray-700">Lọc theo trạng thái:</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="p-2 border border-gray-300 rounded-md"
        >
          <option value="all">Tất cả</option>
          <option value="Chờ duyệt">Chờ duyệt</option>
          <option value="Đã duyệt">Đã duyệt</option>
          <option value="Bị từ chối">Bị từ chối</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
            <tr>
              <th scope="col" className="px-6 py-3">
                Nhân sự
              </th>
              <th scope="col" className="px-6 py-3">
                Loại đơn
              </th>
              <th scope="col" className="px-6 py-3">
                Thời gian nghỉ
              </th>
              <th scope="col" className="px-6 py-3">
                Trạng thái
              </th>
              <th scope="col" className="px-6 py-3 text-center">
                Hành động
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredRequests.map((req) => (
              <tr key={req.id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">
                    {req.employeeName}
                  </div>
                  <div className="text-xs text-gray-500">{Array.isArray(req.employeeRole) ? req.employeeRole.join(', ') : req.employeeRole}</div>
                </td>
                <td className="px-6 py-4">{req.leaveType}</td>
                <td className="px-6 py-4">
                  {new Date(req.startDate).toLocaleDateString("vi-VN")} -{" "}
                  {new Date(req.endDate).toLocaleDateString("vi-VN")}
                </td>
                <td className="px-6 py-4">
                  <LeaveRequestStatusBadge status={req.status} />
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onViewDetails(req)}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      Xem & Duyệt
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
         {filteredRequests.length === 0 && (
            <div className="text-center py-16 text-gray-500">
                <p className="font-semibold">Không có đơn nghỉ phép nào.</p>
                <p className="text-sm mt-1">Hãy thử với bộ lọc khác hoặc nhân viên của bạn chưa gửi đơn nào.</p>
            </div>
        )}
      </div>
    </Section>
  );
};

export const LeaveRequestDetailModal = ({
  request,
  onClose,
  onUpdateRequest,
  currentUser,
  allClasses,
  allStaff,
}: {
  request: LeaveRequest;
  onClose: () => void;
  onUpdateRequest: (request: LeaveRequest) => void;
  currentUser: User | null;
  allClasses: ClassInfo[];
  allStaff: User[];
}) => {
    const canApprove = hasPermissions(currentUser, ["APPROVE_LEAVE"]);
    const duration = (new Date(request.endDate).getTime() - new Date(request.startDate).getTime()) / (1000 * 3600 * 24) + 1;

    const [selectedSubstituteId, setSelectedSubstituteId] = useState(request.approvedSubstituteId || '');

    const handleUpdateRequest = (newStatus: LeaveRequest['status']) => {
        onUpdateRequest({ ...request, status: newStatus, approvedSubstituteId: selectedSubstituteId });
    };

    const affectedClasses = useMemo(() => {
        return allClasses.filter(cls => request.affectedClassCodes?.includes(cls.classCode));
    }, [allClasses, request.affectedClassCodes]);
    
    const availableSubstitutes = useMemo(() => {
        if (!request.affectedClassCodes || request.affectedClassCodes.length === 0) return [];
        const affectedSchedules = affectedClasses.map(c => ScheduleParser.parse(c.schedule)).filter(Boolean);
        return allStaff.filter(staff => {
            if (staff.id === request.employeeId) return false;
            
            const staffRoles = Array.isArray(staff.role) ? staff.role : [staff.role];
            if (!staffRoles.includes('TEACHER') && !staffRoles.includes('TA')) return false;

            const staffClasses = allClasses.filter(c => c.teacher === staff.name || c.ta === staff.name);
            for (const staffClass of staffClasses) {
                const staffSchedule = ScheduleParser.parse(staffClass.schedule);
                if (!staffSchedule) continue;

                for (const affectedSchedule of affectedSchedules) {
                    if (!affectedSchedule) continue;
                    const commonDays = staffSchedule.days.filter(d => affectedSchedule.days.includes(d));
                    if (commonDays.length > 0) {
                        if (staffSchedule.timeRange.start < affectedSchedule.timeRange.end && staffSchedule.timeRange.end > affectedSchedule.timeRange.start) {
                            return false; // Conflict
                        }
                    }
                }
            }
            return true; // No conflicts
        });
    }, [request, allClasses, allStaff, affectedClasses]);

  const suggestedSubstitute = request.suggestedSubstituteId ? allStaff.find(s => s.id === request.suggestedSubstituteId) : null;

  return (
    <Modal title="Chi tiết đơn xin nghỉ phép" onClose={onClose}>
      <div className="space-y-6">
        {/* ... (previous info sections) ... */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg border">
          <div>
            <p className="text-sm text-gray-500">Nhân sự</p>
            <p className="font-semibold text-gray-800">{request.employeeName}</p>
            <p className="text-xs text-gray-500">
              {request.employeeId} - {Array.isArray(request.employeeRole) ? request.employeeRole.join(', ') : request.employeeRole}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Ngày gửi đơn</p>
            <p className="font-semibold text-gray-800">
              {new Date(request.requestedDate).toLocaleDateString("vi-VN")}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Trạng thái hiện tại</p>
            <LeaveRequestStatusBadge status={request.status} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-500">Loại đơn</p>
            <p className="font-semibold text-gray-800">{request.leaveType}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Thời gian nghỉ</p>
            <p className="font-semibold text-gray-800">
              {new Date(request.startDate).toLocaleDateString("vi-VN")} -{" "}
              {new Date(request.endDate).toLocaleDateString("vi-VN")}
            </p>
            <p className="text-xs text-gray-500">({duration} ngày)</p>
          </div>
        </div>
        <div>
          <p className="text-sm text-gray-500">Lý do</p>
          <p className="p-3 bg-gray-50 border rounded-md mt-1 text-gray-800 whitespace-pre-wrap">
            {request.reason}
          </p>
        </div>
        {/* New Sections */}
        {affectedClasses.length > 0 && (
            <div>
                 <h4 className="font-semibold text-gray-700 border-b pb-2 mb-3">Các lớp bị ảnh hưởng</h4>
                 <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
                    {affectedClasses.map(cls => (
                        <div key={cls.classCode} className="p-2 bg-yellow-50 border-l-4 border-yellow-400">
                            <p className="font-semibold text-sm">{cls.courseName} - {cls.classCode}</p>
                            <p className="text-xs text-gray-600">{cls.schedule}</p>
                        </div>
                    ))}
                 </div>
            </div>
        )}
        
        <div>
            <h4 className="font-semibold text-gray-700 border-b pb-2 mb-3">Giáo viên dạy thay</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-500">GV đề xuất</label>
                    <p className="mt-1 p-2 bg-gray-100 rounded-md text-sm font-semibold">
                      {suggestedSubstitute ? suggestedSubstitute.name : <span className="text-gray-400 font-normal">Không có</span>}
                    </p>
                </div>
                 <div>
                    <label htmlFor="substitute" className="block text-sm font-medium text-gray-500">
                        {canApprove ? "Phê duyệt GV dạy thay" : "GV dạy thay được duyệt"}
                    </label>
                    {canApprove && request.status === 'Chờ duyệt' ? (
                        <select 
                            id="substitute"
                            value={selectedSubstituteId}
                            onChange={e => setSelectedSubstituteId(e.target.value)}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white"
                        >
                            <option value="">-- Chọn giáo viên --</option>
                            {availableSubstitutes.map(s => <option key={s.id} value={s.id}>{s.name} ({Array.isArray(s.role) ? s.role.join(', ') : s.role})</option>)}
                        </select>
                    ) : (
                         <p className="mt-1 p-2 bg-gray-100 rounded-md text-sm font-semibold">
                            {allStaff.find(s => s.id === request.approvedSubstituteId)?.name || <span className="text-gray-400 font-normal">Chưa có</span>}
                        </p>
                    )}
                </div>
            </div>
        </div>

      </div>
      <div className="mt-6 flex justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
        >
          Đóng
        </button>
        {canApprove && request.status === "Chờ duyệt" && (
          <>
            <button
              onClick={() => handleUpdateRequest('Bị từ chối')}
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              <XCircle size={16} />
              Từ chối
            </button>
            <button
              onClick={() => handleUpdateRequest('Đã duyệt')}
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <CheckCircle2 size={16} />
              Phê duyệt
            </button>
          </>
        )}
      </div>
    </Modal>
  );
};

export const LeaveRequestFormModal = ({
  currentUser,
  allClasses,
  allStaff,
  onClose,
  onSubmit,
}: {
  currentUser: User;
  allClasses: ClassInfo[];
  allStaff: User[];
  onClose: () => void;
  onSubmit: (requestData: Omit<LeaveRequest, 'id' | 'employeeId' | 'employeeName' | 'employeeRole' | 'status' | 'requestedDate'>) => void;
}) => {
  const [leaveType, setLeaveType] = useState<'Nghỉ phép năm' | 'Nghỉ ốm' | 'Nghỉ không lương' | 'Chế độ'>("Nghỉ phép năm");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [suggestedSubstituteId, setSuggestedSubstituteId] = useState("");
  const [error, setError] = useState("");

    const affectedClasses = useMemo(() => {
        if (!startDate || !endDate || !currentUser) return [];
        const start = new Date(startDate);
        const end = new Date(endDate);
        const affected = new Set<ClassInfo>();

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dayOfWeek = d.getDay();
            const userClasses = allClasses.filter(cls => cls.teacher === currentUser.name || cls.ta === currentUser.name);
            userClasses.forEach(cls => {
                const schedule = ScheduleParser.parse(cls.schedule);
                if (schedule && schedule.days.includes(dayOfWeek)) {
                    affected.add(cls);
                }
            });
        }
        return Array.from(affected);
    }, [startDate, endDate, currentUser, allClasses]);
    
    const availableSubstitutes = useMemo(() => {
        if (affectedClasses.length === 0) return [];
        const affectedSchedules = affectedClasses.map(c => ScheduleParser.parse(c.schedule)).filter(Boolean);
        return allStaff.filter(staff => {
            if (staff.id === currentUser.id) return false;
            
            const staffRoles = Array.isArray(staff.role) ? staff.role : [staff.role];
            if (!staffRoles.includes('TEACHER') && !staffRoles.includes('TA')) return false;

            const staffClasses = allClasses.filter(c => c.teacher === staff.name || c.ta === staff.name);
            for (const staffClass of staffClasses) {
                const staffSchedule = ScheduleParser.parse(staffClass.schedule);
                if (!staffSchedule) continue;
                for (const affectedSchedule of affectedSchedules) {
                    if (!affectedSchedule) continue;
                    const commonDays = staffSchedule.days.filter(d => affectedSchedule.days.includes(d));
                    if (commonDays.length > 0) {
                        if (staffSchedule.timeRange.start < affectedSchedule.timeRange.end && staffSchedule.timeRange.end > affectedSchedule.timeRange.start) {
                            return false; // Conflict
                        }
                    }
                }
            }
            return true; // No conflicts
        });
    }, [affectedClasses, allClasses, allStaff, currentUser]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason) {
      setError("Vui lòng điền đầy đủ các trường.");
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      setError("Ngày bắt đầu không thể sau ngày kết thúc.");
      return;
    }
    setError("");
    onSubmit({
      leaveType,
      startDate,
      endDate,
      reason,
      suggestedSubstituteId: suggestedSubstituteId || undefined,
      affectedClassCodes: affectedClasses.map(c => c.classCode),
    });
  };

  return (
    <Modal title="Tạo đơn xin nghỉ phép" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Loại đơn</label>
          <select value={leaveType} onChange={(e) => setLeaveType(e.target.value as any)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
            <option>Nghỉ phép năm</option>
            <option>Nghỉ ốm</option>
            <option>Nghỉ không lương</option>
            <option>Chế độ</option>
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Từ ngày</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Đến ngày</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>
        </div>

        {affectedClasses.length > 0 && (
            <div className="space-y-2">
                 <label className="block text-sm font-medium text-gray-700">Các lớp bị ảnh hưởng</label>
                 <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md max-h-28 overflow-y-auto">
                    {affectedClasses.map(cls => <p key={cls.classCode} className="text-sm font-medium text-yellow-800">{cls.courseName} - {cls.classCode}</p>)}
                 </div>
            </div>
        )}

        <div>
            <label className="block text-sm font-medium text-gray-700">Đề xuất người dạy thay (tùy chọn)</label>
            <select value={suggestedSubstituteId} onChange={(e) => setSuggestedSubstituteId(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                <option value="">-- Chọn giáo viên --</option>
                {availableSubstitutes.map(s => <option key={s.id} value={s.id}>{s.name} ({Array.isArray(s.role) ? s.role.join(', ') : s.role})</option>)}
            </select>
             <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><Info size={12}/>Hệ thống chỉ hiển thị những giáo viên/trợ giảng có lịch trống.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Lý do</label>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={4} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
        </div>
        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
        <div className="mt-6 flex justify-end gap-3 border-t pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
          <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            <MessageCircle size={16} />Gửi đơn
          </button>
        </div>
      </form>
    </Modal>
  );
};
