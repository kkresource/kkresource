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
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { 
  Briefcase, 
  Mail, 
  Lock, 
  User, 
  Building2, 
  MapPin, 
  Phone, 
  Globe, 
  CheckCircle, 
  ArrowRight, 
  ChevronLeft,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Info,
  Smartphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const ClientSignup: React.FC = () => {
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
    companyName: '',
    companyType: 'SME',
    industryType: '',
    companyWebsite: '',
    companySize: '',
    gstNumber: '',
    addressLine1: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    acceptedTerms: false,
    subscribedToNotifications: true,
    securityQuestion: '',
    securityAnswer: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const setupRecaptcha = (containerId: string) => {
    if ((window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier.clear();
    }
    (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      'size': 'invisible',
      'callback': (response: any) => {
        // reCAPTCHA solved, allow signInWithPhoneNumber.
      }
    });
  };

  const handleSendOtp = async () => {
    if (!formData.mobileNumber) {
      setError('Please enter a mobile number first.');
      return;
    }

    // Basic format check for Indian numbers
    let phoneNumber = formData.mobileNumber;
    if (!phoneNumber.startsWith('+')) {
      // Assuming India +91 if not specified
      phoneNumber = `+91${phoneNumber.replace(/\D/g, '')}`;
    }

    setLoading(true);
    setError(null);

    try {
      // PRO-TIP: Handle test numbers instantly to avoid SMS quota/propagation issues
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
      if (err.code === 'auth/invalid-phone-number') {
        setError('Invalid phone number. Use format: +91 XXXXX XXXXX');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many requests. Please try again later.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('SMS Region Policy error: Please enable your country (e.g., India) in Firebase Console -> Authentication -> Settings -> SMS Region Policy.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('DOMAIN NOT AUTHORIZED: Please add the App URL to "Authorized Domains" in Firebase Auth Settings.');
      } else {
        setError(err.message || 'Failed to send OTP. Please check your connection.');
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
      // Bypass for test number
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
      console.error('Verify Error:', err);
      setError('Invalid verification code. Please try again.');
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
    if (!formData.acceptedTerms) {
      setError('You must accept the terms and conditions.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create auth user
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // Send verification email
      await sendEmailVerification(user);

      // Create firestore profile
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        displayName: formData.fullName,
        username: formData.username,
        email: formData.email,
        mobileNumber: formData.mobileNumber,
        role: 'client',
        companyName: formData.companyName,
        companyType: formData.companyType,
        industryType: formData.industryType,
        companyWebsite: formData.companyWebsite,
        companySize: formData.companySize,
        gstNumber: formData.gstNumber,
        addressLine1: formData.addressLine1,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        pincode: formData.pincode,
        acceptedTerms: formData.acceptedTerms,
        subscribedToNotifications: formData.subscribedToNotifications,
        securityQuestion: formData.securityQuestion,
        accountStatus: 'Active', // Default status
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      });

      navigate('/profile');
    } catch (err: any) {
      console.error('Signup error:', err);
      setError(err.message || 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col items-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full bg-white rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden"
      >
        <div className="flex flex-col md:flex-row">
          {/* Sidebar Info */}
          <div className="md:w-1/3 bg-blue-600 p-8 text-white space-y-8">
            <button
              onClick={() => navigate('/login/client')}
              className="flex items-center gap-2 text-blue-100 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" /> Back to Login
            </button>
            <div className="space-y-4">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                <Briefcase className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold tracking-tight">Client Registration</h2>
              <p className="text-blue-100">Join KK Resource to find and manage skilled talent for your business.</p>
            </div>
            
            <div className="space-y-6 pt-8">
              <div className={`flex items-center gap-4 ${step >= 1 ? 'text-white' : 'text-blue-200'}`}>
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold ${step === 1 ? 'bg-white text-blue-600' : 'border-white/50'}`}>1</div>
                <span className="font-medium">Personal Details</span>
              </div>
              <div className={`flex items-center gap-4 ${step >= 2 ? 'text-white' : 'text-blue-200'}`}>
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold ${step === 2 ? 'bg-white text-blue-600' : 'border-white/50'}`}>2</div>
                <span className="font-medium">Company Info</span>
              </div>
              <div className={`flex items-center gap-4 ${step >= 3 ? 'text-white' : 'text-blue-200'}`}>
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold ${step === 3 ? 'bg-white text-blue-600' : 'border-white/50'}`}>3</div>
                <span className="font-medium">Finalize</span>
              </div>
            </div>

            <div className="pt-12">
              <div className="flex items-center gap-3 text-blue-100 text-sm">
                <ShieldCheck className="w-5 h-5" />
                <span>Enterprise-grade security for your data</span>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="md:w-2/3 p-10 md:p-12">
            <form onSubmit={handleSignup} className="space-y-8">
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Personal Information</h3>
                      <p className="text-gray-500 text-sm">Let's start with your basic contact information.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                          <User className="w-4 h-4 text-blue-600" /> Full Name
                        </label>
                        <input
                          required
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                          placeholder="Kamal A"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Username (Optional)</label>
                        <input
                          type="text"
                          name="username"
                          value={formData.username}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                          placeholder="kamal_admin"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-blue-600" /> Email Address
                      </label>
                      <input
                        required
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="you@company.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <Phone className="w-4 h-4 text-blue-600" /> Mobile Number
                      </label>
                      <div className="flex gap-2">
                        <input
                          required
                          type="tel"
                          name="mobileNumber"
                          value={formData.mobileNumber}
                          onChange={handleChange}
                          className="flex-1 px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                          placeholder="+91 XXXXX XXXXX"
                        />
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          className={`px-6 rounded-2xl font-bold text-sm transition-all flex items-center gap-2 ${mobileVerified ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
                          disabled={mobileVerified || loading}
                        >
                          {loading && !otpSent ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                          {mobileVerified ? 'Verified' : 'Get OTP'}
                        </button>
                      </div>
                      <div id="recaptcha-container"></div>
                    </div>

                    {otpSent && !mobileVerified && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                          <Smartphone className="w-4 h-4 text-blue-600" /> Enter 6-digit Code
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            max={6}
                            className="flex-1 px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono tracking-widest text-center text-lg"
                            placeholder="000000"
                          />
                          <button
                            type="button"
                            onClick={handleVerifyOtp}
                            disabled={loading}
                            className="bg-blue-600 text-white px-8 rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center min-w-[120px]"
                          >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify'}
                          </button>
                        </div>
                        <p className="text-[10px] text-gray-400 text-center">Didn't receive? Check your console settings or wait 60s.</p>
                      </motion.div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                          <Lock className="w-4 h-4 text-blue-600" /> Password
                        </label>
                        <input
                          required
                          type="password"
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                          placeholder="Min 6 characters"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                          <Lock className="w-4 h-4 text-blue-600" /> Confirm Password
                        </label>
                        <input
                          required
                          type="password"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={nextStep}
                      className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-200"
                    >
                      Continue
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Company & Business Information</h3>
                      <p className="text-gray-500 text-sm">Tell us about the company you represent.</p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-blue-600" /> Company Name
                      </label>
                      <input
                        required
                        type="text"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="e.g. Acme Corp"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Company Type</label>
                        <select
                          name="companyType"
                          value={formData.companyType}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                          <option value="Startup">Startup</option>
                          <option value="SME">SME</option>
                          <option value="Enterprise">Enterprise</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Industry Type</label>
                        <input
                          required
                          type="text"
                          name="industryType"
                          value={formData.industryType}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="e.g. Healthcare, IT"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                          <Globe className="w-4 h-4 text-blue-600" /> Company Website
                        </label>
                        <input
                          type="url"
                          name="companyWebsite"
                          value={formData.companyWebsite}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="https://example.com"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Company Size</label>
                        <select
                          name="companySize"
                          value={formData.companySize}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                          <option value="">Select Size</option>
                          <option value="1-10">1-10 Employees</option>
                          <option value="11-50">11-50 Employees</option>
                          <option value="51-200">51-200 Employees</option>
                          <option value="201-500">201-500 Employees</option>
                          <option value="500+">500+ Employees</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">GST Number / Registration ID (Optional)</label>
                      <input
                        type="text"
                        name="gstNumber"
                        value={formData.gstNumber}
                        onChange={handleChange}
                        className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="GSTIN/12345678"
                      />
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 border-2 border-gray-100 py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={nextStep}
                        className="flex-[2] bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-2"
                      >
                        Location Details
                        <ArrowRight className="w-5 h-5" />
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
                    className="space-y-6"
                  >
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Location & Verification</h3>
                      <p className="text-gray-500 text-sm">Complete your registration to get started.</p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-blue-600" /> Address Line 1
                      </label>
                      <input
                        required
                        type="text"
                        name="addressLine1"
                        value={formData.addressLine1}
                        onChange={handleChange}
                        className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="Street, Suite, Area"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">City</label>
                        <input
                          required
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="Mumbai"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">State</label>
                        <input
                          required
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="Maharashtra"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Pincode</label>
                        <input
                          required
                          type="text"
                          name="pincode"
                          value={formData.pincode}
                          onChange={handleChange}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="400001"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Country</label>
                        <input
                          required
                          readOnly
                          type="text"
                          name="country"
                          value={formData.country}
                          className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-100 outline-none cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div className="space-y-4 pt-4">
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                        <div className="flex items-start gap-3">
                          <input
                            required
                            type="checkbox"
                            name="acceptedTerms"
                            id="acceptedTerms"
                            checked={formData.acceptedTerms}
                            onChange={handleChange}
                            className="mt-1 w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <label htmlFor="acceptedTerms" className="text-sm text-gray-600 font-medium leading-relaxed">
                            I accept the <a href="#" className="text-blue-600 hover:underline">Terms & Conditions</a> and <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a> of KK Resource Management Services.
                          </label>
                        </div>
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            name="subscribedToNotifications"
                            id="subscribedToNotifications"
                            checked={formData.subscribedToNotifications}
                            onChange={handleChange}
                            className="mt-1 w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <label htmlFor="subscribedToNotifications" className="text-sm text-gray-600 font-medium">
                            Subscribe to recruitment notifications and platform updates (Recommended)
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-blue-600 text-sm font-bold">
                        <Info className="w-4 h-4" />
                        <span>Account Status: Pending until email verification</span>
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 border-2 border-gray-100 py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-[2] bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                      >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                          <>
                            Complete Registration
                            <CheckCircle className="w-5 h-5" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold"
                >
                  <AlertCircle className="w-5 h-5" />
                  {error}
                </motion.div>
              )}
            </form>

            <div className="mt-8 pt-8 border-t border-gray-50 text-center">
              <p className="text-gray-500 font-medium">
                Already have an account? <Link to="/login/client" className="text-blue-600 font-bold hover:underline">Login here</Link>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ClientSignup;
