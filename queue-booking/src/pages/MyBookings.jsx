// src/pages/MyBookings.jsx
import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import TopNavbar from "../components/TopNavbar";

/** รวม date (YYYY-MM-DD หรือ ISO) + time (HH:mm[:ss] optional) เป็น Date (โซนเครื่องผู้ใช้) */
function combineLocalDateTime(dateStr, timeStr) {
  if (!dateStr) return null;
  const pureDate = String(dateStr).split("T")[0];
  const [y, m, d] = pureDate.split("-").map((v) => Number(v));
  let hh = 0, mm = 0, ss = 0;
  if (timeStr) {
    const parts = String(timeStr).split(":").map((v) => Number(v));
    hh = parts[0] ?? 0;
    mm = parts[1] ?? 0;
    ss = parts[2] ?? 0;
  }
  const dt = new Date(y || 0, (m || 1) - 1, d || 1, hh, mm, ss);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function StatusBadge({ status }) {
  const map = {
    pending: "bg-gradient-to-r from-amber-50 to-orange-50 text-amber-800 border border-amber-200",
    confirmed: "bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-800 border border-emerald-200",
    completed: "bg-gradient-to-r from-slate-50 to-gray-50 text-slate-700 border border-slate-200",
    canceled: "bg-gradient-to-r from-rose-50 to-red-50 text-rose-800 border border-rose-200",
  };
  const label =
    {
      pending: "รอยืนยัน",
      confirmed: "ยืนยันแล้ว",
      completed: "เสร็จสิ้น",
      canceled: "ยกเลิกแล้ว",
    }[status] || status;

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ${map[status] || "bg-gray-100 text-gray-600 border border-gray-200"}`}>
      {label}
    </span>
  );
}

function QueueBadge({ queueNo, queuesBefore, isQueued }) {
  if (!isQueued) {
    return (
      <div className="inline-flex items-center rounded-lg bg-gradient-to-r from-emerald-500 to-green-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
        <div className="mr-1.5 h-2 w-2 rounded-full bg-white opacity-80"></div>
        ได้ที่นั่งทันที
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="inline-flex items-center rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
        คิวที่ {queueNo}
      </div>
      {queuesBefore > 0 && (
        <div className="text-xs text-gray-600">
          <span className="rounded-md bg-indigo-50 px-2 py-1 font-medium text-indigo-700">
            มีคิวก่อนหน้า {queuesBefore} คิว
          </span>
        </div>
      )}
    </div>
  );
}

function BookingRow({ appt, onCancel, canCancel }) {
  const dateText = useMemo(() => {
    const dt = combineLocalDateTime(appt.date, appt.time);
    if (!dt) return `${appt.date ?? ""} ${appt.time ?? ""}`.trim() || "-";
    return dt.toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
  }, [appt.date, appt.time]);

  const isQueued = appt.queue_no !== null && Number(appt.queue_no) > 0;
  const queuesBefore = Number(appt.queues_before || 0);

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 transition-all duration-200 hover:shadow-md hover:ring-gray-200">
      {/* Status indicator line */}
      <div className={`absolute left-0 top-0 h-full w-1 ${
        appt.status === 'confirmed' ? 'bg-emerald-500' :
        appt.status === 'pending' ? 'bg-amber-500' :
        appt.status === 'completed' ? 'bg-slate-400' :
        'bg-rose-500'
      }`}></div>
      
      <div className="p-6 pl-8">
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-gray-900">
                {appt.branch_name || `สาขา #${appt.branch_id}`}
              </h3>
              <StatusBadge status={appt.status} />
            </div>
            <div className="mb-3">
              <QueueBadge 
                queueNo={appt.queue_no}
                queuesBefore={queuesBefore}
                isQueued={isQueued}
              />
            </div>
          </div>

          {canCancel && appt.status !== "canceled" && appt.status !== "completed" && (
            <button
              onClick={() => onCancel?.(appt)}
              className="rounded-xl bg-gradient-to-r from-rose-500 to-red-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-rose-600 hover:to-red-600 hover:shadow-md"
            >
              ยกเลิกการจอง
            </button>
          )}
        </div>

        {/* Details Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-gray-50 p-3">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">ประเภทโต๊ะ</div>
            <div className="mt-1 font-semibold text-gray-900">
              {appt.type_name || `#${appt.type_id}`}
            </div>
          </div>
          
          <div className="rounded-lg bg-gray-50 p-3">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">วัน-เวลา</div>
            <div className="mt-1 font-semibold text-gray-900">{dateText}</div>
          </div>
          
          <div className="rounded-lg bg-gray-50 p-3">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">ระยะเวลา</div>
            <div className="mt-1 font-semibold text-gray-900">{appt.duration ?? 90} นาที</div>
          </div>
          
          <div className="rounded-lg bg-gray-50 p-3">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">จำนวนคน</div>
            <div className="mt-1 font-semibold text-gray-900">{appt.guest_count} คน</div>
          </div>
        </div>

        {/* Deposit Amount */}
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-emerald-800">มัดจำ</span>
            <span className="text-lg font-bold text-emerald-900">
              ฿{Number(appt.deposit_amount || 0).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Note */}
        {appt.note && (
          <div className="mt-4 rounded-lg bg-blue-50 p-3">
            <div className="text-xs font-medium text-blue-600 uppercase tracking-wider">หมายเหตุ</div>
            <div className="mt-1 text-sm text-blue-800">{appt.note}</div>
          </div>
        )}

        {/* Booking ID */}
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
          <span className="text-xs text-gray-400">หมายเลขการจอง</span>
          <span className="font-mono text-xs font-medium text-gray-600">#{appt.appointment_id}</span>
        </div>
      </div>
    </div>
  );
}

