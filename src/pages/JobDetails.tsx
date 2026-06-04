import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Briefcase, MapPin, IndianRupee, Users, Clock, Calendar, ArrowLeft, Send, ShieldCheck, Info } from 'lucide-react';
import { motion } from 'motion/react';

const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJob = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'jobs', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setJob({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (error) {
        console.error('Error fetching job:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleApply = () => {
    if (!job) return;
    // Redirect to contact page with job info
    navigate(`/contact?jobId=${job.id}&jobTitle=${encodeURIComponent(job.title)}`);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Job not found</h2>
        <button onClick={() => navigate('/jobs')} className="mt-4 text-blue-600 font-bold hover:underline">
          Back to Jobs
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <button
        onClick={() => navigate('/jobs')}
        className="flex items-center gap-2 text-gray-500 font-bold hover:text-blue-600 transition-colors group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        Back to Listings
      </button>

      <div className="bg-white rounded-[3rem] shadow-2xl border border-gray-50 overflow-hidden">
        <div className="bg-gray-900 p-12 text-white space-y-6">
          <div className="flex flex-wrap gap-3">
            <span className="px-4 py-1.5 bg-blue-600 text-[10px] font-extrabold uppercase tracking-widest rounded-full">
              {job.category}
            </span>
            <span className="px-4 py-1.5 bg-white/10 text-[10px] font-extrabold uppercase tracking-widest rounded-full backdrop-blur-sm">
              {job.jobType}
            </span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            {job.title}
          </h1>
          <div className="flex flex-wrap gap-8 pt-4">
            <div className="flex items-center gap-3 text-gray-300 font-bold">
              <MapPin className="w-6 h-6 text-blue-400" />
              {job.location}
            </div>
            {job.salary && (
              <div className="flex items-center gap-3 text-gray-300 font-bold">
                <IndianRupee className="w-6 h-6 text-green-400" />
                {job.salary}
              </div>
            )}
          </div>
        </div>

        <div className="p-12 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 p-6 rounded-3xl space-y-2">
              <div className="flex items-center gap-2 text-blue-600">
                <Users className="w-5 h-5" />
                <span className="text-xs font-extrabold uppercase tracking-widest">Openings</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{job.workersRequired} Workers</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-3xl space-y-2">
              <div className="flex items-center gap-2 text-green-600">
                <Clock className="w-5 h-5" />
                <span className="text-xs font-extrabold uppercase tracking-widest">Job Type</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{job.jobType}</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-3xl space-y-2">
              <div className="flex items-center gap-2 text-purple-600">
                <Calendar className="w-5 h-5" />
                <span className="text-xs font-extrabold uppercase tracking-widest">Duration</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{job.duration || 'Permanent'}</p>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
              <Info className="w-6 h-6 text-blue-600" />
              Job Description
            </h2>
            <div className="text-gray-600 text-lg leading-relaxed whitespace-pre-wrap">
              {job.description}
            </div>
          </div>

          <div className="bg-blue-50 p-8 rounded-[2rem] border border-blue-100 space-y-4">
            <div className="flex items-center gap-3 text-blue-700">
              <ShieldCheck className="w-6 h-6" />
              <h3 className="font-bold text-lg">Mediator-Based Hiring</h3>
            </div>
            <p className="text-blue-600 font-medium">
              To protect your privacy and ensure fair hiring, all applications are handled by our KK Resource administration team. We will review your profile and connect you with the client if you're a good match.
            </p>
          </div>

          <div className="pt-8">
            <button
              onClick={handleApply}
              className="w-full bg-blue-600 text-white py-6 px-8 rounded-[2rem] font-bold text-xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 flex items-center justify-center gap-4 active:scale-95"
            >
              <Send className="w-6 h-6" />
              Apply for this Job
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
