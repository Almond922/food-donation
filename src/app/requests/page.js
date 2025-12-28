'use client';

import { useState, useEffect } from 'react';
import Table from '@/components/Table';
import Modal from '@/components/Modal';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from '@/components/Toast';

export default function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [options, setOptions] = useState({ listings: [], users: [], statuses: [] });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [formData, setFormData] = useState({
    listing_id: '', requested_by: '', request_status_id: ''
  });

  const columns = [
    { key: 'request_id', label: 'ID' },
    { 
      key: 'listing_id', 
      label: 'Listing',
      render: (value) => <span className="font-medium">#{value}</span>
    },
    { key: 'requester_name', label: 'Requester' },
    { 
      key: 'request_time', 
      label: 'Request Time',
      render: (value) => (
        <span className="text-gray-600 text-sm">{value || '—'}</span>
      )
    },
    { 
      key: 'status_name', 
      label: 'Status',
      render: (value) => value ? <StatusBadge status={value} /> : <span className="text-gray-400">—</span>
    },
  ];

  useEffect(() => {
    fetchRequests();
    fetchOptions();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/requests');
      const data = await res.json();
      setRequests(data.map(r => ({
        ...r,
        request_time: r.request_time ? new Date(r.request_time).toLocaleString() : ''
      })));
    } catch (error) {
      setToast({ message: 'Failed to fetch requests', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const res = await fetch('/api/requests/options');
      const data = await res.json();
      setOptions(data);
    } catch (error) {
      console.error('Failed to fetch options:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const method = editingRequest ? 'PUT' : 'POST';
      const body = editingRequest ? { ...formData, request_id: editingRequest.request_id } : formData;

      const res = await fetch('/api/requests', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed to save request');

      setIsModalOpen(false);
      setEditingRequest(null);
      setFormData({ listing_id: '', requested_by: '', request_status_id: '' });
      fetchRequests();
      setToast({ 
        message: editingRequest ? 'Request updated successfully' : 'Request created successfully', 
        type: 'success' 
      });
    } catch (error) {
      setToast({ message: error.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (request) => {
    setEditingRequest(request);
    setFormData({
      listing_id: request.listing_id || '',
      requested_by: request.requested_by || '',
      request_status_id: request.request_status_id || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (request) => {
    if (confirm('Are you sure you want to delete this request? This action cannot be undone.')) {
      try {
        const res = await fetch(`/api/requests?id=${request.request_id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete request');
        fetchRequests();
        setToast({ message: 'Request deleted successfully', type: 'success' });
      } catch (error) {
        setToast({ message: error.message, type: 'error' });
      }
    }
  };

  const openAddModal = () => {
    setEditingRequest(null);
    setFormData({ listing_id: '', requested_by: '', request_status_id: '1' });
    setIsModalOpen(true);
  };

  // Calculate stats
  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status_name === 'Pending').length,
    approved: requests.filter(r => r.status_name === 'Approved').length,
    completed: requests.filter(r => r.status_name === 'Completed').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner text="Loading requests..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Requests</h1>
          <p className="text-gray-500 text-sm mt-1">Manage food donation requests</p>
        </div>
        <Button onClick={openAddModal} icon="+" variant="primary">
          Add Request
        </Button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-100 p-4">
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          <p className="text-sm text-gray-500">Total Requests</p>
        </div>
        <div className="bg-yellow-50 rounded-lg border border-yellow-100 p-4">
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
          <p className="text-sm text-yellow-600">Pending</p>
        </div>
        <div className="bg-green-50 rounded-lg border border-green-100 p-4">
          <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
          <p className="text-sm text-green-600">Approved</p>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-100 p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.completed}</p>
          <p className="text-sm text-blue-600">Completed</p>
        </div>
      </div>

      {/* Table */}
      <Table 
        columns={columns} 
        data={requests} 
        onEdit={handleEdit} 
        onDelete={handleDelete}
        searchPlaceholder="Search by requester, listing ID..."
        emptyMessage="No requests found. Create your first request to get started."
      />

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingRequest ? 'Edit Request' : 'Add New Request'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Listing *</label>
            <select
              required
              value={formData.listing_id}
              onChange={(e) => setFormData({ ...formData, listing_id: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
            >
              <option value="">Select listing</option>
              {options.listings?.map((listing) => (
                <option key={listing.listing_id} value={listing.listing_id}>
                  Listing #{listing.listing_id} (Qty: {listing.quantity})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Requested By *</label>
            <select
              required
              value={formData.requested_by}
              onChange={(e) => setFormData({ ...formData, requested_by: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
            >
              <option value="">Select user</option>
              {options.users?.map((user) => (
                <option key={user.user_id} value={user.user_id}>{user.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={formData.request_status_id}
              onChange={(e) => setFormData({ ...formData, request_status_id: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
            >
              <option value="">Select status</option>
              {options.statuses?.map((status) => (
                <option key={status.request_status_id} value={status.request_status_id}>
                  {status.status_name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
            >
              {editingRequest ? 'Update Request' : 'Create Request'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
