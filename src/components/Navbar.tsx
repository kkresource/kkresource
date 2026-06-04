import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { LogOut, User, Briefcase, FileText, Home, Info, Mail, LayoutDashboard } from 'lucide-react';

const Navbar: React.FC<{ user: any; role: string | null }> = ({ user, role }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-blue-200">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <span className="font-extrabold text-2xl text-gray-900 tracking-tight">KK Resource</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link 
              to="/" 
              className={`flex items-center gap-2 font-bold transition-all ${isActive('/') ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
            >
              <Home className="w-4 h-4" /> Home
            </Link>
            <Link 
              to="/about" 
              className={`flex items-center gap-2 font-bold transition-all ${isActive('/about') ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
            >
              <Info className="w-4 h-4" /> About
            </Link>
            <Link 
              to="/contact" 
              className={`flex items-center gap-2 font-bold transition-all ${isActive('/contact') ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
            >
              <Mail className="w-4 h-4" /> Contact
            </Link>
            <Link 
              to="/jobs" 
              className={`flex items-center gap-2 font-bold transition-all ${isActive('/jobs') ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
            >
              <Briefcase className="w-4 h-4" /> Jobs
            </Link>
            {role === 'admin' && (
              <Link 
                to="/dashboard" 
                className={`flex items-center gap-2 font-bold transition-all ${isActive('/dashboard') ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
              >
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </Link>
            )}
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-6">
                <div className="hidden lg:flex flex-col items-end">
                  <span className="text-sm font-bold text-gray-900">{user.displayName || user.email}</span>
                  <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest">{role || 'User'}</span>
                </div>
                <Link 
                  to="/profile" 
                  className={`p-2.5 rounded-xl transition-all ${isActive('/profile') ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-50 hover:text-blue-600'}`}
                  title="Profile"
                >
                  <User className="w-6 h-6" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                  title="Logout"
                >
                  <LogOut className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
