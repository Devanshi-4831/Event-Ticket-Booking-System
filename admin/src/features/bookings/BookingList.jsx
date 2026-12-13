export default function BookingList({ bookings, page, setPage, pageSize }) {
  const totalPages = Math.max(1, Math.ceil(bookings.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedBookings = bookings.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <section className="panel table-panel">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>User</th>
              <th>Event</th>
              <th>Tickets</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {pagedBookings.map((bk) => (
              <tr key={bk._id}>
                <td><code>{bk.bookingCode}</code></td>
                <td>{bk.user?.name || bk.user?.email}</td>
                <td>{bk.event?.name || 'Deleted Event'}</td>
                <td>{bk.tickets}</td>
                <td>${bk.totalPrice}</td>
                <td>{bk.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <span>
          Showing {(safePage - 1) * pageSize + (bookings.length ? 1 : 0)}–
          {Math.min(safePage * pageSize, bookings.length)} of {bookings.length} bookings
        </span>
        <div className="pagination-controls">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <span>
            Page <strong>{safePage}</strong> of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
