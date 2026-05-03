// App.jsx - Main Application Component for Sewanee Election Portal

/**
 * Sewanee Election Portal - Main Entry & Routing
 * Author: Aashray Chapagai
 * Description: 
 * The core architectural hub of the frontend. This file manages global routing, 
 * the landing page UI, and the real-time analytics dashboard with dynamic 
 * data visualization.
 */

// import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Landmark, Scroll, ShieldCheck, ArrowRight, Activity, BarChart3, Trophy } from 'lucide-react';

// Custom Component Imports
import Navbar from './components/Navbar';
import VotingPage from './components/VotingPage'; 
import Register from './components/Register';
import Admin from './components/Admin';
import Winners from './components/Winners';

// -----------------------------------------------------------------------------
// 1. HOME COMPONENT
// -----------------------------------------------------------------------------

/**
 * Renders the landing page of the portal.
 * Features:
 * - Immersive Hero section with Sewanee campus imagery.
 * - Framer Motion stagger animations for a premium "fade-in" feel.
 * - Interactive "Three Pillars" cards explaining the university governance branches.
 */
function Home() {
  // Animation variants for the container and its child elements
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.3 }
    }
  };

  // Animation variants for individual text and card elements
  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 70, damping: 15 } }
  };

  return (
    <div className="w-full overflow-x-hidden bg-[#0f0f11]">
      {/* Hero Section */}
      <div className="relative min-h-[90vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-[#582C83]/80 via-[#2a1145]/90 to-[#0f0f11] z-10" />
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 10, ease: "easeOut" }}
            src="https://koheneducationalservices.com/wp-content/uploads/2024/04/Sewanee-2048x1536.jpeg" 
            alt="Sewanee Campus"
            className="w-full h-full object-cover"
          />
        </div>

        <motion.div 
          variants={containerVariants} 
          initial="hidden" 
          animate="show" 
          className="relative z-20 w-full max-w-5xl mx-auto rounded-3xl backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl p-8 sm:p-12 md:p-16 text-center"
        >
          {/* Status Badge */}
          <motion.div variants={itemVariants} className="inline-block mb-4 px-4 py-1.5 rounded-full bg-[#FFB81C]/20 border border-[#FFB81C]/50 backdrop-blur-md">
            <span className="text-[#FFB81C] font-semibold tracking-wider text-sm uppercase flex items-center gap-2">
              <Activity size={16} className="animate-pulse" /> Spring 2026 Active Election
            </span>
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-5xl sm:text-6xl md:text-7xl font-serif font-extrabold text-white mb-6 tracking-tight drop-shadow-md">
            Democracy on <br className="hidden sm:block" /> the <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFB81C] to-yellow-200">Domain</span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-lg sm:text-xl md:text-2xl text-gray-300 mb-10 max-w-3xl mx-auto font-light leading-relaxed">
            The digital portal for The University of the South. Secure, real-time voting for the SGA, Order of the Gown, and Honor Council.
          </motion.p>
          
          {/* Primary Call-to-Actions */}
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-5">
            <Link to="/vote" className="group relative w-full sm:w-auto flex items-center justify-center gap-2 bg-[#FFB81C] hover:bg-yellow-400 text-[#582C83] font-bold py-4 px-10 rounded-full transition-all duration-300 transform hover:scale-105 shadow-[0_0_20px_rgba(255,184,28,0.4)]">
              Cast Your Ballot
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/dashboard" className="w-full sm:w-auto bg-transparent hover:bg-white/5 text-white border border-white/40 font-bold py-4 px-10 rounded-full transition-all duration-300 hover:border-white backdrop-blur-sm">
              Live Analytics
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Pillars Section */}
      <div className="relative py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-4">Three Pillars of Leadership</h2>
          <div className="w-24 h-1 bg-gradient-to-r from-[#FFB81C] to-transparent mx-auto rounded"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card: SGA */}
          <motion.div whileHover={{ y: -10, boxShadow: "0 20px 40px rgba(88, 44, 131, 0.4)" }} className="bg-gradient-to-br from-gray-900 to-[#1a1a24] border border-gray-800 p-8 rounded-2xl transition-all duration-300">
            <div className="w-14 h-14 rounded-xl bg-[#582C83]/20 flex items-center justify-center mb-6 border border-[#582C83]/50">
              <Landmark className="text-purple-400" size={28} />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">SGA</h3>
            <p className="text-gray-400 leading-relaxed">Elect the President, Student Trustees, and Class Senators who advocate for student life and campus policies.</p>
          </motion.div>

          {/* Card: Order of the Gown */}
          <motion.div whileHover={{ y: -10, boxShadow: "0 20px 40px rgba(255, 184, 28, 0.2)" }} className="bg-gradient-to-br from-[#2a1145] to-[#1a0a2e] border border-[#582C83] p-8 rounded-2xl transition-all duration-300 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#FFB81C] rounded-full blur-[80px] opacity-20"></div>
            <div className="w-14 h-14 rounded-xl bg-[#FFB81C]/20 flex items-center justify-center mb-6 border border-[#FFB81C]/50 relative z-10">
              <Scroll className="text-[#FFB81C]" size={28} />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Order of the Gown</h3>
            <p className="text-gray-300 leading-relaxed relative z-10">Exclusive voting for gowned students. Elect the President and Parliamentarian to uphold academic traditions.</p>
          </motion.div>

          {/* Card: Honor Council */}
          <motion.div whileHover={{ y: -10, boxShadow: "0 20px 40px rgba(255, 255, 255, 0.05)" }} className="bg-gradient-to-br from-gray-900 to-[#1a1a24] border border-gray-800 p-8 rounded-2xl transition-all duration-300">
            <div className="w-14 h-14 rounded-xl bg-gray-800 flex items-center justify-center mb-6 border border-gray-700">
              <ShieldCheck className="text-gray-300" size={28} />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Honor Council</h3>
            <p className="text-gray-400 leading-relaxed">Vote for peer representatives committed to maintaining the integrity and honor code of the student body.</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 2. DASHBOARD COMPONENT
