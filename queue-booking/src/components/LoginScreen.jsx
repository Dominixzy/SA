import React, { useState } from "react";
import { Eye, EyeOff, Menu, X } from "lucide-react";

export default function LoginScreen({
  onSubmit,
  forgotHref = "#",
  createHref = "#",
}) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!login || !password) {
      setError("Please enter your login and password.");
      return;
    }
    try {
      setLoading(true);
      await onSubmit?.({ login, password });
    } catch (err) {
      setError(err?.message || "Unable to login. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }
      `}</style>
      
      <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'Inter', sans-serif" }}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
              <img 
                src="/src/assets/logo.png" 
                alt="DineUp Logo" 
                className="h-15 w-15 object-contain"
              />
                <span className="ml-1 sm:ml-2 text-lg sm:text-xl font-bold text-sky-400">DINEUP</span>
              </div>
              
              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
                <a href="#" className="text-gray-700 hover:text-gray-900 text-sm">Home</a>
                <a href="#" className="text-gray-700 hover:text-gray-900 text-sm">Booking</a>
                <a href="#" className="text-gray-700 hover:text-gray-900 text-sm">Me</a>
                <a href="Register" className="text-gray-700 hover:text-gray-900 text-sm">Sign Up</a>
              </nav>
              
              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-gray-900"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
            
            {/* Mobile Navigation */}
            {mobileMenuOpen && (
              <nav className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-gray-200 shadow-lg z-50">
                <div className="px-4 py-2 space-y-1">
                  <a href="#" className="block py-2 text-gray-700 hover:text-gray-900">Home</a>
                  <a href="#" className="block py-2 text-gray-700 hover:text-gray-900">Booking</a>
                  <a href="#" className="block py-2 text-gray-700 hover:text-gray-900">Me</a>
                  <a href="Register" className="block py-2 text-gray-700 hover:text-gray-900">Sign Up</a>
                </div>
              </nav>
            )}
          </div>
        </header>

        <div className="flex flex-col lg:flex-row" style={{ minHeight: 'calc(100vh - 260px)' }}>
          {/* Left side - User icon and "Log in" text */}
          <div className="w-full lg:w-1/2 bg-white flex items-center justify-center py-8 lg:py-0">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 lg:gap-8">
              {/* User Avatar Circle */}
              <div className="w-24 h-24 sm:w-32 sm:h-32 lg:w-48 lg:h-48 rounded-full bg-gradient-to-b from-sky-300 to-sky-400 flex items-center justify-center">
                <svg className="w-16 h-16 sm:w-20 sm:h-20 lg:w-32 lg:h-32 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-7xl xl:text-9xl font-light text-sky-400">Sign in</h1>
            </div>
          </div>

          {/* Right side - Login form */}
          <div className="w-full lg:w-1/2 bg-white flex items-center justify-center px-6 sm:px-12 py-8 lg:py-0">
            <div className="w-full max-w-md">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-semibold text-gray-900 mb-2">
                Log in to <span className="text-sky-400">DineUp</span>
              </h2>
              <p className="text-sm text-black  lg:mb-2">Enter your details below</p>

              <div className="space-y-4 sm:space-y-6">
                {/* Email/Phone input */}
                <div>
                  <input
                    type="text"
                    placeholder="Email or Phone Number"
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    className="w-full px-0 py-2 sm:py-3 border-0 border-b border-gray-300 bg-transparent text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:outline-none transition-colors text-sm sm:text-base"
                  />
                </div>

                {/* Password input */}
                <div className="relative">
                  <input
                    type={showPwd ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-0 py-2 sm:py-3 pr-10 border-0 border-b border-gray-300 bg-transparent text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:outline-none transition-colors text-sm sm:text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </button>
                </div>

                {/* Error message */}
                {error && (
                  <p className="text-xs sm:text-sm text-red-500">{error}</p>
                )}

                {/* Submit button and links container - Mobile Responsive */}
                <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 pt-2">
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full sm:w-auto bg-sky-400 text-white py-2.5 px-6 sm:px-8 rounded hover:bg-sky-500 transition-colors text-sm font-medium disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {loading ? "Logging in..." : "Log in"}
                  </button>
                  
                  <div className="w-full sm:flex-1 space-y-1 sm:pt-1">
                    <div className="text-xs text-gray-500">
                      Forgot password <a href={forgotHref} className="text-sky-400 hover:underline">Get new</a>
                    </div>
                    <div className="text-xs text-gray-500">
                      Do you have an account? <a href="Register" className="text-sky-400 hover:underline">Create new</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Responsive */}
        <footer className="bg-white border-t border-gray-200 px-4 sm:px-6 py-4 sm:py-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              <div className="text-center sm:text-left">
                <h3 className="text-sky-400 font-semibold text-base sm:text-lg mb-1 sm:mb-2">DineUp</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Book your meal in minute, get full<br className="hidden sm:block" />
                  Control for much longer.
                </p>
              </div>
              
              <div className="text-center sm:text-left">
                <h4 className="font-semibold text-gray-900 text-sm sm:text-base mb-1 sm:mb-2">Support</h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                  1618 Pracharat Road 1, Wong Sawang<br className="hidden sm:block" />
                  Subdistrict, Bang Sue District, Bangkok
                </p>
              </div>
              
              <div className="text-center sm:text-right">
                <p className="text-xs text-gray-500 mb-1">DineUp@gmail.com</p>
                <p className="text-xs text-gray-500">+66 802603656</p>
              </div>
            </div>
            
            <div className="text-center mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-400">All rights reserved@DineUp.co</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}