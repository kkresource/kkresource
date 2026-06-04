import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { collection, addDoc, doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Mail, MessageSquare, Send, MapPin, Phone, CheckCircle, AlertCircle, Loader2, Briefcase, User, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Contact: React.FC<{ user: any; role: string | null }> = ({ user, role }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const jobId = queryParams.get('jobId');
  const jobTitle = queryParams.get('jobTitle');

  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    phone: '',
    skills: '',
    subject: jobTitle ? `Application for ${jobTitle}` : '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [jobData, setJobData] = useState<any>(null);

  useEffect(() => {
    if (jobId) {
      const fetchJob = async () => {
        try {
          const jobSnap = await getDoc(doc(db, 'jobs', jobId));
          if (jobSnap.exists()) {
            setJobData(jobSnap.data());
          }
        } catch (err) {
          console.error('Error fetching job details:', err);
        }
      };
      fetchJob();
    }
  }, [jobId]);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({ ...prev, name: user.displayName || '' }));
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please sign in to continue.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      if (jobId) {
        // Handle Job Application
        const applicationData = {
          id: Math.random().toString(36).substr(2, 9),
          jobId,
          jobTitle,
          clientUid: jobData?.clientUid || '',
          jobSeekerUid: user.uid,
          seekerName: formData.name,
          seekerPhone: formData.phone,
          seekerSkills: formData.skills,
          message: formData.message,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        await addDoc(collection(db, 'applications'), applicationData);
      } else {
        // Handle General Request (Client to Admin)
        if (role !== 'client' && role !== 'admin') {
          alert('Only clients can send formal request letters to admin.');
          setLoading(false);
          return;
        }
        const requestData = {
          id: Math.random().toString(36).substr(2, 9),
          clientUid: user.uid,
          clientName: formData.name || user.email,
          subject: formData.subject,
          message: formData.message,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        await addDoc(collection(db, 'requests'), requestData);
      }

      setSuccess(true);
      setFormData({ name: user?.displayName || '', phone: '', skills: '', subject: '', message: '' });
      
      if (jobId) {
        setTimeout(() => navigate('/jobs'), 3000);
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      setError('Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-24">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
        <div className="space-y-12">
          <div className="space-y-4">
            <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
              {jobId ? 'Complete Your' : 'Get in'} <span className="text-blue-600">{jobId ? 'Application' : 'Touch'}</span>
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed max-w-md">
              {jobId 
                ? `You are applying for the position of "${jobTitle}". Our administration team will review your details and contact you.`
                : 'Have questions or need special resource management? Send a request letter to our administration.'}
            </p>
          </div>

          {!jobId && (
            <div className="space-y-8">
              <div className="flex items-center gap-6 group">
                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 transition-all">
                  <Mail className="w-6 h-6 text-blue-600 group-hover:text-white transition-all" />
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">Email Us</div>
                  <div className="text-xl font-bold text-gray-900">admin@kkresource.com</div>
                </div>
              </div>

              <div className="flex items-center gap-6 group">
                <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center group-hover:bg-green-600 transition-all">
                  <Phone className="w-6 h-6 text-green-600 group-hover:text-white transition-all" />
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">Call Us</div>
                  <div className="text-xl font-bold text-gray-900">+1 (555) 000-0000</div>
                </div>
              </div>

              <div className="flex items-center gap-6 group">
                <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center group-hover:bg-purple-600 transition-all">
                  <MapPin className="w-6 h-6 text-purple-600 group-hover:text-white transition-all" />
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">Visit Us</div>
                  <div className="text-xl font-bold text-gray-900">123 Resource St, City, State</div>
                </div>
              </div>
            </div>
          )}

          {jobId && (
            <div className="bg-blue-50 p-8 rounded-[2rem] border border-blue-100 space-y-6">
              <h3 className="text-xl font-bold text-blue-900 flex items-center gap-2">
                <Briefcase className="w-6 h-6" /> Job Details
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between text-sm font-bold">
                  <span className="text-blue-600 uppercase tracking-widest">Position</span>
                  <span className="text-gray-900">{jobTitle}</span>
                </div>
                <div className="flex justify-between text-sm font-bold">
                  <span className="text-blue-600 uppercase tracking-widest">Job ID</span>
                  <span className="text-gray-900">{jobId}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-[3rem] shadow-2xl border border-gray-100 p-12 space-y-8"
        >
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              {jobId ? 'Application Form' : 'Request Letter'}
            </h2>
            <p className="text-gray-500">
              {jobId ? 'Provide your contact details for the hiring team.' : 'Clients can send formal requests to the admin team.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" /> Full Name
                </label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="Your Name"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-600" /> Phone Number
                </label>
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="Your Phone"
                />
              </div>
            </div>

            {jobId && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Star className="w-4 h-4 text-blue-600" /> Skills / Experience
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
                  placeholder="Briefly describe your relevant skills..."
                />
              </div>
            )}

            {!jobId && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-600" /> Subject
                </label>
                <input
                  required
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="What is your request about?"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Send className="w-4 h-4 text-blue-600" /> Message (Optional)
              </label>
              <textarea
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
                placeholder={jobId ? "Any additional information..." : "Write your request letter here..."}
              />
            </div>

            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-green-50 border border-green-100 text-green-700 p-6 rounded-[2rem] flex items-center gap-4"
                >
                  <CheckCircle className="w-6 h-6" />
                  <div className="font-bold">
                    {jobId ? 'Application submitted! Our team will contact you shortly.' : 'Request sent successfully!'}
                  </div>
                </motion.div>
              )}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-red-50 border border-red-100 text-red-700 p-6 rounded-[2rem] flex items-center gap-4"
                >
                  <AlertCircle className="w-6 h-6" />
                  <div className="font-bold">{error}</div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-6 px-8 rounded-[2rem] font-bold text-xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Send className="w-6 h-6" />
                  {jobId ? 'Submit Application' : 'Send Request'}
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;
