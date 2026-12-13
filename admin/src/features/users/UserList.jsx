export default function UserList({ users, page, setPage, pageSize, onSelectUser }) {
  const totalPages = Math.max(1, Math.ceil(users.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedUsers = users.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <section className="panel table-panel">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Wishlist</th>
              <th>Registered On</th>
            </tr>
          </thead>
          <tbody>
            {pagedUsers.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>
                  No registered users found.
                </td>
              </tr>
            ) : (
              pagedUsers.map((u) => (
                <tr
                  key={u._id}
                  className="clickable-row"
                  onClick={() => onSelectUser(u)}
                >
                  <td><span className="event-link-btn">{u.name}</span></td>
                  <td>{u.email}</td>
                  <td><code style={{ textTransform: 'uppercase' }}>{u.role}</code></td>
                  <td>{u.wishlist?.length || 0} saved</td>
                  <td>
                    {u.createdAt ? new Date(u.createdAt).toLocaleString() : 'Seeded'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <span>
          Showing {(safePage - 1) * pageSize + (users.length ? 1 : 0)}–
          {Math.min(safePage * pageSize, users.length)} of {users.length} users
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
