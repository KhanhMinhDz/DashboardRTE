

'use client';

import React, { useState, useMemo, useRef } from "react";
import { Search, UserPlus, Trash2, Edit, Target, PlusCircle, Save, Calendar, Clock, Star, Filter } from "lucide-react";
import { Section, Modal } from "./ui-elements";
import type { User, Role, IndividualKpi, KpiStatus, Permission } from "@/lib/types";
import { hasPermissions } from "@/lib/utils";
import { departmentManagement, rolePermissions } from "@/lib/rbac-config";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";


// ---------------------------------
// COMPONENT: MODAL QUẢN LÝ KPI CÁ NHÂN
// ---------------------------------

const getKpiStatus = (kpi: IndividualKpi): KpiStatus => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadlineDate = new Date(kpi.deadline);
    if (kpi.actualValue >= kpi.targetValue) return 'Hoàn thành';
    if (today > deadlineDate) return 'Quá hạn';
    if (kpi.actualValue > 0) return 'Đang tiến hành';
    return 'Chưa bắt đầu';
}

const KpiStatusBadge = ({ status }: { status: KpiStatus }) => {
    const styles: Record<KpiStatus, string> = {
        'Hoàn thành': 'bg-green-100 text-green-800',
        'Đang tiến hành': 'bg-blue-100 text-blue-800',
        'Chưa bắt đầu': 'bg-gray-100 text-gray-800',
        'Quá hạn': 'bg-red-100 text-red-800',
    };
    return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`}>{status}</span>;
}


export const IndividualKpiModal = ({ employee, onClose, onSave }: { employee: User, onClose: () => void, onSave: (employeeId: string, kpis: IndividualKpi[]) => void }) => {
    const [kpis, setKpis] = useState<IndividualKpi[]>(employee.individualKpis || []);
    const [isAdding, setIsAdding] = useState(false);
    const today = new Date().toISOString().split('T')[0];
    const [newKpi, setNewKpi] = useState<Omit<IndividualKpi, 'id' | 'status'>>({ title: '', targetValue: 0, actualValue: 0, unit: '', deadline: today });

    const handleAddKpi = () => {
        if (!newKpi.title || !newKpi.unit || newKpi.targetValue <= 0) {
            alert('Vui lòng điền đầy đủ thông tin mục tiêu.');
            return;
        }
        const kpiToAdd: IndividualKpi = {
            ...newKpi,
            id: `KPI-${Date.now()}`,
            status: 'Chưa bắt đầu'
        };
        setKpis(prev => [...prev, kpiToAdd]);
        setNewKpi({ title: '', targetValue: 0, actualValue: 0, unit: '', deadline: today });
        setIsAdding(false);
    };

    const handleUpdateKpi = (kpiId: string, field: keyof IndividualKpi, value: any) => {
        setKpis(prev => prev.map(kpi => kpi.id === kpiId ? { ...kpi, [field]: value } : kpi));
    };

    const handleDeleteKpi = (kpiId: string) => {
        setKpis(prev => prev.filter(kpi => kpi.id !== kpiId));
    };

    const handleSave = () => {
        const updatedKpisWithStatus = kpis.map(kpi => ({
            ...kpi,
            status: getKpiStatus(kpi)
        }));
        onSave(employee.id, updatedKpisWithStatus);
        onClose();
    };

    return (
        <Modal title={`Quản lý KPIs cho: ${employee.name}`} onClose={onClose}>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-4">
                {kpis.map(kpi => (
                    <div key={kpi.id} className="p-4 border rounded-lg bg-gray-50 space-y-3">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-semibold text-gray-800">{kpi.title}</p>
                                <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                    <div className="flex items-center gap-1"><Calendar size={12} /> Hạn: {new Date(kpi.deadline).toLocaleDateString('vi-VN')}</div>
                                    <KpiStatusBadge status={getKpiStatus(kpi)} />
                                </div>
                            </div>
                            <button onClick={() => handleDeleteKpi(kpi.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={16} /></button>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs text-gray-500">Mục tiêu ({kpi.unit})</label>
                                <input type="number" value={kpi.targetValue} onChange={e => handleUpdateKpi(kpi.id, 'targetValue', Number(e.target.value))} className="w-full p-1.5 border rounded-md" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500">Thực tế ({kpi.unit})</label>
                                <input type="number" value={kpi.actualValue} onChange={e => handleUpdateKpi(kpi.id, 'actualValue', Number(e.target.value))} className="w-full p-1.5 border rounded-md" />
                            </div>
                        </div>
                        <Progress value={(kpi.actualValue / kpi.targetValue) * 100} className="h-3" />
                        <div>
                            <label className="text-xs text-gray-500">Nhận xét của quản lý</label>
                            <textarea
                                value={kpi.managerComment || ''}
                                onChange={e => handleUpdateKpi(kpi.id, 'managerComment', e.target.value)}
                                rows={2}
                                placeholder="Nhập đánh giá, nhận xét..."
                                className="w-full p-1.5 border rounded-md text-sm"
                            />
                        </div>
                    </div>
                ))}

                {!isAdding && kpis.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                        <p>Nhân viên này chưa được giao mục tiêu nào.</p>
                    </div>
                )}

                {isAdding && (
                    <div className="p-4 border-2 border-dashed rounded-lg space-y-3">
                        <input type="text" placeholder="Tên mục tiêu (VD: Chốt hợp đồng)" value={newKpi.title} onChange={e => setNewKpi(p => ({ ...p, title: e.target.value }))} className="w-full p-2 border rounded-md" />
                        <div className="grid grid-cols-3 gap-2">
                            <input type="number" placeholder="Mục tiêu" value={newKpi.targetValue || ''} onChange={e => setNewKpi(p => ({ ...p, targetValue: Number(e.target.value) }))} className="w-full p-2 border rounded-md" />
                            <input type="text" placeholder="Đơn vị (VD: hợp đồng)" value={newKpi.unit} onChange={e => setNewKpi(p => ({ ...p, unit: e.target.value }))} className="w-full p-2 border rounded-md" />
                            <input type="date" value={newKpi.deadline} onChange={e => setNewKpi(p => ({ ...p, deadline: e.target.value }))} className="w-full p-2 border rounded-md" />
                        </div>
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setIsAdding(false)} className="text-sm px-3 py-1 bg-gray-200 rounded-md">Hủy</button>
                            <button onClick={handleAddKpi} className="text-sm px-3 py-1 bg-blue-600 text-white rounded-md">Thêm</button>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-6 flex justify-between items-center border-t pt-4">
                <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 font-semibold">
                    <PlusCircle size={16} />
                    Giao mục tiêu mới
                </button>
                <div className="flex gap-2">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Đóng</button>
                    <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                        <Save size={16} />
                        Lưu thay đổi
                    </button>
                </div>
            </div>
        </Modal>
    );
};


// ---------------------------------
// COMPONENT: CÁC MODAL CHO NHÂN SỰ
// ---------------------------------
export const EmployeeDetailModal = ({ employee, onClose, onEdit, onDelete, onPictureUpdate, currentUser }: { employee: User, onClose: () => void, onEdit: () => void, onDelete: () => void, onPictureUpdate: (employeeId: string, newUrl: string) => void, currentUser: User | null }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    onPictureUpdate(employee.id, event.target.result as string);
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const canEditProfile = (currentUser?.role.includes('HR') && hasPermissions(currentUser, ['EDIT_HR'])) || (currentUser && currentUser.id === employee.id);

    return (
        <Modal title="Thông tin nhân sự chi tiết" onClose={onClose}>
            <div className="flex flex-col md:flex-row gap-8">
                <div className="w-full md:w-1/3 flex flex-col items-center">
                    <div className="relative w-36 h-36">
                        <img
                            src={employee.profilePictureUrl}
                            alt={employee.name}
                            className="rounded-full w-full h-full object-cover border-4 border-green-200 shadow-md"
                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/150x150/e2e8f0/4a5568?text=Error'; }}
                        />
                        {canEditProfile && (
                            <>
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                                <div className="absolute bottom-1 right-1 flex gap-1">
                                    <button onClick={handleUploadClick} className="p-1.5 bg-white text-gray-600 rounded-full shadow-md hover:bg-gray-100 transition-all" title="Thay đổi ảnh">
                                        <Edit size={14} />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                    <h2 className="mt-4 text-xl font-bold text-gray-800">{employee.name}</h2>
                    <p className="text-sm text-gray-500">{employee.position}</p>
                    <div className="mt-2 flex flex-wrap justify-center gap-1">
                        {(Array.isArray(employee.role) ? employee.role : [employee.role]).map(r => (
                            <span key={r} className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">{r}</span>
                        ))}
                    </div>
                </div>
                <div className="w-full md:w-2/3">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-md font-semibold text-gray-700 border-b pb-2 mb-2">Thông tin cá nhân</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <p><strong className="text-gray-500 font-medium">Mã NV:</strong> <span className="font-mono">{employee.employeeId}</span></p>
                                <p><strong className="text-gray-500 font-medium">Giới tính:</strong> {employee.gender}</p>
                                <p><strong className="text-gray-500 font-medium">Ngày sinh:</strong> {new Date(employee.dob).toLocaleDateString('vi-VN')}</p>
                                <p><strong className="text-gray-500 font-medium">Ngày vào làm:</strong> {new Date(employee.startDate).toLocaleDateString('vi-VN')}</p>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-md font-semibold text-gray-700 border-b pb-2 mb-2">Thông tin liên hệ</h3>
                            <div className="grid grid-cols-1 gap-2 text-sm">
                                <p><strong className="text-gray-500 font-medium">Email:</strong> {employee.email}</p>
                                <p><strong className="text-gray-500 font-medium">Điện thoại:</strong> {employee.phone}</p>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-md font-semibold text-gray-700 border-b pb-2 mb-2">Thông tin Ngân hàng & Lương</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                <p><strong className="text-gray-500 font-medium">Ngân hàng:</strong> {employee.bankName}</p>
                                <p><strong className="text-gray-500 font-medium">Số tài khoản:</strong> {employee.bankAccountNumber}</p>
                                {employee.hourlyRate != null && employee.hourlyRate > 0 && (
                                    <p className="md:col-span-2"><strong className="text-gray-500 font-medium">Lương/giờ:</strong> {employee.hourlyRate.toLocaleString('vi-VN')} VNĐ</p>
                                )}
                                {employee.baseSalary != null && employee.baseSalary > 0 && (
                                    <p className="md:col-span-2"><strong className="text-gray-500 font-medium">Lương cơ bản:</strong> {employee.baseSalary.toLocaleString('vi-VN')} VNĐ</p>
                                )}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-md font-semibold text-gray-700 border-b pb-2 mb-2">File Hồ Sơ Lưu</h3>
                            <a href={employee.profileFileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-100 rounded-lg hover:bg-blue-200">
                                <Edit size={16} />
                                Xem hồ sơ scan
                            </a>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-6 flex justify-between items-center border-t pt-4">
                <div>
                    {hasPermissions(currentUser, ['DELETE_EMPLOYEE']) && (
                        <button onClick={onDelete} type="button" className="inline-flex items-center gap-2 px-4 py-2 text-sm text-red-600 bg-red-100 rounded-lg hover:bg-red-200">
                            <Trash2 size={16} />
                            Xóa nhân sự
                        </button>
                    )}
                </div>
                <div className="flex gap-3">
                    <button onClick={onClose} type="button" className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Đóng</button>
                    {canEditProfile && (
                        <button onClick={onEdit} type="button" className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                            <Edit size={16} />
                            Chỉnh sửa
                        </button>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export const EmployeeEditModal = ({ employee, onClose, onSave }: { employee: User, onClose: () => void, onSave: (updatedEmployee: User) => Promise<void> }) => {
    const [formData, setFormData] = useState(employee);
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        await onSave(formData);
        // The modal will be closed by the parent component after successful save
        // to ensure the UI is updated. We leave isSaving as true.
    };

    return (
        <Modal title={`Chỉnh sửa: ${employee.name}`} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Họ và tên</label>
                        <input name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Chức danh / Vị trí công việc</label>
                        <input name="position" value={formData.position} onChange={handleChange} required placeholder="VD: Trưởng phòng, Chuyên viên..." className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" disabled />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Số điện thoại</label>
                        <input name="phone" value={formData.phone} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày sinh</label>
                        <input type="date" name="dob" value={formData.dob} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Giới tính</label>
                        <select name="gender" value={formData.gender} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            <option>Nam</option>
                            <option>Nữ</option>
                            <option>Khác</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tên ngân hàng</label>
                        <input name="bankName" value={formData.bankName} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Số tài khoản</label>
                        <input name="bankAccountNumber" value={formData.bankAccountNumber} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Lương cơ bản (VNĐ)</label>
                        <input type="number" name="baseSalary" value={formData.baseSalary || ''} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Lương/giờ (VNĐ)</label>
                        <input type="number" name="hourlyRate" value={formData.hourlyRate || ''} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Link File Hồ Sơ</label>
                        <input name="profileFileUrl" value={formData.profileFileUrl} onChange={handleChange} placeholder="https://..." className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Trạng thái</label>
                        <select name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            <option value="ACTIVE">Đang hoạt động</option>
                            <option value="INACTIVE">Tạm ngưng</option>
                        </select>
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" disabled={isSaving} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400">
                        {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export const EmployeeDeleteModal = ({ employee, onClose, onConfirm }: { employee: User, onClose: () => void, onConfirm: (employeeId: string) => Promise<boolean> }) => {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirm = async () => {
        setIsDeleting(true);
        const success = await onConfirm(employee.id);
        if (!success) {
            setIsDeleting(false);
        }
    };

    return (
        <Modal title="Xác nhận Xóa Nhân sự" onClose={onClose}>
            <div className="text-center">
                <Trash2 className="mx-auto h-12 w-12 text-red-500" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">
                    Bạn có chắc chắn muốn xóa nhân sự này?
                </h3>
                <p className="mt-2 text-sm text-gray-600">
                    Bạn sắp xóa hồ sơ của <strong className="font-semibold">{employee.name}</strong>. Hành động này sẽ chỉ xóa hồ sơ trên Firestore. Tài khoản đăng nhập của họ trên Firebase Authentication sẽ **không** bị ảnh hưởng.
                </p>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300" disabled={isDeleting}>
                    Hủy bỏ
                </button>
                <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={isDeleting}
                    className="inline-flex justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 font-medium text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:bg-gray-400"
                >
                    {isDeleting ? 'Đang xóa...' : 'Xác nhận Xóa'}
                </button>
            </div>
        </Modal>
    );
};

export const EmployeeAddModal = ({ onClose, onSave, nextId, initialData }: {
    onClose: () => void,
    onSave: (newEmployee: Omit<User, 'id' | 'employeeId'>) => Promise<void>,
    nextId: string,
    initialData?: { initialRole: Role, initialPermissions: Permission[] }
}) => {
    const today = new Date().toISOString().slice(0, 10);
    const [formData, setFormData] = useState<Omit<User, 'id' | 'employeeId'>>({
        name: '',
        role: initialData?.initialRole ? [initialData.initialRole] : ['TEACHER'],
        position: '',
        email: '',
        phone: '',
        startDate: today,
        status: 'ACTIVE',
        dob: '',
        gender: 'Khác',
        bankAccountNumber: '',
        bankName: '',
        profilePictureUrl: `https://placehold.co/150x150/e2e8f0/4a5568?text=...`,
        profileFileUrl: '',
        hourlyRate: 0,
        baseSalary: 0,
        permissions: initialData?.initialPermissions || rolePermissions[initialData?.initialRole || 'TEACHER'] || []
    });
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (name === 'role') {
            const newRole = value as Role;
            setFormData(prev => ({
                ...prev,
                role: [newRole],
                permissions: rolePermissions[newRole] || []
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handlePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setFormData(prev => ({ ...prev, profilePictureUrl: event.target?.result as string }));
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await onSave(formData);
        } catch (error) {
            // Error toast is shown in parent handleAddEmployee
            console.error("Failed to add employee:", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Modal title="Thêm nhân sự mới" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-col items-center gap-2">
                    <img src={formData.profilePictureUrl} alt="Ảnh đại diện" className="w-24 h-24 rounded-full object-cover border-2 border-gray-300" />
                    <input type="file" ref={fileInputRef} accept="image/*" id="profilePicUpload" className="hidden" onChange={handlePictureChange} />
                    <button type="button" onClick={handleUploadClick} className="cursor-pointer text-sm text-green-600 hover:text-green-800 font-semibold">Tải ảnh lên</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* All other form fields from EmployeeEditModal */}
                    <div><label className="block text-sm font-medium text-gray-700">Họ và tên</label><input name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Chức danh / Vị trí công việc</label><input name="position" value={formData.position} onChange={handleChange} required placeholder="VD: Trưởng phòng, Chuyên viên..." className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Email</label><input type="email" name="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Số điện thoại</label><input name="phone" value={formData.phone} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Ngày sinh</label><input type="date" name="dob" value={formData.dob} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Giới tính</label><select name="gender" value={formData.gender} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"><option>Nam</option><option>Nữ</option><option>Khác</option></select></div>
                    <div><label className="block text-sm font-medium text-gray-700">Tên ngân hàng</label><input name="bankName" value={formData.bankName} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    <div><label className="block text-sm font-medium text-gray-700">Số tài khoản</label><input name="bankAccountNumber" value={formData.bankAccountNumber} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Vai trò hệ thống</label>
                        <select name="role" value={Array.isArray(formData.role) ? formData.role[0] : formData.role} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            {Object.keys(rolePermissions).filter(r => r !== 'CEO').map(role => (
                                <option key={role} value={role}>{role}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Lương cơ bản (VNĐ)</label>
                        <input type="number" name="baseSalary" value={formData.baseSalary || ''} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Lương/giờ (VNĐ)</label>
                        <input type="number" name="hourlyRate" value={formData.hourlyRate || ''} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>

                    <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700">Link File Hồ Sơ</label><input name="profileFileUrl" value={formData.profileFileUrl} onChange={handleChange} placeholder="https://..." className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>

                    <div><label className="block text-sm font-medium text-gray-700">Ngày vào làm</label><input type="date" name="startDate" value={formData.startDate} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" disabled={isSaving} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400">
                        {isSaving ? 'Đang tạo...' : 'Thêm nhân sự'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};


// ---------------------------------
// COMPONENT: TRANG HỒ SƠ NHÂN SỰ
// ---------------------------------
export const HREmployeesPage = ({ allStaff, onView, onEdit, onAdd, currentUser, onManageKpis }: {
    allStaff: User[] | null,
    onView: (employee: User) => void,
    onEdit: (employee: User) => void,
    onAdd: () => void,
    onManageKpis: (employee: User) => void,
    currentUser: User | null
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');

    const staffToDisplay = useMemo(() => {
        if (!allStaff || !currentUser) return [];

        if (hasPermissions(currentUser, ['MANAGE_ALL_STAFF'])) {
            // CEO or user with MANAGE_ALL_STAFF sees everyone except themselves
            return allStaff.filter(u => u.id !== currentUser.id);
        }

        // HR page is gated by VIEW_HR. When using "Xem với vai trò ...", currentUser may be a
        // representative user with a synthetic id (e.g. temp-id) that won't exist in allStaff.
        // For VIEW_HR users, list visibility should be permission-based, not id-based.
        if (hasPermissions(currentUser, ['VIEW_HR'])) {
            return allStaff.filter(u => u.id !== currentUser.id);
        }

        const managedRoles: Role[] = [];
        for (const perm in departmentManagement) {
            const permission = perm as Permission;
            if (hasPermissions(currentUser, [permission])) {
                managedRoles.push(...(departmentManagement[permission] ?? []));
            }
        }

        if (managedRoles.length > 0) {
            // Managers see staff in their managed roles
            const uniqueManagedRoles = [...new Set(managedRoles)];
            return allStaff.filter(user => user.role.some(r => uniqueManagedRoles.includes(r)));
        }

        // Regular users only see themselves
        return allStaff.filter(user => user.id === currentUser.id);

    }, [allStaff, currentUser]);

    const filteredStaff = useMemo(() => {
        return staffToDisplay.filter(user => {
            const searchMatch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
            const roleMatch = roleFilter === 'all' || user.role.includes(roleFilter as Role);
            return searchMatch && roleMatch;
        });
    }, [staffToDisplay, searchTerm, roleFilter]);

    const availableRoles = useMemo(() => {
        return [...new Set(staffToDisplay.flatMap(user => user.role))];
    }, [staffToDisplay]);


    return (
        <Section title="Hồ sơ nhân sự" icon={UserPlus} actions={
            <div className="flex flex-wrap items-center gap-4">
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Tìm nhân sự..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-300 outline-none w-52"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={16} className="text-gray-500" />
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="p-2 border border-gray-300 rounded-md text-sm bg-white"
                    >
                        <option value="all">Tất cả vai trò</option>
                        {availableRoles.map(role => (
                            <option key={role} value={role}>{role}</option>
                        ))}
                    </select>
                </div>
                {hasPermissions(currentUser, ['EDIT_HR']) && (
                    <button onClick={onAdd} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                        <UserPlus size={16} />
                        Thêm nhân sự
                    </button>
                )}
            </div>
        }>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Mã NV</th>
                            <th scope="col" className="px-6 py-3">Họ & Tên</th>
                            <th scope="col" className="px-6 py-3">Chức danh</th>
                            <th scope="col" className="px-6 py-3">Vai trò hệ thống</th>
                            <th scope="col" className="px-6 py-3 text-center">Mục tiêu</th>
                            <th scope="col" className="px-6 py-3 text-center">Trạng thái</th>
                            <th scope="col" className="px-6 py-3 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStaff && filteredStaff.map(employee => {
                            const employeeRoles = Array.isArray(employee.role) ? employee.role : [employee.role];
                            return (
                                <tr key={employee.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-mono text-gray-900">{employee.employeeId}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => onView(employee)} className="font-medium text-green-700 hover:underline">
                                            {employee.name}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4">{employee.position}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-wrap gap-1">
                                            {employeeRoles.map(r => (
                                                <span key={r} className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">{r}</span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="text-xs font-semibold">{employee.individualKpis?.length || 0} mục tiêu</span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${employee.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {employee.status === 'ACTIVE' ? "Đang hoạt động" : "Tạm ngưng"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <button
                                                onClick={() => onManageKpis(employee)}
                                                className="p-1.5 text-purple-600 hover:bg-purple-100 rounded-full disabled:text-gray-400"
                                                title="Quản lý KPIs"
                                                disabled={!hasPermissions(currentUser, ['EVALUATE_KPIS'])}
                                            >
                                                <Target size={16} />
                                            </button>
                                            <button
                                                onClick={() => onEdit(employee)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-full disabled:text-gray-400"
                                                title="Sửa thông tin"
                                                disabled={!hasPermissions(currentUser, ['EDIT_HR']) && currentUser?.id !== employee.id}
                                            >
                                                <Edit size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
                {filteredStaff.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                        <p className="font-semibold">Không tìm thấy nhân sự phù hợp.</p>
                    </div>
                )}
            </div>
        </Section>
    );
};

