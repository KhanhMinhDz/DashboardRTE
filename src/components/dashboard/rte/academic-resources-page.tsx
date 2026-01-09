
"use client";
import React, { useState, useMemo } from 'react';
import { Section, Modal } from "./ui-elements";
import { BookOpen, Folder, File, Search, UploadCloud, MoreVertical, Plus, ArrowLeft, Trash2, Edit, Link2 } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";


const initialResources = [
    { id: '1', parentId: null, type: 'folder', name: 'Giáo trình Kids Starter', modified: '2024-08-15', url: '#' },
    { id: '2', parentId: null, type: 'folder', name: 'Giáo trình Movers', modified: '2024-08-14', url: '#' },
    { id: '3', parentId: '1', type: 'file', name: 'KST-01 - Homework Week 1.pdf', modified: '2024-08-12', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
    { id: '4', parentId: '2', type: 'file', name: 'Movers-A - Mid-term Test.docx', modified: '2024-08-11', url: '#' },
    { id: '5', parentId: null, type: 'folder', name: 'Tài liệu training giáo viên', modified: '2024-08-10', url: '#' },
    { id: '6', parentId: '5', type: 'file', name: 'Internal - Teacher Handbook.pdf', modified: '2024-08-09', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
];

type Resource = typeof initialResources[0];

const ResourceModal = ({ parentId, onClose, onSave }: { parentId: string | null, onClose: () => void, onSave: (type: 'folder' | 'file', name: string, url: string, parentId: string | null) => void }) => {
    const [type, setType] = useState<'folder' | 'file'>('file');
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(type, name, type === 'folder' ? '#' : url, parentId);
    };

    return (
        <Modal title="Thêm tài nguyên mới" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Loại tài nguyên</label>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => setType('file')} className={`flex-1 flex items-center justify-center gap-2 p-3 border-2 rounded-lg ${type === 'file' ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-white'}`}>
                            <Link2 size={20} /> Tệp tin (Link)
                        </button>
                        <button type="button" onClick={() => setType('folder')} className={`flex-1 flex items-center justify-center gap-2 p-3 border-2 rounded-lg ${type === 'folder' ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-white'}`}>
                            <Folder size={20} /> Thư mục
                        </button>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">{type === 'folder' ? 'Tên thư mục' : 'Tên tệp tin'}</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                
                {type === 'file' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Đường dẫn (URL)</label>
                        <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} required placeholder="https://docs.google.com/..." className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                        <p className="text-xs text-gray-500 mt-1">Dán đường dẫn Google Drive, YouTube, hoặc bất kỳ link nào khác.</p>
                    </div>
                )}
                
                <div className="mt-8 flex justify-end gap-3 border-t pt-5">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-semibold">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">Thêm</button>
                </div>
            </form>
        </Modal>
    );
};

const RenameModal = ({ resource, onClose, onSave }: { resource: Resource, onClose: () => void, onSave: (id: string, newName: string) => void }) => {
    const [name, setName] = useState(resource.name);
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(resource.id, name);
        onClose();
    };

    return (
        <Modal title="Đổi tên" onClose={onClose}>
            <form onSubmit={handleSubmit}>
                <label className="block text-sm font-medium text-gray-700">Tên mới</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Lưu</button>
                </div>
            </form>
        </Modal>
    );
}

const DeleteConfirmModal = ({ resource, onClose, onConfirm }: { resource: Resource, onClose: () => void, onConfirm: (id: string) => void }) => {
    return (
        <Modal title="Xác nhận xóa" onClose={onClose}>
            <p>Bạn có chắc chắn muốn xóa vĩnh viễn "{resource.name}" không? Nếu là thư mục, toàn bộ nội dung bên trong cũng sẽ bị xóa. Hành động này không thể hoàn tác.</p>
            <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                <button type="button" onClick={() => { onConfirm(resource.id); onClose(); }} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Xóa</button>
            </div>
        </Modal>
    );
};


