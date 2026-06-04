import React from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ShieldCheck, Mail, LogIn, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user profile exists
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        // Create initial profile with admin role if it's the specific email
        const isAdminEmail = user.email === "bhaskarclgeprojects@gmail.com";
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          role: isAdminEmail ? 'admin' : 'job_seeker',
          createdAt: new Date().toISOString(),
        });
      } else {
        // If user exists and is the admin email, ensure they have admin role
        if (user.email === "bhaskarclgeprojects@gmail.com" && docSnap.data().role !== 'admin') {
          await setDoc(doc(db, 'users', user.uid), { ...docSnap.data(), role: 'admin' }, { merge: true });
        }
      }
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gray-900/50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-gray-900 p-10 rounded-[2.5rem] shadow-2xl border border-white/10 flex flex-col items-center text-center space-y-8"
      >
        <button
          onClick={() => navigate('/login')}
          className="self-start flex items-center gap-2 text-gray-400 hover:text-white transition-colors font-medium"
        >
          <ChevronLeft className="w-5 h-5" /> Back
        </button>

        <div className="w-24 h-24 bg-white/10 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-blue-500/20">
          <ShieldCheck className="w-12 h-12 text-blue-400" />
        </div>

        <div className="space-y-2">
          <h2 className="text-4xl font-extrabold text-white tracking-tight">Admin Portal</h2>
          <p className="text-gray-400 text-lg">Secure access for platform administrators only.</p>
        </div>

        <div className="w-full space-y-4">
          <button
            onClick={handleGoogleLogin}
            className="w-full bg-white text-gray-900 py-4 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all flex items-center justify-center gap-3 shadow-sm active:scale-95"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-6 h-6" />
            Admin Sign In
          </button>
          
          <div className="flex items-center gap-4 py-2">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-gray-500 text-sm font-bold uppercase tracking-widest">Encrypted</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <div className="flex items-center gap-3 text-gray-500 text-sm font-medium justify-center">
            <ShieldCheck className="w-5 h-5" />
            Authorized Personnel Only
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
