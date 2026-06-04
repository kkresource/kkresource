import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, db } from '../firebase';
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Briefcase, ShieldCheck, Mail, Lock, LogIn, ChevronLeft, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

const ClientLogin: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/profile');
    } catch (err: any) {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user profile exists
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        // Create initial profile with client role
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          role: 'client',
          createdAt: new Date().toISOString(),
        });
      } else {
        // If user exists but role is different, update it or handle it
        // For this demo, we'll assume they can switch or stay
        if (docSnap.data().role !== 'client') {
          await setDoc(doc(db, 'users', user.uid), { ...docSnap.data(), role: 'client' }, { merge: true });
        }
      }
      navigate('/profile');
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gray-50/50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 flex flex-col items-center text-center space-y-8"
      >
        <button
          onClick={() => navigate('/login')}
          className="self-start flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors font-medium"
        >
          <ChevronLeft className="w-5 h-5" /> Back
        </button>

        <div className="w-24 h-24 bg-blue-600 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-blue-200">
          <Briefcase className="w-12 h-12 text-white" />
        </div>

        <div className="space-y-2">
          <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">Client Login</h2>
          <p className="text-gray-500 text-lg">Access your hiring dashboard and manage your job listings.</p>
        </div>

        <div className="w-full space-y-6">
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Email Address"
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Password"
                />
              </div>
            </div>
            {error && (
              <div className="text-red-500 text-sm font-bold flex items-center justify-center gap-2 bg-red-50 p-3 rounded-xl border border-red-100">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Sign In'}
            </button>
          </form>

          <div className="flex items-center gap-4 py-2">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-gray-400 text-sm font-bold uppercase tracking-widest text-[10px]">OR</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full bg-white text-gray-700 border-2 border-gray-100 py-4 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-3 shadow-sm active:scale-95"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-6 h-6" />
            Sign in with Google
          </button>
          
          <div className="pt-4 border-t border-gray-50">
            <p className="text-gray-500 font-medium">
              New client? <Link to="/signup/client" className="text-blue-600 font-bold hover:underline">Create an account</Link>
            </p>
          </div>

          <div className="flex items-center gap-3 text-gray-400 text-sm font-medium justify-center pt-2">
            <ShieldCheck className="w-5 h-5" />
            Your data is protected by Firebase
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ClientLogin;
