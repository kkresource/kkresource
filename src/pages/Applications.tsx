import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, updateDoc, doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { FileText, Briefcase, User, Clock, CheckCircle, XCircle, AlertCircle, Loader2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Applications: React.FC<{ user: any; role: string | null }> = ({ user, role }) => {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !role) return;

    let q;
    if (role === 'job_seeker') {
      q = query(collection(db, 'applications'), where('jobSeekerUid', '==', user.uid));
    } else if (role === 'client') {
      q = query(collection(db, 'applications'), where('clientUid', '==', user.uid));
    } else {
      q = query(collection(db, 'applications'));
    }

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const appsData = await Promise.all(snapshot.docs.map(async (d) => {
        const data = d.data();
        const jobSnap = await getDoc(doc(db, 'jobs', data.jobId));
        const seekerSnap = await getDoc(doc(db, 'users', data.jobSeekerUid));
        return {
          id: d.id,
          ...data,
          job: jobSnap.exists() ? jobSnap.data() : null,
          seeker: seekerSnap.exists() ? seekerSnap.data() : null
        };
      }));
      setApplications(appsData);
      setLoading(false);
    }, (err) => {
      console.error('Error fetching applications:', err);
      setError('Failed to load applications.');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, role]);

  const handleUpdateStatus = async (appId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'applications', appId), { status });
    } catch (err) {
      console.error('Error updating application status:', err);
      alert('Failed to update status.');
    }
  };

  const handleDeleteApplication = async (appId: string) => {
    if (!window.confirm('Are you sure you want to delete this application?')) return;
    try {
      await deleteDoc(doc(db, 'applications', appId));
    } catch (err) {
      console.error('Error deleting application:', err);
      alert('Failed to delete application.');
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-8">
        <div className="w-24 h-24 bg-blue-100 rounded-[2rem] flex items-center justify-center mx-auto">
          <FileText className="w-12 h-12 text-blue-600" />
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Sign in to view applications</h1>
          <p className="text-gray-500 text-lg max-w-md mx-auto">You need to be logged in to manage your job applications.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-48 space-y-4">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-gray-500 font-medium">Loading applications...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Applications</h1>
          <p className="text-gray-500 text-lg">Manage your job applications and their status.</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {applications.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {applications.map((app) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-6">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Briefcase className="w-8 h-8 text-blue-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-gray-900 tracking-tight">{app.job?.title || 'Unknown Job'}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <User className="w-4 h-4" />
                      {role === 'client' ? app.seeker?.displayName : app.job?.clientUid}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      {new Date(app.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  {app.message && (
                    <p className="text-gray-600 text-sm mt-2 italic">"{app.message}"</p>
                  )}
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
                <div className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider flex items-center gap-2 ${
                  app.status === 'accepted' ? 'bg-green-100 text-green-700' :
                  app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {app.status === 'accepted' && <CheckCircle className="w-4 h-4" />}
                  {app.status === 'rejected' && <XCircle className="w-4 h-4" />}
                  {app.status}
                </div>

                {role === 'client' && app.status === 'pending' && (
                  <div className="flex gap-2 w-full md:w-auto">
                    <button
                      onClick={() => handleUpdateStatus(app.id, 'accepted')}
                      className="flex-1 md:flex-none bg-green-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-green-700 transition-all active:scale-95"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(app.id, 'rejected')}
                      className="flex-1 md:flex-none bg-red-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-red-700 transition-all active:scale-95"
                    >
                      Reject
                    </button>
                  </div>
                )}

                {role === 'job_seeker' && (
                  <button
                    onClick={() => handleDeleteApplication(app.id)}
                    className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all active:scale-95"
                    title="Delete Application"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-gray-50 rounded-[3rem] border border-dashed border-gray-200 space-y-6">
          <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mx-auto">
            <FileText className="w-10 h-10 text-gray-300" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">No applications found</h3>
            <p className="text-gray-500 max-w-sm mx-auto">You haven't submitted or received any applications yet.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applications;
