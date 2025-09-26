import { useEffect, useMemo, useState } from "react";
import TopNav from "../components/TopNavbar"; // ⬅️ import ตัวใหม่

// Mock navigation for demo (replace with actual react-router-dom in your project)
const useNavigate = () => (path) => console.log(`Navigate to: ${path}`);

// Mock API object (replace with actual API import in your project)
const api = {
  get: async (url, options) => {
    // This would be replaced with actual API calls in production
    console.log(`API GET: ${url}`, options);
    
    // Mock data for demonstration
    if (url === "/api/catalog/brands") {
      return {
        data: {
          brands: [
            { brand_id: 1, name: "SUKI_TENHO", logo_url: "/logos/suki-tenho.png" },
            { brand_id: 2, name: "SUSHIRO", logo_url: "/logos/sushiro.png" },
            { brand_id: 3, name: "HOTPOT MAN", logo_url: "/logos/hotpot-man.png" },
            { brand_id: 4, name: "MK", logo_url: "/logos/mk.png" },
            { brand_id: 5, name: "SOBRILL and SHABU", logo_url: "/logos/sobrill.png" },
          ]
        }
      };
    }
    if (url === "/api/catalog/branches") {
      return {
        data: {
          branches: [
            { branch_id: 1, brand_id: 1, name: "On Thanon", image_url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop" },
            { branch_id: 2, brand_id: 2, name: "Central Westgate", image_url: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop" },
            { branch_id: 3, brand_id: 3, name: "Salon", image_url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop" },
            { branch_id: 4, brand_id: 4, name: "Marketplace Wong Sawang", image_url: "https://images.unsplash.com/photo-1564540574859-0dfb63293365?w=400&h=300&fit=crop" },
            { branch_id: 5, brand_id: 5, name: "Marketplace Wong Sawang", image_url: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=300&fit=crop" },
          ]
        }
      };
    }
    if (url === "/api/catalog/branch-table-types") {
      return {
        data: {
          items: [
            { branch_id: 1, type_id: 1, name: "โต๊ะเล็ก", min_capacity: 2, max_capacity: 4, total_slots: 10 },
            { branch_id: 2, type_id: 2, name: "โต๊ะกลาง", min_capacity: 4, max_capacity: 6, total_slots: 8 },
            { branch_id: 3, type_id: 3, name: "โต๊ะใหญ่", min_capacity: 6, max_capacity: 8, total_slots: 5 },
            { branch_id: 4, type_id: 4, name: "โต๊ะ VIP", min_capacity: 8, max_capacity: 12, total_slots: 3 },
            { branch_id: 5, type_id: 5, name: "โต๊ะครอบครัว", min_capacity: 4, max_capacity: 6, total_slots: 6 },
          ]
        }
      };
    }
    return { data: {} };
  },
  post: async (url, data) => {
    console.log(`API POST: ${url}`, data);
    return { data: { appointment_id: 12345 } };
  }
};

// helper: YYYY-MM-DD (วันนี้)
function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

// ช่วยต่อ URL รูปให้ถูกเสมอ
const API = (import.meta?.env?.VITE_API_URL || "").replace(/\/+$/, "");
function toSrc(u) {
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  return u.startsWith("/") ? `${API}${u}` : `${API}/${u}`;
}

const FIXED_DURATION = 120;
const DEFAULT_GUEST = 2;

export default function BookTable() {
  const navigate = useNavigate();

  const [brands, setBrands] = useState([]);
  const [branches, setBranches] = useState([]);
  const [typesByBranch, setTypesByBranch] = useState({});
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [pick, setPick] = useState(null);
  const [pickTime, setPickTime] = useState("");
  const [booking, setBooking] = useState(false);

  const date = todayStr();

  useEffect(() => {
    (async () => {
      try {
        const [b, br] = await Promise.all([
          api.get("/api/catalog/brands"),
          api.get("/api/catalog/branches"),
        ]);
        setBrands(b.data.brands || []);
        setBranches(br.data.branches || []);
      } catch (e) {
        setErr(e?.response?.data?.message || "โหลดแบรนด์/สาขาไม่สำเร็จ");
      }
    })();
  }, []);

  useEffect(() => {
    if (!branches.length) {
      setTypesByBranch({});
      return;
    }
    const ctrl = new AbortController();
    (async () => {
      try {
        setLoading(true);
        try {
          const { data } = await api.get("/api/catalog/branch-table-types", { signal: ctrl.signal });
          const byBranch = {};
          for (const it of data?.items || []) {
            (byBranch[it.branch_id] ||= []).push({
              type_id: it.type_id,
              name: it.name,
              min_capacity: it.min_capacity,
              max_capacity: it.max_capacity,
              total_slots: it.total_slots ?? null,
            });
          }
          setTypesByBranch(byBranch);
          return;
        } catch {
          const jobs = branches.map((br) =>
            api
              .get("/api/availability/table-types", {
                params: {
                  branch_id: br.branch_id, date, time: "00:00",
                  guest: DEFAULT_GUEST, duration: FIXED_DURATION,
                },
                signal: ctrl.signal,
              })
              .then((res) => [
                br.branch_id,
                (res.data?.items || []).map((x) => ({
                  type_id: x.type_id,
                  name: x.name,
                  min_capacity: x.min_capacity,
                  max_capacity: x.max_capacity,
                  total_slots: x.total_slots ?? null,
                })),
              ])
              .catch(() => [br.branch_id, []])
          );
          const pairs = await Promise.all(jobs);
          setTypesByBranch(Object.fromEntries(pairs));
        }
      } catch (e) {
        if (e.name !== "CanceledError") setErr("โหลดประเภทโต๊ะไม่สำเร็จ");
      } finally {
        setLoading(false);
      }
    })();
    return () => ctrl.abort();
  }, [branches, date]);

  // group branches by brand
  const brandToBranches = useMemo(() => {
    const m = {};
    for (const br of branches) {
      const key = String(br.brand_id ?? "unknown");
      (m[key] ||= []).push(br);
    }
    return m;
  }, [branches]);

  const brandById = (id) => brands.find((b) => b.brand_id === Number(id));
  const brandName = (id) => brandById(id)?.name || "Brand";
  const brandLogo = (id) => toSrc(brandById(id)?.logo_url || "");

  function openPick(branch, type) {
    setErr(""); setOk(""); setPick({ branch, type }); setPickTime("");
  }

  async function confirmBook() {
    if (!pick || !pickTime) { setErr("กรุณาเลือกเวลา"); return; }
    setErr(""); setOk(""); setBooking(true);
    try {
      const payload = {
        branch_id: Number(pick.branch.branch_id),
        type_id: Number(pick.type.type_id),
        date, time: pickTime, duration: FIXED_DURATION,
        guest_count: DEFAULT_GUEST, deposit_amount: 0, note: "",
      };
      const rs = await api.post("/api/appointments", payload);
      setOk(`จองสำเร็จ หมายเลขการจอง #${rs.data?.appointment_id}`);
      setPick(null);
    } catch (e) {
      const code = e?.response?.status;
      setErr(code === 401 ? "กรุณาเข้าสู่ระบบก่อนทำการจอง" : (e?.response?.data?.message || "จองไม่สำเร็จ"));
    } finally {
      setBooking(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav
        title="DINEUP"
        active="home"
        onHome={() => navigate("/book")}
        onBooking={() => navigate("/MyBookings")}
        onMe={() => navigate("/profile")}
      />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {err && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {err}
          </div>
        )}
        {ok && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
            {ok}
          </div>
        )}

        {/* Today New Arrivals Badge */}
        <div className="flex items-center mb-3">
          <div className="w-1 h-6 bg-blue-500 rounded-full mr-3"></div>
          <span className="text-blue-600 text-sm font-medium">Today New Arrivals</span>
        </div>

        {/* Best of today section */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-5">Best of the today food list update</h2>
          
          {/* Restaurant cards grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="bg-white rounded-lg overflow-hidden shadow-sm animate-pulse">
                  <div className="h-32 bg-gray-200"></div>
                  <div className="p-3">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {branches.slice(0, 5).map((branch) => {
                const brand = brandById(branch.brand_id);
                const types = typesByBranch[branch.branch_id] || [];
                const firstType = types[0];
                const branchImage = toSrc(branch.image_url);
                
                return (
                  <div 
                    key={branch.branch_id} 
                    className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => firstType && openPick(branch, firstType)}
                  >
                    <div className="h-32 overflow-hidden bg-gray-100">
                      {branchImage ? (
                        <img
                          src={branchImage}
                          alt={brand?.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-bold text-gray-900 text-sm truncate">{brand?.name}</h3>
                      <p className="text-gray-600 text-xs truncate">{branch.name}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="text-center mt-6">
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-2.5 rounded-lg text-sm font-medium transition-colors">
              View All Restaurant
            </button>
          </div>
        </section>

        {/* Explore Restaurant Badge */}
        <div className="flex items-center mb-3">
          <div className="w-1 h-6 bg-blue-500 rounded-full mr-3"></div>
          <span className="text-blue-600 text-sm font-medium">Explore Restaurant</span>
        </div>

        {/* Check your city section */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Check your city Near by Restaurant</h2>
          
          <div className="bg-white rounded-lg shadow-sm">
            <div className="divide-y divide-gray-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-4 animate-pulse">
                    <div className="flex items-center space-x-4">
                      <div className="w-14 h-14 bg-gray-200 rounded-full"></div>
                      <div>
                        <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-24"></div>
                      </div>
                    </div>
                    <div className="w-20 h-9 bg-gray-200 rounded-lg"></div>
                  </div>
                ))
              ) : (
                branches.map((branch) => {
                  const brand = brandById(branch.brand_id);
                  const types = typesByBranch[branch.branch_id] || [];
                  const logo = brandLogo(branch.brand_id);
                  
                  return (
                    <div key={branch.branch_id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className="w-14 h-14 rounded-full bg-white border-2 border-gray-200 overflow-hidden flex items-center justify-center">
                          {logo ? (
                            <img
                              src={logo}
                              alt={brand?.name}
                              className="w-12 h-12 object-contain"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                              <span className="text-gray-400 text-xs font-bold">
                                {brand?.name?.slice(0, 2).toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{brand?.name}</h3>
                          <p className="text-gray-600 text-sm">{branch.name}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          if (types?.length) {
                            openPick(branch, types[0]);
                          } else {
                            setErr("สาขานี้ยังไม่มีประเภทโต๊ะ");
                          }
                        }}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-7 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        Book
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Modal for time selection */}
        {pick && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">เลือกเวลาจอง</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="space-y-2 text-sm">
                    <div><span className="text-gray-600">วันที่:</span> <span className="font-semibold">{date}</span></div>
                    <div><span className="text-gray-600">สาขา:</span> <span className="font-semibold">{pick.branch.name}</span></div>
                    <div><span className="text-gray-600">ประเภทโต๊ะ:</span> <span className="font-semibold">{pick.type.name}</span></div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">เลือกเวลา</label>
                <input
                  type="time"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={pickTime}
                  onChange={(e) => setPickTime(e.target.value)}
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setPick(null)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={confirmBook}
                  disabled={booking || !pickTime}
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {booking ? "กำลังจอง..." : "ยืนยันการจอง"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}