import axios from 'axios';
import { BookOpen, HelpCircle, Loader2, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';

function FarmingAcademy() {
  const [cropName, setCropName] = useState('Rice');
  const [customCrop, setCustomCrop] = useState('');
  const [flashcards, setFlashcards] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [flippedIndex, setFlippedIndex] = useState(null);

  const presetCrops = ['Rice', 'Wheat', 'Maize', 'Tomato', 'Cotton', 'Sugarcane'];

  const fetchFlashcards = async (crop) => {
    setIsLoading(true);
    setError('');
    setFlippedIndex(null);
    try {
      const response = await axios.post('/api/crops/flashcards', { cropName: crop });
      setFlashcards(response.data.flashcards || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load beginner flashcards right now.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFlashcards(cropName);
  }, [cropName]);

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (customCrop.trim()) {
      setCropName(customCrop.trim());
      setCustomCrop('');
    }
  };

  const handleCardClick = (idx) => {
    setFlippedIndex(flippedIndex === idx ? null : idx);
  };

  return (
    <section className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm">
      {/* Academy Header */}
      <header className="mb-6 flex items-center justify-between flex-wrap gap-4 border-b border-[#e4ece6] pb-4">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
            <BookOpen size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1a5c38]">Beginner Guide</p>
            <h2 className="font-heading text-2xl font-bold text-slate-950">Farming Academy</h2>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#d6e4d9] bg-[#eaf5ed] px-3 py-1 text-xs font-bold text-[#1a5c38]">
          <Sparkles size={14} />
          Interactive Flashcards
        </div>
      </header>

      {/* Selector Controls */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-wrap gap-2">
          {presetCrops.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCropName(c)}
              className={`min-h-10 rounded-full px-4 py-2 text-sm font-semibold transition ${
                cropName.toLowerCase() === c.toLowerCase()
                  ? 'bg-[#1a5c38] text-white shadow-sm'
                  : 'border border-[#d9e4db] bg-white text-slate-700 hover:border-[#1a5c38]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Custom Crop Search */}
        <form onSubmit={handleCustomSubmit} className="flex gap-2 max-w-md">
          <input
            type="text"
            placeholder="Type any other crop (e.g. Potato, Coffee)..."
            value={customCrop}
            onChange={(e) => setCustomCrop(e.target.value)}
            className="flex-1 min-h-11 rounded-xl border border-[#d9e4db] bg-[#fbfdfb] px-4 py-2 text-sm focus:border-[#1a5c38] focus:outline-none"
            aria-label="Custom crop name"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#1a5c38] px-5 text-sm font-bold text-white transition hover:bg-[#134a2c]"
          >
            Learn Care
          </button>
        </form>
      </div>

      {/* Currently Learning Banner */}
      <div className="mb-6 rounded-xl border border-[#cbe1d1] bg-[#f2faf4] p-4 text-center">
        <h3 className="font-heading text-lg font-bold text-[#124227]">
          🎓 Learning Guide for: <span className="underline decoration-2 font-black">{cropName}</span>
        </h3>
        <p className="text-xs text-slate-600 mt-1">
          Click any card to flip it and read detailed care, climate, watering, and harvest details!
        </p>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
          <Loader2 className="animate-spin text-[#1a5c38]" size={36} />
          <p className="text-slate-600 font-semibold">Generating interactive crop care flashcards...</p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center my-6">
          <p className="text-sm font-semibold text-red-900">{error}</p>
          <button
            type="button"
            onClick={() => fetchFlashcards(cropName)}
            className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#1a5c38] px-4 font-bold text-white transition hover:bg-[#134a2c]"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Flashcards Grid */}
      {!isLoading && !error && flashcards.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {flashcards.map((card, idx) => {
            const isFlipped = flippedIndex === idx;
            return (
              <div
                key={idx}
                className="flashcard-container cursor-pointer"
                onClick={() => handleCardClick(idx)}
              >
                <div className={`flashcard-inner ${isFlipped ? 'is-flipped' : ''}`}>
                  {/* Front Side */}
                  <div className="flashcard-front flex flex-col justify-between rounded-xl border border-[#d9e4db] bg-gradient-to-br from-[#fcfdfc] to-[#eaf5ed] p-5 shadow-sm text-center">
                    <div className="flex justify-end text-slate-400">
                      <HelpCircle size={20} />
                    </div>
                    <div className="my-auto py-4">
                      <p className="text-xs font-black uppercase tracking-[0.15em] text-[#1a5c38] mb-2">Topic {idx + 1}</p>
                      <h4 className="font-heading text-lg font-bold text-slate-900 leading-snug">{card.front}</h4>
                    </div>
                    <div className="text-xs font-bold text-[#1a5c38] uppercase tracking-wider mt-4">
                      Click to Flip ↻
                    </div>
                  </div>

                  {/* Back Side */}
                  <div className="flashcard-back flex flex-col justify-between rounded-xl border border-[#b8dfc4] bg-[#fbfdfb] p-5 shadow-md">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.15em] text-slate-400 mb-2 border-b border-[#e4ece6] pb-1">Topic {idx + 1}: {card.front}</p>
                      <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">{card.back}</p>
                    </div>
                    <div className="text-xs font-bold text-[#1a5c38] text-right uppercase tracking-wider mt-4">
                      Flip Back ↻
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive 3D CSS Styles */}
      <style>{`
        .flashcard-container {
          perspective: 1000px;
          height: 280px;
          position: relative;
        }
        .flashcard-inner {
          position: absolute;
          width: 100%;
          height: 100%;
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
          transform-style: preserve-3d;
        }
        .flashcard-inner.is-flipped {
          transform: rotateY(180deg);
        }
        .flashcard-front,
        .flashcard-back {
          position: absolute;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          display: flex;
          flex-direction: column;
        }
        .flashcard-back {
          transform: rotateY(180deg);
        }
        .flashcard-container:hover .flashcard-front {
          border-color: #1a5c38;
        }
      `}</style>
    </section>
  );
}

export default FarmingAcademy;
