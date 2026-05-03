// Winners.jsx - Election Results & Winners Display for Sewanee Election Portal

/**
 * Sewanee Election Portal - Official Winners & Results
 * Author: Aashray Chapagai
 * Description: 
 * A dual-state results component. If the election is active, it renders a 
 * "Locked Vault" screen. Once the administrator closes the polls, it 
 * dynamically aggregates vote totals, identifies winners for every race, 
 * and categorizes them by governing body (SGA, OG, Honor Council).
 * * Features:
 * - Data Categorization: Automatically groups results by pillar (organization).
 * - Priority Sorting: Ensures executive roles (Presidents) are featured at the top.
 * - Dynamic Avatars: Unique, name-seeded identity generation via DiceBear API.
 * - Responsive Grid: Mobile-optimized flashcards with glassmorphism styling.
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Unlock, Trophy, Star, Medal, ArrowRight, Landmark, Scroll, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Winners() {
    // --- COMPONENT STATE ---
    const [isActive, setIsActive] = useState(true); // Reflects the global 'is_active' database flag
    const [loading, setLoading] = useState(true);   // Manages initial system status check
    const [winnersData, setWinnersData] = useState({ // Categorized winners state
        SGA: [],
        OG: [],
        HC: []
    });

    /**
     * Effect: System Verification & Result Aggregation
     * Pipeline:
     * 1. Check /api/admin/status to determine if vault should be locked.
     * 2. If closed, fetch /results and transform the flat array into categorized winners.
     * 3. Apply role-based priority sorting for visual hierarchy.
     */
    useEffect(() => {
        // Step 1: Verification
        // fetch('http://10.97.117.56:5000/api/admin/status') for local testing
        fetch(`${import.meta.env.VITE_API_URL}/api/admin/status`, {
            headers: {
                'ngrok-skip-browser-warning': 'true'
            }
        })
            .then(res => res.json())
            .then(statusData => {
                const electionActive = statusData.is_active === 1;
                setIsActive(electionActive);

                // Step 2: Data Transformation (Only if election is over)
                if (!electionActive) {
                    // fetch('http://10.97.117.56:5000/results') for local testing
                    fetch(`${import.meta.env.VITE_API_URL}/results`, {
                        headers: {
                            'ngrok-skip-browser-warning': 'true'
                        }
                    })
                        .then(res => res.json())
                        .then(data => {
                            // Group candidates by position to identify specific race winners
                            const groupedByPosition = data.reduce((acc, curr) => {
                                if (!acc[curr.position]) {
                                    acc[curr.position] = { total: 0, candidates: [] };
                                }
                                acc[curr.position].candidates.push(curr);
                                acc[curr.position].total += curr.votes;
                                return acc;
                            }, {});

                            // Temporary containers for organizational categorization
                            const categorizedWinners = {
                                SGA: [],
                                OG: [],
                                HC: []
                            };

                            // Identify the winner for each race (SQL ensures index 0 has most votes)
                            Object.keys(groupedByPosition).forEach(position => {
                                const race = groupedByPosition[position];
                                const winner = race.candidates[0];
                                const rawOrg = winner.organization;

                                // Normalize the organization string to catch database inconsistencies
                                let orgKey = 'SGA'; 
                                if (rawOrg === 'Order of the Gown' || rawOrg === 'OG') orgKey = 'OG';
                                else if (rawOrg === 'Honor Council' || rawOrg === 'HC') orgKey = 'HC';
                                else if (rawOrg === 'SGA') orgKey = 'SGA';

                                const winnerObject = {
                                    position: position,
                                    winner: winner,
                                    totalVotesCast: race.total
                                };

                                // Now it safely pushes to the right array every time
                                categorizedWinners[orgKey].push(winnerObject);
                            });

                            /**
                             * Priority Map: Defines the visual order of roles.
                             */
                            const sortRoles = (a, b) => {
                                const priority = {
                                    "SGA President": 1,
                                    "OG President": 1,
                                    "OG Parliamentarian": 2,
                                    "Junior Student Trustee": 2
                                };
                                const pA = priority[a.position] || 99;
                                const pB = priority[b.position] || 99;
                                return pA !== pB ? pA - pB : a.position.localeCompare(b.position);
                            };

                            // Finalize categorized state (Cleaner now)
                            setWinnersData({
                                SGA: categorizedWinners.SGA.sort(sortRoles),
                                OG: categorizedWinners.OG.sort(sortRoles),
                                HC: categorizedWinners.HC.sort(sortRoles)
                            });
                        });
                }
                setLoading(false);
            });
    }, []);

    /**
     * Helper: getAvatar
     * Generates a persistent, name-based unique avatar for the elected official.
     * @param {string} firstName, lastName
     * @returns {string} DiceBear API URL
     */
    const getAvatar = (firstName, lastName) => {
        const uniqueSeed = encodeURIComponent(`${firstName} ${lastName}`);
        return `https://api.dicebear.com/7.x/avataaars/svg?seed=${uniqueSeed}&backgroundColor=FFB81C,582C83`;
    };

    if (loading) return null;

    // -----------------------------------------------------------------------------
    // RENDER: LOCKED STATE (ELECTION ACTIVE)
    // -----------------------------------------------------------------------------
    if (isActive) {
        return (
            <div className="min-h-[85vh] flex items-center justify-center px-4 relative overflow-hidden bg-[#0f0f11]">
                {/* Visual Flair: Purple ambient lighting */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#582C83] rounded-full blur-[150px] opacity-20 pointer-events-none"></div>

                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center relative z-10 max-w-lg">
                    <div className="mx-auto w-24 h-24 bg-black/40 rounded-full border border-gray-700 flex items-center justify-center mb-8 shadow-2xl relative">
                        <div className="absolute inset-0 rounded-full border border-[#FFB81C]/30 animate-ping opacity-20"></div>
                        <Lock className="text-[#FFB81C]" size={40} />
                    </div>
                    <h1 className="text-4xl font-serif font-bold text-white mb-4">Results Vault Locked</h1>
                    <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                        The Domain is still deciding. The final election results will be revealed the moment the polls are officially closed by administration.
                    </p>
                    <Link to="/vote" className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold py-3 px-8 rounded-full transition-all">
                        Return to Voting Booth <ArrowRight size={18} />
                    </Link>
                </motion.div>
            </div>
        );
    }

    // -----------------------------------------------------------------------------
    // RENDER: UNLOCKED STATE (ELECTION CLOSED)
    // -----------------------------------------------------------------------------

    /**
     * Sub-Component: WinnerSection
     * Renders a governing body pillar (SGA, OG, HC) and its respective winners.
     */
    const WinnerSection = ({ title, icon: Icon, data, themeColor }) => {
        if (!data || data.length === 0) return null;

        return (
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                className="mb-24"
            >
                {/* Pillar Header */}
                <div className="flex items-center gap-4 mb-10 border-b border-white/10 pb-4">
                    <div className={`p-3 rounded-xl border ${themeColor === 'purple' ? 'bg-[#582C83]/20 border-[#582C83]/50 text-purple-400' : 'bg-[#FFB81C]/20 border-[#FFB81C]/50 text-[#FFB81C]'}`}>
                        <Icon size={32} />
                    </div>
                    <h2 className="text-4xl font-serif font-bold text-white">{title}</h2>
                </div>

                {/* Winner Flashcard Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {data.map((race, idx) => {
                        const percentage = race.totalVotesCast > 0 ? ((race.winner.votes / race.totalVotesCast) * 100).toFixed(1) : 0;
                        const isTopRole = idx === 0; // High-visual importance flag for Presidents/Trustees

                        return (
                            <motion.div
                                key={race.position}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.1 }}
                                className="group relative"
                            >
                                {/* Dynamic Backdrop Glow */}
                                <div className={`absolute -inset-0.5 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-500 ${isTopRole ? 'bg-gradient-to-r from-[#FFB81C] to-yellow-300' : 'bg-gradient-to-br from-white/20 to-transparent'}`}></div>

                                <div className="relative h-full bg-[#1a1a24]/90 backdrop-blur-xl border border-white/10 p-6 rounded-3xl flex flex-col justify-between overflow-hidden">
                                    {/* Winner Iconography */}
                                    <div className="absolute top-0 right-0 p-4">
                                        {isTopRole && <Trophy className="text-[#FFB81C]" size={28} />}
                                    </div>

                                    {/* Candidate Identity Profile */}
                                    <div className="text-center mb-6">
                                        <div className="w-24 h-24 mx-auto mb-4 rounded-full border-4 border-[#1a1a24] shadow-[0_0_20px_rgba(0,0,0,0.5)] overflow-hidden bg-white/5">
                                            <img src={getAvatar(race.winner.first_name, race.winner.last_name)} alt="Profile Avatar" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-full mb-3">
                                            <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">{race.position}</span>
                                        </div>
                                        <h3 className="text-2xl font-serif font-bold text-white leading-tight">
                                            {race.winner.first_name} <br /> {race.winner.last_name}
                                        </h3>
                                    </div>

                                    {/* Statistical Data Footer */}
                                    <div className="pt-4 border-t border-white/10 flex justify-between items-end bg-black/20 -mx-6 -mb-6 p-6">
                                        <div>
                                            <p className={`text-2xl font-mono font-bold ${isTopRole ? 'text-[#FFB81C]' : 'text-gray-200'}`}>
                                                {race.winner.votes.toLocaleString()}
                                            </p>
                                            <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Total Votes</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-gray-300">{percentage}%</p>
                                            <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Of Ballots</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </motion.div>
        );
    };

    return (
        <div className="min-h-screen py-16 px-4 relative bg-[#0f0f11]">
            {/* Structural Glow Background */}
            <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-[#582C83]/20 to-transparent pointer-events-none"></div>

            {/* Header Content */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-20 relative z-10">
                <div className="inline-flex items-center justify-center gap-3 mb-4 px-5 py-2 rounded-full bg-green-500/10 border border-green-500/30">
                    <Unlock className="text-green-400" size={18} />
                    <span className="text-green-400 font-bold tracking-widest uppercase text-xs">Polls Closed • Official Results</span>
                </div>
                <h1 className="text-5xl md:text-6xl font-serif font-extrabold text-white mb-4 drop-shadow-lg">
                    Election <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFB81C] to-yellow-200">Winners</span>
                </h1>
                <p className="text-gray-300 max-w-xl mx-auto font-light text-lg">The student body has spoken. Meet the newly elected representatives across the three pillars of leadership.</p>
            </motion.div>

            {/* Organizational Sections Grid */}
            <div className="max-w-7xl mx-auto relative z-10 px-4 sm:px-6">
                <WinnerSection title="Student Government Association" icon={Landmark} data={winnersData.SGA} themeColor="purple" />
                <WinnerSection title="Order of the Gown" icon={Scroll} data={winnersData.OG} themeColor="gold" />
                <WinnerSection title="Honor Council" icon={ShieldCheck} data={winnersData.HC} themeColor="purple" />
            </div>
        </div>
    );
}