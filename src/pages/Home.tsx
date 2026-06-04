import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Shield, Wrench, Users, ChevronRight, Star, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

const Home: React.FC<{ role: string | null }> = ({ role }) => {
  const features = [
    {
      icon: <Shield className="w-6 h-6 text-blue-600" />,
      title: "Security Services",
      description: "Find professional security personnel for events, properties, and personal safety."
    },
    {
      icon: <Wrench className="w-6 h-6 text-green-600" />,
      title: "Maintenance",
      description: "Skilled technicians for plumbing, electrical, and general facility maintenance."
    },
    {
      icon: <Users className="w-6 h-6 text-purple-600" />,
      title: "General Labor",
      description: "Reliable labor for construction, moving, and various manual tasks."
    }
  ];

  const stats = [
    { label: "Active Jobs", value: "500+" },
    { label: "Verified Workers", value: "2,000+" },
    { label: "Happy Clients", value: "1,200+" },
    { label: "Success Rate", value: "98%" }
  ];

  return (
    <div className="space-y-24 pb-24">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-32 lg:pb-40">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-white -z-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-bold tracking-wide uppercase">
                <Star className="w-4 h-4 fill-current" /> Trusted by 1000+ Businesses
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 tracking-tight leading-[1.1]">
                Connecting Talent with <span className="text-blue-600">Opportunity</span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed max-w-xl">
                The most reliable platform for local resource management. Find skilled labor, security, and maintenance services in minutes.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link
                  to="/jobs"
                  className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 flex items-center justify-center gap-2 group active:scale-95"
                >
                  Browse Jobs
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                {role === 'client' && (
                  <Link
                    to="/jobs?openForm=true"
                    className="bg-white text-gray-900 border-2 border-gray-100 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-50 transition-all flex items-center justify-center active:scale-95"
                  >
                    Post a Job
                  </Link>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
                <img
                  src="https://picsum.photos/seed/work/800/600"
                  alt="Workforce"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-8 -left-8 bg-white p-6 rounded-2xl shadow-xl border border-gray-100 z-20 hidden sm:block">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">Verified</div>
                    <div className="text-sm text-gray-500">All workers background checked</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 bg-white p-12 rounded-3xl shadow-xl border border-gray-50">
          {stats.map((stat, idx) => (
            <div key={idx} className="text-center space-y-2">
              <div className="text-4xl font-extrabold text-blue-600 tracking-tight">{stat.value}</div>
              <div className="text-gray-500 font-medium uppercase tracking-widest text-xs">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 tracking-tight">Our Core Services</h2>
          <p className="text-gray-600 text-lg">We specialize in providing high-quality resources across multiple sectors.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -8 }}
              className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100 space-y-6 hover:shadow-xl transition-all"
            >
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center">
                {feature.icon}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-blue-600 rounded-[3rem] p-12 lg:p-24 text-center space-y-10 relative overflow-hidden shadow-2xl shadow-blue-200">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
          
          <div className="relative z-10 space-y-6 max-w-3xl mx-auto">
            <h2 className="text-4xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
              Ready to find your next great opportunity?
            </h2>
            <p className="text-blue-100 text-xl">
              Join thousands of workers and businesses already using KK Resource Management Services.
            </p>
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/profile"
              className="bg-white text-blue-600 px-10 py-5 rounded-2xl font-bold text-xl hover:bg-blue-50 transition-all shadow-xl active:scale-95"
            >
              Get Started Now
            </Link>
            <Link
              to="/jobs"
              className="bg-blue-700 text-white px-10 py-5 rounded-2xl font-bold text-xl hover:bg-blue-800 transition-all active:scale-95"
            >
              View All Jobs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