// -----------------------------------------------------------------------------

/**
 * Renders the real-time analytics dashboard.
 * Logic:
 * - Fetch flat JSON data from Flask /results.
 * - Use reduce() to group candidate votes by their respective positions.
 * - Sort positions based on university-specific hierarchy (President -> Trustees -> etc.).
 * - Render animated bars representing percentage of total votes for each race.
 */
function Dashboard() {
  const [groupedData, setGroupedData] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    // Initial data pull from the backend
    // fetch('http://10.97.117.56:5000/results')
    fetch(`${import.meta.env.VITE_API_URL}/results`, {
      
      headers: {
        'ngrok-skip-browser-warning': 'true'
      }

    })

      .then(response => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then(data => {
        // DATA PROCESSING: Group flat candidate records by their 'position'
        const grouped = data.reduce((acc, curr) => {
          if (!acc[curr.position]) {
            acc[curr.position] = { total: 0, candidates: [] };
          }
          acc[curr.position].candidates.push(curr);
          acc[curr.position].total += curr.votes;
          return acc;
        }, {});
        setGroupedData(grouped);
      })
      .catch(err => setError(err.message));
  }, []);

  // Defined sort order for university positions
  const positionPriority = { 
    "SGA President": 1, 
    "OG President": 2, 
    "OG Parliamentarian": 3, 
    "Junior Student Trustee": 4 
  };

  // Sort keys based on priority map, defaulting to alphabetical if not found
  const sortedPositions = Object.keys(groupedData).sort((a, b) => {
    const priorityA = positionPriority[a] || 99;
    const priorityB = positionPriority[b] || 99;
    return priorityA !== priorityB ? priorityA - priorityB : a.localeCompare(b);
  });

  return (
    <div className="flex flex-col items-center py-16 min-h-screen px-4">
      
      {/* Header & Activity Badge */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
        <div className="inline-flex items-center justify-center gap-3 mb-4 px-5 py-2 rounded-full bg-[#FFB81C]/10 border border-[#FFB81C]/30 backdrop-blur-md">
          <Activity className="text-[#FFB81C] animate-pulse" size={20} />
          <span className="text-[#FFB81C] font-bold tracking-widest uppercase text-sm">Live Leaderboards</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-serif font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300 mb-4 tracking-tight">
          Real-Time Election Analytics
        </h1>
        <p className="text-gray-400 max-w-xl mx-auto font-light text-lg">Watch the Domain decide. Results update dynamically as ballots are securely cast.</p>
      </motion.div>
      
      {/* Dynamic Results Grid */}
      {error ? (
        <div className="bg-red-500/10 text-red-400 p-6 rounded-xl border border-red-500/30 max-w-3xl w-full text-center">
          <p className="font-bold">Connection Error</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      ) : (
        <div className="w-full max-w-4xl space-y-8">
          {sortedPositions.map((positionTitle) => {
            const race = groupedData[positionTitle];
            return (
              <motion.div 
                key={positionTitle} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1a1a24]/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/10 relative overflow-hidden"
              >
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#582C83] rounded-full blur-[100px] opacity-20 pointer-events-none"></div>

                <div className="flex justify-between items-end border-b border-white/10 pb-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-serif font-bold text-white tracking-wide">{positionTitle}</h2>
                    <p className="text-gray-400 text-sm mt-1">Total Ballots Cast: {race.total.toLocaleString()}</p>
                  </div>
                  <Trophy className="text-[#FFB81C] opacity-50" size={32} />
                </div>

                {/* Candidate Bar Charts */}
                <div className="space-y-6">
                  {race.candidates.map((candidate, idx) => {
                    const percentage = race.total > 0 ? ((candidate.votes / race.total) * 100).toFixed(1) : 0;
                    const isWinner = idx === 0 && candidate.votes > 0; 

                    return (
                      <div key={`${candidate.first_name}-${candidate.last_name}`} className="relative z-10">
                        <div className="flex justify-between text-sm mb-2">
                          <span className={`font-bold ${isWinner ? 'text-[#FFB81C]' : 'text-gray-200'}`}>
                            {candidate.first_name} {candidate.last_name} {isWinner && '👑'}
                          </span>
                          <span className="text-gray-400 font-mono">{candidate.votes.toLocaleString()} votes ({percentage}%)</span>
                        </div>
                        
                        <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden border border-white/5">
                          <motion.div 
                            initial={{ width: 0 }} 
                            animate={{ width: `${percentage}%` }} 
                            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                            className={`h-full rounded-full relative ${isWinner ? 'bg-gradient-to-r from-[#FFB81C] to-yellow-300 shadow-[0_0_15px_rgba(255,184,28,0.5)]' : 'bg-[#582C83]'}`}
                          >
                            {isWinner && <div className="absolute top-0 left-0 w-full h-full bg-white/20"></div>}
                          </motion.div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// -----------------------------------------------------------------------------
// 3. MAIN ROUTER COMPONENT
// -----------------------------------------------------------------------------

/**
 * Root Application Wrapper.
 * - Orchestrates Client-Side Routing via React Router.
 * - Wraps all views in a consistent layout containing the Global Navbar.
 */
export default function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-[#0f0f11] font-sans overflow-x-hidden w-full">
        {/* Persistent Navigation */}
        <Navbar />
        
        <main className="flex-grow w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/register" element={<Register />} />
            <Route path="/vote" element={<VotingPage />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/winners" element={<Winners />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}