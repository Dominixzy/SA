// src/pages/Profile.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import TopNavbar from "../components/TopNavbar";

function InputField({ label, value, onChange, type = "text", placeholder = "" }) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    </div>
  );
}

function SidebarLink({ title, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
        isActive
          ? "bg-blue-50 text-blue-700"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      {title}
    </button>
  );
}

export default function Profile() {
  const navigate = useNavigate();

  const [me, setMe] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [activeSection, setActiveSection] = useState("profile");

  // Profile form
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function load() {
    setErr(""); setOk(""); setLoading(true);
    try {
      const [{ data: meRes }, { data: apptRes }] = await Promise.all([
        api.get("/api/auth/me"),
        api.get("/api/appointments/my"),
      ]);
      const user = meRes.user || null;
      setMe(user);
      setAppointments(apptRes.appointments || []);
      
      // Populate form fields
      if (user) {
        setFirstName(user.first_name || "");
        setLastName(user.last_name || "");
        setEmail(user.email || "");
        setPhone(user.phone || "");
        setAddress(user.address || "");
      }
    } catch (e) {
      setErr(e?.response?.data?.message || "โหลดข้อมูลโปรไฟล์ไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleSaveProfile() {
    setErr(""); setOk("");
    try {
      await api.patch("/api/users/me", {
        first_name: firstName,
        last_name: lastName,
        phone,
        address,
      });
      setOk("บันทึกโปรไฟล์สำเร็จ");
      const user = JSON.parse(localStorage.getItem("user") || "null");
      if (user) {
        const updated = { ...user, first_name: firstName, last_name: lastName, phone, address };
        localStorage.setItem("user", JSON.stringify(updated));
      }
      load();
    } catch (e) {
      setErr(e?.response?.data?.message || "บันทึกไม่สำเร็จ");
    }
  }

  async function handleChangePassword() {
    setErr(""); setOk("");
    
    if (newPassword !== confirmPassword) {
      setErr("รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }
    
    if (newPassword.length < 6) {
      setErr("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }

    try {
      await api.patch("/api/users/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setOk("เปลี่ยนรหัสผ่านสำเร็จ");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      setErr(e?.response?.data?.message || "เปลี่ยนรหัสผ่านไม่สำเร็จ");
    }
  }

  const isEmployee = me?.role === "employee";

  if (loading) {
    return (
      <>
        <TopNavbar title="MY PROFILE" />
        <div className="min-h-screen bg-gray-50 pt-14">
          <div className="mx-auto w-full max-w-6xl px-4 py-8">
            <div className="animate-pulse">
              <div className="h-8 w-64 bg-gray-200 rounded mb-6"></div>
              <div className="grid grid-cols-4 gap-6">
                <div className="h-96 bg-gray-200 rounded"></div>
                <div className="col-span-3 h-96 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!me) {
    return (
      <>
        <TopNavbar title="MY PROFILE" />
        <div className="min-h-screen bg-gray-50 pt-14">
          <div className="mx-auto w-full max-w-6xl px-4 py-8">
            <div className="rounded-lg bg-white p-10 text-center text-gray-500 shadow">
              ไม่พบข้อมูลผู้ใช้
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <TopNavbar title="MY PROFILE" />
      
      <div className="min-h-screen bg-gray-50 pt-14">
        <div className="mx-auto w-full max-w-6xl px-4 py-8">
          
          {/* Breadcrumb */}
          <div className="mb-6 flex items-center space-x-2 text-sm text-gray-500">
            <span>Me</span>
            <span>/</span>
            <span className="text-gray-900">My Account</span>
          </div>

          {/* Welcome Message */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Manage My Account</h1>
              <p className="text-gray-600">
                Welcome! {me.first_name || me.username} {isEmployee && (
                  <button
                    onClick={() => navigate("/employee/queue")}
                    className="ml-2 text-sm text-blue-600 hover:text-blue-700 underline"
                  >
                    เมนูพนักงาน
                  </button>
                )}
              </p>
            </div>
          </div>

          {/* Messages */}
          {err && (
            <div className="mb-6 rounded-md bg-red-50 border border-red-200 px-4 py-3 text-red-700">
              {err}
            </div>
          )}
          {ok && (
            <div className="mb-6 rounded-md bg-green-50 border border-green-200 px-4 py-3 text-green-700">
              {ok}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <nav className="space-y-2">
                  <SidebarLink
                    title="My Profile"
                    isActive={activeSection === "profile"}
                    onClick={() => setActiveSection("profile")}
                  />
                  <SidebarLink
                    title="Booking History"
                    isActive={activeSection === "bookings"}
                    onClick={() => setActiveSection("bookings")}
                  />
                  <SidebarLink
                    title="Password Changes"
                    isActive={activeSection === "password"}
                    onClick={() => setActiveSection("password")}
                  />
                  <SidebarLink
                    title="Delete Account"
                    isActive={activeSection === "delete"}
                    onClick={() => setActiveSection("delete")}
                  />
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                
                {/* Profile Section */}
                {activeSection === "profile" && (
                  <div>
                    <h2 className="text-xl font-semibold text-blue-600 mb-6">Edit Your Profile</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <InputField
                        label="First Name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="กรุณาระบุชื่อจริง"
                      />
                      <InputField
                        label="Last Name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="กรุณาระบุนามสกุล"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                      <InputField
                        label="Email"
                        value={email}
                        onChange={() => {}} // Email is read-only
                        placeholder={me.email}
                      />
                      <InputField
                        label="Address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="กรุณาระบุที่อยู่"
                      />
                    </div>

                    <div className="mt-6">
                      <InputField
                        label="Phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="กรุณาระบุเบอร์โทรศัพท์"
                      />
                    </div>

                    <div className="mt-8 flex items-center gap-3">
                      <button
                        onClick={() => {
                          setFirstName(me.first_name || "");
                          setLastName(me.last_name || "");
                          setPhone(me.phone || "");
                          setAddress(me.address || "");
                        }}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveProfile}
                        className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                )}

                {/* Booking History Section */}
                {activeSection === "bookings" && (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Booking History</h2>
                    
                    {appointments.length ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">หมายเลข</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">สาขา</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">ประเภทโต๊ะ</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">วันที่-เวลา</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">จำนวนคน</th>
                              <th className="px-4 py-3 text-left font-medium text-gray-700">สถานะ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {appointments.map((a) => (
                              <tr key={a.appointment_id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 font-medium">#{a.appointment_id}</td>
                                <td className="px-4 py-3">{a.branch_name}</td>
                                <td className="px-4 py-3">{a.type_name}</td>
                                <td className="px-4 py-3">
                                  {a.date} {a.time?.slice(0,5)}
                                </td>
                                <td className="px-4 py-3">{a.guest_count} คน</td>
                                <td className="px-4 py-3">
                                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                    a.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                    a.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {a.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="text-gray-400 text-lg mb-2">📅</div>
                        <p className="text-gray-500">ยังไม่มีประวัติการจอง</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Password Changes Section */}
                {activeSection === "password" && (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Password Changes</h2>
                    
                    <div className="max-w-md space-y-6">
                      <InputField
                        label="Current Password"
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="รหัสผ่านปัจจุบัน"
                      />
                      <InputField
                        label="New Password"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="รหัสผ่านใหม่"
                      />
                      <InputField
                        label="Confirm New Password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="ยืนยันรหัสผ่านใหม่"
                      />
                    </div>

                    <div className="mt-8 flex items-center gap-3">
                      <button
                        onClick={() => {
                          setCurrentPassword("");
                          setNewPassword("");
                          setConfirmPassword("");
                        }}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleChangePassword}
                        className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                        disabled={!currentPassword || !newPassword || !confirmPassword}
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                )}

                {/* Delete Account Section */}
                {activeSection === "delete" && (
                  <div>
                    <h2 className="text-xl font-semibold text-red-600 mb-6">Delete Account</h2>
                    
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                      <div className="flex items-start gap-3">
                        <div className="text-red-400 text-xl">⚠️</div>
                        <div>
                          <h3 className="font-medium text-red-800 mb-2">
                            การลบบัญชีจะไม่สามารถเรียกคืนได้
                          </h3>
                          <p className="text-red-700 text-sm mb-4">
                            เมื่อคุณลบบัญชีแล้ว ข้อมูลทั้งหมดของคุณจะถูกลบออกจากระบบและไม่สามารถกู้คืนได้
                          </p>
                          <button
                            onClick={() => {
                              if (window.confirm("คุณแน่ใจหรือไม่ว่าต้องการลบบัญชี?")) {
                                // Handle delete account logic here
                                alert("ฟีเจอร์นี้ยังไม่เปิดใช้งาน");
                              }
                            }}
                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
                          >
                            Delete My Account
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Employee Branches Info */}
                    {me.employee_branches?.length > 0 && (
                      <div className="mt-6">
                        <h3 className="font-medium text-gray-900 mb-3">สาขาที่สังกัด</h3>
                        <div className="space-y-2">
                          {me.employee_branches.map((x) => (
                            <div key={`${x.branch_id}`} className="bg-gray-50 rounded-lg px-4 py-3">
                              <div className="font-medium text-gray-900">{x.brand_name}</div>
                              <div className="text-sm text-gray-600">{x.branch_name}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}