import React, { useState, useEffect } from 'react';
import { supabase } from './supabase.js';
import './NoticesBoard.css';

export default function AdminNoticeBoard() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form input states matching your exact database columns
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [type, setType] = useState('Notice'); // Default type
  const [date, setDate] = useState('');
  const [month, setMonth] = useState('');

  // 1. Fetch notices from Supabase when component loads
  useEffect(() => {
    fetchNotices();
  }, []);

  async function fetchNotices() {
    const { data, error } = await supabase
      .from('notices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching notices:', error);
    } else {
      setNotices(data);
    }
  }

  // 2. Handle Admin Posting a New Notice
  async function handleAddNotice(e) {
    e.preventDefault();
    if (!title.trim() || !text.trim() || !date.trim() || !month.trim()) {
      alert('Please fill out all fields!');
      return;
    }

    setLoading(true);

    // Insert row matching all mandatory schema columns
    const { data, error } = await supabase
      .from('notices')
      .insert([
        { 
          title: title, 
          text: text, 
          type: type, 
          date: date, 
          month: month.toUpperCase() 
        }
      ])
      .select();

    if (error) {
      console.error('Error adding notice:', error);
      alert('Failed to post notice.');
    } else {
      // Add new item to state instantly and reset form
      setNotices([data[0], ...notices]);
      setTitle('');
      setText('');
      setDate('');
      setMonth('');
    }

    setLoading(false);
  }

  return (
    <div className="notices-container">
      <h2>School Notice Board (Admin Panel)</h2>

      {/* Admin Post Form */}
      <form onSubmit={handleAddNotice} className="admin-notice-form">
        <input
          type="text"
          placeholder="Notice Title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="admin-input"
        />

        <textarea
          placeholder="Notice Details/Text..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="admin-textarea"
        />

        <div className="form-row">
          <select value={type} onChange={(e) => setType(e.target.value)} className="admin-select">
            <option value="Notice">Notice</option>
            <option value="Event">Event</option>
            <option value="Admission">Admission</option>
          </select>

          <input
            type="text"
            placeholder="Date (e.g. 08)"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="admin-input-small"
          />

          <input
            type="text"
            placeholder="Month (e.g. JUN)"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="admin-input-small"
          />
        </div>

        <button type="submit" className="notice-btn" disabled={loading}>
          {loading ? 'Posting...' : 'Publish Notice'}
        </button>
      </form>

      {/* Notice Feed rendered using your gorgeous layout */}
      <div className="notices-list">
        {notices.length === 0 ? (
          <p className="no-notices">No notices available.</p>
        ) : (
          notices.map((notice) => (
            <div key={notice.id} className="notice-card">
              <div className="notice-date-box">
                <span className="notice-month">{notice.month}</span>
                <span className="notice-day">{notice.date}</span>
              </div>

              <div className="notice-content">
                <span className={`notice-badge ${notice.type.toLowerCase()}`}>
                  {notice.type}
                </span>
                <h3 className="notice-title">{notice.title}</h3>
                <p className="notice-text">{notice.text}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}