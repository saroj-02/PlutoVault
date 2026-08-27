import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Filter,
  Star,
  Edit2,
  Trash2,
  X,
  Check,
  Film,
  Tv,
  PlaySquare,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import api from '../services/api';

const CATEGORY_ICON = {
  Movie: Film,
  Series: Tv,
  Anime: PlaySquare,
};

const STATUS_OPTIONS = ['New', 'In Progress', 'Completed'];

const STATUS_COLOR = {
  New: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'In Progress': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  Completed: 'bg-green-500/20 text-green-300 border-green-500/30',
};

const EMPTY_FORM = {
  title: '',
  status: 'New',
  rating: '',
  release_year: '',
  genres: '',
  progress: '',
  personal_notes: '',
  description: '',
};

// ============================================================
// STAR RATING
// ============================================================

const StarRating = ({ value, onChange, readOnly = false }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        disabled={readOnly}
        onClick={() => onChange && onChange(n === value ? null : n)}
        className={`transition-colors ${
          readOnly
            ? 'cursor-default'
            : 'cursor-pointer hover:scale-110'
        }`}
      >
        <Star
          className={`w-4 h-4 ${
            n <= value
              ? 'fill-yellow-400 text-yellow-400'
              : 'text-gray-600'
          }`}
        />
      </button>
    ))}
  </div>
);

// ============================================================
// ADD / EDIT MODAL
// ============================================================

