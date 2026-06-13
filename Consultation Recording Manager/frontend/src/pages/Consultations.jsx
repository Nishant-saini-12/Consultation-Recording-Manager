import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import consultationService from '../services/consultationService';
import ConsultationTable from '../components/Consultation/ConsultationTable';
import ConsultationForm from '../components/Consultation/ConsultationForm';
import UploadModal from '../components/Recording/UploadModal';
import { Plus, Search } from 'lucide-react';
import { toast } from 'react-toastify';

const Consultations = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [consultations, setConsultations] = useState([]);
  const [, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('consultationDate:desc');
  const [loading, setLoading] = useState(true);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadConsultationId, setUploadConsultationId] = useState(null);

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const data = await consultationService.getConsultations({
        page,
        limit: 10,
        search,
        sortBy,
      });
      setConsultations(data.consultations);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
      toast.error('Failed to retrieve consultations list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsultations();
  }, [page, sortBy]);

  // Handle URL actions
  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'new') {
      setIsFormOpen(true);
      setEditingData(null);
      searchParams.delete('action');
      setSearchParams(searchParams);
    }
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchConsultations();
  };

  const handleCreateOrUpdate = async (formData) => {
    setFormLoading(true);
    try {
      if (editingData) {
        await consultationService.updateConsultation(editingData._id, formData);
        toast.success('Consultation updated successfully!');
      } else {
        const saved = await consultationService.createConsultation(formData);
        toast.success('Consultation created successfully!');
        setIsFormOpen(false);
        setEditingData(null);
        navigate(`/consultations/${saved._id}`);
        return;
      }
      setIsFormOpen(false);
      setEditingData(null);
      fetchConsultations();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to save consultation');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this consultation? This will delete all associated recordings as well.')) {
      try {
        await consultationService.deleteConsultation(id);
        toast.success('Consultation and associated recordings deleted');
        fetchConsultations();
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete consultation');
      }
    }
  };

  const handleEditClick = (consultation) => {
    setEditingData(consultation);
    setIsFormOpen(true);
  };

  const handleUploadClick = (id) => {
    setUploadConsultationId(id);
    setIsUploadOpen(true);
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Consultations</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage your client history, record files, and track details.
          </p>
        </div>
        
        {!isFormOpen && (
          <button
            onClick={() => {
              setIsFormOpen(true);
              setEditingData(null);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-all shadow-md shadow-primary/20 hover:shadow-primary/30"
          >
            <Plus className="w-5 h-5" />
            New Consultation
          </button>
        )}
      </div>

      {isFormOpen ? (
        <div className="glass-card rounded-2xl p-6 md:p-8 border">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-6">
            {editingData ? 'Edit Consultation' : 'New Consultation'}
          </h3>
          <ConsultationForm
            initialData={editingData}
            onSubmit={handleCreateOrUpdate}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingData(null);
            }}
            loading={formLoading}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Filters Panel */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white/40 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md">
            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative w-full md:max-w-md">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clients, notes, types..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm"
              />
              <button type="submit" className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 hover:text-primary">
                <Search className="w-4 h-4" />
              </button>
            </form>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="w-full md:w-auto px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm"
              >
                <option value="consultationDate:desc">Date (Newest)</option>
                <option value="consultationDate:asc">Date (Oldest)</option>
                <option value="clientName:asc">Name (A-Z)</option>
                <option value="clientName:desc">Name (Z-A)</option>
              </select>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : (
            <ConsultationTable
              consultations={consultations}
              page={page}
              pages={pages}
              onPageChange={setPage}
              onSort={(sort) => {
                setSortBy(sort);
                setPage(1);
              }}
              sortBy={sortBy}
              onEdit={handleEditClick}
              onDelete={handleDelete}
              onUpload={handleUploadClick}
            />
          )}
        </div>
      )}

      {/* Recording Upload Dialog */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        consultationId={uploadConsultationId}
        onUploadSuccess={fetchConsultations}
      />
    </div>
  );
};

export default Consultations;
