import React, { useState } from "react";
import { Eye, EyeOff, Menu, X, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

export default function RegisterScreen() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });

    // JS Validation (เหมือนตัวล่าง)
    if (
      !form.name.trim() ||
      !form.username.trim() ||
      !form.email.trim() ||
      !form.password.trim() ||
      !form.confirmPassword.trim() ||
      !form.phone.trim()
    ) {
      return setMsg({ type: "error", text: "กรุณากรอกข้อมูลให้ครบทุกช่อง" });
    }

    if (form.password !== form.confirmPassword) {
      return setMsg({
        type: "error",
        text: "รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน",
      });
    }

    try {
      setLoading(true);
      await api.post("/api/auth/register", {
        name: form.name,
        username: form.username,
        email: form.email,
        password: form.password,
        confirmPassword: form.confirmPassword,
        phone: form.phone,
      });

      setMsg({
        type: "success",
        text: "สมัครสมาชิกสำเร็จ! กำลังพาไปหน้า Login...",
      });
      setTimeout(() => navigate("/login"), 800);
    } catch (err) {
      const text =
        err?.response?.data?.message || "สมัครไม่สำเร็จ กรุณาลองใหม่";
      setMsg({ type: "error", text });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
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
          {/* Left - Bee Character */}
          <div className="w-full lg:w-1/2 bg-white flex items-center justify-center py-8 lg:py-0">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 lg:gap-8">
              {/* User Avatar Circle */}
              <div className="w-24 h-24 sm:w-32 sm:h-32 lg:w-48 lg:h-48 rounded-full bg-gradient-to-b from-sky-300 to-sky-400 flex items-center justify-center">
                <svg className="w-16 h-16 sm:w-20 sm:h-20 lg:w-32 lg:h-32 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-7xl xl:text-9xl font-light text-sky-400">Sign Up</h1>
            </div>
          </div>

          {/* Right - Register form */}
          <div className="w-full lg:w-1/2 bg-white flex items-center justify-center px-6 sm:px-12 py-8 lg:py-0">
            <div className="w-full max-w-md">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-gray-900 mb-2">
                Create an account
              </h2>
              <p className="text-sm text-gray-600 mb-6 lg:mb-8">Enter your details below</p>

              {/* Form (submit แบบตัวล่าง) */}
              <form onSubmit={onSubmit} className="space-y-4 sm:space-y-6">
                <div>
                  <input
                    type="text"
                    name="name"
                    placeholder="ชื่อจริง"
                    value={form.name}
                    onChange={onChange}
                    required
                    className="w-full px-0 py-2 sm:py-3 border-0 border-b border-gray-300 bg-transparent text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:outline-none transition-colors text-sm sm:text-base"
                  />
                </div>

                <div>
                  <input
                    type="text"
                    name="username"
                    placeholder="ชื่อผู้ใช้"
                    value={form.username}
                    onChange={onChange}
                    required
                    className="w-full px-0 py-2 sm:py-3 border-0 border-b border-gray-300 bg-transparent text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:outline-none transition-colors text-sm sm:text-base"
                  />
                </div>

                <div>
                  <input
                    type="email"
                    name="email"
                    placeholder="อีเมล"
                    value={form.email}
                    onChange={onChange}
                    required
                    className="w-full px-0 py-2 sm:py-3 border-0 border-b border-gray-300 bg-transparent text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:outline-none transition-colors text-sm sm:text-base"
                  />
                </div>

                <div>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="เบอร์โทร"
                    value={form.phone}
                    onChange={onChange}
                    required
                    className="w-full px-0 py-2 sm:py-3 border-0 border-b border-gray-300 bg-transparent text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:outline-none transition-colors text-sm sm:text-base"
                  />
                </div>

                <div className="relative">
                  <input
                    type={showPwd ? "text" : "password"}
                    name="password"
                    placeholder="รหัสผ่าน"
                    value={form.password}
                    onChange={onChange}
                    required
                    className="w-full px-0 py-2 sm:py-3 pr-10 border-0 border-b border-gray-300 bg-transparent text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:outline-none transition-colors text-sm sm:text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                    aria-label={showPwd ? "Hide password" : "Show password"}
                  >
                    {showPwd ? (
                      <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
                    ) : (
                      <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </button>
                </div>

                <div className="relative">
                  <input
                    type={showConfirmPwd ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="ยืนยันรหัสผ่าน"
                    value={form.confirmPassword}
                    onChange={onChange}
                    required
                    className="w-full px-0 py-2 sm:py-3 pr-10 border-0 border-b border-gray-300 bg-transparent text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:outline-none transition-colors text-sm sm:text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                    aria-label={showConfirmPwd ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showConfirmPwd ? (
                      <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
                    ) : (
                      <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </button>
                </div>

                {/* Message display */}
                {msg.text && (
                  <div
                    className={`p-3 rounded text-sm ${
                      msg.type === "error"
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : "bg-green-50 text-green-700 border border-green-200"
                    }`}
                    role="alert"
                  >
                    {msg.text}
                  </div>
                )}

                {/* Submit button */}
                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-sky-400 text-white py-3 px-4 rounded hover:bg-sky-500 transition-colors text-sm font-medium disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {loading ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
                  </button>
                </div>

                {/* Login link */}
                <div className="text-center pt-2">
                  <span className="text-xs sm:text-sm text-gray-500">
                    มีบัญชีอยู่แล้ว?{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/login")}
                      className="text-sky-400 hover:underline font-medium"
                    >
                      เข้าสู่ระบบ
                    </button>
                  </span>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Footer */}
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
                  1618 Pracharat Road 1, Wong Sawang Subdistrict,<br className="hidden sm:block" />
                  Bang Sue District, Bangkok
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
