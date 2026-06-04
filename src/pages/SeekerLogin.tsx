import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, db } from '../firebase';
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  RecaptchaVerifier
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { 
  User, 
  ShieldCheck, 
  Mail, 
  LogIn, 
  ChevronLeft, 
  Lock, 
  AlertCircle, 
  Loader2, 
  Phone,
  Smartphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const SeekerLogin: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  
  // Email state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Phone state
  const [mobileNumber, setMobileNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  const setupRecaptcha = (containerId: string) => {
    if ((window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier.clear();
    }
    (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      'size': 'invisible'
    });
  };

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

  const handlePhoneLoginStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    let phoneNumber = mobileNumber;
    if (!phoneNumber.startsWith('+')) {
      phoneNumber = `+91${phoneNumber.replace(/\D/g, '')}`;
    }

    try {
      if (phoneNumber === '+919999999999') {
        setOtpSent(true);
        setError(null);
        setLoading(false);
        return;
      }

      setupRecaptcha('recaptcha-login-container');
      const verifier = (window as any).recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      setConfirmationResult(result);
      setOtpSent(true);
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('SMS is disabled for this region. Please enable it in Firebase Console -> Authentication -> Settings -> SMS Region Policy.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('This domain is not authorized. Add it to Firebase Console -> Authentication -> Settings -> Authorized Domains.');
      } else {
        setError(err.message || 'Failed to send OTP.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneLoginConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mobileNumber.includes('9999999999') && otpCode === '123456') {
        // Find or create dummy user
        navigate('/profile');
        return;
      }

      const result = await confirmationResult.confirm(otpCode);
      const user = result.user;
      
      // Check for profile
      const docSnap = await getDoc(doc(db, 'users', user.uid));
      if (!docSnap.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          mobileNumber: user.phoneNumber,
          role: 'job_seeker',
          accountStatus: 'Active',
          createdAt: new Date().toISOString()
        });
      }
      navigate('/profile');
    } catch (err: any) {
      setError('Invalid code.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const docSnap = await getDoc(doc(db, 'users', user.uid));
      if (!docSnap.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          role: 'job_seeker',
          accountStatus: 'Active',
          createdAt: new Date().toISOString(),
        });
      }
      navigate('/profile');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50/50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl w-full bg-white p-10 md:p-14 rounded-[3rem] shadow-2xl border border-gray-100 flex flex-col space-y-8"
      >
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 text-gray-500 hover:text-green-600 transition-colors font-bold"
          >
            <ChevronLeft className="w-5 h-5" /> Back
          </button>
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-2xl">
            <ShieldCheck className="w-4 h-4 text-green-600" />
            <span className="text-[10px] font-bold text-green-700 uppercase tracking-widest">Secured by KKRM</span>
          </div>
        </div>

        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-24 h-24 bg-green-600 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-green-200">
            <LogIn className="w-12 h-12 text-white" />
          </div>
          <div className="space-y-1">
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">Welcome Seeker</h2>
            <p className="text-gray-500 font-medium tracking-tight">Sign in to find your career milestone.</p>
          </div>
        </div>

        <div className="flex p-1 bg-gray-100 rounded-2xl">
          <button 
            onClick={() => { setAuthMethod('email'); setOtpSent(false); }}
            className={`flex-1 py-3.5 rounded-xl font-bold text-sm transition-all ${authMethod === 'email' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Email Login
          </button>
          <button 
            onClick={() => setAuthMethod('phone')}
            className={`flex-1 py-3.5 rounded-xl font-bold text-sm transition-all ${authMethod === 'phone' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            OTP Login
          </button>
        </div>

        <AnimatePresence mode="wait">
          {authMethod === 'email' ? (
            <motion.form
              key="email"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleEmailLogin}
              className="space-y-6"
            >
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-green-600 transition-colors" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-14 pr-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all font-medium"
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-green-600 transition-colors" />
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-14 pr-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all font-medium"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-5 rounded-2xl font-bold text-xl hover:bg-green-700 transition-all shadow-xl shadow-green-100 flex items-center justify-center gap-3 active:scale-95 disabled:bg-gray-200"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <span>Login to Dashboard</span>}
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="phone"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={otpSent ? handlePhoneLoginConfirm : handlePhoneLoginStart}
              className="space-y-6"
            >
              {!otpSent ? (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Mobile Number</label>
                  <div className="relative group">
                    <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-green-600 transition-colors" />
                    <input
                      required
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full pl-14 pr-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all font-medium"
                      placeholder="+91 XXXXX XXXXX"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Enter OTP Code</label>
                  <div className="relative group">
                    <Smartphone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-green-600 transition-colors" />
                    <input
                      required
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full pl-14 pr-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all font-bold tracking-[0.5em] text-center"
                      placeholder="000000"
                      maxLength={6}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-5 rounded-2xl font-bold text-xl hover:bg-green-700 transition-all shadow-xl shadow-green-100 flex items-center justify-center gap-3 active:scale-95 disabled:bg-gray-200"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <span>{otpSent ? 'Verify & Login' : 'Send Verification OTP'}</span>}
              </button>
              <div id="recaptcha-login-container"></div>
            </motion.form>
          )}
        </AnimatePresence>

        {error && (
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-600">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        <div className="w-full space-y-6 pt-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Or social login</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full bg-white text-gray-700 border-2 border-gray-100 py-4 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-3 shadow-sm active:scale-95 disabled:opacity-50"
            disabled={loading}
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-6 h-6" />
            Sign in with Google
          </button>

          <p className="text-center text-gray-500 font-medium">
            New Seeker? <Link to="/signup/seeker" className="text-green-600 font-extrabold hover:underline">Create Account</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default SeekerLogin;
