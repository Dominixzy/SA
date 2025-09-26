import { useState } from "react";
import TopNav from "../components/TopNavbar"; // ⬅️ import ตัวใหม่

// Mock navigation
const useNavigate = () => (path) => console.log(`Navigate to: ${path}`);

// Mock API
const api = {
  post: async (url, data) => {
    console.log(`API POST: ${url}`, data);
    return { 
      data: { 
        queue_number: 40,
        estimated_wait: 30,
        appointment_id: 12345 
      } 
    };
  }
};

// Breadcrumb Component
function Breadcrumb({ items }) {
  return (
    <div className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
      {items.map((item, index) => (
        <div key={index} className="flex items-center">
          {index > 0 && <span className="mx-2">/</span>}
          <span className={index === items.length - 1 ? 'text-gray-900' : 'hover:text-blue-500 cursor-pointer'}>
            {item}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function BookingDetailPage() {
  const navigate = useNavigate();
  const [guestCount, setGuestCount] = useState(0);
  const [selectedSize, setSelectedSize] = useState(5); // Default 5 persons
  const [note, setNote] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [queueData, setQueueData] = useState(null);

  const handleGuestCountChange = (action) => {
    if (action === 'minus' && guestCount > 0) {
      setGuestCount(guestCount - 1);
    } else if (action === 'plus') {
      setGuestCount(guestCount + 1);
    }
  };

  const handleBookNow = async () => {
    setIsBooking(true);
    try {
      const response = await api.post('/api/queue/book', {
        restaurant_id: 1,
        branch: 'ON TIWANON',
        party_size: selectedSize,
        guest_count: guestCount,
        note: note
      });
      
      setQueueData(response.data);
      setBookingSuccess(true);
      
      // Redirect to booking page after 2 seconds
      setTimeout(() => {
        navigate('/booking');
      }, 2000);
    } catch (error) {
      console.error('Booking failed:', error);
    } finally {
      setIsBooking(false);
    }
  };

  if (bookingSuccess && queueData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <TopNav 
          title="DINEUP"
          active="booking"
          onHome={() => navigate('/home')}
          onBooking={() => navigate('/booking')}
          onMe={() => navigate('/me')}
        />
        
        <div className="max-w-2xl mx-auto px-4 py-12">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Successful!</h2>
            <p className="text-gray-600 mb-6">Your queue number is</p>
            
            <div className="bg-blue-500 text-white text-4xl font-bold py-4 px-8 rounded-xl inline-block mb-4">
              {queueData.queue_number}
            </div>
            
            <p className="text-sm text-gray-500 mb-6">
              Estimated wait time: {queueData.estimated_wait} minutes
            </p>
            
            <p className="text-sm text-gray-500">Redirecting to booking page...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav 
        title="DINEUP"
        active="booking"
        onHome={() => navigate('/home')}
        onBooking={() => navigate('/booking')}
        onMe={() => navigate('/me')}
      />
      
      <div className="max-w-6xl mx-auto px-4 py-6">
        <Breadcrumb items={['Booking', 'SUKI-TEENO!']} />
        
        <div className="bg-white rounded-2xl shadow-sm p-8">
          {/* Restaurant Header */}
          <div className="flex items-center space-x-6 mb-8">
            <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center">
              <div className="text-white text-center">
                <div className="text-xs">SUKI</div>
                <div className="text-lg font-bold">TEENO!</div>
              </div>
            </div>
            
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">SUKI-TEENO!</h1>
              <p className="text-gray-600">ON TIWANON</p>
            </div>
            
            <div className="bg-blue-500 text-white px-6 py-3 rounded-lg">
              <div className="text-2xl font-bold">40 Queue</div>
              <div className="text-xs">Current wait time</div>
            </div>
          </div>
          
          {/* Party Size Selection */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <button
              onClick={() => setSelectedSize(2)}
              className={`py-4 px-6 rounded-lg border-2 transition-all ${
                selectedSize === 2 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-lg font-semibold">1 - 2</div>
              <div className="text-sm text-gray-500">persons</div>
            </button>
            
            <button
              onClick={() => setSelectedSize(4)}
              className={`py-4 px-6 rounded-lg border-2 transition-all ${
                selectedSize === 4 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-lg font-semibold">3 - 4</div>
              <div className="text-sm text-gray-500">persons</div>
            </button>
            
            <button
              onClick={() => setSelectedSize(6)}
              className={`py-4 px-6 rounded-lg border-2 transition-all ${
                selectedSize === 6 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-lg font-semibold">4+</div>
              <div className="text-sm text-gray-500">persons</div>
            </button>
          </div>
          
          {/* Guest Counter */}
          <div className="flex items-center justify-center space-x-6 mb-8">
            <button
              onClick={() => handleGuestCountChange('minus')}
              className="w-12 h-12 rounded-lg border-2 border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>
            
            <div className="bg-blue-500 text-white px-8 py-3 rounded-lg">
              <span className="text-3xl font-bold">{guestCount}</span>
            </div>
            
            <button
              onClick={() => handleGuestCountChange('plus')}
              className="w-12 h-12 rounded-lg border-2 border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
          
          {/* Note Section */}
          <div className="mb-8">
            <label className="text-sm text-gray-600 mb-2 block">Note :</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Type a message..."
              className="w-full px-4 py-3 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="3"
            />
          </div>
          
          {/* Book Now Button */}
          <div className="text-center">
            <button
              onClick={handleBookNow}
              disabled={isBooking || guestCount === 0}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white px-12 py-3 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed"
            >
              {isBooking ? 'Booking...' : 'Book Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}