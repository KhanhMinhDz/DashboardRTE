
"use client";

import React, { useState, useMemo } from 'react';
import { Megaphone, PlusCircle, Filter, Edit, Trash2 } from 'lucide-react';
import { Section, Modal } from './ui-elements';
import { Campaign, Voucher, Lead, User } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { hasPermissions } from '@/lib/utils';

const CampaignStatusBadge = ({ status }: { status: Campaign['status'] }) => {
  const styles = {
    Planning: 'bg-gray-100 text-gray-800',
    Active: 'bg-blue-100 text-blue-800',
    Completed: 'bg-green-100 text-green-800',
    Archived: 'bg-red-100 text-red-800',
  };
  return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`}>{status}</span>;
};

const CampaignModal = ({
  campaign,
  vouchers,
  onClose,
  onSave,
}: {
  campaign?: Campaign;
  vouchers: Voucher[];
  onClose: () => void;
  onSave: (data: Campaign) => void;
}) => {
  const isEditMode = !!campaign;
  const [formData, setFormData] = useState<Omit<Campaign, 'id'>>({
    name: campaign?.name || '',
    description: campaign?.description || '',
    startDate: campaign?.startDate || new Date().toISOString().split('T')[0],
    endDate: campaign?.endDate || new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    status: campaign?.status || 'Planning',
    targetLeads: campaign?.targetLeads || 100,
    linkedVoucherCodes: campaign?.linkedVoucherCodes || [],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
  };

  const handleVoucherToggle = (code: string) => {
    setFormData(prev => {
      const newCodes = new Set(prev.linkedVoucherCodes);
      if (newCodes.has(code)) {
        newCodes.delete(code);
      } else {
        newCodes.add(code);
      }
      return { ...prev, linkedVoucherCodes: Array.from(newCodes) };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const campaignData: Campaign = {
      ...formData,
      id: campaign?.id || `CAMP${Date.now()}`,
    };
    onSave(campaignData);
    onClose();
  };

  return (
    <Modal title={isEditMode ? 'Chỉnh sửa Chiến dịch' : 'Tạo Chiến dịch mới'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Tên chiến dịch</label>
            <input name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Mô tả</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Ngày bắt đầu</label>
            <input name="startDate" type="date" value={formData.startDate} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Ngày kết thúc</label>
            <input name="endDate" type="date" value={formData.endDate} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Mục tiêu Leads</label>
            <input name="targetLeads" type="number" value={formData.targetLeads} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Trạng thái</label>
            <select name="status" value={formData.status} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
              <option value="Planning">Planning</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Liên kết Vouchers</label>
            <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2 max-h-32 overflow-y-auto border p-2 rounded-md">
              {vouchers.map(v => (
                <label key={v.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                  <input
                    type="checkbox"
                    checked={formData.linkedVoucherCodes.includes(v.code)}
                    onChange={() => handleVoucherToggle(v.code)}
                    className="h-4 w-4 rounded text-green-600 focus:ring-green-500"
                  />
                  <span className="text-sm font-mono">{v.code}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">{isEditMode ? 'Lưu thay đổi' : 'Tạo Chiến dịch'}</button>
        </div>
      </form>
    </Modal>
  );
};

export const MarketingCampaignsPage = ({
  campaigns,
  onSaveCampaign,
  onDeleteCampaign,
  vouchers,
  leads,
  currentUser,
}: {
  campaigns: Campaign[];
  onSaveCampaign: (campaign: Campaign) => void;
  onDeleteCampaign: (campaignId: string) => void;
  vouchers: Voucher[];
  leads: Lead[];
  currentUser: User | null;
}) => {
  const [modalState, setModalState] = useState<{ mode: 'add' | 'edit'; campaign?: Campaign } | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');

  const canManage = hasPermissions(currentUser, ['MANAGE_CAMPAIGNS']);

  const handleSaveCampaign = (campaignData: Campaign) => {
    onSaveCampaign(campaignData);
  };

  const handleDeleteCampaign = (campaignId: string) => {
    if (window.confirm('Bạn có chắc muốn xóa chiến dịch này?')) {
      onDeleteCampaign(campaignId);
    }
  };

  const filteredCampaigns = useMemo(() => {
    return campaigns
      .filter(c => statusFilter === 'all' || c.status === statusFilter)
      .map(c => {
        const actualLeads = leads.filter(l => {
          const leadDate = new Date(l.lastContacted);
          const leadInDateRange = leadDate >= new Date(c.startDate) && leadDate <= new Date(c.endDate);
          if (!leadInDateRange) return false;

          const hasLinkedCampaign = l.campaignId === c.id;
          const hasLinkedVoucher = c.linkedVoucherCodes.includes(l.voucherCode || '');

          return hasLinkedCampaign || hasLinkedVoucher;
        }).length;
        const progress = c.targetLeads > 0 ? (actualLeads / c.targetLeads) * 100 : 0;
        return { ...c, actualLeads, progress };
      });
  }, [campaigns, leads, statusFilter]);

  return (
    <Section
      title="Chiến dịch Marketing"
      icon={Megaphone}
      actions={
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-600" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="p-2 border border-gray-300 rounded-md text-sm bg-white">
              <option value="all">Tất cả trạng thái</option>
              <option value="Planning">Planning</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
          {canManage && (
            <button onClick={() => setModalState({ mode: 'add' })} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
              <PlusCircle size={16} />
              Tạo chiến dịch mới
            </button>
          )}
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
            <tr>
              <th scope="col" className="px-6 py-3">Tên chiến dịch</th>
              <th scope="col" className="px-6 py-3">Trạng thái</th>
              <th scope="col" className="px-6 py-3">Thời gian</th>
              <th scope="col" className="px-6 py-3">Hiệu suất (Leads)</th>
              <th scope="col" className="px-6 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filteredCampaigns.map(c => (
              <tr key={c.id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-semibold text-gray-800">{c.name}</td>
                <td className="px-6 py-4"><CampaignStatusBadge status={c.status} /></td>
                <td className="px-6 py-4">{new Date(c.startDate).toLocaleDateString('vi-VN')} - {new Date(c.endDate).toLocaleDateString('vi-VN')}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Progress value={c.progress} className="w-32 h-2" />
                    <span className="text-xs font-semibold">{c.actualLeads}/{c.targetLeads}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  {canManage && (
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setModalState({ mode: 'edit', campaign: c })} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-full" title="Sửa"><Edit size={16} /></button>
                      <button onClick={() => handleDeleteCampaign(c.id)} className="p-1.5 text-red-600 hover:bg-red-100 rounded-full" title="Xóa"><Trash2 size={16} /></button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {filteredCampaigns.length === 0 && (
              <tr><td colSpan={5} className="text-center py-10 text-gray-500">Không có chiến dịch nào.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modalState && (
        <CampaignModal
          campaign={modalState.mode === 'edit' ? modalState.campaign : undefined}
          vouchers={vouchers}
          onClose={() => setModalState(null)}
          onSave={handleSaveCampaign}
        />
      )}
    </Section>
  );
};
