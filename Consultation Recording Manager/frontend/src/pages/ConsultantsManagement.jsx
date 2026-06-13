import React, { useState, useEffect } from 'react';
import recordingService from '../services/recordingService';
import { 
  Users, 
  UserPlus, 
  Edit, 
  Trash2, 
  X, 
  UserCheck,
  UserX
} from 'lucide-react';
import { toast } from 'react-toastify';

const ConsultantsManagement = () => {
  const [consultants, setConsultants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form States
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [editFormData, setEditFormData] = useState({ name: '', email: '', status: 'active' });

  const loadConsultants = async () => {
    try {
      setLoading(true);
      const data = await recordingService.getAdminConsultants();
      setConsultants(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load consultants directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultants();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    const hasNumber = /\d/.test(formData.password);
    if (!hasNumber) {
      toast.error('Password must contain at least one number');
      return;
    }

    setModalLoading(true);
    try {
      await recordingService.createConsultant(formData);
      toast.success('Consultant added successfully!');
      setIsAddOpen(false);
      setFormData({ name: '', email: '', password: '' });
      loadConsultants();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to create consultant');
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditClick = (c) => {
    setEditingId(c._id);
    setEditFormData({
      name: c.name,
      email: c.email,
      status: c.status,
    });
    setIsEditOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    try {
      await recordingService.updateConsultant(editingId, editFormData);
      toast.success('Consultant updated successfully');
      setIsEditOpen(false);
      loadConsultants();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to update consultant');
    } finally {
      setModalLoading(false);
    }
  };

  const toggleStatus = async (c) => {
    const nextStatus = c.status === 'disabled' ? 'active' : 'disabled';
    const msg = c.status === 'disabled' ? 'Account enabled successfully' : 'Account disabled successfully';
    
    try {
      await recordingService.updateConsultant(c._id, { status: nextStatus });
      toast.success(msg);
      loadConsultants();
    } catch (err) {
      console.error(err);
      toast.error('Failed to toggle consultant account status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('WARNING: Are you sure you want to delete this consultant? This will cascade delete all their consultations and recording files from the database.')) {
      try {
        await recordingService.deleteConsultant(id);
        toast.success('Consultant deleted and data cascade cleared');
        loadConsultants();
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete consultant');
      }
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Consultant Directory</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Create, update, toggle statuses, and monitor consultants.
          </p>
        </div>
        
        <button
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-all shadow-md shadow-primary/20 hover:shadow-primary/30"
        >
          <UserPlus className="w-5 h-5" />
          Add Consultant
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm bg-white dark:bg-slate-900 transition-colors">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Consultations</th>
                <th className="px-6 py-4 text-center">Recordings</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {consultants.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400 dark:text-slate-500 font-medium">
                    No consultants registered. Click "Add Consultant" to create one.
                  </td>
                </tr>
              ) : (
                consultants.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-100">{c.name}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{c.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase ${
                        c.status === 'disabled'
                          ? 'bg-red-500/10 text-red-500 border-red-500/20'
                          : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                      }`}>
                        {c.status || 'active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-slate-800 dark:text-slate-100">{c.consultationsCount}</td>
                    <td className="px-6 py-4 text-center font-bold text-slate-800 dark:text-slate-100">{c.recordingsCount}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => toggleStatus(c)}
                          className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all ${
                            c.status === 'disabled'
                              ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white'
                              : 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white'
                          }`}
                          title={c.status === 'disabled' ? 'Enable Account' : 'Disable Account'}
                        >
                          {c.status === 'disabled' ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                          {c.status === 'disabled' ? 'Enable' : 'Disable'}
                        </button>
                        
                        <button
                          onClick={() => handleEditClick(c)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDelete(c._id)}
                          className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/20 transition-all"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Consultant Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col animate-slide-up bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                <UserPlus className="w-5 h-5 text-primary" />
                Add Consultant
              </h3>
              <button
                onClick={() => setIsAddOpen(false)}
                disabled={modalLoading}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="John Doe"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-955 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="john@example.com"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-955 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="•••••••• (min 6 chars, with a number)"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-955 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 mt-4">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  disabled={modalLoading}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-4 py-2 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl text-xs"
                >
                  {modalLoading ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Consultant Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md glass-card rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col animate-slide-up bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                <Edit className="w-5 h-5 text-primary" />
                Edit Consultant
              </h3>
              <button
                onClick={() => setIsEditOpen(false)}
                disabled={modalLoading}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-955 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={editFormData.email}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-955 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Account Status</label>
                <select
                  value={editFormData.status}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-955 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                >
                  <option value="active">Active</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 mt-4">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  disabled={modalLoading}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-4 py-2 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl text-xs"
                >
                  {modalLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultantsManagement;
