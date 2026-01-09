
"use client";

import React, { useState, useMemo } from 'react';
import { Landmark, PlusCircle, Filter } from 'lucide-react';
import { Section, Modal } from './ui-elements';

export type Expense = {
    id: string;
    date: string; // YYYY-MM-DD
    category: 'Văn phòng phẩm' | 'Marketing' | 'Lương & Thưởng' | 'Thuê mặt bằng' | 'Tiện ích' | 'Khác';
    description: string;
    amount: number;
    payer: string; // Employee Name
};

const ExpenseAddModal = ({ onClose, onSave, currentUser }: { onClose: () => void, onSave: (data: Expense) => void, currentUser: any }) => {
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        category: 'Văn phòng phẩm' as Expense['category'],
        description: '',
        amount: 0,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newExpense: Expense = {
            ...formData,
            id: `EXP${Date.now()}`,
            payer: currentUser.name,
        };
        onSave(newExpense);
        onClose();
    };

    return (
        <Modal title="Thêm khoản chi mới" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày chi</label>
                        <input type="date" name="date" value={formData.date} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Hạng mục</label>
                        <select name="category" value={formData.category} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            <option>Văn phòng phẩm</option>
                            <option>Marketing</option>
                            <option>Lương & Thưởng</option>
                            <option>Thuê mặt bằng</option>
                            <option>Tiện ích</option>
                            <option>Khác</option>
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Số tiền (VNĐ)</label>
                        <input type="number" name="amount" value={formData.amount} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Mô tả chi tiết</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} rows={3} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md"></textarea>
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Thêm khoản chi</button>
                </div>
            </form>
        </Modal>
    );
};

export const ExpensesPage = ({
    currentUser,
    expenses,
    isLoading,
    onAddExpense,
}: {
    currentUser: any;
    expenses: Expense[];
    isLoading?: boolean;
    onAddExpense: (expense: Expense) => void;
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filter, setFilter] = useState({
        month: new Date().toISOString().slice(0, 7),
        category: 'all',
    });

    const handleAddExpense = (newExpense: Expense) => {
        onAddExpense(newExpense);
    };

    const filteredExpenses = useMemo(() => {
        return expenses.filter(exp =>
            exp.date.startsWith(filter.month) &&
            (filter.category === 'all' || exp.category === filter.category)
        );
    }, [expenses, filter]);

    const totalExpense = useMemo(() => {
        return filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    }, [filteredExpenses]);

    const formatCurrency = (amount: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

    return (
        <Section
            title="Chi phí vận hành"
            icon={Landmark}
            actions={
                <div className="flex items-center gap-4">
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                        <PlusCircle size={16} />
                        Thêm khoản chi
                    </button>
                </div>
            }
        >
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 p-4 bg-white rounded-xl border border-gray-200">
                <div className="flex items-center gap-3">
                    <Filter size={16} className="text-gray-500" />
                    <input type="month" value={filter.month} onChange={e => setFilter(p => ({ ...p, month: e.target.value }))} className="p-2 border border-gray-300 rounded-md text-sm" />
                    <select value={filter.category} onChange={e => setFilter(p => ({ ...p, category: e.target.value }))} className="p-2 border border-gray-300 rounded-md text-sm bg-white">
                        <option value="all">Tất cả hạng mục</option>
                        <option>Văn phòng phẩm</option>
                        <option>Marketing</option>
                        <option>Lương & Thưởng</option>
                        <option>Thuê mặt bằng</option>
                        <option>Tiện ích</option>
                        <option>Khác</option>
                    </select>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-600">Tổng chi phí trong kỳ</p>
                    <p className="text-2xl font-bold text-red-600">{formatCurrency(totalExpense)}</p>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Ngày chi</th>
                            <th scope="col" className="px-6 py-3">Hạng mục</th>
                            <th scope="col" className="px-6 py-3">Mô tả</th>
                            <th scope="col" className="px-6 py-3">Người chi</th>
                            <th scope="col" className="px-6 py-3 text-right">Số tiền</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredExpenses.map(exp => (
                            <tr key={exp.id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4">{new Date(exp.date).toLocaleDateString('vi-VN')}</td>
                                <td className="px-6 py-4"><span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">{exp.category}</span></td>
                                <td className="px-6 py-4">{exp.description}</td>
                                <td className="px-6 py-4">{exp.payer}</td>
                                <td className="px-6 py-4 text-right font-semibold text-gray-800">{formatCurrency(exp.amount)}</td>
                            </tr>
                        ))}
                        {filteredExpenses.length === 0 && (
                            <tr><td colSpan={5} className="text-center py-10 text-gray-500">Không có khoản chi nào trong kỳ này.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && <ExpenseAddModal onClose={() => setIsModalOpen(false)} onSave={handleAddExpense} currentUser={currentUser} />}
        </Section>
    );
};
