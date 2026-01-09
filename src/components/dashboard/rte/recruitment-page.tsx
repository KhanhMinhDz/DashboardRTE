"use client";

import React, { useState, useMemo } from 'react';
import { Briefcase, UserPlus, Filter, Mail, Phone, FileText, PlusCircle, Edit, Trash2, List } from 'lucide-react';
import { Section, Modal } from './ui-elements';
import { JobPosting, Candidate, CandidateStatus } from '@/lib/types';

const statusOrder: CandidateStatus[] = ['CV mới', 'Sàng lọc', 'Phỏng vấn V1', 'Phỏng vấn V2', 'Offer', 'Đã tuyển', 'Từ chối'];
const statusColors: Record<CandidateStatus, string> = {
    'CV mới': 'bg-blue-100 text-blue-800',
    'Sàng lọc': 'bg-cyan-100 text-cyan-800',
    'Phỏng vấn V1': 'bg-purple-100 text-purple-800',
    'Phỏng vấn V2': 'bg-indigo-100 text-indigo-800',
    'Offer': 'bg-yellow-100 text-yellow-800',
    'Đã tuyển': 'bg-green-100 text-green-800',
    'Từ chối': 'bg-red-100 text-red-800',
};


const CandidateDetailModal = ({ candidate, onClose }: { candidate: Candidate, onClose: () => void }) => (
    <Modal title={`Hồ sơ ứng viên: ${candidate.name}`} onClose={onClose}>
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
                    <UserPlus size={40} className="text-gray-500" />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-gray-800">{candidate.name}</h3>
                    <p className="text-sm text-gray-600">Trạng thái: <span className="font-semibold text-blue-600">{candidate.status}</span></p>
                </div>
            </div>
            <div className="border-t pt-4">
                <h4 className="font-semibold text-gray-700">Thông tin liên hệ</h4>
                <div className="mt-2 space-y-1 text-sm">
                    <p className="flex items-center gap-2"><Mail size={14} /> {candidate.email}</p>
                    <p className="flex items-center gap-2"><Phone size={14} /> {candidate.phone}</p>
                </div>
            </div>
            <div className="border-t pt-4">
                <h4 className="font-semibold text-gray-700">Hồ sơ & Ghi chú</h4>
                <div className="mt-2 space-y-2">
                    <a href={candidate.cvUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-100 rounded-lg hover:bg-blue-200">
                        <FileText size={16} /> Xem CV
                    </a>
                    <p className="text-sm text-gray-800 p-3 bg-gray-50 rounded-md whitespace-pre-wrap">{candidate.notes || 'Chưa có ghi chú.'}</p>
                </div>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Đóng</button>
            </div>
        </div>
    </Modal>
);

export const CandidateAddModal = ({ jobs, onClose, onSave }: { jobs: JobPosting[], onClose: () => void; onSave: (data: Omit<Candidate, 'id'>) => void; }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        cvUrl: '',
        notes: '',
        jobId: jobs[0]?.id || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.jobId) {
            alert('Vui lòng chọn vị trí ứng tuyển.');
            return;
        }
        onSave({
            ...formData,
            status: 'CV mới',
            applicationDate: new Date().toISOString().split('T')[0],
        });
    };

    return (
        <Modal title="Thêm ứng viên mới" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Vị trí ứng tuyển</label>
                        <select name="jobId" value={formData.jobId} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            {jobs.filter(j => j.status === 'Đang tuyển').map(job => (
                                <option key={job.id} value={job.id}>{job.title}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Họ và tên</label>
                        <input name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input name="email" type="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Số điện thoại</label>
                        <input name="phone" value={formData.phone} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Đường dẫn CV (URL)</label>
                        <input name="cvUrl" value={formData.cvUrl} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Ghi chú ban đầu</label>
                        <textarea name="notes" value={formData.notes} onChange={handleChange} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"></textarea>
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Thêm ứng viên</button>
                </div>
            </form>
        </Modal>
    );
};

export const RecruitmentPage = ({
    jobPostings,
    candidates,
    onUpdateCandidate,
    onAddCandidate,
}: {
    jobPostings: JobPosting[];
    candidates: Candidate[];
    onUpdateCandidate: (candidate: Candidate) => void;
    onAddCandidate: () => void;
}) => {
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [filterJob, setFilterJob] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');

    const activeJobs = useMemo(() => jobPostings.filter(j => j.status === 'Đang tuyển'), [jobPostings]);

    const filteredCandidates = useMemo(() => {
        return candidates.filter(c =>
            (filterJob === 'all' || c.jobId === filterJob) &&
            (filterStatus === 'all' || c.status === filterStatus)
        );
    }, [candidates, filterJob, filterStatus]);

    const handleStatusChange = (candidateId: string, newStatus: CandidateStatus) => {
        const candidate = candidates.find(c => c.id === candidateId);
        if (!candidate) return;
        onUpdateCandidate({ ...candidate, status: newStatus });
    };

    return (
        <Section
            title="Tuyển dụng"
            icon={Briefcase}
            actions={
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Filter size={16} className="text-gray-500" />
                        <select
                            value={filterJob}
                            onChange={e => setFilterJob(e.target.value)}
                            className="p-2 border border-gray-300 rounded-md text-sm bg-white"
                        >
                            <option value="all">Tất cả vị trí</option>
                            {activeJobs.map(job => <option key={job.id} value={job.id}>{job.title}</option>)}
                        </select>
                        <select
                            value={filterStatus}
                            onChange={e => setFilterStatus(e.target.value)}
                            className="p-2 border border-gray-300 rounded-md text-sm bg-white"
                        >
                            <option value="all">Tất cả trạng thái</option>
                            {statusOrder.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <button onClick={onAddCandidate} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                        <UserPlus size={16} />
                        Thêm ứng viên
                    </button>
                </div>
            }
        >
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Ứng viên</th>
                            <th scope="col" className="px-6 py-3">Vị trí ứng tuyển</th>
                            <th scope="col" className="px-6 py-3">Ngày nộp đơn</th>
                            <th scope="col" className="px-6 py-3">Trạng thái</th>
                            <th scope="col" className="px-6 py-3 text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredCandidates.map(c => {
                            const job = jobPostings.find(j => j.id === c.jobId);
                            return (
                                <tr key={c.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-gray-900">{c.name}</div>
                                        <div className="text-xs text-gray-500">{c.email}</div>
                                    </td>
                                    <td className="px-6 py-4">{job?.title || 'N/A'}</td>
                                    <td className="px-6 py-4">{new Date(c.applicationDate).toLocaleDateString('vi-VN')}</td>
                                    <td className="px-6 py-4">
                                        <select
                                            value={c.status}
                                            onChange={(e) => handleStatusChange(c.id, e.target.value as CandidateStatus)}
                                            className={`p-1.5 text-xs font-semibold rounded-md border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-blue-400 ${statusColors[c.status]}`}
                                        >
                                            {statusOrder.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => setSelectedCandidate(c)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-full" title="Xem chi tiết">
                                            <Edit size={16} />
                                        </button>
                                        <button className="p-1.5 text-red-600 hover:bg-red-100 rounded-full" title="Xóa">
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
                {filteredCandidates.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                        <p className="font-semibold">Không có ứng viên nào.</p>
                        <p className="text-sm mt-1">Hãy thử với từ khóa hoặc bộ lọc khác.</p>
                    </div>
                )}
            </div>
            {selectedCandidate && <CandidateDetailModal candidate={selectedCandidate} onClose={() => setSelectedCandidate(null)} />}
        </Section>
    );
};
