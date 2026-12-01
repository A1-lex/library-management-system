import { useState } from 'react';

// placeholder list, Week 5 will load real spaces from the API
const SPACES = ['Study Room A', 'Study Room B', 'Meeting Room', 'Quiet Zone'];

// local date as YYYY-MM-DD, used as the minimum for the date input
const today = new Date().toLocaleDateString('en-CA');

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    space: SPACES[0],
    date: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSubmitted(null);

    // HH:MM strings compare correctly as plain strings
    if (form.endTime <= form.startTime) {
      setError('End time must be after start time');
      return;
    }

    // In Week 5, this payload will be POSTED to the bookings endpoint
    setSubmitted(form);
  };

  return (
    <form onSubmit={handleSubmit} className="booking-form">
      <h2>Book a Space</h2>
      {error && <p className="error">{error}</p>}

      <label>
        Space
        <select name="space" value={form.space} onChange={handleChange}>
          {SPACES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>

      <label>
        Date
        <input type="date" name="date" min={today}
          value={form.date} onChange={handleChange} required />
      </label>

      <label>
        Start time
        <input type="time" name="startTime"
          value={form.startTime} onChange={handleChange} required />
      </label>

      <label>
        End time
        <input type="time" name="endTime"
          value={form.endTime} onChange={handleChange} required />
      </label>

      <button type="submit">Book space</button>

      {submitted && (
        <p className="success">
          Ready to send: {submitted.space} on {submitted.date},{' '}
          {submitted.startTime} to {submitted.endTime}
        </p>
      )}
    </form>
  );
}