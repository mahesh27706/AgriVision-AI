import axios from 'axios';
import { AlertCircle, CheckCircle2, RotateCcw, Upload, Zap } from 'lucide-react';
import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';

function PlantDiseaseDetector() {
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState('');
  const fileInputRef = useRef(null);

  const getStatusColor = (status) => {
    const normalizedStatus = String(status || '').toLowerCase();
    if (normalizedStatus.includes('healthy') || normalizedStatus.includes('excellent') || normalizedStatus.includes('good')) {
      return 'bg-emerald-100 text-emerald-700';
    }
    if (normalizedStatus.includes('diseased') || normalizedStatus.includes('critical') || normalizedStatus.includes('severe')) {
      return 'bg-red-100 text-red-700';
    }
    return 'bg-amber-100 text-amber-700';
  };

  const getUrgencyIcon = (urgency) => {
    const normalizedUrgency = String(urgency || '').toLowerCase();
    if (normalizedUrgency.includes('critical') || normalizedUrgency.includes('high')) {
      return <Zap className="text-red-600" size={18} />;
    }
    if (normalizedUrgency.includes('medium')) {
      return <AlertCircle className="text-amber-600" size={18} />;
    }
    return <CheckCircle2 className="text-emerald-600" size={18} />;
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result;
      if (typeof dataUrl === 'string') {
        setPreview(dataUrl);
        setError('');
        setAnalysis(null);
        analyzePlant(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const analyzePlant = async (imageData) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/disease/analyze', {
        imageData
      });

      setAnalysis(response.data);
    } catch (requestError) {
      setAnalysis(null);
      setError(requestError.response?.data?.error || 'Unable to analyze plant image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (preview) {
      analyzePlant(preview);
    }
  };

  return (
    <section className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm">
      <header className="mb-5 flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
          <Upload size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1a5c38]">AI Disease Detector</p>
          <h2 className="font-heading text-2xl font-bold text-slate-950">Plant Health Analysis</h2>
        </div>
      </header>

      <div className="mb-5 space-y-4">
        {/* Upload Area */}
        <div
          className="relative cursor-pointer rounded-xl border-2 border-dashed border-[#d9e4db] bg-[#fbfdfb] p-8 text-center transition hover:border-[#1a5c38] hover:bg-[#f0f8f2]"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            aria-label="Upload plant image"
          />
          <div className="flex flex-col items-center gap-2">
            <Upload className="text-[#1a5c38]" size={32} />
            <p className="font-semibold text-slate-950">Click to upload or drag image</p>
            <p className="text-xs text-slate-500">JPG, PNG up to 10MB</p>
          </div>
        </div>

        {/* Preview */}
        {preview && (
          <div className="flex justify-center rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-3">
            <img src={preview} alt="Plant preview" className="max-h-48 rounded-lg object-contain" />
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center gap-3 rounded-xl border border-[#d9e4db] bg-[#eaf5ed] p-4">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#1a5c38] border-t-transparent" />
            <span className="font-semibold text-[#1a5c38]">Analyzing plant health...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="mb-3 flex items-start gap-2">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-700" />
              <span className="text-sm text-amber-900">{error}</span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#1a5c38] px-3 py-2 font-bold text-white"
            >
              <RotateCcw size={16} />
              Retry
            </button>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && !isLoading && (
          <div className="space-y-4">
            {/* Health Status Card */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className={`rounded-xl p-4 ${getStatusColor(analysis.healthStatus)}`}>
                <p className="text-xs font-bold uppercase">Health Status</p>
                <p className="mt-1 font-bold">{analysis.healthStatus}</p>
              </div>
              <div className={`rounded-xl p-4 ${getStatusColor(analysis.conditionAssessment)}`}>
                <p className="text-xs font-bold uppercase">Condition</p>
                <p className="mt-1 font-bold">{analysis.conditionAssessment}</p>
              </div>
              <div className="rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Severity</p>
                <p className="mt-1 font-bold text-slate-950">{analysis.severityLevel}</p>
              </div>
              <div className="rounded-xl border border-[#e4ece6] bg-[#fbfdfb] p-4">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold uppercase text-slate-500">Urgency</p>
                  {getUrgencyIcon(analysis.urgency)}
                </div>
                <p className="mt-1 font-bold text-slate-950 text-sm">{analysis.urgency}</p>
              </div>
            </div>

            {/* Disease Info */}
            {analysis.diseaseName && !analysis.diseaseName.includes('No disease') && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <h3 className="font-bold text-red-900">🦠 Identified Disease</h3>
                <p className="mt-2 text-sm text-red-800">{analysis.diseaseName}</p>
                <p className="mt-1 text-xs text-red-700">
                  <strong>Root Cause:</strong> {analysis.rootCause}
                </p>
              </div>
            )}

            {/* Overall Assessment */}
            <div className="rounded-xl border border-[#d9e4db] bg-[#f8faf9] p-4">
              <h3 className="font-bold text-slate-950">Assessment</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700">{analysis.detailedAnalysis}</p>
            </div>

            {/* Issues List */}
            {analysis.identifiedIssues?.length > 0 && (
              <div className="rounded-xl border border-[#d9e4db] bg-[#f8faf9] p-4">
                <h3 className="font-bold text-slate-950">Identified Issues</h3>
                <ul className="mt-2 space-y-1">
                  {analysis.identifiedIssues.map((issue, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                      <span className="mt-1 block h-1.5 w-1.5 rounded-full bg-[#1a5c38] shrink-0" />
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Dual Treatment Recommendations */}
            {((analysis.chemicalRemedies && analysis.chemicalRemedies.length > 0) || 
              (analysis.naturalRemedies && analysis.naturalRemedies.length > 0)) && (
              <div className="grid gap-4 md:grid-cols-2">
                {/* Natural / Organic Remedies */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <h3 className="font-bold text-emerald-900 flex items-center gap-2">
                    <span>🌱 Natural Remedies (Organic)</span>
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {(analysis.naturalRemedies || []).map((rec, idx) => (
                      <li key={idx} className="text-sm text-[#064e3b] flex gap-2">
                        <span className="font-bold">{idx + 1}.</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                    {(!analysis.naturalRemedies || analysis.naturalRemedies.length === 0) && (
                      <li className="text-sm text-slate-500 italic">No organic remedies suggested.</li>
                    )}
                  </ul>
                </div>

                {/* Chemical Remedies */}
                <div className="rounded-xl border border-red-200 bg-red-50/50 p-4">
                  <h3 className="font-bold text-red-900 flex items-center gap-2">
                    <span>🧪 Chemical Remedies (Artificial)</span>
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {(analysis.chemicalRemedies || []).map((rec, idx) => (
                      <li key={idx} className="text-sm text-[#7f1d1d] flex gap-2">
                        <span className="font-bold">{idx + 1}.</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                    {(!analysis.chemicalRemedies || analysis.chemicalRemedies.length === 0) && (
                      <li className="text-sm text-slate-500 italic">No chemical remedies suggested.</li>
                    )}
                  </ul>
                </div>
              </div>
            )}

            {analysis.recoveryTimeline && (
              <div className="rounded-xl border border-[#d9e4db] bg-[#f8faf9] p-3 text-xs font-semibold text-slate-700">
                ⏱️ Recovery Timeline: {analysis.recoveryTimeline}
              </div>
            )}

            {/* Prevention Tips */}
            {analysis.preventionTips?.length > 0 && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <h3 className="font-bold text-blue-900">🛡️ Prevention Tips</h3>
                <ul className="mt-2 space-y-1">
                  {analysis.preventionTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-blue-900">
                      <span className="mt-0.5 block">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Upload Another */}
            <button
              type="button"
              onClick={() => {
                setPreview('');
                setAnalysis(null);
                setError('');
                fileInputRef.current?.click();
              }}
              className="w-full rounded-xl bg-[#1a5c38] px-4 py-3 font-bold text-white transition hover:bg-[#134a2c]"
            >
              Analyze Another Plant
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default PlantDiseaseDetector;
