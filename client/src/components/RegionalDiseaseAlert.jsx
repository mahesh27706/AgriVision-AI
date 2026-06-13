import { MapPin, AlertTriangle, TrendingUp, Users, Calendar } from 'lucide-react';
import { useState } from 'react';

function RegionalDiseaseAlert() {
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [diseaseReports, setDiseaseReports] = useState([
    {
      id: 1,
      region: 'Ananthapur District',
      disease: 'Leaf Spot',
      crop: 'Groundnut',
      severity: 'High',
      reportedDate: '2024-06-05',
      farmersAffected: 12,
      coordinates: '14.42°N 77.60°E',
      affectedArea: '450 hectares'
    },
    {
      id: 2,
      region: 'Kurnool District',
      disease: 'Early Blight',
      crop: 'Tomato',
      severity: 'Medium',
      reportedDate: '2024-06-04',
      farmersAffected: 8,
      coordinates: '15.82°N 78.84°E',
      affectedArea: '280 hectares'
    },
    {
      id: 3,
      region: 'Chittoor District',
      disease: 'Powdery Mildew',
      crop: 'Wheat',
      severity: 'Low',
      reportedDate: '2024-06-03',
      farmersAffected: 3,
      coordinates: '13.19°N 79.10°E',
      affectedArea: '120 hectares'
    },
    {
      id: 4,
      region: 'Krishnagiri District',
      disease: 'Bacterial Wilt',
      crop: 'Sugarcane',
      severity: 'Critical',
      reportedDate: '2024-06-02',
      farmersAffected: 25,
      coordinates: '12.19°N 78.82°E',
      affectedArea: '680 hectares'
    }
  ]);

  const getSeverityColor = (severity) => {
    switch (severity.toLowerCase()) {
      case 'critical':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'high':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-700 border-green-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity.toLowerCase()) {
      case 'critical':
      case 'high':
        return '🔴';
      case 'medium':
        return '🟡';
      case 'low':
        return '🟢';
      default:
        return '⚪';
    }
  };

  const totalAffectedArea = diseaseReports.reduce((sum, report) => {
    return sum + parseInt(report.affectedArea);
  }, 0);

  const totalFarmersAffected = diseaseReports.reduce((sum, report) => sum + report.farmersAffected, 0);

  const criticalAlerts = diseaseReports.filter(
    (r) => r.severity.toLowerCase() === 'critical' || r.severity.toLowerCase() === 'high'
  );

  return (
    <section className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm">
      <header className="mb-5 flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-red-100 text-red-700">
          <AlertTriangle size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-red-700">Live Monitoring</p>
          <h2 className="font-heading text-2xl font-bold text-slate-950">Regional Disease Alerts</h2>
        </div>
      </header>

      <div className="mb-5 space-y-4">
        {/* Overview Cards */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={20} className="text-red-600" />
              <span className="text-xs font-bold uppercase text-red-700">Active Alerts</span>
            </div>
            <p className="mt-2 text-3xl font-black text-red-700">{diseaseReports.length}</p>
            <p className="mt-1 text-xs text-red-600">{criticalAlerts.length} critical/high</p>
          </div>

          <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
            <div className="flex items-center gap-2">
              <Users size={20} className="text-orange-600" />
              <span className="text-xs font-bold uppercase text-orange-700">Farmers Affected</span>
            </div>
            <p className="mt-2 text-3xl font-black text-orange-700">{totalFarmersAffected}</p>
            <p className="mt-1 text-xs text-orange-600">across all regions</p>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center gap-2">
              <MapPin size={20} className="text-amber-600" />
              <span className="text-xs font-bold uppercase text-amber-700">Affected Area</span>
            </div>
            <p className="mt-2 text-3xl font-black text-amber-700">{totalAffectedArea}</p>
            <p className="mt-1 text-xs text-amber-600">hectares total</p>
          </div>
        </div>

        {/* Map-like Visualization */}
        <div className="rounded-lg border border-[#e4ece6] bg-[#fbfdfb] p-4">
          <p className="mb-3 text-sm font-bold text-slate-950">Disease Hotspots</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {diseaseReports.map((report) => (
              <button
                key={report.id}
                onClick={() => setSelectedRegion(selectedRegion === report.id ? null : report.id)}
                className={`rounded-lg border-2 p-3 text-left transition ${
                  selectedRegion === report.id
                    ? 'border-[#1a5c38] bg-[#eaf5ed]'
                    : `${getSeverityColor(report.severity)} border-current`
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-xl">{getSeverityIcon(report.severity)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm">{report.region}</p>
                    <p className="text-xs opacity-75">{report.disease} on {report.crop}</p>
                    <p className="mt-1 text-xs font-semibold">
                      <span className={`inline-block rounded px-2 py-0.5 ${getSeverityColor(report.severity)}`}>
                        {report.severity}
                      </span>
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Region Details */}
        {selectedRegion && (
          <div className="space-y-3 rounded-lg border-2 border-[#1a5c38] bg-[#eaf5ed] p-4">
            {diseaseReports
              .filter((r) => r.id === selectedRegion)
              .map((report) => (
                <div key={report.id} className="space-y-3">
                  <div className="border-b border-[#d9e4db] pb-3">
                    <h3 className="text-lg font-bold text-[#1a5c38]">{report.region}</h3>
                    <p className="text-sm text-slate-600 mt-1">
                      📍 {report.coordinates}
                    </p>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded bg-white p-2">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Disease</p>
                      <p className="mt-1 font-bold text-slate-950">{report.disease}</p>
                      <p className="text-xs text-slate-500">on {report.crop}</p>
                    </div>
                    <div className="rounded bg-white p-2">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Severity</p>
                      <p className={`mt-1 font-bold ${getSeverityColor(report.severity)}`}>
                        {report.severity}
                      </p>
                    </div>
                    <div className="rounded bg-white p-2">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Affected Area</p>
                      <p className="mt-1 font-bold text-slate-950">{report.affectedArea}</p>
                    </div>
                    <div className="rounded bg-white p-2">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Farmers Affected</p>
                      <p className="mt-1 font-bold text-slate-950">{report.farmersAffected}</p>
                    </div>
                  </div>

                  <div className="rounded bg-white p-3">
                    <p className="text-xs font-bold text-slate-700 uppercase mb-2">Quick Action Items</p>
                    <ul className="space-y-1 text-sm text-slate-700">
                      <li>✓ Scout your fields regularly</li>
                      <li>✓ Use recommended fungicides/pesticides</li>
                      <li>✓ Improve crop sanitation</li>
                      <li>✓ Share photos with local extension office</li>
                    </ul>
                  </div>

                  <div className="rounded bg-white p-2 text-xs text-slate-600">
                    <Calendar size={14} className="inline mr-1" />
                    Reported: {report.reportedDate}
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Timeline */}
        <div className="space-y-2">
          <p className="text-sm font-bold text-slate-950">Recent Reports Timeline</p>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {diseaseReports
              .sort((a, b) => new Date(b.reportedDate) - new Date(a.reportedDate))
              .map((report) => (
                <div key={report.id} className="flex items-start gap-3 rounded-lg bg-slate-50 p-2 text-sm">
                  <span className="mt-0.5 text-lg">{getSeverityIcon(report.severity)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-950">{report.disease}</p>
                    <p className="text-xs text-slate-600">{report.region}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">{report.reportedDate}</span>
                </div>
              ))}
          </div>
        </div>

        {/* Alert Banner */}
        <div className="rounded-lg border-2 border-red-300 bg-red-50 p-3">
          <p className="text-sm font-bold text-red-900">
            ⚠️ {criticalAlerts.length} Critical/High alerts detected
          </p>
          <p className="mt-1 text-xs text-red-800">
            Farmers near affected regions are recommended to implement preventive measures immediately.
          </p>
        </div>
      </div>
    </section>
  );
}

export default RegionalDiseaseAlert;
