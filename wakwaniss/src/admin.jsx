import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import './NoticesBoard.css';

export default function AdminPanel() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [type, setType] = useState('Notice');
  const [date, setDate] = useState('');
  const [month, setMonth] = useState('');

  // Tracks the ID of the notice currently being edited (null if posting new)
  const [editingId, setEditingId] = useState(null);

  const ADMIN_USER = 'admin';
  const ADMIN_PASS = 'school123';

  const handleLogin = (e) => {
    e.preventDefault();
    if (usernameInput === ADMIN_USER && passwordInput === ADMIN_PASS) {
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Invalid Username or Password!');
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchNotices();
    }
  }, [isLoggedIn]);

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

  
  async function handleSubmitNotice(e) {
    e.preventDefault();
    if (!title.trim() || !text.trim() || !date.trim() || !month.trim()) {
      alert('Please fill out all fields!');
      return;
    }

    setLoading(true);

    if (editingId) {
      const { error } = await supabase
        .from('notices')
        .update({ 
          title: title, 
          text: text, 
          type: type, 
          date: date, 
          month: month.toUpperCase() 
        })
        .eq('id', editingId);

      if (error) {
        console.error('Error updating notice:', error);
        alert('Failed to update notice.');
      } else {
        setNotices(notices.map(n => n.id === editingId ? { ...n, title, text, type, date, month: month.toUpperCase() } : n));
        resetForm();
      }
    } else {
      // --- INSERT NEW NOTICE ---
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
        setNotices([data[0], ...notices]);
        resetForm();
      }
    }

    setLoading(false);
  }

  // Handle Deleting a Notice
  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;

    const { error } = await supabase
      .from('notices')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting notice:', error);
      alert('Failed to delete notice.');
    } else {
      setNotices(notices.filter(n => n.id !== id));
      if (editingId === id) resetForm();
    }
  }

  // Load an existing notice into the form inputs for editing
  function handleStartEdit(notice) {
    setEditingId(notice.id);
    setTitle(notice.title);
    setText(notice.text);
    setType(notice.type);
    setDate(notice.date);
    setMonth(notice.month);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setText('');
    setType('Notice');
    setDate('');
    setMonth('');
  }

  // --- IF NOT LOGGED IN, SHOW LOGIN FORM ---
  if (!isLoggedIn) {
    return (
      <div className="notices-container">
        <h2>Admin Login</h2>
        <form onSubmit={handleLogin} className="admin-notice-form">
          <input
            type="text"
            placeholder="Admin Username"
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
            className="admin-input"
          />
          <input
            type="password"
            placeholder="Admin Password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className="admin-input"
          />
          {loginError && <p className="error-text">{loginError}</p>}
          <button type="submit" className="notice-btn">Login</button>
        </form>
      </div>
    );
  }

  // --- IF LOGGED IN, SHOW ADMIN DASHBOARD & FORM ---
  return (
    <div className="notices-container">
      <div className="admin-header-row">
        <h2>School Notice Board (Admin Panel)</h2>
        <button onClick={() => setIsLoggedIn(false)} className="logout-btn">Logout</button>
      </div>

      {/* Dynamic Form (Switches between 'Publish' and 'Update') */}
      <form onSubmit={handleSubmitNotice} className="admin-notice-form">
        <h3 className="form-heading">{editingId ? 'Edit Notice' : 'Post New Notice'}</h3>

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

        <div className="form-actions">
          <button type="submit" className="notice-btn" disabled={loading}>
            {loading ? 'Saving...' : editingId ? 'Update Notice' : 'Publish Notice'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="cancel-btn">
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Notice Feed with Edit & Delete Controls */}
      <div className="notices-list">
        {notices.length === 0 ? (
          <p className="no-notices">No notices available.</p>
        ) : (
          notices.map((notice) => (
            <div key={notice.id} className="notice-card admin-card">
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

              <div className="admin-card-actions">
                <button onClick={() => handleStartEdit(notice)} className="edit-btn" title="Edit Notice">
                  ✎
                </button>
                <button onClick={() => handleDelete(notice.id)} className="delete-btn" title="Delete Notice">
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}