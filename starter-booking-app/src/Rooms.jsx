import {useEffect, useState} from 'react';

const DEFAULT_DATE = '2026-12-14';

export default function Rooms({onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [selectedDate, setSelectedDate] = useState(DEFAULT_DATE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setRooms(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  if (loading && rooms.length === 0) {
    return <p className="status-text">Đang tải danh sách phòng...</p>;
  }

  if (error && rooms.length === 0) {
    return <p className="error-text">{error}</p>;
  }

  return (
    <section aria-label="Danh sách phòng họp">
      <div className="rooms-toolbar">
        <p className="rooms-subtitle">Chọn phòng họp phù hợp và đặt lịch nhanh chóng</p>
        <label className="rooms-date-field">
          <span>Ngày xem lịch</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value || DEFAULT_DATE)}
          />
        </label>
      </div>
      {error && <p className="error-text">{error}</p>}
      {rooms.length === 0 ? (
        <div className="empty-state">
          <p>Chưa có phòng họp nào.</p>
        </div>
      ) : (
        <div className="room-grid">
          {rooms.map((room) => (
            <article key={room.id} className="room-card">
              <div className="room-card-info">
                <h2 className="room-name">{room.name}</h2>
                <p className="room-capacity">Sức chứa: {room.capacity} người</p>
                <p className="room-bookings-count">{room.bookingCount ?? 0} lịch trong ngày</p>
              </div>
              <button
                type="button"
                className="btn-primary room-book-btn"
                onClick={() => onBookRoom(room.id)}
              >
                Đặt phòng này
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
