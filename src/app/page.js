import Link from 'next/link';
import pool from '@/lib/db';
import StatsCard from '@/components/StatsCard';
import Card from '@/components/Card';

// Force dynamic rendering - no caching
export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getStats() {
  try {
    const [users] = await pool.query('SELECT COUNT(*) as count FROM Users');
    const [listings] = await pool.query('SELECT COUNT(*) as count FROM Food_Listings');
    const [activeListings] = await pool.query('SELECT COUNT(*) as count FROM Food_Listings WHERE status_id = 1');
    const [requests] = await pool.query('SELECT COUNT(*) as count FROM Requests');
    const [pendingRequests] = await pool.query('SELECT COUNT(*) as count FROM Requests WHERE request_status_id = 1');
    const [assignments] = await pool.query('SELECT COUNT(*) as count FROM Assignments');
    const [feedback] = await pool.query('SELECT COUNT(*) as count, AVG(rating) as avgRating FROM Feedback');
    
    // Get recent activity
    const [recentListings] = await pool.query(`
      SELECT fl.listing_id, u.name as donor_name, fc.category_name, fl.quantity, ls.status_name
      FROM Food_Listings fl
      LEFT JOIN Users u ON fl.user_id = u.user_id
      LEFT JOIN Food_Categories fc ON fl.category_id = fc.category_id
      LEFT JOIN Listing_Status ls ON fl.status_id = ls.status_id
      ORDER BY fl.listing_id DESC LIMIT 5
    `);
    
    const [recentRequests] = await pool.query(`
      SELECT r.request_id, u.name as requester_name, rs.status_name, r.request_time
      FROM Requests r
      LEFT JOIN Users u ON r.requested_by = u.user_id
      LEFT JOIN Request_Status rs ON r.request_status_id = rs.request_status_id
      ORDER BY r.request_id DESC LIMIT 5
    `);
    
    return {
      users: users[0].count,
      listings: listings[0].count,
      activeListings: activeListings[0].count,
      requests: requests[0].count,
      pendingRequests: pendingRequests[0].count,
      assignments: assignments[0].count,
      feedback: feedback[0].count,
      avgRating: feedback[0].avgRating ? Number(feedback[0].avgRating).toFixed(1) : '0.0',
      recentListings,
      recentRequests,
    };
  } catch (error) {
    console.error('Database error:', error);
    return { 
      users: 0, listings: 0, activeListings: 0, requests: 0, 
      pendingRequests: 0, assignments: 0, feedback: 0, avgRating: '0.0',
      recentListings: [], recentRequests: []
    };
  }
}

export default async function Dashboard() {
  const stats = await getStats();

  const cards = [
    { title: 'Total Users', count: stats.users, href: '/users', color: 'blue', icon: '👥', subtitle: 'Registered users' },
    { title: 'Food Listings', count: stats.listings, href: '/food-listings', color: 'green', icon: '🍲', subtitle: `${stats.activeListings} available` },
    { title: 'Requests', count: stats.requests, href: '/requests', color: 'yellow', icon: '📋', subtitle: `${stats.pendingRequests} pending` },
    { title: 'Assignments', count: stats.assignments, href: '/assignments', color: 'purple', icon: '🚚', subtitle: 'Deliveries tracked' },
  ];

  const quickLinks = [
    { href: '/users', icon: '👥', title: 'Manage Users', description: 'Add, edit, or remove users from the system' },
    { href: '/food-listings', icon: '🍲', title: 'Food Listings', description: 'Manage food donations and availability' },
    { href: '/requests', icon: '📋', title: 'Handle Requests', description: 'Process food donation requests' },
    { href: '/assignments', icon: '🚚', title: 'Track Deliveries', description: 'Manage volunteer assignments' },
    { href: '/feedback', icon: '⭐', title: 'View Feedback', description: 'See ratings and comments' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome to the Food Donation Management System</p>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            href="/food-listings" 
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-sm font-medium"
          >
            <span className="mr-2">+</span> New Listing
          </Link>
        </div>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <StatsCard
            key={card.href}
            title={card.title}
            value={card.count}
            icon={card.icon}
            href={card.href}
            color={card.color}
            subtitle={card.subtitle}
          />
        ))}
      </div>

      {/* Feedback Summary */}
      <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Overall Rating</h3>
            <p className="text-gray-500 text-sm">{stats.feedback} total reviews</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-4xl font-bold text-amber-600">{stats.avgRating}</span>
            <span className="text-3xl">⭐</span>
          </div>
        </div>
      </Card>

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Listings */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Recent Listings</h2>
            <Link href="/food-listings" className="text-green-600 hover:text-green-700 text-sm font-medium">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {stats.recentListings.length === 0 ? (
              <p className="text-gray-500 text-sm py-4 text-center">No listings yet</p>
            ) : (
              stats.recentListings.map((listing) => (
                <div key={listing.listing_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🍲</span>
                    <div>
                      <p className="font-medium text-gray-800">{listing.category_name || 'Unknown Category'}</p>
                      <p className="text-sm text-gray-500">by {listing.donor_name || 'Unknown'} · Qty: {listing.quantity}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    listing.status_name === 'Available' ? 'bg-green-100 text-green-700' :
                    listing.status_name === 'Reserved' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {listing.status_name || 'Unknown'}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Recent Requests */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Recent Requests</h2>
            <Link href="/requests" className="text-green-600 hover:text-green-700 text-sm font-medium">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {stats.recentRequests.length === 0 ? (
              <p className="text-gray-500 text-sm py-4 text-center">No requests yet</p>
            ) : (
              stats.recentRequests.map((request) => (
                <div key={request.request_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">📋</span>
                    <div>
                      <p className="font-medium text-gray-800">Request #{request.request_id}</p>
                      <p className="text-sm text-gray-500">by {request.requester_name || 'Unknown'}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    request.status_name === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                    request.status_name === 'Approved' ? 'bg-green-100 text-green-700' :
                    request.status_name === 'Rejected' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {request.status_name || 'Unknown'}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Quick Links */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {quickLinks.map((link) => (
            <Link 
              key={link.href} 
              href={link.href} 
              className="group p-4 border border-gray-100 rounded-xl hover:border-green-200 hover:bg-green-50/50 transition-all duration-200"
            >
              <span className="text-2xl mb-2 block">{link.icon}</span>
              <h3 className="font-medium text-gray-800 group-hover:text-green-700 transition-colors">{link.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{link.description}</p>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
