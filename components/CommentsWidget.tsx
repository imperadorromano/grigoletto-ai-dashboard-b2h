import React, { useState, useEffect } from 'react';
import { AdminComment } from '../types';
import { mockDb } from '../services/mockDb';

const CommentsWidget: React.FC = () => {
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    try {
      setLoading(true);
      const data = await mockDb.getMyComments();
      setComments(data);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="text-gray-400">Loading feedback...</div>
      </div>
    );
  }

  if (comments.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl shadow-lg p-6 border-2 border-indigo-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="text-2xl">💬</div>
          <div>
            <h3 className="text-lg font-bold text-indigo-900">Admin Feedback</h3>
            <p className="text-sm text-indigo-600">{comments.length} message{comments.length !== 1 ? 's' : ''} from your success team</p>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm"
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-white rounded-lg p-4 border border-indigo-100">
              <div className="flex justify-between items-start mb-2">
                <div className="text-sm font-semibold text-indigo-900">{comment.admin_name}</div>
                <div className="text-xs text-gray-500">
                  {new Date(comment.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </div>
              </div>
              <div className="text-gray-800">{comment.comment}</div>
            </div>
          ))}
        </div>
      )}

      {!isExpanded && comments.length > 0 && (
        <div className="bg-white rounded-lg p-4 border border-indigo-100">
          <div className="flex justify-between items-start mb-2">
            <div className="text-sm font-semibold text-indigo-900">{comments[0].admin_name}</div>
            <div className="text-xs text-gray-500">
              {new Date(comments[0].created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </div>
          </div>
          <div className="text-gray-800 line-clamp-2">{comments[0].comment}</div>
          {comments.length > 1 && (
            <div className="text-sm text-indigo-600 mt-2">+ {comments.length - 1} more message{comments.length - 1 !== 1 ? 's' : ''}</div>
          )}
        </div>
      )}
    </div>
  );
};

export default CommentsWidget;
