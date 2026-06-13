import axios from 'axios';
import { ArrowLeft, Leaf, Loader2, Sparkles } from 'lucide-react';
import { useState } from 'react';

import CropCards from './components/CropCards.jsx';
import CropGrowthTimeline from './components/CropGrowthTimeline.jsx';
import FarmingBot from './components/FarmingBot.jsx';
import LocationForm from './components/LocationForm.jsx';
import MarketAnalyzer from './components/MarketAnalyzer.jsx';
import PlantDiseaseDetector from './components/PlantDiseaseDetector.jsx';
import RegionalDiseaseAlert from './components/RegionalDiseaseAlert.jsx';
import VoiceAdvisor from './components/VoiceAdvisor.jsx';
import FarmingAcademy from './components/FarmingAcademy.jsx';

function App() {
  const [farmDetails, setFarmDetails] = useState(null);
  const [crops, setCrops] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [isLoadingCrops, setIsLoadingCrops] = useState(false);
  const [cropError, setCropError] = useState('');
  const [activeTab, setActiveTab] = useState('home'); // default tab is Planner

  const fetchCropRecommendations = async (details) => {
    setFarmDetails(details);
    setSelectedCrop(null);
    setCropError('');
    setIsLoadingCrops(true);

    try {
      const response = await axios.post('/api/crops/recommend', details);
      setCrops(response.data.crops || []);
    } catch (error) {
      setCrops([]);
      setCropError(error.response?.data?.error || 'We could not analyze your farm right now.');
    } finally {
      setIsLoadingCrops(false);
    }
  };

  const handleRetryCrops = () => {
    if (farmDetails) {
      fetchCropRecommendations(farmDetails);
    }
  };

  const handleBackToCrops = () => {
    setSelectedCrop(null);
  };

  const tabs = [
    { id: 'home', label: 'Crop Planner', icon: '🌱' },
    { id: 'growth', label: 'Seeds & Tracker', icon: '🔬' },
    { id: 'analysis', label: 'Crop Doctor', icon: '🏥' },
    { id: 'market', label: 'Market Hub', icon: '📊' },
    { id: 'academy', label: 'Farming Academy', icon: '📖' },
    { id: 'voice', label: 'Voice Advisor', icon: '🎙️' },
    { id: 'alerts', label: 'Regional Alerts', icon: '🗺️' }
  ];

  return (
    <main className="min-h-screen bg-[#f7faf6] text-slate-900">
      {/* Header with Tabs */}
      <header className="sticky top-0 z-40 border-b border-[#d9e4db] bg-white shadow-sm">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d6e4d9] bg-[#eaf5ed] px-3 py-2">
              <Leaf size={20} className="text-[#1a5c38]" aria-hidden="true" />
              <span className="font-semibold text-[#1a5c38]">AgriVision AI</span>
            </div>
          </div>

          {/* Tab Navigation */}
          <nav className="flex gap-1 overflow-x-auto pb-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'home') {
                    setSelectedCrop(null);
                  }
                }}
                className={`whitespace-nowrap border-b-2 px-4 py-3 font-semibold text-sm transition ${
                  activeTab === tab.id
                    ? 'border-[#1a5c38] text-[#1a5c38]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Tab Content */}
      <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* HOME TAB: Crop Planning */}
        {activeTab === 'home' && (
          <div className="animate-fadeIn grid gap-8 lg:grid-cols-[420px_minmax(0,1fr)]">
            <aside className="lg:sticky lg:top-24 lg:h-fit">
              <div className="mb-5">
                <h1 className="font-heading text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">
                  AI crop planning for smarter farm decisions
                </h1>
                <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">
                  Match your farm conditions with practical crop recommendations, advisory support, and market outlooks.
                </p>
              </div>
              <LocationForm onSubmit={fetchCropRecommendations} isLoading={isLoadingCrops} />
            </aside>

            <div className="min-h-[560px]">
              {isLoadingCrops && (
                <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#d9e4db] bg-white px-4 py-3 shadow-sm">
                  <Loader2 className="animate-spin text-[#1a5c38]" size={20} aria-hidden="true" />
                  <span className="font-semibold text-slate-700">Analyzing your soil and location...</span>
                </div>
              )}

              {!isLoadingCrops && !cropError && crops.length === 0 && (
                <div className="grid min-h-[520px] place-items-center rounded-xl border border-dashed border-[#cfded2] bg-white px-6 text-center shadow-sm">
                  <div className="max-w-md">
                    <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
                      <Sparkles size={26} aria-hidden="true" />
                    </div>
                    <h2 className="font-heading text-2xl font-bold text-slate-950">Ready when your farm details are.</h2>
                    <p className="mt-2 text-slate-600">
                      Crop matches, advisory chat, and market analytics will appear here after analysis.
                    </p>
                  </div>
                </div>
              )}

              <CropCards
                crops={crops}
                error={cropError}
                isLoading={isLoadingCrops}
                onRetry={handleRetryCrops}
                onSelectCrop={(crop) => {
                  setSelectedCrop(crop);
                  setActiveTab('growth'); // Redirect to Seeds & Tracker Tab
                }}
              />

              {selectedCrop && (
                <div className="mt-6 space-y-5">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#d9e4db] bg-white px-4 py-3 shadow-sm">
                    <button
                      type="button"
                      onClick={handleBackToCrops}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#d9e4db] bg-white px-4 py-2 text-sm font-semibold text-[#1a5c38] shadow-sm transition hover:border-[#1a5c38]"
                    >
                      <ArrowLeft size={18} aria-hidden="true" />
                      Back to Crops
                    </button>
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-full bg-[#eaf5ed] text-2xl">
                        {selectedCrop.emoji || '🌾'}
                      </span>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1a5c38]">Selected Crop</p>
                        <h1 className="font-heading text-xl font-bold text-slate-950">{selectedCrop.name}</h1>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-5">
                    <FarmingBot crop={selectedCrop} farmDetails={farmDetails} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PLANT ANALYSIS TAB (Crop Doctor) */}
        {activeTab === 'analysis' && (
          <div className="animate-fadeIn">
            <PlantDiseaseDetector />
          </div>
        )}

        {/* GROWTH TIMELINE TAB (Seeds & Tracker) */}
        {activeTab === 'growth' && (
          <div className="animate-fadeIn">
            <CropGrowthTimeline selectedCrop={selectedCrop} farmDetails={farmDetails} />
          </div>
        )}

        {/* MARKET HUB TAB */}
        {activeTab === 'market' && (
          <div className="animate-fadeIn space-y-6">
            {selectedCrop ? (
              <div>
                <div className="mb-4 rounded-xl border border-[#cbe1d1] bg-[#f2faf4] p-4 flex justify-between items-center flex-wrap gap-3">
                  <span className="text-sm font-semibold text-[#124227]">
                    📊 Analyzing market for selected crop: <strong>{selectedCrop.name}</strong> ({farmDetails?.location || 'India'})
                  </span>
                  <button
                    onClick={() => setSelectedCrop(null)}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-300 bg-white px-3 py-1.5 rounded-lg shadow-sm"
                  >
                    Analyze Different Crop
                  </button>
                </div>
                <MarketAnalyzer crop={selectedCrop} farmDetails={farmDetails || { location: 'Punjab', season: 'Kharif' }} />
              </div>
            ) : (
              <div className="rounded-xl border border-[#d9e4db] bg-white p-6 text-center shadow-sm">
                <h3 className="font-heading text-lg font-bold text-slate-950">Market Intelligence Hub</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto mt-2 mb-4">
                  Please select a crop in the Crop Planner to view its price forecast, buyer phone numbers, and cold storage warehouses. Or choose one of the options below to run market analysis instantly:
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {['Rice', 'Wheat', 'Maize', 'Tomato', 'Cotton', 'Sugarcane'].map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setSelectedCrop({ name: c, emoji: '🌾' });
                        if (!farmDetails) {
                          setFarmDetails({ location: 'Punjab', season: 'Kharif', soilType: 'Loamy', landSize: '5', waterAvailability: 'Tubewell' });
                        }
                      }}
                      className="rounded-xl border border-[#d9e4db] bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#1a5c38]"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* FARMING ACADEMY TAB */}
        {activeTab === 'academy' && (
          <div className="animate-fadeIn">
            <FarmingAcademy />
          </div>
        )}

        {/* VOICE ADVISOR TAB */}
        {activeTab === 'voice' && (
          <div className="animate-fadeIn">
            <VoiceAdvisor />
          </div>
        )}

        {/* REGIONAL ALERTS TAB */}
        {activeTab === 'alerts' && (
          <div className="animate-fadeIn">
            <RegionalDiseaseAlert />
          </div>
        )}
      </section>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </main>
  );
}

export default App;
