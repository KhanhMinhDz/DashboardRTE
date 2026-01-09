
"use client";

import React, { useState, useMemo } from 'react';
import { Presentation, Search, Star, MessageSquare } from "lucide-react";
import { Section, Modal } from "./ui-elements";
import { ClassInfo, User, QASessionReview } from "@/lib/types";

const StarRatingInput = ({ score, setScore }: { score: number, setScore: (score: number) => void }) => {
    return (
        <div className="flex items-center">
            {[1, 2, 3, 4, 5].map(star => (
                <button
                    type="button"
                    key={star}
                    onClick={() => setScore(star)}
                    className="p-1"
                >
                    <Star
                        size={20}
                        className={`transition-colors ${score >= star ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                    />
                </button>
            ))}
        </div>
    );
}

const ReviewSessionModal = ({ classInfo, existingReview, onClose, onSave }: { classInfo: ClassInfo, existingReview: QASessionReview | undefined, onClose: () => void, onSave: (review: QASessionReview) => void }) => {
    const today = new Date().toISOString().split('T')[0];
    const [sessionDate, setSessionDate] = useState(today);

    const initialScores = existingReview?.scores || { preparation: 0, energy: 0, engagement: 0, pacing: 0, useOfEnglish: 0 };
    const [scores, setScores] = useState(initialScores);

    const [strengths, setStrengths] = useState(existingReview?.strengths || '');
    const [areasForImprovement, setAreasForImprovement] = useState(existingReview?.areasForImprovement || '');
    const [overallComments, setOverallComments] = useState(existingReview?.overallComments || '');

    const handleScoreChange = (criteria: keyof typeof scores, value: number) => {
        setScores(prev => ({ ...prev, [criteria]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const review: QASessionReview = {
            reviewId: `${classInfo.classCode}-${sessionDate}`,
            classCode: classInfo.classCode,
            sessionDate,
            reviewerId: 'temp-reviewer-id', // Placeholder
            reviewerName: 'QA Manager', // Placeholder
            teacherName: classInfo.teacher,
            taName: classInfo.ta,
            scores,
            strengths,
            areasForImprovement,
            overallComments,
        };
        onSave(review);
    };
    
    const criteriaLabels = {
        preparation: "Sự chuẩn bị & Tài liệu",
        energy: "Năng lượng & Sự nhiệt tình",
        engagement: "Tương tác & Quản lý lớp",
        pacing: "Tiến độ & Phân bổ thời gian",
        useOfEnglish: "Sử dụng tiếng Anh (GV & HS)"
    };

    return (
        <Modal title={`Đánh giá lớp: ${classInfo.classCode}`} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Ngày dự giờ</label>
                    <input type="date" value={sessionDate} onChange={e => setSessionDate(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                
                <div className="space-y-4 p-4 border rounded-lg">
                    <h4 className="font-semibold text-gray-800">Tiêu chí đánh giá</h4>
                    {Object.keys(scores).map((key) => (
                        <div key={key} className="flex justify-between items-center">
                            <label className="text-sm text-gray-700">{criteriaLabels[key as keyof typeof scores]}</label>
                            <StarRatingInput score={scores[key as keyof typeof scores]} setScore={(val) => handleScoreChange(key as keyof typeof scores, val)} />
                        </div>
                    ))}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Điểm mạnh</label>
                    <textarea value={strengths} onChange={e => setStrengths(e.target.value)} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Điểm cần cải thiện</label>
                    <textarea value={areasForImprovement} onChange={e => setAreasForImprovement(e.target.value)} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Nhận xét chung</label>
                    <textarea value={overallComments} onChange={e => setOverallComments(e.target.value)} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>

                 <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Lưu Đánh giá</button>
                </div>
            </form>
        </Modal>
    );
};

export const QAPage = ({ classes, staff, reviews, onSaveReview }: { classes: ClassInfo[], staff: User[], reviews: QASessionReview[], onSaveReview: (review: QASessionReview) => void }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [teacherFilter, setTeacherFilter] = useState('all');
    const [modalInfo, setModalInfo] = useState<{ classInfo: ClassInfo, review?: QASessionReview } | null>(null);

    const teachers = useMemo(() => {
        const teacherSet = new Set(classes.map(c => c.teacher));
        return ['all', ...Array.from(teacherSet)];
    }, [classes]);

    const filteredClasses = useMemo(() => {
        return classes.filter(c => 
            (c.classCode.toLowerCase().includes(searchTerm.toLowerCase()) || c.courseName.toLowerCase().includes(searchTerm.toLowerCase())) &&
            (teacherFilter === 'all' || c.teacher === teacherFilter)
        );
    }, [classes, searchTerm, teacherFilter]);
    
    const handleOpenReviewModal = (classInfo: ClassInfo) => {
        const today = new Date().toISOString().split('T')[0];
        const reviewId = `${classInfo.classCode}-${today}`;
        const existingReview = reviews.find(r => r.reviewId === reviewId);
        setModalInfo({ classInfo, review: existingReview });
    };

    return (
        <Section
            title="Quản lý chất lượng (QA)"
            icon={Presentation}
            actions={
                <div className="flex items-center gap-4">
                    <select value={teacherFilter} onChange={e => setTeacherFilter(e.target.value)} className="p-2 border border-gray-300 rounded-md text-sm">
                        <option value="all">Tất cả giáo viên</option>
                        {teachers.slice(1).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Tìm lớp học..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg"
                        />
                    </div>
                </div>
            }
        >
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Lớp học</th>
                            <th scope="col" className="px-6 py-3">Giáo viên</th>
                            <th scope="col" className="px-6 py-3">Lịch học</th>
                            <th scope="col" className="px-6 py-3 text-center">Đánh giá gần nhất</th>
                            <th scope="col" className="px-6 py-3 text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredClasses.map(cls => {
                            const lastReview = reviews
                                .filter(r => r.classCode === cls.classCode)
                                .sort((a, b) => new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime())[0];

                            const avgScore = lastReview ? Object.values(lastReview.scores).reduce((sum, score) => sum + score, 0) / Object.keys(lastReview.scores).length : null;

                            return (
                                <tr key={cls.classCode} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        <div className="font-semibold">{cls.courseName}</div>
                                        <div className="text-xs font-mono text-gray-500">{cls.classCode}</div>
                                    </td>
                                    <td className="px-6 py-4">{cls.teacher}</td>
                                    <td className="px-6 py-4">{cls.schedule}</td>
                                    <td className="px-6 py-4 text-center">
                                        {lastReview ? (
                                            <div className="flex flex-col items-center">
                                                <span className="font-semibold">{avgScore?.toFixed(1)}/5.0 <Star size={12} className="inline text-yellow-400 fill-current"/></span>
                                                <span className="text-xs text-gray-500">{new Date(lastReview.sessionDate).toLocaleDateString('vi-VN')}</span>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-xs">Chưa có</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => handleOpenReviewModal(cls)} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
                                            <MessageSquare size={14}/>
                                            Dự giờ / Đánh giá
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                 {filteredClasses.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                        <p className="font-semibold">Không tìm thấy lớp học nào.</p>
                        <p className="text-sm mt-1">Hãy thử tìm kiếm với từ khóa hoặc bộ lọc khác.</p>
                    </div>
                )}
            </div>
            {modalInfo && (
                <ReviewSessionModal 
                    classInfo={modalInfo.classInfo} 
                    existingReview={modalInfo.review}
                    onClose={() => setModalInfo(null)} 
                    onSave={onSaveReview} 
                />
            )}
        </Section>
    );
};
