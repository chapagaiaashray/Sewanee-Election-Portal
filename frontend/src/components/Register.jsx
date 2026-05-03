// Register.jsx - Voter Registration & Authentication Component for Sewanee Election Portal

/**
 * Sewanee Election Portal - Voter Registration & Authentication
 * Author: Aashray Chapagai
 * Description: 
 * A versatile authentication hub that toggles between 'Log In' and 'Sign Up' modes.
 * It manages student profile creation, university domain validation, and session establishment.
 * 
 * * Features:
 * - Dual-Mode UI: Seamlessly transitions between existing user login and new voter onboarding.
 * - Dynamic Routing: Intelligent post-auth navigation based on user permissions (Student vs. Admin).
 * - Persistence: Synchronizes authenticated student data with the browser's LocalStorage.
 * - UX/UI: Implements Framer Motion for hardware-accelerated animations and layout shifts.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Shield, Mail, Lock, CheckCircle, ArrowRight, 
    AlertTriangle, User, GraduationCap, Award 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Register() {
    // --- COMPONENT STATE ---
    
    // UI Logic: Determines if the form is in 'Login' or 'Registration' mode
    const [isLoginMode, setIsLoginMode] = useState(true);
    
    // Async Logic: Manages network request status and error feedback
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);
    
    const navigate = useNavigate();

    // Centralized form state for all possible input fields
    const [formData, setFormData] = useState({
        email: '',
        bannerId: '',
        firstName: '',
        lastName: '',
        classYear: 'Class of 2026',
        isGowned: false
    });

    /**
     * Helper: handleInputChange
     * Universally handles text, select, and checkbox inputs to update the central state.
     */
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    /**
     * Primary Logic: handleAuthenticate
     * Processes form submission by communicating with the Flask backend.
     * * Pipeline:
     * 1. Determine target API endpoint (/login vs /register).
     * 2. Construct the specific payload required for the current mode.
     * 3. Submit request and handle server-side validation responses.
     * 4. On success: Store session and route the user based on their 'is_admin' status.
     */
    const handleAuthenticate = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrorMsg(null);

        // Map UI state to backend routes
        const endpoint = isLoginMode ? '/api/login' : '/api/register';
        
        // Conditional payload construction
        const payload = isLoginMode 
            ? { email: formData.email, banner_id: formData.bannerId }
            : { 
                email: formData.email, 
                first_name: formData.firstName, 
                last_name: formData.lastName, 
                class_year: formData.classYear, 
                is_gowned: formData.isGowned 
              };

        try {
            // const response = await fetch(`http://10.97.117.56:5000${endpoint}`, {
            const response = await fetch(`${import.meta.env.VITE_API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Authentication failed.");
            }

            // Persistence: Save the authenticated profile to maintain session on refresh
            localStorage.setItem('sewanee_voter_session', JSON.stringify(data.student));
            
            // SECURITY ROUTING: 
            // Dr. Carl (Admin) is directed to the Control Panel, while students go to the Ballot.
            if (data.student.is_admin) {
                navigate('/admin');
            } else {
                navigate('/vote');
            }

        } catch (error) {
            setErrorMsg(error.message === "Failed to fetch" ? "Network connection error." : error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- ANIMATION VARIANTS ---
    const containerVariants = { hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut", staggerChildren: 0.1 } } };
    const itemVariants = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 80, damping: 12 } } };

    return (
        <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 relative overflow-hidden">
            {/* Visual Flair: Brand-consistent ambient lighting */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#582C83] rounded-full blur-[120px] opacity-20 pointer-events-none"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#FFB81C] rounded-full blur-[120px] opacity-10 pointer-events-none"></div>

            <motion.div variants={containerVariants} initial="hidden" animate="show" className="w-full max-w-md relative z-10">
                <div className="bg-[#1a1a24]/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#FFB81C] to-transparent opacity-50"></div>

                    {/* Header Branding */}
                    <motion.div variants={itemVariants} className="text-center mb-6">
                        <div className="mx-auto w-16 h-16 bg-[#582C83]/30 rounded-2xl border border-[#582C83]/50 flex items-center justify-center mb-6 shadow-lg shadow-[#582C83]/20">
                            <Shield className="text-[#FFB81C]" size={32} />
                        </div>
                        <h1 className="text-3xl font-serif font-bold text-white tracking-tight mb-2">Voter Authentication</h1>
                        <p className="text-gray-400 text-sm">Securely verify your identity on the Domain.</p>
                    </motion.div>

                    {/* INTERFACE: Authentication Mode Switch */}
                    <motion.div variants={itemVariants} className="flex bg-black/40 rounded-xl p-1 mb-8 border border-gray-700 relative">
                        <button 
                            type="button"
                            onClick={() => { setIsLoginMode(true); setErrorMsg(null); }}
                            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all z-10 ${isLoginMode ? 'text-[#582C83]' : 'text-gray-400 hover:text-white'}`}
                        >
                            Log In
                        </button>
                        <button 
                            type="button"
                            onClick={() => { setIsLoginMode(false); setErrorMsg(null); }}
                            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all z-10 ${!isLoginMode ? 'text-[#582C83]' : 'text-gray-400 hover:text-white'}`}
                        >
                            Sign Up
                        </button>
                        {/* Animated slider element provides high-end visual feedback */}
                        <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-[#FFB81C] rounded-lg transition-transform duration-300 ease-in-out shadow-md ${isLoginMode ? 'translate-x-0' : 'translate-x-full'}`}></div>
                    </motion.div>

                    {/* Feedback: Error Messaging */}
                    <AnimatePresence>
                        {errorMsg && (
                            <motion.div initial={{ opacity: 0, height: 0, mb: 0 }} animate={{ opacity: 1, height: 'auto', mb: 24 }} exit={{ opacity: 0, height: 0, mb: 0 }} className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-start gap-3">
                                <AlertTriangle className="text-red-400 mt-0.5 shrink-0" size={18} />
                                <p className="text-sm text-red-200">{errorMsg}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleAuthenticate} className="space-y-5">
                        
                        {/* FIELDS: Conditional Registration Inputs */}
                        <AnimatePresence>
                            {!isLoginMode && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0 }} 
                                    animate={{ opacity: 1, height: 'auto' }} 
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-5 overflow-hidden"
                                >
                                    <div className="flex gap-4">
                                        <div className="space-y-2 flex-1">
                                            <label className="text-xs font-semibold text-gray-300 ml-1">First Name</label>
                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <User className="text-gray-500 group-focus-within:text-[#FFB81C] transition-colors" size={18} />
                                                </div>
                                                <input type="text" name="firstName" required={!isLoginMode} value={formData.firstName} onChange={handleInputChange} className="w-full bg-black/40 border border-gray-700 text-white rounded-xl pl-10 pr-3 py-3 focus:outline-none focus:ring-2 focus:ring-[#FFB81C]/50 focus:border-[#FFB81C] transition-all text-sm" />
                                            </div>
                                        </div>
                                        <div className="space-y-2 flex-1">
                                            <label className="text-xs font-semibold text-gray-300 ml-1">Last Name</label>
                                            <input type="text" name="lastName" required={!isLoginMode} value={formData.lastName} onChange={handleInputChange} className="w-full bg-black/40 border border-gray-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FFB81C]/50 focus:border-[#FFB81C] transition-all text-sm" />
                                        </div>
                                    </div>

                                    <div className="flex gap-4 items-end">
                                        <div className="space-y-2 flex-1">
                                            <label className="text-xs font-semibold text-gray-300 ml-1">Class Year</label>
                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <GraduationCap className="text-gray-500 group-focus-within:text-[#FFB81C] transition-colors" size={18} />
                                                </div>
                                                <select name="classYear" value={formData.classYear} onChange={handleInputChange} className="w-full bg-black/40 border border-gray-700 text-white rounded-xl pl-10 pr-3 py-3 focus:outline-none focus:ring-2 focus:ring-[#FFB81C]/50 focus:border-[#FFB81C] transition-all text-sm appearance-none cursor-pointer">
                                                    <option value="Class of 2026">Class of 2026</option>
                                                    <option value="Class of 2027">Class of 2027</option>
                                                    <option value="Class of 2028">Class of 2028</option>
                                                    <option value="Class of 2029">Class of 2029</option>
                                                </select>
                                            </div>
                                        </div>

                                        <label className="flex-1 flex items-center gap-2 bg-black/40 border border-gray-700 rounded-xl p-3 cursor-pointer hover:border-gray-500 transition-colors h-[46px]">
                                            <input type="checkbox" name="isGowned" checked={formData.isGowned} onChange={handleInputChange} className="w-4 h-4 rounded text-[#FFB81C] focus:ring-[#FFB81C] bg-gray-800 border-gray-600" />
                                            <span className="text-xs font-semibold text-gray-300 flex items-center gap-1"><Award size={14} className="text-[#FFB81C]"/> Gowned</span>
                                        </label>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* FIELDS: Core Authentication (Always Visible) */}
                        <motion.div variants={itemVariants} className="space-y-2">
                            <label className="text-xs font-semibold text-gray-300 ml-1">Sewanee Email</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="text-gray-500 group-focus-within:text-[#FFB81C] transition-colors" size={18} />
                                </div>
                                <input type="email" name="email" required placeholder="username@sewanee.edu" value={formData.email} onChange={handleInputChange} className="w-full bg-black/40 border border-gray-700 text-white placeholder-gray-600 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FFB81C]/50 focus:border-[#FFB81C] transition-all text-sm" />
                            </div>
                        </motion.div>

                        <motion.div variants={itemVariants} className="space-y-2">
                            <label className="text-xs font-semibold text-gray-300 ml-1">Banner ID</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="text-gray-500 group-focus-within:text-[#FFB81C] transition-colors" size={18} />
                                </div>
                                <input type="password" name="bannerId" required placeholder="B00..." value={formData.bannerId} onChange={handleInputChange} className="w-full bg-black/40 border border-gray-700 text-white rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FFB81C]/50 focus:border-[#FFB81C] transition-all text-sm" />
                            </div>
                        </motion.div>

                        {/* Footer Disclaimer */}
                        <motion.div variants={itemVariants} className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/5 mt-6">
                            <CheckCircle className="text-green-400 mt-0.5 shrink-0" size={16} />
                            <p className="text-[11px] text-gray-400 leading-relaxed">By authenticating, you agree to the University Honor Code. Your data is encrypted and voting choices remain strictly confidential.</p>
                        </motion.div>

                        {/* ACTION: Primary Submission Button */}
                        <motion.div variants={itemVariants} className="pt-2">
                            <button type="submit" disabled={isSubmitting} className={`w-full relative flex items-center justify-center gap-2 bg-[#FFB81C] hover:bg-yellow-400 text-[#582C83] font-bold py-3.5 px-6 rounded-xl transition-all duration-300 transform active:scale-95 shadow-[0_0_15px_rgba(255,184,28,0.3)] ${isSubmitting ? 'opacity-80 cursor-not-allowed' : ''}`}>
                                {isSubmitting ? <div className="w-5 h-5 border-2 border-[#582C83] border-t-transparent rounded-full animate-spin"></div> : <>{isLoginMode ? 'Access Voting Booth' : 'Create Voter Profile'} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>}
                            </button>
                        </motion.div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}