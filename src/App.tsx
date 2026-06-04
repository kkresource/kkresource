/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import Profile from './pages/Profile';
import Applications from './pages/Applications';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import ClientLogin from './pages/ClientLogin';
import SeekerLogin from './pages/SeekerLogin';
import ClientSignup from './pages/ClientSignup';
import SeekerSignup from './pages/SeekerSignup';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const docRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setRole(docSnap.data().role);
          } else {
            setRole(null);
          }
        } catch (error) {
          console.error('Error fetching user role:', error);
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 space-y-4">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-gray-500 font-medium tracking-tight">Initializing KK Resource...</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-900">
          <Navbar user={user} role={role} />
          <main className="pt-8">
            <Routes>
              <Route path="/" element={<Home role={role} />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact user={user} role={role} />} />
              <Route path="/jobs" element={<Jobs user={user} role={role} />} />
              <Route path="/jobs/:id" element={<JobDetails />} />
              <Route path="/profile" element={<Profile user={user} role={role} setRole={setRole} />} />
              <Route path="/applications" element={<Applications user={user} role={role} />} />
              <Route path="/login" element={<Login />} />
              <Route path="/login/client" element={<ClientLogin />} />
              <Route path="/signup/client" element={<ClientSignup />} />
              <Route path="/login/seeker" element={<SeekerLogin />} />
              <Route path="/signup/seeker" element={<SeekerSignup />} />
              <Route path="/login/admin" element={<AdminLogin />} />
              <Route path="/dashboard" element={<AdminDashboard user={user} role={role} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="bg-gray-50 border-t border-gray-100 py-12 mt-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
              <div className="flex items-center justify-center gap-2">
                <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">KK</span>
                </div>
                <span className="font-bold text-gray-900">KK Resource Management Services</span>
              </div>
              <p className="text-gray-500 text-sm">
                © {new Date().getFullYear()} KK Resource Management Services. All rights reserved.
              </p>
            </div>
          </footer>
        </div>
      </Router>
    </ErrorBoundary>
  );
};

export default App;

