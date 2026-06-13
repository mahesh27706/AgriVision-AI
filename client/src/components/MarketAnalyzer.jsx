import axios from 'axios';
import { AlertCircle, CheckCircle2, IndianRupee, RotateCcw, TrendingDown, TrendingUp, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

function MarketSkeleton() {
  return (
    <section className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="skeleton size-11 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-6 w-44 rounded" />
          <div className="skeleton h-3 w-28 rounded" />
        </div>
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        <div className="skeleton h-24 rounded-xl" />
        <div className="skeleton h-24 rounded-xl" />
        <div className="skeleton h-24 rounded-xl" />
      </div>
      <div className="skeleton mb-5 h-72 rounded-xl" />
      <div className="skeleton h-28 rounded-xl" />
    </section>
  );
}

function trendStyles(trend) {
  const normalizedTrend = String(trend || '').toLowerCase();

  if (normalizedTrend.includes('bullish')) {
    return {
      labelClass: 'bg-emerald-100 text-emerald-700',
      icon: <TrendingUp size={16} aria-hidden="true" />
    };
  }

  if (normalizedTrend.includes('bearish')) {
    return {
      labelClass: 'bg-red-100 text-red-700',
      icon: <TrendingDown size={16} aria-hidden="true" />
    };
  }

  return {
    labelClass: 'bg-amber-100 text-amber-700',
    icon: <TrendingUp size={16} aria-hidden="true" />
  };
}

function MarketAnalyzer({ crop, farmDetails }) {
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMarketAnalysis = async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/market/analyze', {
        cropName: crop.name,
        location: farmDetails.location,
        season: farmDetails.season
      });

      setAnalysis(response.data);
    } catch (requestError) {
      setAnalysis(null);
      setError(requestError.response?.data?.error || 'Market analysis is unavailable right now.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMarketAnalysis();
  }, [crop.name, farmDetails.location, farmDetails.season]);

  const chartData = useMemo(() => {
    if (!analysis?.priceHistory?.length) {
      return [];
    }

    const history = analysis.priceHistory.map((point, index) => ({
      month: point.month,
      price: Number(point.price),
      projected: index === analysis.priceHistory.length - 1 ? Number(point.price) : null
    }));

    history.push({
      month: 'Harvest',
      price: null,
      projected: Number(analysis.harvestPrediction?.predictedPrice || 0)
    });

    return history;
  }, [analysis]);

  if (isLoading) {
    return <MarketSkeleton />;
  }

  if (error) {
    return (
      <section className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
            <AlertCircle size={22} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-950">Market view paused</h2>
            <p className="mt-1 text-slate-600">{error}</p>
            <button
              type="button"
              onClick={loadMarketAnalysis}
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#1a5c38] px-4 py-2 font-bold text-white"
            >
              <RotateCcw size={18} aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  const currentPrice = analysis.currentPrice || {};
  const prediction = analysis.harvestPrediction || {};
  const trend = trendStyles(prediction.trend);

  return (
    <section className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
            <IndianRupee size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1a5c38]">Market Analyzer</p>
            <h2 className="truncate font-heading text-2xl font-bold text-slate-950">{crop.name} Prices</h2>
          </div>
        </div>
      </header>

      <div className="mb-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        <div className="rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Minimum</p>
          <p className="mt-2 text-2xl font-black text-slate-950">₹{currentPrice.min}</p>
          <p className="text-xs font-semibold text-slate-500">{currentPrice.unit}</p>
        </div>
        <div className="rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Average</p>
          <p className="mt-2 text-2xl font-black text-[#1a5c38]">₹{currentPrice.average}</p>
          <p className="text-xs font-semibold text-slate-500">{currentPrice.unit}</p>
        </div>
        <div className="rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Maximum</p>
          <p className="mt-2 text-2xl font-black text-slate-950">₹{currentPrice.max}</p>
          <p className="text-xs font-semibold text-slate-500">{currentPrice.unit}</p>
        </div>
      </div>

      <div className="mb-5 h-80 rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
            <CartesianGrid stroke="#dfe8e1" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} interval={0} angle={-18} textAnchor="end" height={58} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `₹${value}`} width={58} />
            <Tooltip formatter={(value) => [`₹${value}`, 'Price']} />
            <Legend />
            <ReferenceLine
              y={Number(analysis.mspPrice || 0)}
              stroke="#e8a020"
              strokeDasharray="5 5"
              label={{ value: `MSP ₹${analysis.mspPrice}`, fill: '#9b6509', fontSize: 12 }}
            />
            <Line type="monotone" dataKey="price" name="Market Price" stroke="#1a5c38" strokeWidth={3} dot={{ r: 4 }} connectNulls={false} />
            <Line
              type="monotone"
              dataKey="projected"
              name="Projected Harvest Price"
              stroke="#e8a020"
              strokeDasharray="6 5"
              strokeWidth={3}
              dot={{ r: 4 }}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mb-5 rounded-xl border border-[#e8a020]/30 bg-[#fff8e8] p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#9b6509]">Harvest Prediction</p>
          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black ${trend.labelClass}`}>
            {trend.icon}
            {prediction.trend || 'Neutral'}
          </span>
        </div>
        <p className="font-heading text-3xl font-bold text-slate-950">₹{prediction.predictedPrice}</p>
        <p className="mt-1 text-sm font-bold text-slate-600">Confidence: {prediction.confidence}</p>
        <p className="mt-3 text-sm leading-6 text-slate-700">{prediction.reasoning}</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div>
          <h3 className="mb-3 text-sm font-black uppercase tracking-[0.12em] text-emerald-700">Demand Factors</h3>
          <ul className="space-y-2">
            {(analysis.demandFactors || []).map((factor) => (
              <li key={factor} className="flex gap-2 text-sm leading-6 text-slate-700">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-black uppercase tracking-[0.12em] text-red-700">Risk Factors</h3>
          <ul className="space-y-2">
            {(analysis.riskFactors || []).map((risk) => (
              <li key={risk} className="flex gap-2 text-sm leading-6 text-slate-700">
                <TriangleAlert size={18} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Storage vs Selling Advisor Card */}
      <div className="mt-5 rounded-xl border border-[#d6e4d9] bg-[#f2faf4] p-5">
        <h3 className="font-heading text-lg font-bold text-slate-950 flex items-center gap-2">
          <span>💡 Storage & Selling Advisory</span>
        </h3>
        <p className="mt-2 text-sm text-slate-700 leading-relaxed">
          {analysis.storageRecommendation}
        </p>

        {analysis.shouldStore ? (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <span>✅ Recommendation: Store yield in Cold Storage. Prices are predicted to rise by harvest time.</span>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-blue-200 bg-white p-3 text-xs font-bold text-blue-800 flex items-center gap-2">
            <span>ℹ️ Recommendation: Sell yield directly. Mandi prices are strong.</span>
          </div>
        )}

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {/* Selling Directory */}
          <div className="rounded-xl border border-[#e4ece6] bg-white p-4 shadow-sm">
            <h4 className="font-bold text-sm text-slate-950 mb-3 border-b pb-1">🛒 Direct Mandi Buyers (Sell Now)</h4>
            <div className="space-y-3">
              {(analysis.sellingPlaces || []).map((place, idx) => (
                <div key={idx} className="text-xs space-y-1">
                  <p className="font-bold text-slate-900">{place.name}</p>
                  <p className="text-slate-600"><strong>Buyer:</strong> {place.buyerName}</p>
                  <p className="text-slate-600"><strong>Phone:</strong> <span className="font-mono font-semibold text-slate-900">{place.phone}</span></p>
                  <p className="text-[#1a5c38] font-bold"><strong>Current Price:</strong> {place.price}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Storing Directory */}
          <div className="rounded-xl border border-[#e4ece6] bg-white p-4 shadow-sm">
            <h4 className="font-bold text-sm text-slate-950 mb-3 border-b pb-1">❄️ Cold Storage Warehouses (Store & Sell Later)</h4>
            <div className="space-y-3">
              {(analysis.storagePlaces || []).map((place, idx) => (
                <div key={idx} className="text-xs space-y-1">
                  <p className="font-bold text-slate-900">{place.name}</p>
                  <p className="text-slate-600"><strong>Location:</strong> {place.location}</p>
                  <p className="text-slate-600"><strong>Phone:</strong> <span className="font-mono font-semibold text-slate-900">{place.phone}</span></p>
                  <p className="text-amber-700 font-bold"><strong>Rate:</strong> {place.capacityPrice}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-4 text-sm font-bold text-slate-700">
        <span>MSP reference: ₹{analysis.mspPrice}</span>
        <span>Export demand: {analysis.exportDemand}</span>
      </div>
    </section>
  );
}

export default MarketAnalyzer;
