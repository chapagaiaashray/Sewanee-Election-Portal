// Navbar.jsx - Global Navigation Bar for Sewanee Election Portal

/**
 * Sewanee Election Portal - Global Navigation Bar
 * Author: Aashray Chapagai
 * Description: 
 * The primary navigational hub for the application. Implements a responsive 
 * "Mobile-First" design strategy using Tailwind CSS breakpoints.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react'; // Standard icons for mobile navigation

export default function Navbar() {
  // --- STATE MANAGEMENT ---
  // Tracks whether the mobile dropdown menu is currently visible
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  /**
   * Helper: Closes the mobile menu.
   * Fired when a user selects a link to ensure the menu doesn't block the view
   * on the newly navigated page.
   */
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <nav className="bg-[#582C83] text-white shadow-lg border-b-4 border-[#FFB81C] sticky top-0 z-[100]">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-20">

          {/* SECTION: BRANDING & IDENTITY
              Remains visible across all screen sizes. 
          */}
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 sm:h-12 sm:w-12 bg-white rounded-full flex items-center justify-center shadow-inner overflow-hidden p-1">
              <img
                src="https://ih1.redbubble.net/image.1996094817.4665/st,small,507x507-pad,600x600,f8f8f8.jpg"
                alt="Sewanee Tiger Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <Link 
              to="/" 
              className="text-lg sm:text-2xl font-serif font-bold tracking-tight hover:text-gray-200 transition"
            >
              Sewanee Elections
            </Link>
          </div>

          {/* SECTION: DESKTOP NAVIGATION
              Logic: Hidden on mobile screens; becomes a flex-container on 'md' (768px) and up.
          */}
          <div className="hidden md:flex gap-8 items-center font-medium">
            <Link to="/" className="hover:text-[#FFB81C] transition-colors">Home</Link>
            <Link to="/dashboard" className="hover:text-[#FFB81C] transition-colors">Results</Link>
            <Link to="/vote" className="hover:text-[#FFB81C] transition-colors">Voting Booth</Link>
            <Link to="/winners" className="hover:text-[#FFB81C] transition-colors">Final Result</Link>

            <Link 
              to="/register" 
              className="bg-[#FFB81C] text-[#582C83] px-6 py-2 rounded-sm shadow-md hover:bg-yellow-400 transition-all font-bold uppercase text-xs tracking-widest"
            >
              Register
            </Link>
          </div>

          {/* SECTION: MOBILE TOGGLE BUTTON
              Logic: Visible on small screens; hidden on 'md' and up.
              Swaps between a 'Menu' icon and an 'X' icon based on menu state.
          */}
          <div className="md:hidden flex items-center">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)} 
              className="text-[#FFB81C] focus:outline-none p-2"
              aria-label="Toggle Navigation Menu"
            >
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>

        </div>
      </div>

      {/* SECTION: MOBILE DROPDOWN OVERLAY
          Logic: Only rendered when 'isMenuOpen' is true. 
          Provides a vertical stack of links optimized for touch interaction.
      */}
      {isMenuOpen && (
        <div className="md:hidden bg-[#452266] border-t border-white/10 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex flex-col p-6 space-y-4">
            <Link to="/" onClick={closeMenu} className="text-lg font-semibold border-b border-white/5 pb-2">
                Home
            </Link>
            <Link to="/dashboard" onClick={closeMenu} className="text-lg font-semibold border-b border-white/5 pb-2">
                Results
            </Link>
            <Link to="/vote" onClick={closeMenu} className="text-lg font-semibold border-b border-white/5 pb-2">
                Voting Booth
            </Link>
            <Link to="/winners" onClick={closeMenu} className="text-lg font-semibold border-b border-white/5 pb-2">
                Final Result
            </Link>
            
            <div className="pt-4">
              <Link 
                to="/register" 
                onClick={closeMenu}
                className="block w-full text-center bg-[#FFB81C] text-[#582C83] py-4 rounded-xl font-bold uppercase tracking-widest shadow-lg"
              >
                Register to Vote
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}