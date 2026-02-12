'use client';

import { useState, useEffect } from 'react';
import Table from '@/components/Table';
import Modal from '@/components/Modal';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from '@/components/Toast';

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [options, setOptions] = useState({ requests: [], volunteers: [], statuses: [] });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [autoAssigning, setAutoAssigning] = useState(false);
  const [toast, setToast] = useState(null);
  const [formData, setFormData] = useState({
    request_id: '', assigned_to: '', pickup_time: '', delivery_time: '', assignment_status_id: ''
  });

  const columns = [
    { key: 'assignment_id', label: 'ID' },
    { 
      key: 'request_id', 
      label: 'Request',
      render: (value) => <span className="font-medium">#{value}</span>
    },
    { 
      key: 'volunteer_name', 
      label: 'Volunteer',
      render: (value) => (
        <span className="inline-flex items-center gap-1">
          <span>🚚</span> {value || '—'}
        </span>
      )
    },
    { 
      key: 'status_name', 
      label: 'Status',
      render: (value) => value ? <StatusBadge status={value} /> : <span className="text-gray-400">—</span>
    },
  ];

  useEffect(() => {
    fetchAssignments();
    fetchOptions();
  }, []);

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/assignments');
      const data = await res.json();
      setAssignments(data);
    } catch (error) {
      setToast({ message: 'Failed to fetch assignments', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const runAutoAssign = async () => {
    setAutoAssigning(true);
    try {
      const res = await fetch('/api/assignments/auto-assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.error || 'Auto-assign failed');
      }

      const assignedCount = Array.isArray(data?.results)
        ? data.results.filter((r) => r.assigned).length
        : 0;

      setToast({
        message: `Auto-assign complete: ${assignedCount} request${assignedCount === 1 ? '' : 's'} assigned`,
        type: 'success',
      });

      // Refresh data to reflect new assignments
      fetchAssignments();
    } catch (error) {
      setToast({ message: error.message, type: 'error' });
    } finally {
      setAutoAssigning(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const res = await fetch('/api/assignments/options');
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
      const method = editingAssignment ? 'PUT' : 'POST';
      const body = editingAssignment ? { ...formData, assignment_id: editingAssignment.assignment_id } : formData;

      const res = await fetch('/api/assignments', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed to save assignment');

      setIsModalOpen(false);
      setEditingAssignment(null);
      setFormData({ request_id: '', assigned_to: '', pickup_time: '', delivery_time: '', assignment_status_id: '' });
      fetchAssignments();
      setToast({ 
        message: editingAssignment ? 'Assignment updated successfully' : 'Assignment created successfully', 
        type: 'success' 
      });
    } catch (error) {
      setToast({ message: error.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (assignment) => {
    setEditingAssignment(assignment);
    setFormData({
      request_id: assignment.request_id || '',
      assigned_to: assignment.assigned_to || '',
      pickup_time: assignment.pickup_time ? assignment.pickup_time.slice(0, 16) : '',
      delivery_time: assignment.delivery_time ? assignment.delivery_time.slice(0, 16) : '',
      assignment_status_id: assignment.assignment_status_id || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (assignment) => {
    if (confirm('Are you sure you want to delete this assignment? This action cannot be undone.')) {
      try {
        const res = await fetch(`/api/assignments?id=${assignment.assignment_id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete assignment');
        fetchAssignments();
        setToast({ message: 'Assignment deleted successfully', type: 'success' });
      } catch (error) {
        setToast({ message: error.message, type: 'error' });
      }
    }
  };

  const openAddModal = () => {
    setEditingAssignment(null);
    setFormData({ request_id: '', assigned_to: '', pickup_time: '', delivery_time: '', assignment_status_id: '1' });
    setIsModalOpen(true);
  };

  // Calculate stats
  const stats = {
    total: assignments.length,
    assigned: assignments.filter(a => a.status_name === 'Assigned').length,
    inProgress: assignments.filter(a => a.status_name === 'In Progress').length,
    delivered: assignments.filter(a => a.status_name === 'Delivered').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner text="Loading assignments..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Assignments</h1>
          <p className="text-gray-500 text-sm mt-1">Track volunteer delivery assignments</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={runAutoAssign} variant="outline" icon="⚡" loading={autoAssigning} disabled={autoAssigning}>
            Auto-assign
          </Button>
          <Button onClick={openAddModal} icon="+" variant="primary">
            Add Assignment
          </Button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-100 p-4">
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          <p className="text-sm text-gray-500">Total Assignments</p>
        </div>
        <div className="bg-purple-50 rounded-lg border border-purple-100 p-4">
          <p className="text-2xl font-bold text-purple-600">{stats.assigned}</p>
          <p className="text-sm text-purple-600">Assigned</p>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-100 p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
          <p className="text-sm text-blue-600">In Progress</p>
        </div>
        <div className="bg-green-50 rounded-lg border border-green-100 p-4">
          <p className="text-2xl font-bold text-green-600">{stats.delivered}</p>
          <p className="text-sm text-green-600">Delivered</p>
        </div>
      </div>

      {/* Table */}
      <Table 
        columns={columns} 
        data={assignments} 
        onEdit={handleEdit} 
        onDelete={handleDelete}
        searchPlaceholder="Search by volunteer, request ID..."
        emptyMessage="No assignments found. Create your first assignment to get started."
      />

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAssignment ? 'Edit Assignment' : 'Add New Assignment'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Request *</label>
              <select
                required
                value={formData.request_id}
                onChange={(e) => setFormData({ ...formData, request_id: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              >
                <option value="">Select request</option>
                {options.requests?.map((req) => (
                  <option key={req.request_id} value={req.request_id}>
                    Request #{req.request_id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Volunteer *</label>
              <select
                required
                value={formData.assigned_to}
                onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              >
                <option value="">Select volunteer</option>
                {options.volunteers?.map((vol) => (
                  <option key={vol.user_id} value={vol.user_id}>{vol.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Time</label>
              <input
                type="datetime-local"
                value={formData.pickup_time}
                onChange={(e) => setFormData({ ...formData, pickup_time: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Time</label>
              <input
                type="datetime-local"
                value={formData.delivery_time}
                onChange={(e) => setFormData({ ...formData, delivery_time: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={formData.assignment_status_id}
              onChange={(e) => setFormData({ ...formData, assignment_status_id: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
            >
              <option value="">Select status</option>
              {options.statuses?.map((status) => (
                <option key={status.assignment_status_id} value={status.assignment_status_id}>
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
              {editingAssignment ? 'Update Assignment' : 'Create Assignment'}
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
