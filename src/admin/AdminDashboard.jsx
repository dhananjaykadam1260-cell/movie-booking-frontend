
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import api from "../services/api";
import "./AdminDashboard.css";

const COLORS = ["#f84464", "#6366f1", "#10b981", "#f59e0b"];

function AdminDashboard() {
  const [stats, setStats] = useState({
    movies: 0, theatres: 0, screens: 0,
    shows: 0, bookings: 0, users: 0, revenue: 0
  });

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        moviesRes, theatresRes, screensRes,
        showsRes, bookingsRes, usersRes
      ] = await Promise.all([
        api.get("/movies"),
        api.get("/theatres"),
        api.get("/screens"),
        api.get("/shows"),
        api.get("/bookings"),
        api.get("/auth/users")
      ]);

      const movies = moviesRes.data || [];
      const theatres = theatresRes.data || [];
      const screens = screensRes.data || [];
      const shows = showsRes.data || [];
      const allBookings = bookingsRes.data || [];
      const users = usersRes.data || [];

      const totalRevenue = allBookings
        .filter(b => b.status !== "CANCELLED")
        .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

      setBookings(allBookings);

      setStats({
        movies: movies.length,
        theatres: theatres.length,
        screens: screens.length,
        shows: shows.length,
        bookings: allBookings.length,
        users: users.length,
        revenue: totalRevenue
      });

    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  const successfulBookings = bookings.filter(
    b => b.status !== "CANCELLED"
  );

  const statusData = Object.entries(
    bookings.reduce((acc, booking) => {
      const status = booking.status || "UNKNOWN";
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const monthlyMap = {};

  successfulBookings.forEach(booking => {
    const rawDate =
      booking.bookingDate ||
      booking.createdAt ||
      booking.bookingTime ||
      booking.date;

    if (!rawDate) return;

    const date = new Date(rawDate);
    if (Number.isNaN(date.getTime())) return;

    const month = date.toLocaleString("en-IN", {
      month: "short",
      year: "2-digit"
    });

    monthlyMap[month] =
      (monthlyMap[month] || 0) +
      Number(booking.totalAmount || 0);
  });

  const monthlyRevenue = Object.entries(monthlyMap)
    .map(([month, revenue]) => ({ month, revenue }));

  const formatCurrency = value =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  if (loading) {
    return <div className="admin-dashboard-loading">
      Loading dashboard...
    </div>;
  }

  return (
    <div className="admin-dashboard">

      <div className="dashboard-heading">
        <div>
          <span>OVERVIEW</span>
          <h1>Admin Dashboard</h1>
          <p>Overview of your movie booking platform.</p>
        </div>

        <button onClick={loadDashboard} className="dashboard-refresh">
          ↻ Refresh
        </button>
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      <div className="dashboard-card-grid">
        <DashboardCard title="Movies" value={stats.movies} icon="🎬" link="/admin/movies" />
        <DashboardCard title="Theatres" value={stats.theatres} icon="🏢" link="/admin/theatres" />
        <DashboardCard title="Screens" value={stats.screens} icon="📺" link="/admin/screens" />
        <DashboardCard title="Shows" value={stats.shows} icon="🎟️" link="/admin/shows" />
        <DashboardCard title="Bookings" value={stats.bookings} icon="📋" link="/admin/bookings" />
        <DashboardCard title="Users" value={stats.users} icon="👥" link="/admin/users" />
      </div>

      <div className="dashboard-revenue">
        <div>
          <span>TOTAL REVENUE</span>
          <h2>{formatCurrency(stats.revenue)}</h2>
          <p>Revenue from non-cancelled bookings</p>
        </div>
        <div className="dashboard-revenue-icon">₹</div>
      </div>

      {/* Revenue Bar Chart */}
      <div className="dashboard-chart-card">
        <div className="chart-heading">
          <div>
            <h3>Monthly Revenue</h3>
            <p>Revenue generated month by month</p>
          </div>
          <span className="chart-tag">REVENUE</span>
        </div>

        {monthlyRevenue.length > 0 ? (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={v => `₹${v}`} />
              <Tooltip formatter={v => formatCurrency(v)} />
              <Bar dataKey="revenue" fill="#f84464" radius={[7, 7, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="chart-empty">
            No booking date information available for monthly revenue.
          </div>
        )}
      </div>

      {/* Pie Charts */}
      <div className="dashboard-pie-grid">

        <div className="dashboard-chart-card">
          <div className="chart-heading">
            <div>
              <h3>Booking Status</h3>
              <p>Booking distribution by status</p>
            </div>
          </div>

          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={55}
                  paddingAngle={3}
                  label
                >
                  {statusData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-empty">No booking data available.</div>
          )}
        </div>

        <div className="dashboard-chart-card">
          <div className="chart-heading">
            <div>
              <h3>Revenue Distribution</h3>
              <p>Successful vs cancelled booking value</p>
            </div>
          </div>

          {bookings.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={[
                    {
                      name: "Non-cancelled",
                      value: successfulBookings.reduce(
                        (sum, b) => sum + Number(b.totalAmount || 0), 0
                      )
                    },
                    {
                      name: "Cancelled",
                      value: bookings
                        .filter(b => b.status === "CANCELLED")
                        .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0)
                    }
                  ].filter(item => item.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={55}
                  paddingAngle={3}
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#f84464" />
                </Pie>
                <Tooltip formatter={v => formatCurrency(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-empty">No revenue data available.</div>
          )}
        </div>

      </div>

      <div className="dashboard-actions">
        <h3>Quick Actions</h3>
        <div className="dashboard-action-grid">
          <Link to="/admin/movies">Manage Movies</Link>
          <Link to="/admin/theatres">Manage Theatres</Link>
          <Link to="/admin/screens">Manage Screens</Link>
          <Link to="/admin/shows">Manage Shows</Link>
          <Link to="/admin/bookings">View Bookings</Link>
          <Link to="/admin/users">View Users</Link>
        </div>
      </div>

    </div>
  );
}

function DashboardCard({ title, value, icon, link }) {
  return (
    <Link to={link} className="dashboard-stat-card">
      <div className="dashboard-stat-icon">{icon}</div>
      <div>
        <span>{title}</span>
        <strong>{value}</strong>
      </div>
    </Link>
  );
}

export default AdminDashboard;
