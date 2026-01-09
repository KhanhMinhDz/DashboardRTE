"use client";

import React, { useState, useMemo, useRef } from "react";
import { Search, UserPlus, Trash2, Edit } from "lucide-react";
import { Section, Modal } from "./ui-elements";
import type { Student } from "@/lib/types";

// Modal for adding a new student
export const StudentAddModal = ({ onClose, onSave }: { onClose: () => void, onSave: (newStudent: Omit<Student, 'id'>) => void }) => {
    const today = new Date().toISOString().slice(0, 10);
    const [formData, setFormData] = useState<Omit<Student, 'id'>>({
        name: '',
        dob: '',
        phone: '',
        parentName: '',
        parentPhone: '',
        profilePictureUrl: `https://placehold.co/150x150/e2e8f0/4a5568?text=...`,
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        onSave(formData);
        // isSaving will be reset when modal closes
    };

    return (
        <Modal title="Thêm học viên mới" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Họ và tên học viên</label>
                        <input name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày sinh</label>
                        <input type="date" name="dob" value={formData.dob} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Số điện thoại HV</label>
                        <input name="phone" value={formData.phone} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Ảnh đại diện (URL)</label>
                        <input name="profilePictureUrl" value={formData.profilePictureUrl} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                     <div className="md:col-span-2 border-t pt-4 mt-2">
                        <p className="text-md font-semibold text-gray-800">Thông tin phụ huynh</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Họ tên phụ huynh</label>
                        <input name="parentName" value={formData.parentName} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">SĐT phụ huynh</label>
                        <input name="parentPhone" value={formData.parentPhone} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" disabled={isSaving} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400">
                        {isSaving ? 'Đang lưu...' : 'Thêm học viên'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};


// Main page component
export const StudentsPage = ({ students, onAddStudent }: { students: Student[] | null, onAddStudent: () => void }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredStudents = useMemo(() => {
        if (!students) return [];
        return students.filter(student =>
            student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.parentName.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [students, searchTerm]);
    
    return (
        <Section title="Thêm Học viên (Tuyển sinh)" icon={UserPlus} actions={
            <div className="flex items-center gap-4">
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Tìm học viên..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-300 outline-none w-64" 
                    />
                </div>
                <button onClick={onAddStudent} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                    <UserPlus size={16} />
                    Thêm học viên
                </button>
            </div>
        }>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Mã HV</th>
                            <th scope="col" className="px-6 py-3">Học viên</th>
                            <th scope="col" className="px-6 py-3">Ngày sinh</th>
                            <th scope="col" className="px-6 py-3">Phụ huynh</th>
                            <th scope="col" className="px-6 py-3">SĐT Phụ huynh</th>
                            <th scope="col" className="px-6 py-3 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.map(student => (
                            <tr key={student.id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-mono text-gray-900">{student.id}</td>
                                <td className="px-6 py-4">
                                     <div className="flex items-center gap-3">
                                        <img src={student.profilePictureUrl} alt={student.name} className="w-8 h-8 rounded-full object-cover"/>
                                        <span className="font-medium text-green-700">{student.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">{new Date(student.dob).toLocaleDateString('vi-VN')}</td>
                                <td className="px-6 py-4">{student.parentName}</td>
                                <td className="px-6 py-4">{student.parentPhone}</td>
                                <td className="px-6 py-4 text-center">
                                    <button 
                                        className="font-medium text-blue-600 hover:underline"
                                    >
                                        Xem
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredStudents.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                        <p className="font-semibold">Không tìm thấy học viên nào.</p>
                        <p className="text-sm mt-1">Hãy thử tìm kiếm với từ khóa khác hoặc thêm học viên mới.</p>
                    </div>
                )}
            </div>
        </Section>
    );
};
