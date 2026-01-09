"use client";

import React, { useState, useMemo } from "react";
import { PlusCircle, Layers, Tag, Banknote, Calendar, Edit } from "lucide-react";
import { Modal, Section } from "./ui-elements";
import type { Course } from "@/lib/types";

const CourseDetailModal = ({ course, onClose }: { course: Course; onClose: () => void }) => (
    <Modal title={`Chi tiết khóa học: ${course.name}`} onClose={onClose}>
        <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg border">
                <p className="text-sm font-semibold text-gray-500">Mã khóa học</p>
                <p className="text-2xl font-bold font-mono text-green-700">{course.id}</p>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <p className="text-sm font-medium text-gray-500">Tên khóa học</p>
                    <p className="font-semibold text-gray-800">{course.name}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-500">Danh mục</p>
                    <p className="font-semibold text-gray-800">{course.category}</p>
                </div>
                 <div>
                    <p className="text-sm font-medium text-gray-500">Đối tượng</p>
                    <p className="font-semibold text-gray-800">{course.target}</p>
                </div>
                 <div>
                    <p className="text-sm font-medium text-gray-500">Cấp độ</p>
                    <p className="font-semibold text-gray-800">{course.level || 'Không áp dụng'}</p>
                </div>
                 <div>
                    <p className="text-sm font-medium text-gray-500">Học phí</p>
                    <p className="font-semibold text-gray-800">{course.tuitionFee.toLocaleString('vi-VN')} VNĐ</p>
                </div>
                 <div>
                    <p className="text-sm font-medium text-gray-500">Thời lượng</p>
                    <p className="font-semibold text-gray-800">{course.sessions} buổi/khóa</p>
                </div>
            </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t pt-4">
            <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
            >
                Đóng
            </button>
        </div>
    </Modal>
);

const CourseAddModal = ({
  onClose,
  onSave,
  courses
}: {
  onClose: () => void;
  onSave: (newCourse: Course) => void;
  courses: Course[];
}) => {
  const [formData, setFormData] = useState<Omit<Course, "">>({
    id: "",
    name: "",
    target: "",
    level: "",
    category: "Tiếng Anh Trẻ Em",
    tuitionFee: 0,
    sessions: 0,
  });

  const uniqueCategories = useMemo(
    () => ["Tiếng Anh Trẻ Em", "Tiếng Anh Người Lớn", "Luyện thi IELTS", "Doanh nghiệp", "Kỹ năng - Luyện thi"],
    []
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.id || !formData.name || !formData.category) {
      console.error("Validation failed: ID, Name, and Category are required.");
      return;
    }
     if (courses.some(c => c.id === formData.id)) {
      alert("Mã khóa học đã tồn tại. Vui lòng chọn một mã khác.");
      return;
    }
    onSave(formData as Course);
  };

  return (
    <Modal title="Thêm Khóa Học Mới" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Mã khóa (viết tắt)
            </label>
            <input
              name="id"
              value={formData.id}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., KST"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Tên khóa học
            </label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., KIDS STARTERS"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">
              Đối tượng
            </label>
            <input
              name="target"
              value={formData.target}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., 4 – 6 tuổi"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Cấp độ (nếu có)
            </label>
            <input
              name="level"
              value={formData.level}
              onChange={handleChange}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., Pre-A1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Danh mục
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="" disabled>
                Chọn danh mục
              </option>
              {uniqueCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Học phí (VNĐ)
            </label>
            <input
              type="number"
              name="tuitionFee"
              value={formData.tuitionFee}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Số buổi/khóa
            </label>
            <input
              type="number"
              name="sessions"
              value={formData.sessions}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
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
            Thêm Khóa Học
          </button>
        </div>
      </form>
    </Modal>
  );
};

