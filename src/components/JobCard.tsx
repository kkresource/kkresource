import React from 'react';
import { Briefcase, MapPin, IndianRupee, Clock, ChevronRight, Users } from 'lucide-react';
import { motion } from 'motion/react';

interface JobCardProps {
  job: {
    id: string;
    title: string;
    description: string;
    category: string;
    location: string;
    salary?: string;
    status: string;
    createdAt?: string;
    workersRequired?: number;
    jobType?: string;
  };
  onViewDetails?: (jobId: string) => void;
  isOwner?: boolean;
  onEdit?: (job: any) => void;
  onDelete?: (jobId: string) => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, onViewDetails, isOwner, onEdit, onDelete }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="bg-white rounded-[2.5rem] shadow-xl border border-gray-50 p-8 flex flex-col gap-6 hover:shadow-2xl transition-all group"
    >
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-extrabold uppercase tracking-widest rounded-full border border-blue-100">
              {job.category}
            </span>
            {job.jobType && (
              <span className="px-3 py-1 bg-gray-50 text-gray-500 text-[10px] font-extrabold uppercase tracking-widest rounded-full border border-gray-100">
                {job.jobType}
              </span>
            )}
          </div>
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight leading-tight group-hover:text-blue-600 transition-colors">
            {job.title}
          </h3>
        </div>
        <div className={`px-4 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest border ${
          job.status === 'open' 
            ? 'bg-green-50 text-green-600 border-green-100' 
            : 'bg-red-50 text-red-600 border-red-100'
        }`}>
          {job.status}
        </div>
      </div>

      <p className="text-gray-500 line-clamp-3 text-base leading-relaxed font-medium">
        {job.description}
      </p>

      <div className="flex flex-wrap gap-6 mt-auto pt-4 border-t border-gray-50">
        <div className="flex items-center gap-2 text-gray-400 text-sm font-bold">
          <MapPin className="w-4 h-4 text-blue-500" />
          {job.location}
        </div>
        {job.salary && (
          <div className="flex items-center gap-2 text-gray-400 text-sm font-bold">
            <IndianRupee className="w-4 h-4 text-green-500" />
            {job.salary}
          </div>
        )}
        {job.workersRequired && (
          <div className="flex items-center gap-2 text-gray-400 text-sm font-bold">
            <Users className="w-4 h-4 text-purple-500" />
            {job.workersRequired} Openings
          </div>
        )}
      </div>

      <div className="flex gap-4 pt-2">
        {!isOwner && onViewDetails && (
          <button
            onClick={() => onViewDetails(job.id)}
            className="flex-1 bg-gray-900 text-white py-4 px-6 rounded-2xl font-bold hover:bg-blue-600 transition-all flex items-center justify-center gap-2 group/btn shadow-xl shadow-gray-200 active:scale-95"
          >
            View Details
            <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
          </button>
        )}
        {isOwner && (
          <>
            <button
              onClick={() => onEdit && onEdit(job)}
              className="flex-1 border-2 border-gray-100 text-gray-700 py-4 px-6 rounded-2xl font-bold hover:bg-gray-50 hover:border-blue-100 hover:text-blue-600 transition-all active:scale-95"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete && onDelete(job.id)}
              className="flex-1 border-2 border-red-50 text-red-600 py-4 px-6 rounded-2xl font-bold hover:bg-red-50 hover:border-red-100 transition-all active:scale-95"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default JobCard;
