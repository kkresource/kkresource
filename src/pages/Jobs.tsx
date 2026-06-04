import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, where } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import JobCard from '../components/JobCard';
import JobForm from '../components/JobForm';
import { Plus, Search, Filter, Briefcase, AlertCircle, Loader2, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { setDoc } from 'firebase/firestore';

const Jobs: React.FC<{ user: any; role: string | null }> = ({ user, role }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [showMyJobs, setShowMyJobs] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('openForm') === 'true' && role === 'client') {
      setShowForm(true);
      // Clear the param
      navigate('/jobs', { replace: true });
    }
  }, [location, role, navigate]);

  useEffect(() => {
    const q = query(collection(db, 'jobs'), where('status', '==', 'open'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const jobsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setJobs(jobsData);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'jobs');
      setError('Failed to load jobs. Please check your connection.');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCreateJob = async (data: any) => {
    if (!user) return;
    try {
      const docRef = doc(collection(db, 'jobs'));
      const jobData = {
        ...data,
        id: docRef.id,
        clientUid: user.uid,
        createdAt: new Date().toISOString(),
      };
      await setDoc(docRef, jobData);
      
      // Clear and hide
      setEditingJob(null);
      setShowForm(false);
    } catch (err) {
      console.error('Error creating job:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, 'jobs');
      } catch (e: any) {
        setError(`Failed to create job listing: ${e.message}`);
      }
    }
  };

  const handleUpdateJob = async (data: any) => {
    if (!editingJob) return;
    try {
      await updateDoc(doc(db, 'jobs', editingJob.id), data);
      
      // Clear and hide
      setEditingJob(null);
      setShowForm(false);
    } catch (err) {
      console.error('Error updating job:', err);
      try {
        handleFirestoreError(err, OperationType.UPDATE, `jobs/${editingJob.id}`);
      } catch (e: any) {
        setError(`Failed to update job listing: ${e.message}`);
      }
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      await deleteDoc(doc(db, 'jobs', jobId));
    } catch (err) {
      console.error('Error deleting job:', err);
      setError('Failed to delete job listing.');
    }
  };

  const handleViewDetails = (jobId: string) => {
    navigate(`/jobs/${jobId}`);
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || job.category === categoryFilter;
    const matchesLocation = !locationFilter || job.location.toLowerCase().includes(locationFilter.toLowerCase());
    const matchesOwnership = !showMyJobs || job.clientUid === user?.uid;
    return matchesSearch && matchesCategory && matchesLocation && matchesOwnership;
  });

  const categories = [
    "Security Guard",
    "Watchman",
    "Electrician",
    "Plumber",
    "Labour",
    "Cleaner",
    "Others"
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
            Browse <span className="text-blue-600">Opportunities</span>
          </h1>
          <p className="text-gray-500 text-xl font-medium">Find verified local jobs managed by KK Resource.</p>
        </div>
        {role === 'client' && (
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowMyJobs(!showMyJobs)}
              className={`px-6 py-4 rounded-[2rem] font-bold text-sm transition-all border ${
                showMyJobs 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xl shadow-blue-200' 
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {showMyJobs ? 'Showing My Listings' : 'Show My Listings'}
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-8 py-4 rounded-[2rem] font-bold text-lg hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 flex items-center gap-3 active:scale-95"
            >
              <Plus className="w-6 h-6" /> Post a Job
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-gray-50 p-8 rounded-[3rem] border border-gray-100">
        <div className="md:col-span-5 relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by job title or keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-14 pr-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all shadow-sm bg-white"
          />
        </div>
        <div className="md:col-span-4 relative">
          <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Filter by location (City/Area)..."
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="w-full pl-14 pr-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all shadow-sm bg-white"
          />
        </div>
        <div className="md:col-span-3 relative">
          <Filter className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full pl-14 pr-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all shadow-sm bg-white appearance-none cursor-pointer font-bold text-gray-700"
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 p-6 rounded-[2rem] flex items-center gap-4">
          <AlertCircle className="w-6 h-6" />
          <div className="font-bold">{error}</div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-6">
          <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
          <p className="text-gray-500 font-bold text-xl">Loading opportunities...</p>
        </div>
      ) : filteredJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onViewDetails={handleViewDetails}
              isOwner={user?.uid === job.clientUid}
              onEdit={(job) => {
                setEditingJob(job);
                setShowForm(true);
              }}
              onDelete={handleDeleteJob}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-32 bg-gray-50 rounded-[4rem] border-4 border-dashed border-gray-100 space-y-8">
          <div className="w-24 h-24 bg-white rounded-[2rem] shadow-xl flex items-center justify-center mx-auto">
            <Briefcase className="w-12 h-12 text-gray-200" />
          </div>
          <div className="space-y-4">
            <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight">No jobs found</h3>
            <p className="text-gray-500 max-w-md mx-auto text-lg font-medium">Try adjusting your search or filters to find what you're looking for.</p>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <JobForm
            initialData={editingJob}
            onSubmit={editingJob ? handleUpdateJob : handleCreateJob}
            onClose={() => {
              setShowForm(false);
              setEditingJob(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Jobs;
