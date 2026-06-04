import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import ProfileForm from '../components/ProfileForm';
import { User, Briefcase, MapPin, Mail, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

const Profile: React.FC<{ user: any; role: string | null; setRole: (role: string) => void }> = ({ user, role, setRole }) => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data());
          setRole(docSnap.data().role);
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError('Failed to load profile.');
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user, setRole]);

  const handleUpdateProfile = async (data: any) => {
    if (!user) return;
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const profileData = {
        ...data,
        uid: user.uid,
        email: user.email,
        createdAt: profile?.createdAt || new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', user.uid), profileData);
      setProfile(profileData);
      setRole(profileData.role);
      setSuccess(true);
      
      // Redirect to home after a short delay
      setTimeout(() => {
        setSuccess(false);
        navigate('/');
      }, 1500);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-8">
        <div className="w-24 h-24 bg-blue-100 rounded-[2rem] flex items-center justify-center mx-auto">
          <User className="w-12 h-12 text-blue-600" />
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Sign in to view profile</h1>
          <p className="text-gray-500 text-lg max-w-md mx-auto">You need to be logged in to manage your profile and applications.</p>
        </div>
        <button
          onClick={() => {
            const provider = new (window as any).firebase.auth.GoogleAuthProvider();
            (window as any).firebase.auth().signInWithPopup(provider);
          }}
          className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-48 space-y-4">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-gray-500 font-medium">Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Your Profile</h1>
          <p className="text-gray-500 text-lg">Manage your personal information and preferences.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1 space-y-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 space-y-8"
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-32 h-32 bg-blue-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-blue-200">
                <User className="w-16 h-16 text-white" />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{profile?.displayName || user.displayName}</h2>
                <div className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  {profile?.role || 'New User'}
                </div>
              </div>
            </div>

            <div className="space-y-6 pt-6 border-t border-gray-100">
              <div className="flex items-center gap-4 text-gray-600">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email</span>
                  <span className="font-medium truncate max-w-[200px]">{user.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-gray-600">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Location</span>
                  <span className="font-medium">{profile?.location || 'Not specified'}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl flex items-center gap-3 shadow-sm"
            >
              <CheckCircle className="w-5 h-5" />
              Profile updated successfully!
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex items-center gap-3 shadow-sm"
            >
              <AlertCircle className="w-5 h-5" />
              {error}
            </motion.div>
          )}
        </div>

        <div className="lg:col-span-2">
          <ProfileForm
            initialData={profile}
            onSubmit={handleUpdateProfile}
            isLoading={saving}
          />
        </div>
      </div>
    </div>
  );
};

export default Profile;
