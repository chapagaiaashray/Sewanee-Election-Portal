// VotingPage.jsx - Dynamic Voting Interface for Sewanee Election Portal

/**
 * Sewanee Election Portal - Dynamic Voting Interface
 * Author: Aashray Chapagai
 * Description: 
 * The core voting engine. This component fetches a personalized ballot based on 
 * the student's ID, class year, and gown status. It manages real-time voting 
 * state to prevent double-voting within the UI and communicates with the 
 * Flask backend to record official ballots.
 * * Features:
 * - Dynamic Ballot Generation: Tailors candidate lists to student-specific eligibility.
 * - Atomic Voting: Ensures a single vote per position per student.
 * - State Persistence: Uses a Set for O(1) lookup to manage 'locked' UI states.
 * - DiceBear Integration: Unique avatar generation for candidates.
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, UserCircle, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function VotingPage() {
    // --- COMPONENT STATE ---
    const [candidates, setCandidates] = useState([]);      // List of eligible candidates
    const [loading, setLoading] = useState(true);           // Async loading state
    const [currentUser, setCurrentUser] = useState(null);   // Authenticated voter profile
    const [votedPositions, setVotedPositions] = useState(new Set()); // Track offices already voted for
    const navigate = useNavigate();

    /**
     * Effect: Session Validation & Ballot Retrieval
     * Logic:
     * 1. Check LocalStorage for an active session. Redirect to login if missing.
     * 2. Fetch the dynamic ballot from the backend based on the specific student profile.
     */
    useEffect(() => {
        const sessionData = localStorage.getItem('sewanee_voter_session');
        if (!sessionData) {
            navigate('/register');
            return;
        }

        const user = JSON.parse(sessionData);
        setCurrentUser(user);

        // Fetch tailored ballot (Backend filters by Class Year and Gown Status)
        // fetch(`http://10.97.117.56:5000/api/ballot/${user.student_id}`)
        fetch(`${import.meta.env.VITE_API_URL}/api/ballot/${user.student_id}`, {
            headers: {
                'ngrok-skip-browser-warning': 'true'
            }
        })
            .then(response => {
                if (!response.ok) throw new Error("Failed to load ballot");
                return response.json();
            })
            .then(data => {
                setCandidates(data);
                setLoading(false);
            })
            .catch(error => {
                console.error('Ballot retrieval error:', error);
                setLoading(false);
            });
    }, [navigate]);

    /**
     * Handler: handleCastVote
     * Processes the physical act of voting for a candidate.
     * @param {number} candidateId - The database ID of the selected candidate.
     * @param {string} candidateName - Name for the confirmation prompt.
     * @param {string} positionTitle - Title of the office being voted for.
     */
    const handleCastVote = async (candidateId, candidateName, positionTitle) => {
        // 1. Frontend Guard: Prevent multiple votes for the same office
        if (votedPositions.has(positionTitle)) {
            alert("You have already cast a ballot for this position.");
            return;
        }

        // 2. Intent Confirmation: Prevent accidental clicks
        const confirmVote = window.confirm(`Confirm your vote for ${candidateName} as ${positionTitle}? This action is final.`);
        if (!confirmVote) return;

        try {
            // const response = await fetch('http://10.97.117.56:5000/api/vote', { 
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/vote`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true'
                },
                body: JSON.stringify({
                    student_id: currentUser.student_id,
                    candidate_id: candidateId
                })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || "Transaction failed.");
            }

            // 3. UI Update: Lock the position group locally to provide immediate feedback
            setVotedPositions(prev => new Set(prev).add(positionTitle));
            alert(`✅ Official vote securely recorded for ${candidateName}.`);

        } catch (error) {
            alert(`System Error: ${error.message}`);
        }
    };

    /**
     * Handler: handleLogout
     * Purges local session and returns user to the landing page.
     */
    const handleLogout = () => {
        localStorage.removeItem('sewanee_voter_session');
        navigate('/');
    };

    // --- DATA PROCESSING ---

    // Grouping: Convert flat candidate list into a dictionary keyed by 'position'
    const groupedCandidates = candidates.reduce((acc, candidate) => {
        if (!acc[candidate.position]) acc[candidate.position] = [];
        acc[candidate.position].push(candidate);
        return acc;
    }, {});

    // Priority: Custom sorting order for the Sewanee administration hierarchy
    const positionPriority = { 
        "SGA President": 1, 
        "OG President": 2, 
        "OG Parliamentarian": 3, 
        "Junior Student Trustee": 4 
    };

    const sortedPositions = Object.keys(groupedCandidates).sort((a, b) => {
        const priorityA = positionPriority[a] || 99;
        const priorityB = positionPriority[b] || 99;
        return priorityA !== priorityB ? priorityA - priorityB : a.localeCompare(b);
    });

    // --- UI CONFIGURATION ---
    if (loading || !currentUser) return (
        <div className="flex justify-center items-center min-h-[60vh]">
            <span className="text-2xl text-[#FFB81C] font-serif animate-pulse tracking-widest">
                Generating Secure Ballot...
            </span>
        </div>
    );

    const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.15 } } };
    const cardVariants = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 80, damping: 15 } } };

    return (
        <div className="py-16 px-4 sm:px-6 lg:px-8 flex flex-col items-center min-h-screen relative">
            
            {/* COMPONENT: User Identity Capsule */}
            <div className="absolute top-4 right-4 sm:top-8 sm:right-8 flex items-center gap-4 bg-white/5 border border-white/10 backdrop-blur-md py-2 px-4 rounded-full shadow-lg z-50">
                <div className="flex items-center gap-2">
                    <UserCircle className="text-[#FFB81C]" size={24} />
                    <div className="hidden sm:block">
                        <p className="text-sm font-bold text-white leading-tight">{currentUser.first_name}</p>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">
                            {currentUser.class_year} {currentUser.is_gowned ? '• Gowned' : ''}
                        </p>
                    </div>
                </div>
                <div className="w-px h-6 bg-white/20 mx-1"></div>
                <button onClick={handleLogout} className="text-gray-400 hover:text-red-400 transition-colors flex items-center gap-1 text-sm font-semibold">
                    <LogOut size={16} /> <span className="hidden sm:inline">Exit Booth</span>
                </button>
            </div>

            {/* Header Title Section */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16 mt-8">
                <h1 className="text-4xl md:text-5xl font-serif font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300 mb-4 tracking-tight">Your Official Ballot</h1>
                <p className="text-lg text-gray-400 max-w-2xl mx-auto font-light">Welcome, {currentUser.first_name}. Your ballot has been dynamically generated.</p>
                <div className="w-24 h-1 bg-gradient-to-r from-[#FFB81C] to-transparent mx-auto rounded mt-6"></div>
            </motion.div>

            {/* BALLOT RENDER LOGIC */}
            {candidates.length === 0 ? (
                <div className="text-center text-gray-500 mt-10 p-10 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-xl font-serif mb-2">No active races available.</p>
                </div>
            ) : (
                <div className="w-full max-w-6xl">
                    {sortedPositions.map((positionTitle) => {
                        const isPositionVoted = votedPositions.has(positionTitle);

                        return (
                            <motion.div 
                                key={positionTitle} 
                                className={`mb-20 transition-opacity duration-500 ${isPositionVoted ? 'opacity-50 grayscale' : ''}`} 
                                initial="hidden" 
                                whileInView="show" 
                                viewport={{ once: true, margin: "-50px" }} 
                                variants={containerVariants}
                            >
                                {/* Position Header */}
                                <div className="flex items-center gap-4 border-b border-white/10 pb-4 mb-8">
                                    <h2 className="text-3xl font-serif font-bold text-[#FFB81C] tracking-wide">
                                        {positionTitle} {isPositionVoted && <span className="text-sm text-green-400 ml-2">(Recorded)</span>}
                                    </h2>
                                    <div className="flex-grow h-px bg-gradient-to-r from-[#FFB81C]/30 to-transparent"></div>
                                </div>
                                
                                {/* Candidate Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {groupedCandidates[positionTitle].map((candidate) => (
                                        <motion.div 
                                            key={candidate.candidate_id} 
                                            variants={cardVariants} 
                                            whileHover={!isPositionVoted ? { y: -8, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" } : {}} 
                                            className="bg-[#1a1a24]/60 backdrop-blur-xl rounded-2xl border border-white/10 p-8 flex flex-col items-center text-center relative overflow-hidden group"
                                        >
                                            {/* Design Flair: Internal purple glow on hover */}
                                            <div className="absolute top-10 left-1/2 -translate-x-1/2 w-32 h-32 bg-[#582C83] rounded-full blur-[60px] opacity-30 group-hover:opacity-60 transition-opacity duration-500"></div>
                                            
                                            {/* Candidate Avatar (DiceBear API) */}
                                            <div className="relative z-10 mb-6 p-1 rounded-full bg-gradient-to-br from-[#FFB81C] to-[#582C83] shadow-lg">
                                                <div className="bg-[#0f0f11] rounded-full p-1">
                                                    <img 
                                                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${candidate.first_name}${candidate.last_name}&backgroundColor=transparent`} 
                                                        alt="avatar" 
                                                        className="w-24 h-24 rounded-full bg-white/5" 
                                                    />
                                                </div>
                                            </div>
                                            
                                            <h3 className="text-2xl font-bold text-white mb-3 relative z-10 tracking-wide">{candidate.first_name} {candidate.last_name}</h3>
                                            <p className="text-sm text-gray-400 italic mb-8 flex-grow relative z-10 leading-relaxed px-2">"{candidate.mission_statement}"</p>
                                            
                                            {/* ACTION: Vote Button */}
                                            <button 
                                                disabled={isPositionVoted} 
                                                onClick={() => handleCastVote(candidate.candidate_id, candidate.first_name, positionTitle)} 
                                                className={`w-full relative z-10 flex items-center justify-center gap-2 font-bold py-3.5 px-4 rounded-xl transition-all duration-300 shadow-md ${isPositionVoted ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700' : 'bg-white/5 hover:bg-[#FFB81C] text-gray-300 hover:text-[#582C83] border border-white/10 hover:border-transparent transform active:scale-95'}`}
                                            >
                                                <CheckCircle2 size={20} className={isPositionVoted ? 'opacity-50' : 'opacity-70 group-hover:opacity-100'} /> 
                                                {isPositionVoted ? 'Locked' : 'Cast Vote'}
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}