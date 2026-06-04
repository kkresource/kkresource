import React from 'react';
import { Link } from 'react-router-dom';
import { User, Briefcase, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

const Login: React.FC = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gray-50/50">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col items-center text-center space-y-6 hover:shadow-2xl transition-all group"
        >
          <div className="w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Briefcase className="w-10 h-10 text-blue-600" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Client Login</h2>
            <p className="text-gray-500">Post jobs and find the best resources for your projects.</p>
          </div>
          <Link
            to="/login/client"
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95"
          >
            Enter as Client
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col items-center text-center space-y-6 hover:shadow-2xl transition-all group"
        >
          <div className="w-20 h-20 bg-green-100 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <User className="w-10 h-10 text-green-600" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Job Seeker Login</h2>
            <p className="text-gray-500">Browse opportunities and apply for your next job.</p>
          </div>
          <Link
            to="/login/seeker"
            className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-700 transition-all shadow-lg shadow-green-200 active:scale-95"
          >
            Enter as Seeker
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="md:col-span-2 bg-gray-900 p-8 rounded-[2rem] shadow-xl flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-blue-400" />
            </div>
            <div className="text-left">
              <h3 className="text-xl font-bold text-white">Administrator Access</h3>
              <p className="text-gray-400 text-sm">Manage platform requests and users.</p>
            </div>
          </div>
          <Link
            to="/login/admin"
            className="bg-white text-gray-900 px-8 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all active:scale-95 whitespace-nowrap"
          >
            Admin Portal
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
