import { ArrowLeft, UploadCloud } from 'lucide-react';
import CustomSelect from '../../components/common/CustomSelect';

export default function EventForm({
  editingId,
  form,
  setForm,
  allCategories,
  onAddCategory,
  onDeleteCategory,
  isDragging,
  setIsDragging,
  onImageUpload,
  onImageDrop,
  onSubmit,
  onCancel,
}) {
  return (
    <section className="panel form-panel-compact">
      <div className="dash-panel-head" style={{ marginBottom: 10 }}>
        <h2 style={{ fontSize: '1.1rem' }}>
          {editingId ? 'Update Event' : 'Create New Event'}
        </h2>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
          <ArrowLeft size={14} /> Back to Events
        </button>
      </div>

      <form onSubmit={onSubmit}>
        <div className="form-grid-compact">
          <div className="form-group">
            <label>Unique Event Code</label>
            <input
              required
              value={form.eventCode}
              onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
              placeholder="EVT-2027-01"
            />
          </div>
          <div className="form-group">
            <label>Event Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Summer Rock Festival"
            />
          </div>
          <div className="form-group">
            <label>Venue</label>
            <input
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="Grand Arena"
            />
          </div>
          <div className="form-group">
            <label>City</label>
            <input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <CustomSelect
              value={form.category}
              onChange={(val) => setForm({ ...form, category: val })}
              options={allCategories}
              onAddOption={onAddCategory}
              onDeleteOption={onDeleteCategory}
              addPlaceholder="Add new category..."
              ariaLabel="Category"
            />
          </div>
          <div className="form-group">
            <label>Date &amp; Time</label>
            <input
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Ticket Price ($)</label>
            <input
              type="number"
              min="0"
              required
              value={form.ticketPrice}
              onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Seats Available</label>
            <input
              type="number"
              min="0"
              required
              value={form.seatsAvailable}
              onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Rating (0 - 5)</label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Reviews Label</label>
            <input
              type="text"
              value={form.reviews}
              onChange={(e) => setForm({ ...form, reviews: e.target.value })}
              placeholder="e.g. 2.4k+"
            />
          </div>
          <div className="form-group">
            <label>Promo Code</label>
            <input
              type="text"
              value={form.promoCode}
              onChange={(e) => setForm({ ...form, promoCode: e.target.value })}
              placeholder="e.g. MERN20"
            />
          </div>
          <div className="form-group">
            <label>Promo Discount (%)</label>
            <input
              type="number"
              min="0"
              max="90"
              value={form.promoDiscount}
              onChange={(e) => setForm({ ...form, promoDiscount: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Event Image</label>
            <div
              className={`image-dropzone ${isDragging ? 'dragging' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onImageDrop}
            >
              {form.image ? (
                <div className="dropzone-preview-row">
                  <img src={form.image} alt="Preview" className="dropzone-thumb" />
                  <div className="dropzone-preview-info">
                    <strong>Image Ready</strong>
                    <span>Drag a new image or click to replace</span>
                  </div>
                  <div className="actions-cell">
                    <label className="btn btn-secondary btn-sm" style={{ margin: 0 }}>
                      Replace
                      <input
                        type="file"
                        accept="image/*"
                        onChange={onImageUpload}
                        style={{ display: 'none' }}
                      />
                    </label>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setForm({ ...form, image: '' })}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label className="dropzone-empty">
                  <UploadCloud size={20} className="dropzone-icon" />
                  <span>
                    <strong>Drag &amp; drop</strong> event image here, or{' '}
                    <u>click to upload</u>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onImageUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              )}
            </div>
          </div>

          <div className="form-group" style={{ justifyContent: 'flex-end' }}>
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                padding: '7px 10px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                background: '#f8f7ff',
              }}
            >
              <input
                type="checkbox"
                checked={form.showOnHome}
                onChange={(e) => setForm({ ...form, showOnHome: e.target.checked })}
              />
              <span>Show on Home Page (Featured Events)</span>
            </label>
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 10 }}>
          <label>Description</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="actions-cell">
          <button type="submit" className="btn btn-primary btn-sm">
            {editingId ? 'Save Changes' : 'Create Event'}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
