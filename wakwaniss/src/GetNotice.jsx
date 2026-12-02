import { useState, useEffect } from 'react';
import { supabase } from './supabase.js';
import './StudentNotice.css';

export default function StudentNoticeBoard() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch notices from Supabase when the student opens the page
  useEffect(() => {
    let isMounted = true;

    async function fetchNotices() {
      const { data, error } = await supabase
        .from('notices')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching notices:', error);
      } else if (isMounted) {
        setNotices(data);
      }

      if (isMounted) {
        setLoading(false);
      }
    }

    fetchNotices();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="notices-container">
      <h2>Notice Board</h2>

      {loading ? (
        <p className="no-notices">Loading notices...</p>
      ) : notices.length === 0 ? (
        <p className="no-notices">No notices available at the moment.</p>
      ) : (
   
        <div className="notices-list">
          {notices.map((notice) => (
            <div key={notice.id} className="notice-card">
             
              <div className="notice-date-box">
                <span className="notice-month">{notice.month}</span>
                <span className="notice-day">{notice.date}</span>
              </div>

          
              <div className="notice-content">
                <span className={`notice-badge ${notice.type ? notice.type.toLowerCase() : 'notice'}`}>
                  {notice.type}
                </span>
                <h3 className="notice-title">{notice.title}</h3>
                <p className="notice-text">{notice.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}