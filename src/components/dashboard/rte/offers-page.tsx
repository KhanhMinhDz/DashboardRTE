
"use client";

import React, { useState, useMemo } from 'react';
import { Ticket, PlusCircle, Filter } from 'lucide-react';
import { Section, Modal } from './ui-elements';
import { Voucher } from '@/lib/types';

const VoucherStatusBadge = ({ status }: { status: Voucher['status'] }) => {
    const styles = {
        ACTIVE: 'bg-green-100 text-green-800',
        EXPIRED: 'bg-gray-100 text-gray-800',
        UNAVAILABLE: 'bg-yellow-100 text-yellow-800',
        INACTIVE: 'bg-red-100 text-red-800',
    };
    const label = {
        ACTIVE: 'Đang hoạt động',
        EXPIRED: 'Đã hết hạn',
        UNAVAILABLE: 'Hết lượt',
        INACTIVE: 'Tạm ngưng',
    }
    return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`}>{label[status]}</span>;
};


const VoucherAddModal = ({ onClose, onSave }: { onClose: () => void; onSave: (data: Voucher) => void; }) => {
    const [formData, setFormData] = useState({
        code: `NEW${new Date().getFullYear()}${(Math.random() * 1000).toFixed(0).padStart(3, '0')}`,
        discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED_AMOUNT',
        discountValue: 10,
        usageLimit: 100,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newVoucher: Voucher = {
            ...formData,
            id: `V${Date.now()}`,
            usageCount: 0,
            status: 'ACTIVE',
        };
        onSave(newVoucher);
        onClose();
    };

    return (
        <Modal title="Tạo mã ưu đãi mới" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Mã Code</label>
                        <input name="code" value={formData.code} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Loại giảm giá</label>
                        <select name="discountType" value={formData.discountType} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            <option value="PERCENTAGE">Theo Phần Trăm (%)</option>
                            <option value="FIXED_AMOUNT">Số tiền cố định (VNĐ)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Giá trị giảm giá</label>
                        <input name="discountValue" type="number" value={formData.discountValue} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Giới hạn lượt sử dụng</label>
                        <input name="usageLimit" type="number" value={formData.usageLimit} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày bắt đầu</label>
                        <input name="startDate" type="date" value={formData.startDate} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày kết thúc</label>
                        <input name="endDate" type="date" value={formData.endDate} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Tạo mã</button>
                </div>
            </form>
        </Modal>
    );
};

const VoucherEditModal = ({ voucher, onClose, onSave }: { voucher: Voucher, onClose: () => void, onSave: (data: Voucher) => void }) => {
    const [formData, setFormData] = useState<Voucher>(voucher);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value } as Voucher));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    };

    return (
        <Modal title={`Chỉnh sửa mã: ${voucher.code}`} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Mã Code</label>
                        <input name="code" value={formData.code} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Trạng thái</label>
                        <select name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            <option value="ACTIVE">Đang hoạt động</option>
                            <option value="INACTIVE">Tạm ngưng</option>
                            <option value="EXPIRED">Đã hết hạn</option>
                            <option value="UNAVAILABLE">Hết lượt</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Loại giảm giá</label>
                        <select name="discountType" value={formData.discountType} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            <option value="PERCENTAGE">Theo Phần Trăm (%)</option>
                            <option value="FIXED_AMOUNT">Số tiền cố định (VNĐ)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Giá trị giảm giá</label>
                        <input name="discountValue" type="number" value={formData.discountValue} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Giới hạn lượt sử dụng</label>
                        <input name="usageLimit" type="number" value={formData.usageLimit} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Lượt đã dùng</label>
                        <input name="usageCount" type="number" value={formData.usageCount} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày bắt đầu</label>
                        <input name="startDate" type="date" value={formData.startDate} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày kết thúc</label>
                        <input name="endDate" type="date" value={formData.endDate} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Lưu thay đổi</button>
                </div>
            </form>
        </Modal>
    );
};

export const OffersPage = ({
    vouchers,
    onCreateVoucher,
    onUpdateVoucher,
}: {
    vouchers: Voucher[];
    onCreateVoucher: (voucher: Voucher) => void;
    onUpdateVoucher: (voucher: Voucher) => void;
}) => {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
    const [statusFilter, setStatusFilter] = useState('all');

    const handleAddVoucher = (newVoucher: Voucher) => {
        onCreateVoucher(newVoucher);
        setIsAddModalOpen(false);
    };

    const handleEditVoucher = (updatedVoucher: Voucher) => {
        onUpdateVoucher(updatedVoucher);
        setEditingVoucher(null);
    };

    const formatValue = (type: Voucher['discountType'], value: number) => {
        if (type === 'PERCENTAGE') return `${value}%`;
        return `${value.toLocaleString('vi-VN')} VNĐ`;
    }

    const filteredVouchers = useMemo(() => {
        if (statusFilter === 'all') {
            return vouchers;
        }
        return vouchers.filter(v => v.status === statusFilter);
    }, [vouchers, statusFilter]);

    return (
        <Section
            title="Ưu đãi & Voucher"
            icon={Ticket}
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
                            <option value="ACTIVE">Đang hoạt động</option>
                            <option value="UNAVAILABLE">Hết lượt</option>
                            <option value="EXPIRED">Đã hết hạn</option>
                            <option value="INACTIVE">Tạm ngưng</option>
                        </select>
                    </div>
                    <button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                        <PlusCircle size={16} />
                        Thêm ưu đãi mới
                    </button>
                </div>
            }
        >
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Mã Code</th>
                            <th scope="col" className="px-6 py-3">Giá trị</th>
                            <th scope="col" className="px-6 py-3 text-center">Lượt sử dụng</th>
                            <th scope="col" className="px-6 py-3">Ngày hết hạn</th>
                            <th scope="col" className="px-6 py-3">Trạng thái</th>
                            <th scope="col" className="px-6 py-3 text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredVouchers.map(v => (
                            <tr key={v.id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-mono font-semibold text-gray-900">{v.code}</td>
                                <td className="px-6 py-4 font-semibold text-green-700">{formatValue(v.discountType, v.discountValue)}</td>
                                <td className="px-6 py-4 text-center">{v.usageCount} / {v.usageLimit}</td>
                                <td className="px-6 py-4">{new Date(v.endDate).toLocaleDateString('vi-VN')}</td>
                                <td className="px-6 py-4"><VoucherStatusBadge status={v.status} /></td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => setEditingVoucher(v)} className="font-medium text-blue-600 hover:underline">Sửa</button>
                                </td>
                            </tr>
                        ))}
                        {filteredVouchers.length === 0 && (
                            <tr>
                                <td colSpan={6} className="text-center py-10 text-gray-500">Không có voucher nào khớp với bộ lọc.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isAddModalOpen && (
                <VoucherAddModal
                    onClose={() => setIsAddModalOpen(false)}
                    onSave={handleAddVoucher}
                />
            )}
            {editingVoucher && (
                <VoucherEditModal
                    voucher={editingVoucher}
                    onClose={() => setEditingVoucher(null)}
                    onSave={handleEditVoucher}
                />
            )}
        </Section>
    );
};
