
import { useState, useEffect } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000";

function App() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Events");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [role, setRole] = useState(localStorage.getItem("role") || "user");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [password, setPassword] = useState("");
  const [page, setPage] = useState("login");
  const [message, setMessage] = useState("");
  const [bookings, setBookings] = useState([]);
  const [newEvent, setNewEvent] = useState({
  title: "",
  venue: "",
  description: "",
  event_date: "",
  total_seats: 100,
  ticket_price: "",
  event_code: "",
  category: "Workshops"
});
  async function login(e) {
    e.preventDefault();

  const data = {
  email: email,
  password: password
};

    try {
      const response = await fetch(`${API}/login`, {
        method: "POST",
       headers: { "Content-Type": "application/json" },
body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.detail || "Login failed");

      localStorage.setItem("token", result.access_token);
      setToken(result.access_token);
      localStorage.setItem("role", result.role);
      setRole(result.role);
      setMessage("Login successful!");
      setPage("events");
    } catch (error) {
      setMessage(error.message);
    }
  }
  async function register(e) {
  e.preventDefault();

  try {
    const response = await fetch(`${API}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || "Registration failed");
    }

    setMessage("Registration successful! Please login.");
    setPage("login");
  } catch (error) {
    setMessage(error.message);
  }
}

  async function loadEvents() {
    try {
      const response = await fetch(`${API}/events`);
      const data = await response.json();
      setEvents(data);
    } catch {
      setMessage("Could not load events");
    }
  }

  async function loadBookings() {
    const response = await fetch(`${API}/my-bookings`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    setBookings(data);
  }

  async function bookTicket(eventId) {
    const count = Number(prompt("Enter number of tickets:"));

    if (!count || count < 1) return;

    const response = await fetch(`${API}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        event_id: eventId,
        ticket_count: count,
      }),
    });

    const data = await response.json();
    setMessage(response.ok ? "Tickets booked successfully!" : data.detail);
    loadEvents();
  }

  async function cancelBooking(id) {
    const response = await fetch(`${API}/bookings/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await response.json();
    setMessage(data.message || data.detail);
    loadBookings();
    loadEvents();
  }
  async function createEvent(e) {
  e.preventDefault();

  try {
    const response = await fetch(`${API}/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...newEvent,
        total_seats: Number(newEvent.total_seats),
        ticket_price: Number(newEvent.ticket_price),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not create event");
    }

    setMessage("Event created successfully!");
    setNewEvent({
      title: "",
      venue: "",
      description: "",
      event_date: "",
      total_seats: 100,
      ticket_price: "",
      event_code: "",
      category: "Workshops",
    });

    loadEvents();
  } catch (error) {
    setMessage(error.message);
  }
}
async function updateEvent(event) {
  const title = prompt("Event Title:", event.title);
  if (title === null) return;

  const venue = prompt("Venue:", event.venue);
  if (venue === null) return;

  const description = prompt("Description:", event.description);
  if (description === null) return;

  const ticket_price = Number(prompt("Ticket Price:", event.ticket_price));
  if (!ticket_price || ticket_price < 1) return;

  try {
    const response = await fetch(`${API}/events/${event.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...event,
        title,
        venue,
        description,
        ticket_price,
        event_date: event.event_date,
        total_seats: event.total_seats,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Update failed");
    }

    setMessage("Event updated successfully!");
    loadEvents();
  } catch (error) {
    setMessage(error.message);
  }
}
async function deleteEvent(id) {
  if (!window.confirm("Are you sure you want to delete this event?")) return;

  const response = await fetch(`${API}/events/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  setMessage(data.message || data.detail);
  loadEvents();
}

async function addSeats(id) {
  const seats = Number(prompt("Enter number of seats to add:"));

  if (!Number.isInteger(seats) || seats < 1) return;

  const response = await fetch(
    `${API}/events/${id}/add-seats?seats=${seats}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const data = await response.json();
  setMessage(data.message || data.detail);
  loadEvents();
}
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken("");
    setRole("user");
    setPage("login");
}
    

  useEffect(() => {
    if (token) {
      loadEvents();
      setPage("events");
    }
  }, [token]);

  return (
    <div className="app">
      <header className="site-header">
  <h2 className="logo">
    Event<span>Booking</span>
  </h2>

  {token && (
    <nav className="main-nav">
      <button onClick={() => setPage("events")}>Explore Events</button>
      {role === "admin" && (
  <button onClick={() => setPage("admin")}>
    Admin Dashboard
  </button>
)}
      <button onClick={() => {
        setPage("bookings");
        loadBookings();
      }}>
        My Bookings
      </button>

      <button onClick={logout}>Logout</button>
    </nav>
  )}
</header>

      {message && <p className="message">{message}</p>}

      {!token ? (
        <form className="login-box" onSubmit={isRegister ? register : login}>
          <h1 className="login-title">
  {isRegister ? "Create Account" : "Welcome Back!"}
</h1>
<p>
  {isRegister
    ? "Register to book your favourite events."
    : "Login to book your favourite events."}
</p>
          {isRegister && (
  <input
    type="text"
    placeholder="Full Name"
    value={name}
    onChange={(e) => setName(e.target.value)}
    required
  />
)}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">
  {isRegister ? "Register" : "Login"}
</button>
<p
  className="switch-auth"
  onClick={() => setIsRegister(!isRegister)}
>
  {isRegister
    ? "Already have an account? Login"
    : "New user? Create an account"}
</p>
               </form>
      ) : page === "admin" && role === "admin" ? (
        <main className="events-page">
          <h1>Admin Dashboard</h1>
          <h2>Create New Event</h2>

          <form className="login-box" onSubmit={createEvent}>
            <input
              placeholder="Event Title"
              value={newEvent.title}
              onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
              required
            />

            <input
              placeholder="Venue"
              value={newEvent.venue}
              onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
              required
            />

            <input
              placeholder="Description"
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
              required
            />

            <input
              type="datetime-local"
              value={newEvent.event_date}
              onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
              required
            />

            <input
              type="number"
              placeholder="Total Seats"
              value={newEvent.total_seats}
              onChange={(e) => setNewEvent({ ...newEvent, total_seats: e.target.value })}
              min="1"
              required
            />

            <input
              type="number"
              placeholder="Ticket Price"
              value={newEvent.ticket_price}
              onChange={(e) => setNewEvent({ ...newEvent, ticket_price: e.target.value })}
              min="1"
              required
            />

            <input
              placeholder="Event Code"
              value={newEvent.event_code}
              onChange={(e) => setNewEvent({ ...newEvent, event_code: e.target.value })}
              required
            />

            <select
              value={newEvent.category}
              onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
            >
              <option>Technology</option>
              <option>Workshops</option>
              <option>Music</option>
              <option>Business</option>
              <option>Education</option>
            </select>

            <button type="submit">Create Event</button>
          </form>

          <h2>Manage Existing Events</h2>

          <div className="event-list">
            {events.map((event) => (
              <div className="event-card" key={event.id}>
                <h3>{event.title}</h3>
                <p>Venue: {event.venue}</p>
                <p>Available Seats: {event.available_seats}</p>
                 <button onClick={() => updateEvent(event)}>
                 Update Event
                 </button>
                <button onClick={() => addSeats(event.id)}>
                  Add Seats
                </button>

                <button onClick={() => deleteEvent(event.id)}>
                  Delete Event
                </button>
              </div>
            ))}
          </div>
        </main>
      ) : page === "events" ? (
<main className="events-page">
 <section className="hero-banner">
    <div className="hero-content">
      <span className="hero-tag">EXPERIENCE SOMETHING SPECIAL</span>
      <h1>Discover Events.<br />Create Memories.</h1>
      <p>
        Find exciting events, explore new experiences
        and book your tickets with ease.
      </p>
      <button onClick={() =>
        document.getElementById("events-section").scrollIntoView({
          behavior: "smooth"
        })
      }>
        Explore Events →
      </button>
    </div>
  </section>
<div className="category-section">
  <h2>Explore Categories</h2>

  <div className="category-buttons">
  {["All Events", "Technology", "Workshops", "Music", "Business", "Education"].map((category) => (
    <button
      key={category}
      className={selectedCategory === category ? "active-category" : ""}
      onClick={() => setSelectedCategory(category)}
    >
      {category}
    </button>
  ))}
</div>
</div>
<h1 id="events-section">Explore Upcoming Events</h1>
  <input
  type="text"
  placeholder="Search events..."
value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  className="event-search"
/>
  <p>Find and book your favourite events.</p>
          <div className="event-list">
           {events
  .filter((event) =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase())
  )
  .filter((event) =>
    selectedCategory === "All Events" ||
    event.category === selectedCategory
  )
  .map((event) => (
              <div className="event-card" key={event.id}>
<p className="event-category">{event.category}</p>
                <img
  className="event-image"
  src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800"
  alt="Technology workshop"
/>
                <h2>{event.title}</h2>
                <p>{event.description}</p>
                <p>
  Date: {new Date(event.event_date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  })}
</p>
                <p>Available Seats: {event.available_seats}</p>
                <h3>₹{event.ticket_price}</h3>
                <button
                  disabled={event.available_seats < 1}
                  onClick={() => bookTicket(event.id)}
                >
                  Book Tickets
                </button>
              </div>
            ))}
          </div>
        </main>
      ) : (
        <main>
          <h1>My Bookings</h1>
          {bookings.map((booking) => (
            <div className="event-card" key={booking.id}>
              <h3>Booking #{booking.id}</h3>
              <p>Tickets: {booking.ticket_count}</p>
              <p>Total: ₹{booking.total_price}</p>
              <p>Status: {booking.status}</p>
              {booking.status === "confirmed" && (
                <button onClick={() => cancelBooking(booking.id)}>
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </main>
      )}
    </div>
  );
}

export default App;
