import React from 'react';
import { Shield, Users, Target, CheckCircle, Award, Globe } from 'lucide-react';
import { motion } from 'motion/react';

const About: React.FC = () => {
  const values = [
    {
      icon: <Shield className="w-8 h-8 text-blue-600" />,
      title: "Reliability",
      description: "We ensure every resource is vetted and every job is handled with utmost professionalism."
    },
    {
      icon: <Users className="w-8 h-8 text-green-600" />,
      title: "Community",
      description: "Building strong connections between local talent and businesses to foster growth."
    },
    {
      icon: <Target className="w-8 h-8 text-purple-600" />,
      title: "Efficiency",
      description: "Streamlining the hiring process to save time for both clients and job seekers."
    }
  ];

  return (
    <div className="space-y-24 pb-24">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-32 lg:pb-40 bg-gray-900 text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/50 to-gray-900 -z-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 px-4 py-2 rounded-full text-sm font-bold tracking-wide uppercase border border-blue-500/30"
            >
              <Globe className="w-4 h-4" /> Our Mission
            </motion.div>
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
              Empowering the <span className="text-blue-400">Local Workforce</span>
            </h1>
            <p className="text-xl text-gray-400 leading-relaxed">
              KK Resource Management Services was founded with a simple goal: to bridge the gap between skilled local labor and the businesses that need them most. We believe in creating opportunities that matter.
            </p>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 tracking-tight">Our Core Values</h2>
          <p className="text-gray-600 text-lg">The principles that guide everything we do at KK Resource.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {values.map((value, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -8 }}
              className="bg-white p-12 rounded-[3rem] shadow-xl border border-gray-50 space-y-6 hover:shadow-2xl transition-all"
            >
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center">
                {value.icon}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{value.title}</h3>
              <p className="text-gray-600 leading-relaxed">{value.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center bg-blue-50 rounded-[4rem] p-12 lg:p-24">
          <div className="space-y-8">
            <h2 className="text-4xl font-bold text-gray-900 tracking-tight">Our Story</h2>
            <div className="space-y-6 text-gray-600 text-lg leading-relaxed">
              <p>
                Started as a small local initiative, KK Resource has grown into a comprehensive platform serving hundreds of clients and thousands of job seekers. We recognized the challenges in finding reliable labor for security, maintenance, and general tasks.
              </p>
              <p>
                Today, we leverage technology to make these connections faster, safer, and more transparent. Our platform is built on trust and verified excellence.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8 pt-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-blue-600" />
                <span className="font-bold text-gray-900">Verified Talent</span>
              </div>
              <div className="flex items-center gap-3">
                <Award className="w-6 h-6 text-blue-600" />
                <span className="font-bold text-gray-900">Award Winning</span>
              </div>
            </div>
          </div>
          <div className="rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white">
            <img
              src="https://picsum.photos/seed/team/800/600"
              alt="Our Team"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