const EntryModal = ({
  item,
  category,
  onClose,
  onSaved,
}) => {
  const [form, setForm] = useState(
    item
      ? { ...item }
      : { ...EMPTY_FORM, category }
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        category,
        rating:
          form.rating === ''
            ? null
            : Number(form.rating),
        release_year:
          form.release_year === ''
            ? null
            : Number(form.release_year),
      };

      if (item) {
        await api.patch(
          `entertainment/${item.id}/`,
          payload
        );
      } else {
        await api.post(
          'entertainment/',
          payload
        );
      }

      onSaved();
    } catch (err) {
      console.error('Save entertainment error:', err);

      const duplicate =
        err.response?.data?.duplicate;

      if (duplicate) {
        setError(
          duplicate.message ||
            `"${form.title}" already exists in your ${category} collection.`
        );
      } else {
        setError(
          err.response?.data?.detail ||
            err.response?.data?.error ||
            'Something went wrong while saving.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        className="relative glass-card rounded-2xl w-full max-w-lg p-6 z-10 max-h-[90vh] overflow-y-auto"
        initial={{
          scale: 0.9,
          opacity: 0,
        }}
        animate={{
          scale: 1,
          opacity: 1,
        }}
        exit={{
          scale: 0.9,
          opacity: 0,
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">
            {item
              ? 'Edit Entry'
              : `Add ${category}`}
          </h2>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <p className="text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <div>
            <label className="text-sm text-gray-400 mb-1 block">
              Title *
            </label>

            <input
              className="w-full bg-surface/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-primary/60 transition-colors"
              placeholder="Enter title…"
              value={form.title}
              onChange={(e) =>
                set('title', e.target.value)
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">
                Status
              </label>

              <select
                className="w-full bg-surface/60 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/60 transition-colors"
                value={form.status}
                onChange={(e) =>
                  set('status', e.target.value)
                }
              >
                {STATUS_OPTIONS.map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-1 block">
                Release Year
              </label>

              <input
                type="number"
                min="1900"
                max="2099"
                className="w-full bg-surface/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-primary/60 transition-colors"
                placeholder="e.g. 2023"
                value={form.release_year ?? ''}
                onChange={(e) =>
                  set(
                    'release_year',
                    e.target.value
                  )
                }
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-1 block">
              Rating
            </label>

            <StarRating
              value={Number(form.rating) || 0}
              onChange={(value) =>
                set(
                  'rating',
                  value ?? ''
                )
              }
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-1 block">
              Genres
            </label>

            <input
              className="w-full bg-surface/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-primary/60 transition-colors"
              placeholder="Action, Drama, Sci-Fi…"
              value={form.genres ?? ''}
              onChange={(e) =>
                set('genres', e.target.value)
              }
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-1 block">
              Progress
            </label>

            <input
              className="w-full bg-surface/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-primary/60 transition-colors"
              placeholder="e.g. Season 2 Episode 5"
              value={form.progress ?? ''}
              onChange={(e) =>
                set(
                  'progress',
                  e.target.value
                )
              }
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-1 block">
              Description
            </label>

            <textarea
              rows={2}
              className="w-full bg-surface/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-primary/60 transition-colors resize-none"
              placeholder="Short description…"
              value={form.description ?? ''}
              onChange={(e) =>
                set(
                  'description',
                  e.target.value
                )
              }
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-1 block">
              Personal Notes
            </label>

            <textarea
              rows={2}
              className="w-full bg-surface/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-primary/60 transition-colors resize-none"
              placeholder="Your thoughts…"
              value={
                form.personal_notes ?? ''
              }
              onChange={(e) =>
                set(
                  'personal_notes',
                  e.target.value
                )
              }
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  {item
                    ? 'Save Changes'
                    : 'Add Entry'}
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// ============================================================
// ENTRY CARD
// ============================================================

const EntryCard = ({
  item,
  onEdit,
  onDelete,
}) => {
  const [deleting, setDeleting] =
    useState(false);

  const handleDelete = async () => {
    if (
      !window.confirm(
        `Delete "${item.title}"?`
      )
    ) {
      return;
    }

    setDeleting(true);

    try {
      await api.delete(
        `entertainment/${item.id}/`
      );

      onDelete(item.id);
    } catch (error) {
      console.error(
        'Delete entertainment error:',
        error
      );

      setDeleting(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{
        opacity: 0,
        y: 16,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        scale: 0.95,
      }}
      className="glass-card rounded-2xl p-5 group hover:border-white/10 transition-all hover:-translate-y-0.5 duration-200"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-white font-semibold text-base leading-snug line-clamp-2">
          {item.title}
        </h3>

        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => onEdit(item)}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
          >
            {deleting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        <span
          className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
            STATUS_COLOR[item.status]
          }`}
        >
          {item.status}
        </span>

        {item.release_year && (
          <span className="text-xs px-2.5 py-1 rounded-full bg-white/5 text-gray-400 border border-white/5">
            {item.release_year}
          </span>
        )}
      </div>

      {item.rating > 0 && (
        <StarRating
          value={item.rating}
          readOnly
        />
      )}

      {item.genres && (
        <p className="text-xs text-gray-500 mt-2 truncate">
          {item.genres}
        </p>
      )}

      {item.progress && (
        <p className="text-xs text-gray-500 mt-1">
          📍 {item.progress}
        </p>
      )}

      {item.personal_notes && (
        <p className="text-xs text-gray-600 mt-2 italic line-clamp-2">
          "{item.personal_notes}"
        </p>
      )}
    </motion.div>
  );
};

// ============================================================
// MAIN LIBRARY
// ============================================================

const Library = ({ category }) => {
  const Icon =
    CATEGORY_ICON[category] || Film;

  const categoryColor = {
    Movie:
      'from-blue-500 to-cyan-400',
    Series:
      'from-purple-500 to-indigo-400',
    Anime:
      'from-pink-500 to-rose-400',
  }[category];

  const [items, setItems] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [search, setSearch] =
    useState('');

  const [statusFilter, setStatusFilter] =
    useState('');

  const [showModal, setShowModal] =
    useState(false);

  const [editItem, setEditItem] =
    useState(null);

  const [showFilterMenu, setShowFilterMenu] =
    useState(false);

  // ==========================================================
  // FETCH LIBRARY
  // ==========================================================

  const fetchItems = useCallback(
    async () => {
      setLoading(true);
      setError('');

      try {
        const params = {
          category,
        };

        if (statusFilter) {
          params.status = statusFilter;
        }

        if (search.trim()) {
          params.search = search.trim();
        }

        const response =
          await api.get(
            'entertainment/',
            { params }
          );

        /*
         * The API can return either:
         *
         * 1. [...]
         *
         * OR:
         *
         * 2. { results: [...] }
         *
         * Handle both safely.
         */

        let data = response.data;

        if (Array.isArray(data)) {
          setItems(data);
        } else if (
          data &&
          Array.isArray(data.results)
        ) {
          setItems(data.results);
        } else if (
          data &&
          Array.isArray(data.data)
        ) {
          setItems(data.data);
        } else {
          console.error(
            'Unexpected entertainment API response:',
            data
          );

          setItems([]);

          setError(
            'The server returned an unexpected library format.'
          );
        }
      } catch (err) {
        console.error(
          'Failed to load library:',
          err
        );

        setItems([]);

        setError(
          err.response?.data?.detail ||
            err.response?.data?.error ||
            'Failed to load your library. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    },
    [category, search, statusFilter]
  );

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleSaved = () => {
    setShowModal(false);
    setEditItem(null);
    fetchItems();
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    setItems((previous) =>
      previous.filter(
        (item) => item.id !== id
      )
    );
  };

  const completedCount =
    items.filter(
      (item) =>
        item.status === 'Completed'
    ).length;

  const inProgressCount =
    items.filter(
      (item) =>
        item.status === 'In Progress'
    ).length;

  return (
    <div className="space-y-8">
      {/* HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`p-3 rounded-xl bg-gradient-to-br ${categoryColor} shadow-lg`}
          >
            <Icon className="w-6 h-6 text-white" />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white">
              {category}s
            </h1>

            <p className="text-gray-400 text-sm">
              {items.length} titles ·{' '}
              {completedCount} completed ·{' '}
              {inProgressCount} in progress
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setEditItem(null);
            setShowModal(true);
          }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r ${categoryColor} text-white font-semibold hover:opacity-90 transition-opacity shadow-lg`}
        >
          <Plus className="w-5 h-5" />
          Add {category}
        </button>
      </div>

      {/* SEARCH + FILTER */}

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />

          <input
            className="w-full bg-surface/60 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-primary/60 transition-colors"
            placeholder={`Search ${category.toLowerCase()}s…`}
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />
        </div>

        <div className="relative">
          <button
            onClick={() =>
              setShowFilterMenu(
                (value) => !value
              )
            }
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors ${
              statusFilter
                ? 'border-primary/60 text-primary bg-primary/10'
                : 'border-white/10 text-gray-400 hover:bg-white/5'
            }`}
          >
            <Filter className="w-4 h-4" />

            <span className="hidden sm:inline">
              {statusFilter || 'All'}
            </span>

            <ChevronDown className="w-3 h-3" />
          </button>

          <AnimatePresence>
            {showFilterMenu && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: -8,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  y: -8,
                }}
                className="absolute right-0 top-full mt-2 glass-card rounded-xl p-1.5 min-w-36 z-20"
              >
                {[
                  '',
                  ...STATUS_OPTIONS,
                ].map((status) => (
                  <button
                    key={status}
                    onClick={() => {
                      setStatusFilter(
                        status
                      );
                      setShowFilterMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      statusFilter === status
                        ? 'bg-primary/20 text-primary'
                        : 'text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    {status ||
                      'All Statuses'}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ERROR */}

      {error && !loading && (
        <motion.div
          initial={{
            opacity: 0,
            y: -8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-red-300 text-sm"
        >
          {error}
        </motion.div>
      )}

      {/* GRID */}

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center h-48 text-center gap-3"
        >
          <div
            className={`p-5 rounded-2xl bg-gradient-to-br ${categoryColor} opacity-20`}
          >
            <Icon className="w-10 h-10 text-white" />
          </div>

          <p className="text-gray-500">
            {search || statusFilter
              ? 'No results found.'
              : `Your ${category.toLowerCase()} library is empty. Add one!`}
          </p>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          <AnimatePresence>
            {items.map((item) => (
              <EntryCard
                key={String(item.id)}
                item={item}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* MODAL */}

      <AnimatePresence>
        {showModal && (
          <EntryModal
            key="modal"
            item={editItem}
            category={category}
            onClose={() => {
              setShowModal(false);
              setEditItem(null);
            }}
            onSaved={handleSaved}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Library;