const CourseEditModal = ({
  course,
  onClose,
  onSave,
  courses
}: {
  course: Course;
  onClose: () => void;
  onSave: (originalId: string, updatedCourse: Course) => void;
  courses: Course[];
}) => {
  const [formData, setFormData] = useState<Course>(course);
  const uniqueCategories = useMemo(
    () => ["Tiếng Anh Trẻ Em", "Tiếng Anh Người Lớn", "Luyện thi IELTS", "Doanh nghiệp", "Kỹ năng - Luyện thi"],
    []
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.id !== course.id && courses.some(c => c.id === formData.id)) {
        alert('Mã khóa học này đã tồn tại. Vui lòng chọn mã khác.');
        return;
    }
    onSave(course.id, formData);
  };

  return (
    <Modal title={`Chỉnh sửa Khóa học: ${course.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Mã khóa (viết tắt)
            </label>
            <input
              name="id"
              value={formData.id}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Tên khóa học
            </label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., KIDS STARTERS"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">
              Đối tượng
            </label>
            <input
              name="target"
              value={formData.target}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., 4 – 6 tuổi"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Cấp độ (nếu có)
            </label>
            <input
              name="level"
              value={formData.level}
              onChange={handleChange}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., Pre-A1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Danh mục
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="" disabled>
                Chọn danh mục
              </option>
              {uniqueCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Học phí (VNĐ)
            </label>
            <input
              type="number"
              name="tuitionFee"
              value={formData.tuitionFee}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Số buổi/khóa
            </label>
            <input
              type="number"
              name="sessions"
              value={formData.sessions}
              onChange={handleChange}
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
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
            Lưu thay đổi
          </button>
        </div>
      </form>
    </Modal>
  );
};

const CourseCard = ({ course, onEdit, onView }: { course: Course, onEdit: (course: Course) => void, onView: (course: Course) => void }) => (
  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col justify-between">
    <div>
      <div className="flex items-center gap-3">
        <span className="font-mono text-lg font-bold text-green-700 bg-green-100 px-3 py-1 rounded-md">
          {course.id}
        </span>
        <h3 className="font-semibold text-gray-800 text-base">
          {course.name}
        </h3>
      </div>
      <p className="text-sm text-gray-600 mt-3">
        <strong className="font-medium text-gray-700">Đối tượng:</strong>{" "}
        {course.target}
      </p>
      {course.level && (
        <p className="text-sm text-gray-600 mt-1">
          <strong className="font-medium text-gray-700">Cấp độ:</strong>{" "}
          {course.level}
        </p>
      )}
      <div className="mt-2 pt-2 border-t border-gray-100 space-y-1.5">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Banknote size={14} className="text-gray-400" />
          <strong className="font-medium text-gray-700">Học phí:</strong>
          <span className="font-semibold text-green-700">
            {course.tuitionFee.toLocaleString("vi-VN")} VNĐ
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar size={14} className="text-gray-400" />
          <strong className="font-medium text-gray-700">Thời lượng:</strong>
          <span>{course.sessions} buổi/khóa</span>
        </div>
      </div>
    </div>
    <div className="mt-4 flex items-center justify-end gap-2 border-t pt-4">
      <button onClick={() => onView(course)} className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
        Xem chi tiết
      </button>
      <button onClick={() => onEdit(course)} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-md hover:bg-green-700">
        <Edit size={12} />
        Chỉnh sửa
      </button>
    </div>
  </div>
);

export const CoursesPage = ({
  courses,
  onSaveCourse,
}: {
  courses: Course[];
  onSaveCourse: (originalId: string, courseData: Course) => void;
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [viewingCourse, setViewingCourse] = useState<Course | null>(null);

  const groupedCourses = useMemo(() => {
    return courses.reduce((acc, course) => {
      const category = course.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(course);
      return acc;
    }, {} as Record<string, Course[]>);
  }, [courses]);

  const handleSave = (originalId: string, courseData: Course) => {
    onSaveCourse(originalId, courseData);
    setIsAddModalOpen(false);
    setEditingCourse(null);
  };
  
  const handleAddNewCourse = (courseData: Course) => {
    onSaveCourse(courseData.id, courseData);
    setIsAddModalOpen(false);
  };


  return (
    <Section
      title="Quản lý Khóa Học"
      icon={Layers}
      actions={
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
        >
          <PlusCircle size={16} />
          Thêm Khóa Học Mới
        </button>
      }
    >
      {Object.keys(groupedCourses).length > 0 ? (
        <div className="space-y-8">
          {Object.entries(groupedCourses).map(([category, courseList]) => (
            <div key={category}>
              <div className="flex items-center gap-3 mb-4">
                <Tag className="text-green-700" />
                <h3 className="text-lg font-semibold text-gray-800 uppercase tracking-wider">
                  {category}
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {courseList.map((course) => (
                  <CourseCard key={course.id} course={course} onEdit={() => setEditingCourse(course)} onView={() => setViewingCourse(course)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
         <div className="text-center py-16 text-gray-500">
            <p className="font-semibold text-lg">Chưa có khóa học nào.</p>
            <p className="mt-1">Hãy bắt đầu bằng cách thêm một khóa học mới.</p>
        </div>
      )}
      {isAddModalOpen && (
        <CourseAddModal
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAddNewCourse}
          courses={courses}
        />
      )}
      {editingCourse && (
        <CourseEditModal
            course={editingCourse}
            onClose={() => setEditingCourse(null)}
            onSave={handleSave}
            courses={courses}
        />
      )}
      {viewingCourse && (
        <CourseDetailModal
            course={viewingCourse}
            onClose={() => setViewingCourse(null)}
        />
      )}
    </Section>
  );
};

    