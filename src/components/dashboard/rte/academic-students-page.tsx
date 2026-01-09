
"use client";

import React, { useState, useMemo } from "react";
import { Search, Edit, Trash2, UserPlus, Filter } from "lucide-react";
import { Section, Modal } from "./ui-elements";
import type { Student, ClassInfo, Course } from "@/lib/types";

// Modal for editing student information
export const StudentEditModal = ({ student, onClose, onSave }: { student: Student; onClose: () => void; onSave: (updatedStudent: Student) => void }) => {
    const [formData, setFormData] = useState(student);
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        onSave(formData);
        // isSaving will be reset when modal closes
    };

    return (
        <Modal title={`Chỉnh sửa học viên: ${student.name}`} onClose={onClose}>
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
                        {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

// Modal for deleting a student
export const StudentDeleteModal = ({ student, onClose, onConfirm }: { student: Student; onClose: () => void; onConfirm: (studentId: string) => Promise<boolean> }) => {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirm = async () => {
        setIsDeleting(true);
        await onConfirm(student.id);
        // Modal will close on success from parent
        setIsDeleting(false);
    };

    return (
        <Modal title="Xác nhận Xóa Học viên" onClose={onClose}>
            <div className="text-center">
                <Trash2 className="mx-auto h-12 w-12 text-red-500" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">
                    Bạn có chắc chắn muốn xóa học viên này?
                </h3>
                <p className="mt-2 text-sm text-gray-600">
                    Bạn sắp xóa vĩnh viễn hồ sơ của <strong className="font-semibold">{student.name} ({student.id})</strong>. Hành động này không thể hoàn tác.
                </p>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={onClose} disabled={isDeleting} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                    Hủy bỏ
                </button>
                <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={isDeleting}
                    className="inline-flex justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 font-medium text-white shadow-sm hover:bg-red-700 disabled:bg-gray-400"
                >
                    {isDeleting ? 'Đang xóa...' : 'Xác nhận Xóa'}
                </button>
            </div>
        </Modal>
    );
};

// Main page component
export const AcademicStudentsPage = ({ students, classes, courses, onEdit, onDelete }: { 
    students: Student[], 
    classes: ClassInfo[],
    courses: Course[],
    onEdit: (student: Student) => void,
    onDelete: (student: Student) => void
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [classFilter, setClassFilter] = useState('all');
    const [courseFilter, setCourseFilter] = useState('all');

    const filteredStudents = useMemo(() => {
        if (!students) return [];

        const studentIdsInClass = classFilter !== 'all' 
            ? new Set(classes.find(c => c.classCode === classFilter)?.students.map(s => s.id))
            : null;

        const classesInCourse = courseFilter !== 'all'
            ? classes.filter(c => c.courseName === courses.find(cr => cr.id === courseFilter)?.name)
            : null;
            
        const studentIdsInCourse = classesInCourse
            ? new Set(classesInCourse.flatMap(c => c.students.map(s => s.id)))
            : null;

        return students.filter(student => {
            const searchMatch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                student.parentName.toLowerCase().includes(searchTerm.toLowerCase());

            const classMatch = !studentIdsInClass || studentIdsInClass.has(student.id);
            const courseMatch = !studentIdsInCourse || studentIdsInCourse.has(student.id);

            return searchMatch && classMatch && courseMatch;
        });
    }, [students, searchTerm, classFilter, courseFilter, classes, courses]);
    
    return (
        <Section title="Quản lý Học viên (Học vụ)" icon={UserPlus}>
            <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="relative flex-grow">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Tìm theo tên, mã HV, tên phụ huynh..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-300 outline-none" 
                    />
                </div>
                 <div className="flex items-center gap-2">
                    <Filter size={16} className="text-gray-500" />
                    <select
                        value={courseFilter}
                        onChange={e => setCourseFilter(e.target.value)}
                        className="p-2 border border-gray-300 rounded-md text-sm bg-white"
                    >
                        <option value="all">Tất cả khóa học</option>
                        {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                     <select
                        value={classFilter}
                        onChange={e => setClassFilter(e.target.value)}
                        className="p-2 border border-gray-300 rounded-md text-sm bg-white"
                    >
                        <option value="all">Tất cả lớp</option>
                        {classes.map(c => <option key={c.classCode} value={c.classCode}>{c.classCode}</option>)}
                    </select>
                </div>
            </div>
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
                                    <div className="flex justify-center gap-2">
                                        <button 
                                            onClick={() => onEdit(student)}
                                            className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-full"
                                            title="Sửa thông tin"
                                        >
                                            <Edit size={16}/>
                                        </button>
                                        <button 
                                            onClick={() => onDelete(student)}
                                            className="p-1.5 text-red-600 hover:bg-red-100 rounded-full"
                                            title="Xóa học viên"
                                        >
                                            <Trash2 size={16}/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredStudents.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                        <p className="font-semibold">Không tìm thấy học viên nào.</p>
                        <p className="text-sm mt-1">Hãy thử với từ khóa hoặc bộ lọc khác.</p>
                    </div>
                )}
            </div>
        </Section>
    );
};
