import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, updateDoc, doc, deleteDoc, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { 
  Users, 
  Briefcase, 
  MessageSquare, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search, 
  Filter, 
  ChevronRight, 
  Trash2, 
  ExternalLink,
  LayoutDashboard,
  FileText,
  UserCheck,
  ShieldCheck,
  Loader2,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AdminDashboard: React.FC<{ user: any; role: string | null }> = ({ user, role }) => {
  const [activeTab, setActiveTab] = useState<'applications' | 'requests' | 'jobs'>('applications');
  const [applications, setApplications] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (role !== 'admin') return;

    const qApps = query(collection(db, 'applications'), orderBy('createdAt', 'desc'));
    const qReqs = query(collection(db, 'requests'), orderBy('createdAt', 'desc'));
    const qJobs = query(collection(db, 'jobs'), orderBy('createdAt', 'desc'));

    const unsubApps = onSnapshot(qApps, (snap) => {
      setApplications(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubReqs = onSnapshot(qReqs, (snap) => {
      setRequests(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubJobs = onSnapshot(qJobs, (snap) => {
      setJobs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubApps();
      unsubReqs();
      unsubJobs();
    };
  }, [role]);

  const updateStatus = async (collectionName: string, id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, collectionName, id), { status: newStatus });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const deleteItem = async (collectionName: string, id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  if (role !== 'admin') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-8">
        <div className="w-24 h-24 bg-red-100 rounded-[2rem] flex items-center justify-center mx-auto">
          <ShieldCheck className="w-12 h-12 text-red-600" />
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Access Denied</h1>
          <p className="text-gray-500 text-lg max-w-md mx-auto">This dashboard is only accessible to platform administrators.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-48 space-y-4">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-gray-500 font-medium">Loading admin dashboard...</p>
      </div>
    );
  }

  const stats = [
    { label: 'Total Applications', value: applications.length, icon: UserCheck, color: 'blue' },
    { label: 'Client Requests', value: requests.length, icon: MessageSquare, color: 'purple' },
    { label: 'Active Jobs', value: jobs.filter(j => j.status === 'open').length, icon: Briefcase, color: 'green' },
  ];

  const filteredItems = () => {
    const list = activeTab === 'applications' ? applications : activeTab === 'requests' ? requests : jobs;
    return list.filter(item => {
      const searchStr = (item.jobTitle || item.seekerName || item.clientName || item.title || item.subject || '').toLowerCase();
      return searchStr.includes(searchTerm.toLowerCase());
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight leading-tight flex items-center gap-4">
            <LayoutDashboard className="w-12 h-12 text-blue-600" />
            Admin <span className="text-blue-600">Dashboard</span>
          </h1>
          <p className="text-gray-500 text-xl font-medium">Manage KK Resource operations and mediation.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-[3rem] shadow-2xl border border-gray-50 flex items-center gap-6"
          >
            <div className={`w-16 h-16 bg-${stat.color}-50 rounded-3xl flex items-center justify-center`}>
              <stat.icon className={`w-8 h-8 text-${stat.color}-600`} />
            </div>
            <div>
              <div className="text-sm font-extrabold text-gray-400 uppercase tracking-widest">{stat.label}</div>
              <div className="text-4xl font-black text-gray-900">{stat.value}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-[4rem] shadow-2xl border border-gray-50 overflow-hidden">
        <div className="p-8 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6 bg-gray-50/50">
          <div className="flex gap-2 p-1.5 bg-white rounded-[2rem] shadow-sm border border-gray-100">
            {(['applications', 'requests', 'jobs'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-8 py-3 rounded-[1.5rem] font-bold text-sm transition-all capitalize ${
                  activeTab === tab 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-6 py-4 rounded-[2rem] border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
        </div>

        <div className="p-8">
          <div className="space-y-6">
            {filteredItems().length > 0 ? (
              filteredItems().map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group bg-white p-8 rounded-[2.5rem] border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-8"
                >
                  <div className="space-y-4 flex-1">
                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        item.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        item.status === 'contacted' || item.status === 'open' ? 'bg-blue-100 text-blue-700' :
                        item.status === 'placed' || item.status === 'closed' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {item.status}
                      </span>
                      <span className="text-gray-400 text-xs font-bold">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="space-y-1">
                      <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                        {activeTab === 'applications' ? item.jobTitle : activeTab === 'requests' ? item.subject : item.title}
                      </h3>
                      <p className="text-gray-500 font-medium flex items-center gap-2">
                        {activeTab === 'applications' ? (
                          <><UserCheck className="w-4 h-4" /> {item.seekerName} ({item.seekerPhone})</>
                        ) : activeTab === 'requests' ? (
                          <><Users className="w-4 h-4" /> {item.clientName}</>
                        ) : (
                          <><MapPin className="w-4 h-4" /> {item.location}</>
                        )}
                      </p>
                    </div>

                    {item.message && (
                      <div className="bg-gray-50 p-4 rounded-2xl text-gray-600 text-sm italic">
                        "{item.message}"
                      </div>
                    )}
                    
                    {item.seekerSkills && (
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Skills:</span>
                        <p className="text-sm font-bold text-blue-600">{item.seekerSkills}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {activeTab === 'applications' && (
                      <>
                        <button
                          onClick={() => updateStatus('applications', item.id, 'contacted')}
                          className="p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all"
                          title="Mark as Contacted"
                        >
                          <Clock className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => updateStatus('applications', item.id, 'placed')}
                          className="p-3 bg-green-50 text-green-600 rounded-2xl hover:bg-green-600 hover:text-white transition-all"
                          title="Mark as Placed"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                      </>
                    )}
                    
                    {activeTab === 'requests' && (
                      <button
                        onClick={() => updateStatus('requests', item.id, 'contacted')}
                        className="p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all"
                        title="Mark as Contacted"
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>
                    )}

                    {activeTab === 'jobs' && (
                      <button
                        onClick={() => updateStatus('jobs', item.id, item.status === 'open' ? 'closed' : 'open')}
                        className={`p-3 rounded-2xl transition-all ${
                          item.status === 'open' 
                            ? 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white' 
                            : 'bg-green-50 text-green-600 hover:bg-green-600 hover:text-white'
                        }`}
                        title={item.status === 'open' ? 'Close Job' : 'Reopen Job'}
                      >
                        {item.status === 'open' ? <XCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                      </button>
                    )}

                    <button
                      onClick={() => deleteItem(activeTab, item.id)}
                      className="p-3 bg-gray-50 text-gray-400 rounded-2xl hover:bg-red-600 hover:text-white transition-all"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-24 space-y-6">
                <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto">
                  <FileText className="w-10 h-10 text-gray-200" />
                </div>
                <p className="text-gray-400 font-bold text-xl">No {activeTab} found matching your search.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
