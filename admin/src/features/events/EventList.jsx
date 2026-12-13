import { Plus, PlusCircle, Pencil, Trash2 } from 'lucide-react';
import CustomSelect from '../../components/common/CustomSelect';

export default function EventList({
  events,
  page,
  setPage,
  pageSize,
  setPageSize,
  onAddNew,
  onOpenDetails,
  onAddSeats,
  onEdit,
  onDelete,
}) {
  const totalPages = Math.max(1, Math.ceil(events.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedEvents = events.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
        <button type="button" className="btn btn-primary" onClick={onAddNew}>
          <Plus size={16} /> Add Event
        </button>
      </div>

      <section className="panel table-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Event</th>
                <th>Category</th>
                <th>Date &amp; Time</th>
                <th>Price</th>
                <th>Seats</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagedEvents.map((evt) => (
                <tr key={evt._id}>
                  <td><code>{evt.eventCode}</code></td>
                  <td>
                    <button
                      type="button"
                      className="event-link-btn"
                      title={evt.name}
                      onClick={() => onOpenDetails(evt)}
                    >
                      {evt.name}
                    </button>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                      {evt.venue}, {evt.city}
                    </div>
                  </td>
                  <td>{evt.category}</td>
                  <td>{new Date(evt.dateTime).toLocaleString()}</td>
                  <td>${evt.ticketPrice}</td>
                  <td>{evt.seatsAvailable}</td>
                  <td>
                    <div className="actions-cell">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onAddSeats(evt)}
                        title="Add seats"
                      >
                        <PlusCircle size={14} /> +Seats
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onEdit(evt)}
                        title="Edit event"
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onDelete(evt._id)}
                        title="Delete event"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination-bar">
          <span>
            Showing {(safePage - 1) * pageSize + (events.length ? 1 : 0)}–
            {Math.min(safePage * pageSize, events.length)} of {events.length} events
          </span>
          <div className="pagination-controls">
            <CustomSelect
              compact
              value={pageSize}
              onChange={(val) => {
                setPageSize(Number(val));
                setPage(1);
              }}
              options={[
                { value: 5, label: '5 / page' },
                { value: 8, label: '8 / page' },
                { value: 12, label: '12 / page' },
              ]}
              ariaLabel="Rows per page"
            />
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
    </>
  );
}
