import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { deleteReview, fetchFlaggedReviews } from '../api/admin';

export default function FlaggedReviewsPage() {
  const { token } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const data = await fetchFlaggedReviews(token);
        if (!isMounted) return;
        setReviews(data || []);
      } catch (err) {
        if (isMounted) toast.error(err.message || 'Failed to load flagged reviews');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (token) load();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleDelete = async (review) => {
    const reason = window.prompt('Reason for deleting this review? (optional)') || '';
    setBusyId(review.id);
    try {
      await deleteReview(token, review.id, reason || undefined);
      setReviews((prev) => prev.filter((r) => r.id !== review.id));
      toast.success('Review deleted');
    } catch (err) {
      toast.error(err.message || 'Failed to delete review');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Flagged Reviews</h1>
        <p className="mt-1 text-sm text-slate-400">
          Monitor and moderate suspicious or abusive reviews across the platform.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="px-4 py-8 text-center text-sm text-slate-500">Loading flagged reviews…</div>
        ) : reviews.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-slate-500">No flagged reviews 🎉</div>
        ) : (
          <ul className="divide-y divide-slate-800">
            {reviews.map((review) => (
              <li key={review.id} className="px-4 py-3 text-sm text-slate-100">
                <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="inline-flex items-center rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium">
                        Rating: {review.rating}
                      </span>
                      {review.app && (
                        <span className="truncate">
                          App: <span className="text-slate-200">{review.app.name}</span>
                        </span>
                      )}
                      {review.user && (
                        <span className="truncate">
                          User: <span className="text-slate-200">{review.user.name || review.user.email}</span>
                        </span>
                      )}
                      <span>
                        {new Date(review.created_at).toLocaleString()}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="text-sm text-slate-100 whitespace-pre-wrap break-words">{review.comment}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === review.id}
                      onClick={() => handleDelete(review)}
                      className="inline-flex items-center rounded-lg border border-red-500/60 px-3 py-1.5 text-xs font-medium text-red-200 hover:bg-red-500/10 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
