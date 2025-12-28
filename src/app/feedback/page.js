'use client';

import { useState, useEffect } from 'react';
import Table from '@/components/Table';
import Modal from '@/components/Modal';
import Button from '@/components/Button';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from '@/components/Toast';

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState([]);
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFeedback, setEditingFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [formData, setFormData] = useState({
    from_user: '', to_user: '', listing_id: '', rating: '', comments: ''
  });

  const columns = [
    { key: 'feedback_id', label: 'ID' },
    { key: 'from_user_name', label: 'From' },
    { key: 'to_user_name', label: 'To' },
    { 
      key: 'rating', 
      label: 'Rating',
      render: (value) => (
        <div className="flex items-center gap-1">
          <span className="text-yellow-500">{value}</span>
        </div>
      )
    },
    { 
      key: 'comments', 
      label: 'Comments',
      render: (value) => (
        <span className="text-gray-600 max-w-xs truncate block" title={value}>
          {value || '—'}
        </span>
      )
    },
  ];

  useEffect(() => {
    fetchFeedback();
    fetchUsers();
  }, []);

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/feedback');
      const data = await res.json();
      setFeedback(data.map(f => ({
        ...f,
        rating: '⭐'.repeat(f.rating)
      })));
    } catch (error) {
      setToast({ message: 'Failed to fetch feedback', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const method = editingFeedback ? 'PUT' : 'POST';
      const body = editingFeedback ? { ...formData, feedback_id: editingFeedback.feedback_id } : formData;

      const res = await fetch('/api/feedback', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed to save feedback');

      setIsModalOpen(false);
      setEditingFeedback(null);
      setFormData({ from_user: '', to_user: '', listing_id: '', rating: '', comments: '' });
      fetchFeedback();
      setToast({ 
        message: editingFeedback ? 'Feedback updated successfully' : 'Feedback created successfully', 
        type: 'success' 
      });
    } catch (error) {
      setToast({ message: error.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (fb) => {
    setEditingFeedback(fb);
    const ratingNum = fb.rating ? fb.rating.length : 0;
    setFormData({
      from_user: fb.from_user || '',
      to_user: fb.to_user || '',
      listing_id: fb.listing_id || '',
      rating: ratingNum || '',
      comments: fb.comments || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (fb) => {
    if (confirm('Are you sure you want to delete this feedback? This action cannot be undone.')) {
      try {
        const res = await fetch(`/api/feedback?id=${fb.feedback_id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete feedback');
        fetchFeedback();
        setToast({ message: 'Feedback deleted successfully', type: 'success' });
      } catch (error) {
        setToast({ message: error.message, type: 'error' });
      }
    }
  };

  const openAddModal = () => {
    setEditingFeedback(null);
    setFormData({ from_user: '', to_user: '', listing_id: '', rating: '5', comments: '' });
    setIsModalOpen(true);
  };

  // Calculate stats
  const rawFeedback = feedback.map(f => ({ ...f, ratingNum: f.rating ? f.rating.length : 0 }));
  const avgRating = rawFeedback.length > 0 
    ? (rawFeedback.reduce((acc, f) => acc + f.ratingNum, 0) / rawFeedback.length).toFixed(1)
    : '0.0';
  const fiveStars = rawFeedback.filter(f => f.ratingNum === 5).length;
  const fourPlusStars = rawFeedback.filter(f => f.ratingNum >= 4).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner text="Loading feedback..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Feedback</h1>
          <p className="text-gray-500 text-sm mt-1">User ratings and reviews</p>
        </div>
        <Button onClick={openAddModal} icon="+" variant="primary">
          Add Feedback
        </Button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-100 p-4">
          <p className="text-2xl font-bold text-gray-800">{feedback.length}</p>
          <p className="text-sm text-gray-500">Total Reviews</p>
        </div>
        <div className="bg-amber-50 rounded-lg border border-amber-100 p-4">
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold text-amber-600">{avgRating}</p>
            <span className="text-xl">⭐</span>
          </div>
          <p className="text-sm text-amber-600">Average Rating</p>
        </div>
        <div className="bg-green-50 rounded-lg border border-green-100 p-4">
          <p className="text-2xl font-bold text-green-600">{fiveStars}</p>
          <p className="text-sm text-green-600">5-Star Reviews</p>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-100 p-4">
          <p className="text-2xl font-bold text-blue-600">{fourPlusStars}</p>
          <p className="text-sm text-blue-600">4+ Star Reviews</p>
        </div>
      </div>

      {/* Table */}
      <Table 
        columns={columns} 
        data={feedback} 
        onEdit={handleEdit} 
        onDelete={handleDelete}
        searchPlaceholder="Search feedback by user or comments..."
        emptyMessage="No feedback found. Add the first review to get started."
      />

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingFeedback ? 'Edit Feedback' : 'Add New Feedback'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From User *</label>
            <select
              required
              value={formData.from_user}
              onChange={(e) => setFormData({ ...formData, from_user: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
            >
              <option value="">Select user</option>
              {users.map((user) => (
                <option key={user.user_id} value={user.user_id}>{user.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To User *</label>
            <select
              required
              value={formData.to_user}
              onChange={(e) => setFormData({ ...formData, to_user: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
            >
              <option value="">Select user</option>
              {users.map((user) => (
                <option key={user.user_id} value={user.user_id}>{user.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rating *</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, rating: num.toString() }))}
                  className={`text-2xl transition-transform hover:scale-110 focus:outline-none ${
                    Number(formData.rating) >= num ? 'grayscale-0' : 'grayscale opacity-30'
                  }`}
                >
                  ⭐
                </button>
              ))}
              <span className="ml-2 text-sm text-gray-500 self-center">
                {formData.rating ? `${formData.rating}/5` : 'Select rating'}
              </span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Comments</label>
            <textarea
              value={formData.comments}
              onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
              rows={4}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition resize-none"
              placeholder="Share your experience..."
            />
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
              {editingFeedback ? 'Update Feedback' : 'Submit Feedback'}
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
