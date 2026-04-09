import React, { useState, useEffect } from 'react';
import { DimensionId, ActionItem, DimensionConfig } from '../types';
import { mockDb } from '../services/mockDb';

interface DimensionDetailProps {
  dimension: DimensionConfig;
  score: number;
  onBack: () => void;
}

const DimensionDetail: React.FC<DimensionDetailProps> = ({ dimension, score, onBack }) => {
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [newItem, setNewItem] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    mockDb.getActionItems().then(items => {
      setActionItems(items.filter(i => i.dimension === dimension.id));
    });
  }, [dimension.id]);

  const toggleItem = async (id: string) => {
    await mockDb.toggleActionItem(id);
    const updated = await mockDb.getActionItems();
    setActionItems(updated.filter(i => i.dimension === dimension.id));
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    
    setLoading(true);
    await mockDb.addActionItem({
      dimension: dimension.id,
      title: newItem,
      status: 'pending',
      dueDate: new Date().toISOString()
    });
    
    const updated = await mockDb.getActionItems();
    setActionItems(updated.filter(i => i.dimension === dimension.id));
    setNewItem('');
    setLoading(false);
  };

  // Static recommendations based on score
  const getRecommendation = () => {
    if (score < 40) return "Focus on foundational knowledge and simple, high-impact pilots. Avoid complex integrations until basics are set.";
    if (score < 75) return "Standardize your toolset and begin drafting formal governance policies. Look for opportunities to scale successful pilots.";
    return "Optimize for scale and innovation. Focus on custom model fine-tuning and automated compliance checks.";
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <button 
            onClick={onBack}
            className="mb-6 flex items-center text-sm text-gray-500 hover:text-gray-900 transition-colors"
        >
            &larr; Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="h-32 bg-gradient-to-r" style={{ backgroundImage: `linear-gradient(to right, ${dimension.color}, ${dimension.color}80)` }}>
                <div className="h-full w-full bg-black/10 flex items-center px-8">
                    <h1 className="text-3xl font-bold text-white">{dimension.title}</h1>
                </div>
            </div>
            
            <div className="p-8">
                <div className="flex flex-col md:flex-row gap-8 mb-10">
                    <div className="md:w-1/3">
                        <div className="bg-gray-50 rounded-xl p-6 text-center border border-gray-100">
                            <span className="block text-gray-500 text-sm font-semibold uppercase mb-1">Current Score</span>
                            <span className="block text-6xl font-extrabold text-gray-900" style={{ color: dimension.color }}>{score}</span>
                        </div>
                    </div>
                    <div className="md:w-2/3">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">AI Recommendation</h3>
                        <p className="text-gray-600 leading-relaxed bg-blue-50 p-4 rounded-lg border border-blue-100">
                            {getRecommendation()}
                        </p>
                    </div>
                </div>

                <div className="border-t border-gray-100 pt-8">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-gray-900">Action Plan</h3>
                    </div>

                    <div className="space-y-3 mb-8">
                        {actionItems.length === 0 && <p className="text-gray-400 italic">No action items yet.</p>}
                        {actionItems.map(item => (
                            <div 
                                key={item.id} 
                                className={`flex items-center p-4 rounded-lg border transition-all ${
                                    item.status === 'completed' ? 'bg-gray-50 border-gray-100 opacity-60' : 'bg-white border-gray-200 shadow-sm'
                                }`}
                            >
                                <button
                                    onClick={() => toggleItem(item.id)}
                                    className={`flex-shrink-0 h-6 w-6 rounded-full border-2 mr-4 flex items-center justify-center transition-colors ${
                                        item.status === 'completed' ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-indigo-500'
                                    }`}
                                >
                                    {item.status === 'completed' && (
                                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                    )}
                                </button>
                                <span className={`text-base ${item.status === 'completed' ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                                    {item.title}
                                </span>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleAddItem} className="flex gap-4">
                        <input
                            type="text"
                            value={newItem}
                            onChange={(e) => setNewItem(e.target.value)}
                            placeholder="Add a new action item..."
                            className="flex-1 rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-3"
                        />
                        <button
                            type="submit"
                            disabled={loading || !newItem.trim()}
                            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                        >
                            Add
                        </button>
                    </form>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default DimensionDetail;