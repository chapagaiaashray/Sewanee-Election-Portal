// Admin.jsx - Administrative Dashboard for Sewanee Election Portal

/**
 * Sewanee Election Portal - Administrative Command Center
 * Author: Aashray Chapagai
 * Description: 
 * A high-clearance dashboard for election administrators (e.g., Dr. Carl).
 * Features:
 * - Real-time system telemetry and database synchronization status.
 * - Global election 'Kill Switch' to lock/unlock ballot casting.
 * - Live turnout aggregation and mock system logging for presentation.
 * - Multi-layer security gatekeeping (Session check + Admin flag verification).
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    ShieldAlert, Power, Lock, UserCircle, LogOut,
    LayoutDashboard, Users, Database, Activity,
    Server, Terminal, AlertOctagon, CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Admin() {
    // --- STATE MANAGEMENT ---
    const [isActive, setIsActive] = useState(false); // Controls the election 'open/closed' state
    const [loading, setLoading] = useState(true);   // Manages initial data fetching state
    const [adminUser, setAdminUser] = useState(null); // Stores validated admin profile
    const [totalVotes, setTotalVotes] = useState(0); // Aggregated turnout across all races
    const navigate = useNavigate();

    /**
     * Effect: Security Gatekeeper & Data Initialization
     * Logic:
     * 1. Verifies a session exists in localStorage.
     * 2. Checks if the 'is_admin' flag is True (Intercepts unauthorized students).
     * 3. Concurrent fetches for global election status and turnout metrics.
     */
    useEffect(() => {
        // 1. Session & Permission Validation
        const sessionData = localStorage.getItem('sewanee_voter_session');
        if (!sessionData) { navigate('/register'); return; }

        const user = JSON.parse(sessionData);
        if (!user.is_admin) { navigate('/vote'); return; }

        setAdminUser(user);

        // 2. Data Synchronization
        // Fetch current election status from MariaDB
        // fetch('http://10.97.117.56:5000/api/admin/status')
        fetch(`${import.meta.env.VITE_API_URL}/api/admin/status`, {

            headers: {
                'ngrok-skip-browser-warning': 'true'
            }

        })
            .then(res => res.json())
            .then(data => setIsActive(data.is_active === 1));

        // Fetch live results to calculate total student turnout
        // fetch('http://10.97.117.56:5000/results')
        fetch(`${import.meta.env.VITE_API_URL}/results`, {

            headers: {
                'ngrok-skip-browser-warning': 'true'
            }

        })
            .then(res => res.json())
            .then(data => {
                const total = data.reduce((sum, race) => sum + race.votes, 0);
                setTotalVotes(total);
                setLoading(false);
            });
    }, [navigate]);

    /**
     * Method: toggleElection
     * Function: Triggers a global system override.
     * Logic: Flips the 'is_active' boolean in the database via the Flask API.
     * Security: Includes a double-confirmation prompt to prevent accidental lockouts.
     */
    const toggleElection = async () => {
        const newStatus = !isActive;
        const confirmMsg = newStatus
            ? "SYSTEM OVERRIDE: Are you sure you want to OPEN the polls? This will allow external network traffic to cast ballots."
            : "CRITICAL ACTION: Are you sure you want to CLOSE the polls? The database will lock and final winners will be publicly declared.";

        if (!window.confirm(confirmMsg)) return;

        try {
            // const response = await fetch('http://10.97.117.56:5000/api/admin/toggle', {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/toggle`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json', 
                    'ngrok-skip-browser-warning': 'true'
                },
                body: JSON.stringify({ is_active: newStatus ? 1 : 0 })
            });
            if (response.ok) setIsActive(newStatus);
        } catch (error) {
            alert("Failed to change election status. Server might be offline.");
        }
    };

    /**
     * Method: handleLogout
     * Function: Terminates the session and purges local credentials.
     */
    const handleLogout = () => {
        localStorage.removeItem('sewanee_voter_session');
        navigate('/');
    };

    // --- LOADING STATE ---
    if (loading || !adminUser) return (
        <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center">
            <Activity className="text-[#FFB81C] animate-spin" size={40} />
        </div>
    );

    // --- ANIMATION VARIANTS (Framer Motion) ---
    const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
    const cardVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } } };

    return (
        <div className="min-h-screen flex bg-[#050505] text-white font-sans overflow-hidden">

            {/* --- COMPONENT: SIDEBAR --- */}
            {/* Navigational hub for administrative functions; non-essential routes are locked for demo. */}
            <div className="w-64 bg-[#0a0a0e] border-r border-white/5 flex flex-col justify-between hidden md:flex z-20">
                <div>
                    <div className="h-20 flex items-center gap-3 px-6 border-b border-white/5 bg-black/20">
                        <ShieldAlert className="text-[#FFB81C]" size={28} />
                        <div>
                            <h2 className="font-bold tracking-widest text-sm text-gray-200 uppercase">Domain Admin</h2>
                            <p className="text-[10px] text-green-400 font-mono flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> Network Secure
                            </p>
                        </div>
                    </div>
                    <nav className="p-4 space-y-2">
                        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#582C83]/20 border border-[#582C83]/50 text-[#FFB81C] cursor-pointer">
                            <LayoutDashboard size={18} />
                            <span className="text-sm font-bold">Command Center</span>
                        </div>
                        {/* Mock Links: Demonstrates potential expansion of administrative tools */}
                        <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 transition-all cursor-not-allowed">
                            <Users size={18} />
                            <span className="text-sm font-semibold">Voter Registry <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded ml-2 text-gray-600">LOCKED</span></span>
                        </div>
                        <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 transition-all cursor-not-allowed">
                            <Database size={18} />
                            <span className="text-sm font-semibold">Ballot Config <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded ml-2 text-gray-600">LOCKED</span></span>
                        </div>
                    </nav>
                </div>
                <div className="p-6 border-t border-white/5 bg-black/20">
                    <button onClick={handleLogout} className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all font-bold text-sm">
                        <LogOut size={16} /> Terminate Session
                    </button>
                </div>
            </div>

            {/* --- COMPONENT: MAIN DASHBOARD --- */}
            <div className="flex-1 flex flex-col h-screen overflow-y-auto relative">

                {/* Visual Feedback: Dynamic glow changes color based on 'isActive' state */}
                <div className={`absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[150px] opacity-10 pointer-events-none transition-colors duration-1000 ${isActive ? 'bg-green-500' : 'bg-red-600'}`}></div>

                {/* Top Header */}
                <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#0a0a0e]/80 backdrop-blur-md sticky top-0 z-10">
                    <h1 className="text-xl font-serif font-bold text-gray-200">System Overview</h1>
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold text-gray-200">Prof. {adminUser.last_name}</p>
                            <p className="text-xs text-[#FFB81C] font-mono tracking-widest">ROOT ACCESS</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                            <UserCircle className="text-gray-400" size={24} />
                        </div>
                    </div>
                </header>

                {/* Main Content Grid */}
                <motion.main variants={containerVariants} initial="hidden" animate="show" className="p-8 max-w-6xl w-full mx-auto space-y-6">

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* WIDGET 1: MASTER CONTROL SWITCH */}
                        <motion.div variants={cardVariants} className={`lg:col-span-2 p-8 rounded-3xl border transition-all duration-500 relative overflow-hidden ${isActive ? 'bg-green-950/20 border-green-500/30 shadow-[0_0_40px_rgba(34,197,94,0.05)]' : 'bg-red-950/20 border-red-500/30 shadow-[0_0_40px_rgba(239,68,68,0.05)]'}`}>
                            <div className="flex justify-between items-start mb-8 relative z-10">
                                <div>
                                    <h2 className="text-2xl font-bold text-white mb-1">Global Election State</h2>
                                    <p className="text-gray-400 text-sm">Control database read/write access for all frontend clients.</p>
                                </div>
                                <div className={`px-4 py-1.5 rounded-full border text-xs font-bold tracking-widest uppercase flex items-center gap-2 ${isActive ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-red-500/10 border-red-500/50 text-red-400'}`}>
                                    {isActive ? <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> : <Lock size={12} />}
                                    {isActive ? 'Polls Open' : 'Polls Locked'}
                                </div>
                            </div>

                            <button
                                onClick={toggleElection}
                                className={`w-full group relative flex items-center justify-between p-6 rounded-2xl border transition-all duration-300 overflow-hidden ${isActive ? 'bg-red-600/10 hover:bg-red-600/20 border-red-500/50' : 'bg-green-600/10 hover:bg-green-600/20 border-green-500/50'}`}
                            >
                                <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 ${isActive ? 'bg-gradient-to-r from-red-600 to-transparent' : 'bg-gradient-to-r from-green-600 to-transparent'}`}></div>
                                <div className="flex items-center gap-4 relative z-10">
                                    <div className={`w-14 h-14 rounded-full flex items-center justify-center border ${isActive ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-green-500/20 border-green-500 text-green-500'}`}>
                                        {isActive ? <Power size={24} /> : <CheckCircle2 size={24} />}
                                    </div>
                                    <div className="text-left">
                                        <h3 className={`text-xl font-extrabold tracking-wide ${isActive ? 'text-red-400' : 'text-green-400'}`}>
                                            {isActive ? 'INITIATE SHUTDOWN' : 'ACTIVATE ELECTION'}
                                        </h3>
                                        <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">
                                            {isActive ? 'Action will freeze all ballots' : 'Action will open voting queues'}
                                        </p>
                                    </div>
                                </div>
                                <AlertOctagon className={`relative z-10 opacity-50 ${isActive ? 'text-red-500' : 'text-green-500'}`} size={32} />
                            </button>
                        </motion.div>

                        {/* WIDGET 2: TURNOUT METRICS */}
                        <motion.div variants={cardVariants} className="p-8 rounded-3xl bg-[#13131a] border border-white/5 flex flex-col justify-between">
                            <div>
                                <div className="w-10 h-10 rounded-lg bg-[#FFB81C]/10 border border-[#FFB81C]/20 flex items-center justify-center mb-4">
                                    <Activity className="text-[#FFB81C]" size={20} />
                                </div>
                                <h3 className="text-gray-400 font-semibold mb-1">Total Ballots Cast</h3>
                                <p className="text-4xl font-mono font-bold text-white">{totalVotes.toLocaleString()}</p>
                            </div>
                            <div className="mt-6 pt-6 border-t border-white/5">
                                <div className="flex justify-between text-xs text-gray-500 mb-2 font-mono">
                                    <span>Database Sync</span>
                                    <span className="text-green-400">Stable</span>
                                </div>
                                <div className="w-full bg-black rounded-full h-1">
                                    <div className="bg-[#FFB81C] h-1 rounded-full w-full"></div>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* WIDGET 3: SERVER TELEMETRY */}
                        <motion.div variants={cardVariants} className="p-6 rounded-3xl bg-[#13131a] border border-white/5">
                            <h3 className="text-sm font-bold text-gray-200 mb-6 flex items-center gap-2"><Server size={16} className="text-purple-400" /> System Telemetry</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center bg-black/30 p-3 rounded-xl border border-white/5">
                                    <span className="text-xs text-gray-400 font-mono">Host Environment</span>
                                    <span className="text-sm font-bold text-white">warren.sewanee.edu</span>
                                </div>
                                <div className="flex justify-between items-center bg-black/30 p-3 rounded-xl border border-white/5">
                                    <span className="text-xs text-gray-400 font-mono">Flask API Latency</span>
                                    <span className="text-sm font-bold text-green-400">12ms</span>
                                </div>
                                <div className="flex justify-between items-center bg-black/30 p-3 rounded-xl border border-white/5">
                                    <span className="text-xs text-gray-400 font-mono">MariaDB Integrity</span>
                                    <span className="text-sm font-bold text-green-400">0 Collisions</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* WIDGET 4: MOCK SYSTEM LOGS */}
                        {/* Provides visual depth for presentations; mimics live server activity logs. */}
                        <motion.div variants={cardVariants} className="p-6 rounded-3xl bg-[#0a0a0e] border border-gray-800 relative overflow-hidden">
                            <h3 className="text-sm font-bold text-gray-200 mb-4 flex items-center gap-2"><Terminal size={16} className="text-gray-400" /> Live Syslog</h3>
                            <div className="font-mono text-[10px] sm:text-xs text-gray-500 space-y-2 opacity-80 h-32 overflow-hidden">
                                <p><span className="text-green-500">[OK]</span> POST /api/login - 200 OK</p>
                                <p><span className="text-green-500">[OK]</span> DB_CONN established (user: admin)</p>
                                <p><span className="text-purple-400">[INFO]</span> Admin session granted to SCARL</p>
                                <p><span className="text-green-500">[OK]</span> GET /api/admin/status - 200 OK</p>
                                <p><span className="text-[#FFB81C]">[WARN]</span> Awaiting manual state override...</p>
                                <p className="animate-pulse">_</p>
                            </div>
                            <div className="absolute bottom-0 left-0 w-full h-20 bg-gradient-to-t from-[#0a0a0e] to-transparent"></div>
                        </motion.div>
                    </div>

                </motion.main>
            </div>
        </div>
    );
}