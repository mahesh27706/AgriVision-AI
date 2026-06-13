import { AlertCircle, Check, Droplets, RotateCcw, Sprout, Timer } from 'lucide-react';

function CropSkeletons() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="skeleton size-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-5 w-36 rounded" />
              <div className="skeleton h-3 w-24 rounded" />
            </div>
          </div>
          <div className="skeleton mb-4 h-3 w-full rounded" />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="skeleton h-14 rounded-xl" />
            <div className="skeleton h-14 rounded-xl" />
            <div className="skeleton h-14 rounded-xl" />
            <div className="skeleton h-14 rounded-xl" />
          </div>
          <div className="skeleton mt-4 h-20 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function CropCards({ crops, error, isLoading, onRetry, onSelectCrop }) {
  if (isLoading) {
    return <CropSkeletons />;
  }

  if (error) {
    return (
      <div className="rounded-xl border border-amber-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
              <AlertCircle size={22} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-heading text-2xl font-bold text-slate-950">Analysis paused</h2>
              <p className="mt-1 text-slate-600">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1a5c38] px-4 py-2 font-bold text-white transition hover:bg-[#134a2c]"
          >
            <RotateCcw size={18} aria-hidden="true" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!crops.length) {
    return null;
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#1a5c38]">Recommendations</p>
          <h2 className="font-heading text-3xl font-bold text-slate-950">Best crop matches</h2>
        </div>
        <p className="text-sm font-semibold text-slate-500">{crops.length} options sorted by suitability</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {crops.map((crop, index) => (
          <article
            key={`${crop.name}-${index}`}
            className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1a5c38]/40 hover:shadow-md"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-2xl">
                  {crop.emoji || '🌾'}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-heading text-2xl font-bold text-slate-950">{crop.name}</h3>
                  <p className="text-sm font-semibold text-slate-500">{crop.difficulty} difficulty</p>
                </div>
              </div>
              {index === 0 && (
                <span className="shrink-0 rounded-full bg-[#e8a020]/15 px-3 py-1 text-xs font-bold text-[#9b6509]">
                  Best Match
                </span>
              )}
            </div>

            <div className="mb-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-bold text-slate-700">Suitability Score</span>
                <span className="font-black text-[#1a5c38]">{crop.suitabilityScore}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#e4ede7]">
                <div
                  className="h-full rounded-full bg-[#1a5c38]"
                  style={{ width: `${Math.min(Number(crop.suitabilityScore) || 0, 100)}%` }}
                />
              </div>
            </div>

            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-3">
                <span className="mb-1 flex items-center gap-2 font-bold text-slate-500">
                  <Timer size={15} aria-hidden="true" />
                  Duration
                </span>
                <p className="font-bold text-slate-900">{crop.growthDuration}</p>
              </div>
              <div className="rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-3">
                <span className="mb-1 flex items-center gap-2 font-bold text-slate-500">
                  <Droplets size={15} aria-hidden="true" />
                  Water
                </span>
                <p className="font-bold text-slate-900">{crop.waterRequirement}</p>
              </div>
              <div className="rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-3 sm:col-span-2">
                <span className="mb-1 flex items-center gap-2 font-bold text-slate-500">
                  <Sprout size={15} aria-hidden="true" />
                  Expected Yield
                </span>
                <p className="font-bold text-slate-900">{crop.expectedYield}</p>
              </div>
            </div>

            <p className="mt-4 rounded-xl bg-[#f6f8f5] p-4 text-sm leading-6 text-slate-600">{crop.reason}</p>

            <button
              type="button"
              onClick={() => onSelectCrop(crop)}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1a5c38] px-4 py-2 font-bold text-white transition hover:bg-[#134a2c]"
            >
              <Check size={18} aria-hidden="true" />
              Select This Crop
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

export default CropCards;
