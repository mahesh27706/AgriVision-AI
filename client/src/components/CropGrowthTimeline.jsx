import axios from 'axios';
import { Calendar, CheckCircle2, ChevronRight, Info, Loader2, Play, RefreshCw, ShoppingCart, Star } from 'lucide-react';
import { useEffect, useState } from 'react';

function CropGrowthTimeline({ selectedCrop, farmDetails }) {
  // Local state if no crop was selected from Planner
  const [localCropName, setLocalCropName] = useState('');
  const [localLocation, setLocalLocation] = useState('Punjab');
  const [localSeason, setLocalSeason] = useState('Kharif');

  // Interactive Flow States
  const [seeds, setSeeds] = useState([]);
  const [selectedSeed, setSelectedSeed] = useState(null);
  const [loadingSeeds, setLoadingSeeds] = useState(false);
  const [seedsError, setSeedsError] = useState('');

  // Guidance Schedule States
  const [guidance, setGuidance] = useState(null);
  const [loadingGuidance, setLoadingGuidance] = useState(false);
  const [guidanceError, setGuidanceError] = useState('');

  // Tracking Active States
  const [activePathway, setActivePathway] = useState('optimal'); // chemical, organic, optimal
  const [trackingStarted, setTrackingStarted] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [checkedTasks, setCheckedTasks] = useState({}); // key format: `crop-seed-pathway-stageIndex-taskIndex`

  const activeCrop = selectedCrop?.name || localCropName;
  const activeLoc = farmDetails?.location || localLocation;
  const activeSeas = farmDetails?.season || localSeason;

  const presetCrops = ['Rice', 'Wheat', 'Maize', 'Tomato', 'Cotton', 'Sugarcane'];

  // Load Seed Suggestions
  const loadSeedsData = async (crop, location) => {
    if (!crop) return;
    setLoadingSeeds(true);
    setSeedsError('');
    setSelectedSeed(null);
    setGuidance(null);
    setTrackingStarted(false);

    try {
      const response = await axios.post('/api/crops/seeds', {
        cropName: crop,
        location: location
      });
      setSeeds(response.data.seeds || []);
    } catch (err) {
      setSeeds([]);
      setSeedsError(err.response?.data?.error || 'Unable to load seed recommendations.');
    } finally {
      setLoadingSeeds(false);
    }
  };

  // Load Growth Schedule
  const loadGuidanceData = async (seed) => {
    setLoadingGuidance(true);
    setGuidanceError('');
    try {
      const response = await axios.post('/api/crops/guidance', {
        cropName: activeCrop,
        seedName: seed.name,
        location: activeLoc,
        season: activeSeas
      });
      setGuidance(response.data);
      
      // Look up existing tracking in localStorage
      const storageKey = `agri-tracker-${activeCrop}-${seed.name}`;
      const savedTracking = localStorage.getItem(storageKey);
      if (savedTracking) {
        const parsed = JSON.parse(savedTracking);
        setStartDate(parsed.startDate);
        setActivePathway(parsed.pathway || 'optimal');
        setTrackingStarted(true);
      } else {
        setStartDate(new Date().toISOString().split('T')[0]);
        setTrackingStarted(false);
      }
    } catch (err) {
      setGuidance(null);
      setGuidanceError(err.response?.data?.error || 'Unable to load growth guidelines.');
    } finally {
      setLoadingGuidance(false);
    }
  };

  // Trigger loading when active crop changes
  useEffect(() => {
    if (activeCrop) {
      loadSeedsData(activeCrop, activeLoc);
    }
  }, [activeCrop, activeLoc]);

  // Load checked tasks state from localStorage
  useEffect(() => {
    const savedChecks = localStorage.getItem('agri-checked-tasks');
    if (savedChecks) {
      try {
        setCheckedTasks(JSON.parse(savedChecks));
      } catch (e) {
        console.error('Failed to parse checked tasks', e);
      }
    }
  }, []);

  const handleSeedSelect = (seed) => {
    setSelectedSeed(seed);
    loadGuidanceData(seed);
  };

  const handleStartTracking = () => {
    if (!startDate) return;
    const storageKey = `agri-tracker-${activeCrop}-${selectedSeed.name}`;
    localStorage.setItem(storageKey, JSON.stringify({
      startDate,
      pathway: activePathway
    }));
    setTrackingStarted(true);
  };

  const handleResetTracking = () => {
    if (window.confirm('Are you sure you want to reset your harvest tracking?')) {
      const storageKey = `agri-tracker-${activeCrop}-${selectedSeed.name}`;
      localStorage.removeItem(storageKey);
      setTrackingStarted(false);
      setStartDate(new Date().toISOString().split('T')[0]);
      
      // Clear task checkboxes for this specific track
      const prefix = `${activeCrop}-${selectedSeed.name}-${activePathway}`;
      const newChecks = { ...checkedTasks };
      Object.keys(newChecks).forEach(key => {
        if (key.startsWith(prefix)) {
          delete newChecks[key];
        }
      });
      setCheckedTasks(newChecks);
      localStorage.setItem('agri-checked-tasks', JSON.stringify(newChecks));
    }
  };

  const handleTaskToggle = (stageIdx, taskIdx) => {
    const key = `${activeCrop}-${selectedSeed.name}-${activePathway}-${stageIdx}-${taskIdx}`;
    const newChecks = {
      ...checkedTasks,
      [key]: !checkedTasks[key]
    };
    setCheckedTasks(newChecks);
    localStorage.setItem('agri-checked-tasks', JSON.stringify(newChecks));
  };

  // Progress Calculations
  const progressMetrics = () => {
    if (!guidance || !startDate) return { daysElapsed: 0, percentTime: 0, completedTasks: 0, totalTasks: 0, percentTasks: 0 };
    
    // Time progress
    const start = new Date(startDate);
    const today = new Date();
    const diffTime = Math.max(0, today - start);
    const daysElapsed = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    const totalDays = (guidance.totalWeeks || 16) * 7;
    const percentTime = Math.min(100, Math.round((daysElapsed / totalDays) * 100));

    // Tasks progress
    let totalTasks = 0;
    let completedTasks = 0;
    
    guidance.stages.forEach((stage, stageIdx) => {
      const steps = stage[activePathway]?.steps || [];
      steps.forEach((_, taskIdx) => {
        totalTasks++;
        const key = `${activeCrop}-${selectedSeed.name}-${activePathway}-${stageIdx}-${taskIdx}`;
        if (checkedTasks[key]) {
          completedTasks++;
        }
      });
    });

    const percentTasks = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      daysElapsed,
      totalDays,
      percentTime,
      completedTasks,
      totalTasks,
      percentTasks
    };
  };

  const metrics = progressMetrics();

  return (
    <div className="space-y-6">
      {/* Step 1: Crop Select & Seed Recommendation */}
      <section className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm">
        <header className="mb-5 flex items-center justify-between border-b border-[#e4ece6] pb-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
              <Info size={22} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1a5c38]">Step 1: Seed Selection</p>
              <h2 className="font-heading text-2xl font-bold text-slate-950">
                Best Seeds & Marketplaces
              </h2>
            </div>
          </div>
        </header>

        {/* Local Input forms if not chosen from Planner */}
        {!selectedCrop && (
          <div className="mb-6 rounded-xl border border-dashed border-[#cfded2] bg-[#fbfdfb] p-4 space-y-4">
            <p className="text-sm text-slate-600 font-medium">
              💡 No farm profile active. Pick a crop and location below to query matching seeds:
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Crop</label>
                <select
                  value={localCropName}
                  onChange={(e) => setLocalCropName(e.target.value)}
                  className="w-full rounded-xl border border-[#d9e4db] px-3 py-2 text-sm focus:outline-none focus:border-[#1a5c38]"
                >
                  <option value="">-- Choose Crop --</option>
                  {presetCrops.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Location</label>
                <input
                  type="text"
                  value={localLocation}
                  onChange={(e) => setLocalLocation(e.target.value)}
                  placeholder="e.g. Punjab, Maharashtra"
                  className="w-full rounded-xl border border-[#d9e4db] px-3 py-2 text-sm focus:outline-none focus:border-[#1a5c38]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Season</label>
                <select
                  value={localSeason}
                  onChange={(e) => setLocalSeason(e.target.value)}
                  className="w-full rounded-xl border border-[#d9e4db] px-3 py-2 text-sm focus:outline-none focus:border-[#1a5c38]"
                >
                  <option value="Kharif">Kharif (Monsoon)</option>
                  <option value="Rabi">Rabi (Winter)</option>
                  <option value="Zaid">Zaid (Summer)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Loading / Error states */}
        {loadingSeeds && (
          <div className="flex min-h-[160px] flex-col items-center justify-center gap-3">
            <Loader2 className="animate-spin text-[#1a5c38]" size={28} />
            <p className="text-sm font-semibold text-slate-600">Finding suited seed varieties for {activeCrop}...</p>
          </div>
        )}

        {seedsError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
            <p className="text-sm font-bold text-red-900">{seedsError}</p>
            <button
              type="button"
              onClick={() => loadSeedsData(activeCrop, activeLoc)}
              className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#1a5c38] px-4 font-bold text-white shadow-sm"
            >
              Retry
            </button>
          </div>
        )}

        {/* Presets prompt if nothing entered */}
        {!activeCrop && !loadingSeeds && (
          <div className="text-center py-8">
            <p className="text-slate-600 font-semibold mb-2">No crop selected yet!</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              Submit your farm profile on the Crop Planner page, or pick a preset crop below to start matching seeds:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {presetCrops.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setLocalCropName(c)}
                  className="rounded-xl border border-[#d9e4db] bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#1a5c38]"
                >
                  🌾 {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Seed Recommendations list */}
        {!loadingSeeds && !seedsError && seeds.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 font-semibold">
              Select a seed variety below to activate step-by-step guidance:
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {seeds.map((seed, idx) => {
                const isSelected = selectedSeed?.name === seed.name;
                return (
                  <div
                    key={idx}
                    onClick={() => handleSeedSelect(seed)}
                    className={`cursor-pointer rounded-xl border-2 p-4 flex flex-col justify-between transition ${
                      isSelected
                        ? 'border-[#1a5c38] bg-[#f2faf4] shadow-sm'
                        : 'border-[#d9e4db] bg-white hover:border-[#1a5c38]'
                    }`}
                  >
                    <div>
                      <h3 className="font-heading text-lg font-bold text-slate-900">{seed.name}</h3>
                      <p className="text-xs text-slate-600 mt-1">{seed.description}</p>
                      
                      <div className="mt-3 space-y-1">
                        <p className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">Pros:</p>
                        {seed.pros?.map((pro, pIdx) => (
                          <p key={pIdx} className="text-xs text-emerald-900 flex items-start gap-1">
                            <span>✓</span> <span>{pro}</span>
                          </p>
                        ))}
                      </div>

                      {seed.cons?.length > 0 && (
                        <div className="mt-3 space-y-1">
                          <p className="text-[10px] font-black uppercase text-amber-800 tracking-wider">Cons / Risks:</p>
                          {seed.cons?.map((con, cIdx) => (
                            <p key={cIdx} className="text-xs text-amber-900 flex items-start gap-1">
                              <span>⚠</span> <span>{con}</span>
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Marketplace info */}
                    <div className="mt-4 border-t border-[#e4ece6] pt-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">🛒 Available Marketplaces</p>
                      <div className="space-y-2">
                        {seed.marketplaces?.map((market, mIdx) => (
                          <div key={mIdx} className="flex justify-between items-center text-xs bg-white p-2 rounded-lg border border-[#e4ece6]">
                            <div>
                              <p className="font-bold text-slate-900">{market.name}</p>
                              <div className="flex items-center gap-1 text-[10px] text-amber-600 mt-0.5">
                                <Star size={10} fill="currentColor" />
                                <span>{market.rating} ({market.reviewsCount} reviews)</span>
                              </div>
                            </div>
                            <span className="font-bold text-[#1a5c38]">{market.price}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Step 2: Growth Schedule Timeline & Active Tracker */}
      {selectedSeed && (
        <section className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm">
          <header className="mb-5 flex items-center justify-between border-b border-[#e4ece6] pb-4">
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
                <Calendar size={22} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1a5c38]">Step 2: Guidance Timeline</p>
                <h2 className="font-heading text-2xl font-bold text-slate-950">
                  Growth Tracker: {selectedSeed.name}
                </h2>
              </div>
            </div>
            {trackingStarted && (
              <button
                type="button"
                onClick={handleResetTracking}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#d9e4db] bg-white px-3 text-xs font-bold text-red-700 hover:border-red-500"
              >
                <RefreshCw size={12} />
                Reset Tracking
              </button>
            )}
          </header>

          {loadingGuidance && (
            <div className="flex min-h-[160px] flex-col items-center justify-center gap-3">
              <Loader2 className="animate-spin text-[#1a5c38]" size={28} />
              <p className="text-sm font-semibold text-slate-600">Generating growth timeline steps...</p>
            </div>
          )}

          {guidanceError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
              <p className="text-sm font-bold text-red-900">{guidanceError}</p>
              <button
                type="button"
                onClick={() => loadGuidanceData(selectedSeed)}
                className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#1a5c38] px-4 font-bold text-white shadow-sm"
              >
                Retry
              </button>
            </div>
          )}

          {guidance && !loadingGuidance && !guidanceError && (
            <div className="space-y-6">
              {/* Controls: Start Tracking and Selecting Pathway */}
              {!trackingStarted ? (
                <div className="rounded-xl border border-[#d9e4db] bg-[#f8faf9] p-5 space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm">📅 Set Start Date & Pathway to Enable Tracking</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Sowing Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full rounded-xl border border-[#d9e4db] px-3 py-2 text-sm focus:outline-none focus:border-[#1a5c38]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Farming Mode</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['chemical', 'organic', 'optimal'].map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setActivePathway(mode)}
                            className={`py-2 rounded-xl text-xs font-bold border capitalize transition ${
                              activePathway === mode
                                ? 'border-[#1a5c38] bg-[#eaf5ed] text-[#1a5c38]'
                                : 'border-[#d9e4db] bg-white text-slate-700 hover:border-[#1a5c38]'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleStartTracking}
                    className="w-full min-h-11 rounded-xl bg-[#1a5c38] text-sm font-bold text-white flex justify-center items-center gap-2 hover:bg-[#134a2c] transition shadow-sm"
                  >
                    <Play size={16} /> Start Tracking Progress
                  </button>
                </div>
              ) : (
                <div className="space-y-4 rounded-xl border border-[#d6e4d9] bg-[#f2faf4] p-4">
                  <div className="grid gap-4 sm:grid-cols-3 text-center sm:text-left">
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Start Date</p>
                      <p className="font-bold text-slate-900 mt-0.5">{new Date(startDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Elapsed Time</p>
                      <p className="font-bold text-slate-900 mt-0.5">{metrics.daysElapsed} of {metrics.totalDays} Days</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Farming Method</p>
                      <p className="font-bold text-[#1a5c38] mt-0.5 capitalize">{activePathway} Mode</p>
                    </div>
                  </div>

                  {/* Harvest Timeline Progress Bar */}
                  <div className="space-y-1 pt-2">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Harvest Progression</span>
                      <span>{metrics.percentTime}%</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-[#e5ede7]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1a5c38] to-[#e8a020] transition-all duration-300"
                        style={{ width: `${metrics.percentTime}%` }}
                      />
                    </div>
                  </div>

                  {/* Tasks Checkbox Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Advisory Tasks Completed</span>
                      <span>{metrics.completedTasks}/{metrics.totalTasks} ({metrics.percentTasks}%)</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-[#e5ede7]">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                        style={{ width: `${metrics.percentTasks}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Weekly Guidance Steps Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <h3 className="font-heading text-lg font-bold text-slate-950">Weekly Roadmap</h3>
                  {trackingStarted && (
                    <div className="flex gap-2">
                      {['chemical', 'organic', 'optimal'].map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => {
                            setActivePathway(mode);
                            // Sync changes in tracker storage too
                            const storageKey = `agri-tracker-${activeCrop}-${selectedSeed.name}`;
                            localStorage.setItem(storageKey, JSON.stringify({
                              startDate,
                              pathway: mode
                            }));
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-bold border capitalize transition ${
                            activePathway === mode
                              ? 'border-[#1a5c38] bg-[#eaf5ed] text-[#1a5c38]'
                              : 'border-[#d9e4db] bg-white text-slate-700 hover:border-[#1a5c38]'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {guidance.stages?.map((stage, stageIdx) => {
                    const steps = stage[activePathway]?.steps || [];
                    return (
                      <div key={stageIdx} className="rounded-xl border border-[#e4ece6] bg-white p-4 shadow-sm">
                        <div className="flex items-center gap-2 border-b border-[#e4ece6] pb-2 mb-3">
                          <span className="bg-[#1a5c38] text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                            {stage.weekRange}
                          </span>
                          <h4 className="font-bold text-sm text-slate-950">{stage.stageName}</h4>
                        </div>
                        
                        <ul className="space-y-3">
                          {steps.map((step, stepIdx) => {
                            const uniqueTaskKey = `${activeCrop}-${selectedSeed.name}-${activePathway}-${stageIdx}-${stepIdx}`;
                            const isChecked = checkedTasks[uniqueTaskKey] || false;
                            
                            return (
                              <li key={stepIdx} className="flex items-start gap-3">
                                {trackingStarted ? (
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => handleTaskToggle(stageIdx, stepIdx)}
                                    className="mt-1 size-4 rounded border-[#d9e4db] text-[#1a5c38] focus:ring-[#1a5c38]"
                                    id={`task-${stageIdx}-${stepIdx}`}
                                  />
                                ) : (
                                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#1a5c38]" />
                                )}
                                <label
                                  htmlFor={`task-${stageIdx}-${stepIdx}`}
                                  className={`text-sm leading-relaxed text-slate-700 ${
                                    isChecked && trackingStarted ? 'line-through text-slate-400 font-medium' : ''
                                  }`}
                                >
                                  {step}
                                </label>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default CropGrowthTimeline;
