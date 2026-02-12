'use client';

import { useState, useEffect, useMemo } from 'react';
import Table from '@/components/Table';
import Modal from '@/components/Modal';
import Button from '@/components/Button';
import StatusBadge from '@/components/StatusBadge';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from '@/components/Toast';
import ExpiryBadge from '@/components/ExpiryBadge';

export default function FoodListingsPage() {
  const [listings, setListings] = useState([]);
  const [options, setOptions] = useState({ categories: [], statuses: [], donors: [], locations: [] });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [hideExpired, setHideExpired] = useState(false);
  const [sortByExpiry, setSortByExpiry] = useState(true);
  const [formData, setFormData] = useState({
    user_id: '', category_id: '', quantity: '', prepared_time: '', expiry_time: '', status_id: '', pickup_location_id: ''
  });

  const columns = [
    { key: 'listing_id', label: 'ID' },
    { key: 'donor_name', label: 'Donor' },
    { 
      key: 'category_name', 
      label: 'Category',
      render: (value) => (
        <span className="inline-flex items-center gap-1">
          <span>🍲</span> {value || '—'}
        </span>
      )
    },
    { 
      key: 'quantity', 
      label: 'Quantity',
      render: (value) => (
        <span className="font-medium">{value} portions</span>
      )
    },
    { 
      key: 'status_name', 
      label: 'Status',
      render: (value) => value ? <StatusBadge status={value} /> : <span className="text-gray-400">—</span>
    },
    { 
      key: 'expiry_time', 
      label: 'Expires',
      render: (value) => value ? <ExpiryBadge expiryTime={value} /> : <span className="text-gray-400">—</span>
    },
    { key: 'pickup_address', label: 'Pickup Location' },
  ];

  useEffect(() => {
    fetchListings();
    fetchOptions();
  }, []);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/food-listings');
      const data = await res.json();
      const items = Array.isArray(data) ? data : [];
      setListings(items);
    } catch (error) {
      setToast({ message: 'Failed to fetch listings', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const res = await fetch('/api/food-listings/options');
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
      const method = editingListing ? 'PUT' : 'POST';
      const body = editingListing ? { ...formData, listing_id: editingListing.listing_id } : formData;

      const res = await fetch('/api/food-listings', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed to save listing');

      setIsModalOpen(false);
      setEditingListing(null);
      setFormData({ user_id: '', category_id: '', quantity: '', prepared_time: '', expiry_time: '', status_id: '', pickup_location_id: '' });
      fetchListings();
      setToast({ 
        message: editingListing ? 'Listing updated successfully' : 'Listing created successfully', 
        type: 'success' 
      });
    } catch (error) {
      setToast({ message: error.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (listing) => {
    setEditingListing(listing);
    setFormData({
      user_id: listing.user_id || '',
      category_id: listing.category_id || '',
      quantity: listing.quantity || '',
      prepared_time: listing.prepared_time ? listing.prepared_time.slice(0, 16) : '',
      expiry_time: listing.expiry_time ? listing.expiry_time.slice(0, 16) : '',
      status_id: listing.status_id || '',
      pickup_location_id: listing.pickup_location_id || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (listing) => {
    if (confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      try {
        const res = await fetch(`/api/food-listings?id=${listing.listing_id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete listing');
        fetchListings();
        setToast({ message: 'Listing deleted successfully', type: 'success' });
      } catch (error) {
        setToast({ message: error.message, type: 'error' });
      }
    }
  };

  const openAddModal = () => {
    setEditingListing(null);
    setFormData({ user_id: '', category_id: '', quantity: '', prepared_time: '', expiry_time: '', status_id: '1', pickup_location_id: '' });
    setIsModalOpen(true);
  };

  // Calculate stats
  const stats = {
    total: listings.length,
    available: listings.filter(l => l.status_name === 'Available').length,
    reserved: listings.filter(l => l.status_name === 'Reserved').length,
    pickedUp: listings.filter(l => l.status_name === 'Picked Up').length,
  };

  // Apply expiry filters and sorting before rendering
  const derivedListings = useMemo(() => {
    const base = Array.isArray(listings) ? [...listings] : [];
    const filtered = hideExpired
      ? base.filter(item => {
          if (!item?.expiry_time) return true;
          const expiresAt = new Date(item.expiry_time).getTime();
          if (Number.isNaN(expiresAt)) return true;
          return expiresAt > Date.now();
        })
      : base;

    if (!sortByExpiry) return filtered;

    return [...filtered].sort((a, b) => {
      const aTime = a?.expiry_time ? new Date(a.expiry_time).getTime() : Number.POSITIVE_INFINITY;
      const bTime = b?.expiry_time ? new Date(b.expiry_time).getTime() : Number.POSITIVE_INFINITY;
      return aTime - bTime;
    });
  }, [listings, hideExpired, sortByExpiry]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner text="Loading food listings..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Food Listings</h1>
          <p className="text-gray-500 text-sm mt-1">Manage food donations and their availability</p>
        </div>
        <Button onClick={openAddModal} icon="+" variant="primary">
          Add Listing
        </Button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-100 p-4">
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          <p className="text-sm text-gray-500">Total Listings</p>
        </div>
        <div className="bg-green-50 rounded-lg border border-green-100 p-4">
          <p className="text-2xl font-bold text-green-600">{stats.available}</p>
          <p className="text-sm text-green-600">Available</p>
        </div>
        <div className="bg-yellow-50 rounded-lg border border-yellow-100 p-4">
          <p className="text-2xl font-bold text-yellow-600">{stats.reserved}</p>
          <p className="text-sm text-yellow-600">Reserved</p>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-100 p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.pickedUp}</p>
          <p className="text-sm text-blue-600">Picked Up</p>
        </div>
      </div>

      {/* Table */}
      <Table 
        columns={columns} 
        data={derivedListings} 
        onEdit={handleEdit} 
        onDelete={handleDelete}
        searchPlaceholder="Search by donor, category, location..."
        toolbarExtras={(
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                checked={hideExpired}
                onChange={(e) => setHideExpired(e.target.checked)}
              />
              <span>Hide expired</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                checked={sortByExpiry}
                onChange={(e) => setSortByExpiry(e.target.checked)}
              />
              <span>Sort by expiry (earliest first)</span>
            </label>
          </div>
        )}
        emptyMessage="No food listings found. Create your first listing to get started."
      />

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingListing ? 'Edit Food Listing' : 'Add New Food Listing'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Donor *</label>
              <select
                required
                value={formData.user_id}
                onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              >
                <option value="">Select donor</option>
                {options.donors?.map((donor) => (
                  <option key={donor.user_id} value={donor.user_id}>{donor.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              >
                <option value="">Select category</option>
                {options.categories?.map((cat) => (
                  <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity (portions) *</label>
              <input
                type="number"
                required
                min="1"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                placeholder="Number of portions"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={formData.status_id}
                onChange={(e) => setFormData({ ...formData, status_id: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              >
                <option value="">Select status</option>
                {options.statuses?.map((status) => (
                  <option key={status.status_id} value={status.status_id}>{status.status_name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prepared Time</label>
              <input
                type="datetime-local"
                value={formData.prepared_time}
                onChange={(e) => setFormData({ ...formData, prepared_time: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Time</label>
              <input
                type="datetime-local"
                value={formData.expiry_time}
                onChange={(e) => setFormData({ ...formData, expiry_time: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Location</label>
            <select
              value={formData.pickup_location_id}
              onChange={(e) => setFormData({ ...formData, pickup_location_id: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
            >
              <option value="">Select pickup location</option>
              {options.locations?.map((loc) => (
                <option key={loc.location_id} value={loc.location_id}>{loc.address}</option>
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
              {editingListing ? 'Update Listing' : 'Create Listing'}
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