export default function MyBookings() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const load = async () => {
    setErr(""); setOk(""); setLoading(true);
    try {
      const { data } = await api.get("/api/appointments/my");
      setItems(data.appointments || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "โหลดรายการจองไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const canCancel = (appt) => appt.status === "pending" || appt.status === "confirmed";

  const onCancel = async (appt) => {
    setErr(""); setOk("");
    try {
      await api.patch(`/api/appointments/${appt.appointment_id}/cancel`);
      setOk(`ยกเลิกการจอง #${appt.appointment_id} สำเร็จ`);
      load();
    } catch (e) {
      setErr(e?.response?.data?.message || "ยกเลิกไม่สำเร็จ");
    }
  };

  const grouped = useMemo(() => {
    const order = { pending: 1, confirmed: 2, completed: 3, canceled: 4 };
    return [...items].sort(
      (a, b) =>
        (order[a.status] || 9) - (order[b.status] || 9) ||
        (a.date < b.date ? 1 : -1) ||
        (a.time < b.time ? 1 : -1)
    );
  }, [items]);

  return (
    <>
      <TopNavbar title="MY BOOKINGS" active="bookings" />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 pt-14">
        <div className="mx-auto w-full max-w-6xl px-4 py-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">การจองของฉัน</h1>
            <p className="text-gray-600">จัดการและติดตามสถานะการจองทั้งหมดของคุณ</p>
          </div>

          {/* Alerts */}
          {err && (
            <div className="mb-6 rounded-xl border border-rose-200 bg-gradient-to-r from-rose-50 to-red-50 p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-rose-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3 text-sm font-medium text-rose-800">{err}</div>
              </div>
            </div>
          )}

          {ok && (
            <div className="mb-6 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-green-50 p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3 text-sm font-medium text-emerald-800">{ok}</div>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="mb-6 flex items-center justify-between rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-blue-50 px-3 py-2">
                <span className="text-sm font-semibold text-blue-900">รวม {items.length} รายการ</span>
              </div>
            </div>
            <button 
              onClick={load} 
              disabled={loading}
              className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-600 hover:to-indigo-600 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "กำลังโหลด..." : "รีเฟรช"}
            </button>
          </div>

          {/* Content */}
          {loading ? (
            <div className="grid gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-48 animate-pulse rounded-2xl bg-white shadow-sm ring-1 ring-gray-100" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">ยังไม่มีการจอง</h3>
              <p className="text-gray-500 mb-4">เริ่มต้นการจองแรกของคุณเลย</p>
              <button className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-600 hover:to-indigo-600">
                จองเลย
              </button>
            </div>
          ) : (
            <div className="grid gap-6">
              {grouped.map((appt) => (
                <BookingRow
                  key={appt.appointment_id}
                  appt={appt}
                  canCancel={canCancel(appt)}
                  onCancel={onCancel}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}