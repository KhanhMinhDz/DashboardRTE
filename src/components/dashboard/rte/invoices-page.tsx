
"use client";

import React, { useState, useMemo } from 'react';
import { Receipt, Filter, PlusCircle, MoreVertical, CheckCircle, Send, Eye, Printer, Phone, Copy } from 'lucide-react';
import { Section, Modal } from './ui-elements';
import type { Invoice, Student, ClassInfo, Course } from '@/lib/types';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from '@/hooks/use-toast';

const InvoiceStatusBadge = ({ status }: { status: Invoice['status'] }) => {
    const colorClasses = {
        'Đã thanh toán': 'bg-green-100 text-green-800',
        'Chưa thanh toán': 'bg-yellow-100 text-yellow-800',
        'Quá hạn': 'bg-red-100 text-red-800',
    };
    return (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colorClasses[status]}`}>
            {status}
        </span>
    );
};

export const ReminderModal = ({ invoice, student, classInfo, onClose }: { invoice: Invoice; student?: Student; classInfo?: ClassInfo; onClose: () => void }) => {
    const { toast } = useToast();
    const formatCurrency = (amount: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

    const reminderMessage = `
Kính gửi Quý Phụ huynh ${student?.parentName || 'em ' + invoice.studentName},

Trung tâm Anh ngữ RTEdu xin trân trọng thông báo về khoản học phí sắp tới hạn của học viên ${invoice.studentName} cho khóa học ${invoice.courseName}.

- Mã hóa đơn: ${invoice.id}
- Số tiền: ${formatCurrency(invoice.amount)}
- Ngày hết hạn: ${new Date(invoice.dueDate).toLocaleDateString('vi-VN')}

Quý Phụ huynh vui lòng hoàn tất thanh toán trước ngày hết hạn để đảm bảo việc học của con không bị gián đoạn.

Mọi thắc mắc xin vui lòng liên hệ với trung tâm.
Trân trọng cảm ơn.
    `.trim();

    const handleCopyToClipboard = () => {
        navigator.clipboard.writeText(reminderMessage);
        toast({
            title: "Đã sao chép nội dung",
            description: "Nội dung tin nhắn đã được sao chép vào bộ nhớ tạm.",
        });
    };

    return (
        <Modal title="Gửi lời nhắc thanh toán" onClose={onClose}>
            <div className="space-y-4">
                <div>
                    <h4 className="font-semibold text-gray-800">Nội dung tin nhắn mẫu</h4>
                    <p className="text-sm text-gray-500 mb-2">Bạn có thể sao chép nội dung dưới đây và gửi qua Zalo hoặc SMS.</p>
                    <div className="p-4 bg-gray-100 border border-gray-200 rounded-lg whitespace-pre-wrap text-sm text-gray-800">
                        {reminderMessage}
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                        <button
                            onClick={handleCopyToClipboard}
                            className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
                        >
                            <Copy size={16} />
                            Sao chép nội dung
                        </button>
                        {classInfo?.zaloGroupUrl && (
                            <a
                                href={classInfo.zaloGroupUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-semibold"
                            >
                                <Send size={16} />
                                Mở nhóm Zalo
                            </a>
                        )}
                    </div>
                </div>
                <div className="border-t pt-4">
                    <h4 className="font-semibold text-gray-800 mb-2">Thông tin liên hệ</h4>
                    {student?.parentPhone ? (
                        <p className="text-sm">
                            <strong className="font-medium text-gray-600">SĐT Phụ huynh ({student.parentName}):</strong> {student.parentPhone}
                        </p>
                    ) : (
                        <p className="text-sm text-gray-500">Không tìm thấy thông tin SĐT phụ huynh.</p>
                    )}
                </div>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Đóng</button>
            </div>
        </Modal>
    );
};


export const InvoiceDetailModal = ({ invoice, student, onClose }: { invoice: Invoice, student: Student | undefined, onClose: () => void }) => {
    const formatCurrency = (amount: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

    if (!invoice) {
        return null;
    }

    return (
        <Modal title={`Chi tiết Hóa đơn: ${invoice.id}`} onClose={onClose}>
            <div className="printable-content space-y-6">
                <div className="p-6 border rounded-xl bg-gray-50">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">HÓA ĐƠN HỌC PHÍ</h3>
                            <p className="text-sm text-gray-500">Mã hóa đơn: {invoice.id}</p>
                        </div>
                        <InvoiceStatusBadge status={invoice.status} />
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm text-gray-500">Học viên:</p>
                            <p className="font-semibold text-gray-900">{invoice.studentName}</p>
                            <p className="text-xs text-gray-500">Mã HV: {invoice.studentId}</p>
                            {student && (
                                <div className="mt-2 text-xs">
                                    <p className="font-medium text-gray-600">PH: {student.parentName}</p>
                                    <p className="text-gray-500 flex items-center gap-1"><Phone size={12} /> {student.parentPhone}</p>
                                </div>
                            )}
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Trung tâm:</p>
                            <p className="font-semibold text-gray-900">RTEdu Hub</p>
                            <p className="text-xs text-gray-500">123 Đường ABC, Quận 1, TP. HCM</p>
                        </div>
                    </div>
                </div>

                <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2 text-gray-700">Chi tiết thanh toán</h4>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="text-left font-medium py-2">Diễn giải</th>
                                <th className="text-right font-medium py-2">Thành tiền</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="py-2">Học phí khóa {invoice.courseName} (Lớp {invoice.classCode})</td>
                                <td className="text-right py-2">{formatCurrency(invoice.amount)}</td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr className="border-t-2 font-bold">
                                <td className="text-right py-3">TỔNG CỘNG:</td>
                                <td className="text-right py-3 text-lg text-green-700">{formatCurrency(invoice.amount)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><strong className="font-medium text-gray-600">Ngày phát hành:</strong> {new Date(invoice.issueDate).toLocaleDateString('vi-VN')}</div>
                    <div><strong className="font-medium text-gray-600">Ngày hết hạn:</strong> {new Date(invoice.dueDate).toLocaleDateString('vi-VN')}</div>
                    {invoice.paymentMethod && (
                        <div><strong className="font-medium text-gray-600">Phương thức thanh toán:</strong> {invoice.paymentMethod}</div>
                    )}
                </div>
                {invoice.notes && (
                    <div>
                        <p className="text-sm font-medium text-gray-600">Ghi chú:</p>
                        <p className="text-sm text-gray-800 p-2 bg-gray-50 rounded-md">{invoice.notes}</p>
                    </div>
                )}
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t pt-4 no-print">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Đóng</button>
                <button type="button" onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <Printer size={16} />
                    In hóa đơn
                </button>
            </div>
        </Modal>
    );
};

export const InvoiceAddModal = ({
    students,
    classes,
    courses,
    onClose,
    onSave,
}: {
    students: Student[];
    classes: ClassInfo[];
    courses: Course[];
    onClose: () => void;
    onSave: (data: Omit<Invoice, 'id' | 'status'>) => void;
}) => {
    const today = new Date();
    const dueDate = new Date();
    dueDate.setDate(today.getDate() + 14); // Due in 14 days

    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [selectedClassCode, setSelectedClassCode] = useState('');
    const [amount, setAmount] = useState(0);
    const [issueDate, setIssueDate] = useState(today.toISOString().split('T')[0]);
    const [dueDateState, setDueDate] = useState(dueDate.toISOString().split('T')[0]);
    const [notes, setNotes] = useState('');

    const studentClasses = useMemo(() => {
        if (!selectedStudentId) return [];
        return classes.filter(c => c.students.some(s => s.id === selectedStudentId));
    }, [selectedStudentId, classes]);

    React.useEffect(() => {
        if (studentClasses.length > 0 && !selectedClassCode) {
            setSelectedClassCode(studentClasses[0].classCode);
        } else if (studentClasses.length === 0) {
            setSelectedClassCode('');
        }
    }, [studentClasses, selectedClassCode]);

    React.useEffect(() => {
        if (selectedClassCode) {
            const classInfo = classes.find(c => c.classCode === selectedClassCode);
            if (classInfo) {
                const course = courses.find(c => c.name === classInfo.courseName);
                if (course) {
                    setAmount(course.tuitionFee);
                }
            }
        } else {
            setAmount(0);
        }
    }, [selectedClassCode, classes, courses]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const student = students.find(s => s.id === selectedStudentId);
        const classInfo = classes.find(c => c.classCode === selectedClassCode);

        if (!student || !classInfo) {
            alert('Vui lòng chọn đầy đủ thông tin học viên và lớp học.');
            return;
        }

        onSave({
            studentId: student.id,
            studentName: student.name,
            courseName: classInfo.courseName,
            classCode: classInfo.classCode,
            amount: amount,
            issueDate: issueDate,
            dueDate: dueDateState,
            notes: notes,
        });
        onClose();
    };

    return (
        <Modal title="Tạo Hóa đơn mới" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Học viên</label>
                        <select
                            value={selectedStudentId}
                            onChange={e => setSelectedStudentId(e.target.value)}
                            required
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                        >
                            <option value="" disabled>-- Chọn học viên --</option>
                            {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Lớp học</label>
                        <select
                            value={selectedClassCode}
                            onChange={e => setSelectedClassCode(e.target.value)}
                            required
                            disabled={!selectedStudentId || studentClasses.length === 0}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                        >
                            <option value="" disabled>-- Chọn lớp học --</option>
                            {studentClasses.map(c => <option key={c.classCode} value={c.classCode}>{c.classCode} - {c.courseName}</option>)}
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Số tiền (VNĐ)</label>
                        <input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-gray-100" readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày phát hành</label>
                        <input type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày hết hạn</label>
                        <input type="date" value={dueDateState} onChange={e => setDueDate(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Ghi chú (tùy chọn)</label>
                        <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Tạo hóa đơn</button>
                </div>
            </form>
        </Modal>
    );
};

export const InvoicesPage = ({
    invoices,
    students,
    classes,
    courses,
    onUpdateInvoice,
    onViewDetails,
    onSendReminder,
    onAddInvoice,
}: {
    invoices: Invoice[];
    students: Student[];
    classes: ClassInfo[];
    courses: Course[];
    onUpdateInvoice: (invoice: Invoice) => void;
    onViewDetails: (invoice: Invoice) => void;
    onSendReminder: (invoice: Invoice, student: Student) => void;
    onAddInvoice: (data: Omit<Invoice, 'id' | 'status'>) => void;
}) => {
    const [statusFilter, setStatusFilter] = useState('all');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const { toast } = useToast();

    const filteredInvoices = useMemo(() => {
        if (statusFilter === 'all') return invoices;
        return invoices.filter(inv => inv.status === statusFilter);
    }, [invoices, statusFilter]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    }

    const handleUpdateStatus = (invoiceId: string, status: Invoice['status']) => {
        const invoice = invoices.find(inv => inv.id === invoiceId);
        if (!invoice) return;
        onUpdateInvoice({
            ...invoice,
            status,
            paymentMethod: status === 'Đã thanh toán' ? 'Chuyển khoản' : invoice.paymentMethod,
        });
        if (status === 'Đã thanh toán') {
            toast({
                title: "Cập nhật thành công",
                description: `Hóa đơn ${invoiceId} đã được đánh dấu là "Đã thanh toán".`,
            });
        }
    };

    return (
        <Section
            title="Hóa đơn & Thu phí"
            icon={Receipt}
            actions={
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Filter size={16} className="text-gray-600" />
                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                            className="p-2 border border-gray-300 rounded-md text-sm bg-white"
                        >
                            <option value="all">Tất cả trạng thái</option>
                            <option value="Chưa thanh toán">Chưa thanh toán</option>
                            <option value="Đã thanh toán">Đã thanh toán</option>
                            <option value="Quá hạn">Quá hạn</option>
                        </select>
                    </div>
                    <button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                        <PlusCircle size={16} />
                        Tạo hóa đơn mới
                    </button>
                </div>
            }
        >
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Mã Hóa Đơn</th>
                            <th scope="col" className="px-6 py-3">Học viên</th>
                            <th scope="col" className="px-6 py-3">Khóa học</th>
                            <th scope="col" className="px-6 py-3 text-right">Số tiền</th>
                            <th scope="col" className="px-6 py-3">Ngày hết hạn</th>
                            <th scope="col" className="px-6 py-3 text-center">Trạng thái</th>
                            <th scope="col" className="px-6 py-3 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInvoices.map((invoice) => {
                            const student = students.find(s => s.id === invoice.studentId);
                            return (
                                <tr key={invoice.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-mono font-semibold text-gray-900">{invoice.id}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => onViewDetails(invoice)} className="font-medium text-green-700 hover:underline">
                                            {invoice.studentName}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4">{invoice.courseName}</td>
                                    <td className="px-6 py-4 text-right font-semibold">{formatCurrency(invoice.amount)}</td>
                                    <td className="px-6 py-4">{new Date(invoice.dueDate).toLocaleDateString('vi-VN')}</td>
                                    <td className="px-6 py-4 text-center">
                                        <InvoiceStatusBadge status={invoice.status} />
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <button className="p-2 text-gray-500 rounded-full hover:bg-gray-200">
                                                    <MoreVertical size={16} />
                                                </button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onSelect={() => onViewDetails(invoice)}>
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    <span>Xem chi tiết</span>
                                                </DropdownMenuItem>
                                                {invoice.status !== 'Đã thanh toán' && (
                                                    <DropdownMenuItem onSelect={() => handleUpdateStatus(invoice.id, 'Đã thanh toán')}>
                                                        <CheckCircle className="mr-2 h-4 w-4" />
                                                        <span>Đánh dấu đã trả</span>
                                                    </DropdownMenuItem>
                                                )}
                                                {(invoice.status === 'Chưa thanh toán' || invoice.status === 'Quá hạn') && student && (
                                                    <DropdownMenuItem onSelect={() => onSendReminder(invoice, student)}>
                                                        <Send className="mr-2 h-4 w-4" />
                                                        <span>Gửi lời nhắc</span>
                                                    </DropdownMenuItem>
                                                )}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
                {filteredInvoices.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                        <p className="font-semibold">Không có hóa đơn nào.</p>
                        <p className="text-sm mt-1">Hãy thử với bộ lọc khác hoặc tạo hóa đơn mới.</p>
                    </div>
                )}
            </div>
            {isAddModalOpen && (
                <InvoiceAddModal
                    students={students}
                    classes={classes}
                    courses={courses}
                    onClose={() => setIsAddModalOpen(false)}
                    onSave={onAddInvoice}
                />
            )}
        </Section>
    );
};
