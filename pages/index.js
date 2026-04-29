import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-12">
          📱 SWD Assignment 2
        </h1>
        
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Part A - Assignment 1 */}
          <Link href="/part-a" className="group">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300 transform hover:-translate-y-1">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2"></div>
              <div className="p-6">
                <div className="text-4xl mb-4">🎬</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-purple-600 transition">
                  Part A: Cinema Booking
                </h2>
                <p className="text-gray-600">
                  Ticket booking system with mobile validation and movie/showtime selection.
                </p>
                <div className="mt-4 text-purple-600 font-semibold">
                  Go to application →
                </div>
              </div>
            </div>
          </Link>
          
          {/* Part B & C - Assignment 1 */}
          <Link href="/part-b-c" className="group">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300 transform hover:-translate-y-1">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2"></div>
              <div className="p-6">
                <div className="text-4xl mb-4">🏠</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition">
                  Part B & C: Appliance Inventory (JSON)
                </h2>
                <p className="text-gray-600">
                  Registration system with server-side validation, sticky forms, XSS sanitization, and JSON storage.
                </p>
                <div className="mt-4 text-blue-600 font-semibold">
                  Go to application →
                </div>
              </div>
            </div>
          </Link>

          {/* NEW - Assignment 2: Add Appliance */}
          <Link href="/add" className="group">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300 transform hover:-translate-y-1">
              <div className="bg-gradient-to-r from-green-500 to-teal-500 h-2"></div>
              <div className="p-6">
                <div className="text-4xl mb-4">➕</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-green-600 transition">
                  Assignment 2: Add Appliance
                </h2>
                <p className="text-gray-600">
                  Add new appliance with user details to MySQL database.
                </p>
                <div className="mt-4 text-green-600 font-semibold">
                  Go to application →
                </div>
              </div>
            </div>
          </Link>

          {/* NEW - Assignment 2: Search Appliance */}
          <Link href="/search" className="group">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300 transform hover:-translate-y-1">
              <div className="bg-gradient-to-r from-orange-500 to-red-500 h-2"></div>
              <div className="p-6">
                <div className="text-4xl mb-4">🔍</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-orange-600 transition">
                  Assignment 2: Search Appliance
                </h2>
                <p className="text-gray-600">
                  Search appliances by serial number from MySQL database.
                </p>
                <div className="mt-4 text-orange-600 font-semibold">
                  Go to application →
                </div>
              </div>
            </div>
          </Link>

          {/* NEW - Assignment 2: Update Appliance */}
          <Link href="/update" className="group">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300 transform hover:-translate-y-1">
              <div className="bg-gradient-to-r from-yellow-500 to-amber-500 h-2"></div>
              <div className="p-6">
                <div className="text-4xl mb-4">✏️</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-yellow-600 transition">
                  Assignment 2: Update Appliance
                </h2>
                <p className="text-gray-600">
                  Update appliance and user details in MySQL database.
                </p>
                <div className="mt-4 text-yellow-600 font-semibold">
                  Go to application →
                </div>
              </div>
            </div>
          </Link>

          {/* NEW - Assignment 2: Delete Appliance */}
          <Link href="/delete" className="group">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300 transform hover:-translate-y-1">
              <div className="bg-gradient-to-r from-red-500 to-pink-500 h-2"></div>
              <div className="p-6">
                <div className="text-4xl mb-4">🗑️</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-red-600 transition">
                  Assignment 2: Delete Appliance
                </h2>
                <p className="text-gray-600">
                  Delete appliances by serial number from MySQL database.
                </p>
                <div className="mt-4 text-red-600 font-semibold">
                  Go to application →
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}