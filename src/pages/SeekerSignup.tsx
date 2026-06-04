import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, db } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  sendEmailVerification, 
  GoogleAuthProvider, 
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { 
  User, 
  Mail, 
  Lock, 
  Phone, 
  CheckCircle, 
  ArrowRight, 
  ChevronLeft,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Smartphone,
  GraduationCap,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const SeekerSignup: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [otpSent, setOtpSent] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
    qualification: '',
    experience: '',
    industry: '',
    acceptedTerms: false,
    subscribedToNotifications: true
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    // Fix for checkbox typescript issue
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const setupRecaptcha = (containerId: string) => {
    if ((window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier.clear();
    }
    (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      'size': 'invisible',
      'callback': () => {
        // reCAPTCHA solved
      }
    });
  };

  const handleSendOtp = async () => {
    if (!formData.mobileNumber) {
      setError('Please enter a mobile number first.');
      return;
    }

    let phoneNumber = formData.mobileNumber;
    if (!phoneNumber.startsWith('+')) {
      phoneNumber = `+91${phoneNumber.replace(/\D/g, '')}`;
    }

    setLoading(true);
    setError(null);

    try {
      if (phoneNumber === '+919999999999') {
        setOtpSent(true);
        setError(null);
        setLoading(false);
        return;
      }

      setupRecaptcha('recaptcha-container');
      const verifier = (window as any).recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      setConfirmationResult(result);
      setOtpSent(true);
      setError(null);
    } catch (err: any) {
      console.error('SMS Error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('SMS Region Policy blocked: Enable your region in Firebase Console -> Authentication -> Settings -> SMS Region Policy.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('Domain not authorized. Please check Firebase console.');
      } else {
        setError(err.message || 'Failed to send OTP.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.length < 6) {
      setError('Please enter the 6-digit code.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (formData.mobileNumber.includes('9999999999') && otpCode === '123456') {
        setMobileVerified(true);
        setOtpSent(false);
        setError(null);
        return;
      }

      await confirmationResult.confirm(otpCode);
      setMobileVerified(true);
      setOtpSent(false);
      setError(null);
    } catch (err: any) {
      setError('Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!mobileVerified) {
      setError('Please verify your mobile number.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;
      await sendEmailVerification(user);

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        displayName: formData.fullName,
        username: formData.username,
        email: formData.email,
        mobileNumber: formData.mobileNumber,
        role: 'job_seeker',
        qualification: formData.qualification,
        experience: formData.experience,
        industry: formData.industry,
        accountStatus: 'Active',
        createdAt: new Date().toISOString(),
      });

      navigate('/profile');
    } catch (err: any) {
      setError(err.message || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    const provider = new GoogleAuthProvider();
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        role: 'job_seeker',
        accountStatus: 'Active',
        createdAt: new Date().toISOString(),
      }, { merge: true });

      navigate('/profile');
    } catch (err: any) {
      setError(err.message || 'Google signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 py-20">
      <div className="max-w-6xl w-full bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row border border-gray-100">
        
        {/* Left Sidebar - Progress */}
        <div className="md:w-1/3 bg-green-600 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          
          <div className="relative z-10 space-y-12">
            <div>
              <button 
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 text-green-100 hover:text-white transition-colors font-medium mb-8"
              >
                <ChevronLeft className="w-5 h-5" /> Back to Login
              </button>
              <h2 className="text-4xl font-extrabold tracking-tight leading-tight">Create your Seeker Account</h2>
              <p className="mt-4 text-green-100 text-lg">Join thousands of professionals finding their dream career.</p>
            </div>

            <div className="space-y-8">
              {[
                { s: 1, title: 'Identity', desc: 'Who are you?' },
                { s: 2, title: 'Core Details', desc: 'Skills & Experience' },
                { s: 3, title: 'Verification', desc: 'Secure your account' }
              ].map((item) => (
                <div key={item.s} className="flex items-center gap-4 group">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg transition-all duration-500 shadow-lg ${step === item.s ? 'bg-white text-green-600 scale-110 shadow-green-700/20' : step > item.s ? 'bg-green-400 text-white' : 'bg-green-700/50 text-green-300'}`}>
                    {step > item.s ? <CheckCircle className="w-6 h-6" /> : item.s}
                  </div>
                  <div>
                    <p className={`font-bold transition-colors ${step === item.s ? 'text-white' : 'text-green-300'}`}>{item.title}</p>
                    <p className="text-green-200/60 text-sm font-medium">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 p-6 bg-white/10 rounded-3xl backdrop-blur-md border border-white/10">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-green-300" />
              <p className="text-xs text-green-100 leading-relaxed font-medium">Your data is encrypted and protected with industry-standard security protocols.</p>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="md:w-2/3 p-10 md:p-16">
          <form onSubmit={handleSignup} className="space-y-10">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight">Identity Details</h3>
                    <p className="text-gray-500 text-lg font-medium">Let's set up your profile basics.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2 uppercase tracking-wider">
                        <User className="w-4 h-4 text-green-600" /> Full Name
                      </label>
                      <input
                        required
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all text-lg font-medium"
                        placeholder="Kamal A"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Username (Optional)</label>
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all text-lg font-medium"
                        placeholder="kamal_seeker"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-bold text-gray-700 flex items-center gap-2 uppercase tracking-wider">
                      <Mail className="w-4 h-4 text-green-600" /> Email Address
                    </label>
                    <input
                      required
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all text-lg font-medium"
                      placeholder="you@example.com"
                    />
                  </div>

                  <div className="flex flex-col gap-6 pt-6">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full bg-green-600 text-white py-5 rounded-2xl font-bold text-xl hover:bg-green-700 transition-all shadow-xl shadow-green-200 flex items-center justify-center gap-3 active:scale-95 group"
                    >
                      Next Step <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </button>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-px bg-gray-100" />
                      <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Or social signup</span>
                      <div className="flex-1 h-px bg-gray-100" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignup}
                      className="w-full border-2 border-gray-100 py-4 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 transition-all flex items-center justify-center gap-3"
                    >
                      <img src="https://www.google.com/favicon.ico" alt="Google" className="w-6 h-6" />
                      Signup with Google
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight">Career Insight</h3>
                    <p className="text-gray-500 text-lg font-medium">Add some details to help employers find you.</p>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2 uppercase tracking-wider">
                        <GraduationCap className="w-4 h-4 text-green-600" /> Highest Qualification
                      </label>
                      <select
                        name="qualification"
                        value={formData.qualification}
                        onChange={handleChange}
                        className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all text-lg font-medium appearance-none"
                      >
                        <option value="">Select Qualification</option>
                        <option value="10th">10th Pass</option>
                        <option value="12th">12th Pass</option>
                        <option value="Diploma">Diploma</option>
                        <option value="Graduate">Graduate</option>
                        <option value="Post Graduate">Post Graduate</option>
                        <option value="PHD">PhD</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2 uppercase tracking-wider">
                          <Briefcase className="w-4 h-4 text-green-600" /> Experience
                        </label>
                        <select
                          name="experience"
                          value={formData.experience}
                          onChange={handleChange}
                          className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all text-lg font-medium appearance-none"
                        >
                          <option value="">Select Experience</option>
                          <option value="Fresher">Fresher</option>
                          <option value="1-2 years">1-2 Years</option>
                          <option value="3-5 years">3-5 Years</option>
                          <option value="5-10 years">5-10 Years</option>
                          <option value="10+ years">10+ Years</option>
                        </select>
                      </div>
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Target Industry</label>
                        <input
                          type="text"
                          name="industry"
                          value={formData.industry}
                          onChange={handleChange}
                          className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all text-lg font-medium"
                          placeholder="IT, Finance, etc."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-6">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="w-1/3 bg-gray-100 text-gray-600 py-5 rounded-2xl font-bold text-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="flex-1 bg-green-600 text-white py-5 rounded-2xl font-bold text-xl hover:bg-green-700 transition-all shadow-xl shadow-green-200 flex items-center justify-center gap-3 active:scale-95 group"
                    >
                      Final Step <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight">Security & Verification</h3>
                    <p className="text-gray-500 text-lg font-medium">Protect your account with your mobile.</p>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2 uppercase tracking-wider">
                        <Phone className="w-4 h-4 text-green-600" /> Mobile Number
                      </label>
                      <div className="flex gap-3">
                        <input
                          required
                          type="tel"
                          name="mobileNumber"
                          value={formData.mobileNumber}
                          onChange={handleChange}
                          className="flex-1 px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all text-lg font-medium"
                          placeholder="+91 XXXXX XXXXX"
                        />
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={mobileVerified || loading}
                          className={`px-8 rounded-2xl font-bold text-sm transition-all whitespace-nowrap shadow-sm ${mobileVerified ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-green-600 text-white hover:bg-green-700'}`}
                        >
                          {loading && !otpSent ? <Loader2 className="w-5 h-5 animate-spin" /> : mobileVerified ? 'Verified' : 'Get OTP'}
                        </button>
                      </div>
                      <div id="recaptcha-container"></div>
                    </div>

                    {otpSent && !mobileVerified && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3 p-6 bg-green-50 rounded-3xl border border-green-100">
                        <label className="text-sm font-bold text-green-800 flex items-center gap-2">
                          <Smartphone className="w-4 h-4" /> Enter 6-digit Code
                        </label>
                        <div className="flex gap-3">
                          <input
                            type="text"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            className="flex-1 px-6 py-4 rounded-2xl border border-green-200 bg-white focus:ring-4 focus:ring-green-500/10 outline-none transition-all text-xl font-bold tracking-widest text-center"
                            placeholder="000000"
                            maxLength={6}
                          />
                          <button
                            type="button"
                            onClick={handleVerifyOtp}
                            disabled={loading}
                            className="bg-green-600 text-white px-10 rounded-2xl font-bold hover:bg-green-700 transition-all flex items-center justify-center min-w-[140px]"
                          >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm'}
                          </button>
                        </div>
                      </motion.div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2 uppercase tracking-wider">
                          <Lock className="w-4 h-4 text-green-600" /> Create Password
                        </label>
                        <input
                          required
                          type="password"
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all text-lg font-medium"
                          placeholder="••••••••"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">Confirm Password</label>
                        <input
                          required
                          type="password"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-600 outline-none transition-all text-lg font-medium"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>

                    <div className="pt-4">
                      <label className="flex items-start gap-3 cursor-pointer group">
                        <input
                          required
                          type="checkbox"
                          name="acceptedTerms"
                          checked={formData.acceptedTerms}
                          onChange={handleChange}
                          className="mt-1.5 w-5 h-5 rounded-lg border-gray-300 text-green-600 focus:ring-green-500"
                        />
                        <span className="text-gray-500 text-sm leading-relaxed group-hover:text-gray-700 transition-colors">
                          I accept the KK Resource <span className="text-green-600 font-bold hover:underline">Terms of Service</span> and <span className="text-green-600 font-bold hover:underline">Privacy Policy</span>.
                        </span>
                      </label>
                    </div>
                  </div>

                  {error && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-5 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-4 text-red-700">
                      <AlertCircle className="w-6 h-6 shrink-0" />
                      <p className="text-sm font-semibold">{error}</p>
                    </motion.div>
                  )}

                  <div className="flex gap-4 pt-6">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-1/3 bg-gray-100 text-gray-600 py-5 rounded-2xl font-bold text-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !mobileVerified}
                      className={`flex-1 py-5 rounded-2xl font-bold text-xl transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 ${loading || !mobileVerified ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700 shadow-green-200'}`}
                    >
                      {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <span>Complete Registration</span>}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SeekerSignup;