export const AcademicResourcesPage = () => {
    const [resources, setResources] = useState<Resource[]>(initialResources);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);

    const [modal, setModal] = useState<'add' | 'rename' | 'delete' | null>(null);
    const [selectedResource, setSelectedResource] = useState<Resource | null>(null);

    const filteredResources = useMemo(() => {
        return resources.filter(res =>
            res.parentId === currentFolderId &&
            res.name.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a, b) => (a.type === 'folder' ? -1 : 1) - (b.type === 'folder' ? -1 : 1) || a.name.localeCompare(b.name));
    }, [resources, searchTerm, currentFolderId]);
    
    const path = useMemo(() => {
        const pathArray: Resource[] = [];
        let folderId = currentFolderId;
        while (folderId) {
            const folder = resources.find(r => r.id === folderId);
            if (folder) {
                pathArray.unshift(folder);
                folderId = folder.parentId;
            } else {
                folderId = null;
            }
        }
        return pathArray;
    }, [currentFolderId, resources]);

    const handleSaveResource = (type: 'folder' | 'file', name: string, url: string, parentId: string | null) => {
        const newResource: Resource = {
            id: `${type}-${Date.now()}`,
            parentId,
            type,
            name,
            modified: new Date().toISOString().split('T')[0],
            url,
        };
        setResources(prev => [...prev, newResource]);
        setModal(null);
    };

    const handleRename = (id: string, newName: string) => {
        setResources(prev => prev.map(r => r.id === id ? { ...r, name: newName, modified: new Date().toISOString().split('T')[0] } : r));
        setModal(null);
        setSelectedResource(null);
    };

    const handleDelete = (id: string) => {
        const toDelete = new Set<string>([id]);
        let changed = true;
        while (changed) {
            changed = false;
            resources.forEach(r => {
                if (r.parentId && toDelete.has(r.parentId) && !toDelete.has(r.id)) {
                    toDelete.add(r.id);
                    changed = true;
                }
            });
        }
        setResources(prev => prev.filter(r => !toDelete.has(r.id)));
        setModal(null);
        setSelectedResource(null);
    };

    const handleRowClick = (resource: Resource) => {
        if (resource.type === 'folder') {
            setCurrentFolderId(resource.id);
        } else {
            // Open file in a new tab
            if (resource.url && resource.url !== '#') {
                window.open(resource.url, '_blank');
            } else {
                alert(`Tệp "${resource.name}" không có đường dẫn hợp lệ.`);
            }
        }
    };
    
    const Breadcrumbs = () => (
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <button onClick={() => setCurrentFolderId(null)} className="hover:underline">Tài nguyên</button>
            {path.map(folder => (
                <React.Fragment key={folder.id}>
                    <span>/</span>
                    <button onClick={() => setCurrentFolderId(folder.id)} className="hover:underline">{folder.name}</button>
                </React.Fragment>
            ))}
        </div>
    );

    return (
        <Section 
            title="Giáo án & Tài nguyên" 
            icon={BookOpen}
            actions={
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm trong thư mục..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-300 outline-none w-64"
                        />
                    </div>
                     <button onClick={() => setModal('add')} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                        <Plus size={16} />
                        Thêm tài nguyên
                    </button>
                </div>
            }
        >
            <Breadcrumbs />
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Tên</th>
                            <th scope="col" className="px-6 py-3">Ngày sửa đổi</th>
                            <th scope="col" className="px-6 py-3 text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredResources.map(res => (
                            <tr key={res.id} className="bg-white border-b hover:bg-gray-50 cursor-pointer">
                                <td className="px-6 py-4 font-medium text-gray-900" onClick={() => handleRowClick(res)}>
                                    <div className="flex items-center gap-3">
                                        {res.type === 'folder' ? <Folder className="text-yellow-500" size={20} /> : <File className="text-blue-500" size={20} />}
                                        <span>{res.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4" onClick={() => handleRowClick(res)}>{new Date(res.modified).toLocaleDateString('vi-VN')}</td>
                                <td className="px-6 py-4 text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <button className="p-2 text-gray-500 rounded-full hover:bg-gray-200" onClick={(e) => e.stopPropagation()}>
                                                <MoreVertical size={16} />
                                            </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                                            <DropdownMenuItem onSelect={() => { setSelectedResource(res); setModal('rename'); }}>
                                                <Edit className="mr-2 h-4 w-4" /> Đổi tên
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onSelect={() => { setSelectedResource(res); setModal('delete'); }} className="text-red-600 focus:text-red-600">
                                                <Trash2 className="mr-2 h-4 w-4" /> Xóa
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredResources.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                        <p className="font-semibold">Thư mục này trống.</p>
                        <p className="text-sm mt-1">Hãy thử thêm tài nguyên mới.</p>
                    </div>
                )}
            </div>
            {modal === 'add' && <ResourceModal parentId={currentFolderId} onClose={() => setModal(null)} onSave={handleSaveResource} />}
            {modal === 'rename' && selectedResource && <RenameModal resource={selectedResource} onClose={() => { setModal(null); setSelectedResource(null); }} onSave={handleRename} />}
            {modal === 'delete' && selectedResource && <DeleteConfirmModal resource={selectedResource} onClose={() => { setModal(null); setSelectedResource(null); }} onConfirm={handleDelete} />}
        </Section>
    );
};
