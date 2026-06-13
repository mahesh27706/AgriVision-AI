import { Droplets, Loader2, MapPin, Ruler, Sprout } from 'lucide-react';
import { useState } from 'react';

const locations = [
  // Major Cities
  'Hyderabad',
  'Bengaluru',
  'Chennai',
  'Pune',
  'Delhi',
  'Mumbai',
  'Coimbatore',
  'Madurai',
  'Lucknow',
  'Jaipur',
  'Chandigarh',
  'Ahmedabad',
  'Indore',
  'Nagpur',
  'Patna',
  
  // States/Regions
  'Telangana',
  'Karnataka',
  'Tamil Nadu',
  'Maharashtra',
  'Uttar Pradesh',
  'Haryana',
  'Punjab',
  'Rajasthan',
  'Gujarat',
  'Madhya Pradesh',
  'Bihar',
  'Andhra Pradesh',
  'Odisha',
  'West Bengal',
  
  // Telangana & AP Villages
  'Ananthapur',
  'Kurnool',
  'Chittoor',
  'Krishnagiri',
  'Vellore',
  'Tirupati',
  'Nellore',
  'Kadapa',
  'Hindupur',
  'Adoni',
  'Zaheerabad',
  'Tandur',
  'Toopran',
  'Tandyal',
  'Vikarabad',
  'Medchal',
  'Siddipet',
  'Jagtiyal',
  'Nirmal',
  'Kasipet',
  
  // Karnataka Villages
  'Doddaballapur',
  'Kolar',
  'Chitradurga',
  'Tumkur',
  'Ramanagaram',
  'Kanakpura',
  'Mandya',
  'Chamarajanagar',
  'Chikballapur',
  'Chikmagalur',
  'Shivamogga',
  'Davangere',
  'Belgaum',
  'Bijapur',
  'Gadag',
  
  // Tamil Nadu Villages
  'Ranipet',
  'Tiruvannamalai',
  'Villupuram',
  'Tirupathur',
  'Kanchipuram',
  'Theni',
  'Dindigul',
  'Sivagangai',
  'Ramanathapuram',
  'Thanjavur',
  'Tiruvarur',
  'Cuddalur',
  'Perambalur',
  'Ariyalur',
  'Karur',
  'Nilgiris',
  'Ooty',
  'Coonoor',
  'Udagamandalam',
  
  // Maharashtra Villages
  'Nashik',
  'Aurangabad',
  'Jalna',
  'Parbhani',
  'Beed',
  'Latur',
  'Yavatmal',
  'Akola',
  'Amravati',
  'Wardha',
  'Gondia',
  'Chandrapur',
  'Sangli',
  'Satara',
  'Kolhapur',
  'Solapur',
  'Osmanabaad',
  'Hingoli',
  
  // Uttar Pradesh Villages
  'Mainpuri',
  'Etah',
  'Agra',
  'Kasganj',
  'Firozabad',
  'Mathura',
  'Aligarh',
  'Hathras',
  'Bareilly',
  'Bijnor',
  'Meerut',
  'Muzaffarnagar',
  'Saharanpur',
  'Kanpur',
  'Lucknow',
  'Varanasi',
  'Gorakhpur',
  'Azamgarh',
  
  // Rajasthan Villages
  'Alwar',
  'Bharatpur',
  'Dholpur',
  'Karauli',
  'Jaipur',
  'Sikar',
  'Jhunjhunu',
  'Churu',
  'Nagaur',
  'Pali',
  'Jodhpur',
  'Barmer',
  'Bikaner',
  'Hanumangarh',
  'Jaisalmer',
  'Jalor',
  'Sirohi',
  
  // Punjab Villages
  'Amritsar',
  'Tarn Taran',
  'Gurdaspur',
  'Pathankot',
  'Kapurthala',
  'Jalandhar',
  'Ludhiana',
  'Moga',
  'Faridkot',
  'Muktsar',
  'Hoshiarpur',
  'Roopnagar',
  'Sangrur',
  'Patiala',
  'Barnala',
  
  // Gujarat Villages
  'Viramgam',
  'Bavla',
  'Sanand',
  'Madhpur',
  'Savli',
  'Vadodara',
  'Anand',
  'Kheda',
  'Panchmahal',
  'Godhra',
  'Dahod',
  'Banaskantha',
  'Sabarkantha',
  'Mehsana',
  'Patan',
  'Valsad',
  'Navsari',
  'Surat',
  'Tapi',
  'Rajkot',
  'Jamnagar',
  'Porbandar',
  'Junagadh',
  'Gir Somnath',
  'Bhavnagar',
  'Morvi',
  'Surendranagar',
];

const soilTypes = ['Red Soil', 'Black Soil', 'Alluvial Soil', 'Sandy Soil', 'Loamy Soil', 'Laterite Soil'];
const seasons = ['Kharif (Jun-Oct)', 'Rabi (Nov-Mar)', 'Zaid (Apr-Jun)'];
const waterOptions = ['Rainfed', 'Canal Irrigated', 'Borewell', 'Limited Water'];

function LocationForm({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    location: locations[0],
    soilType: soilTypes[0],
    season: seasons[0],
    landSize: '',
    waterAvailability: waterOptions[0]
  });
  
  const [locationInput, setLocationInput] = useState(locations[0]);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);

  const filteredLocations = locations.filter((loc) =>
    loc.toLowerCase().includes(locationInput.toLowerCase())
  );

  const updateField = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value
    }));
  };

  const handleLocationChange = (e) => {
    const value = e.target.value;
    setLocationInput(value);
    setShowLocationDropdown(true);
  };

  const selectLocation = (loc) => {
    setLocationInput(loc);
    updateField('location', loc);
    setShowLocationDropdown(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      ...formData,
      landSize: Number(formData.landSize)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-950">Farm Profile</h2>
          <p className="mt-1 text-sm text-slate-600">Find suitable crops for your exact growing conditions.</p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
          <Sprout size={22} aria-hidden="true" />
        </span>
      </div>

      <div className="space-y-4">
        <label className="block relative">
          <span className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
            <MapPin size={16} className="text-[#1a5c38]" aria-hidden="true" />
            Location
          </span>
          <input
            required
            type="text"
            value={locationInput}
            onChange={handleLocationChange}
            onFocus={() => setShowLocationDropdown(true)}
            placeholder="Search village or city..."
            className="min-h-12 w-full rounded-xl border border-[#d5e0d8] bg-white px-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-[#1a5c38] focus:ring-4 focus:ring-[#1a5c38]/10"
          />
          {showLocationDropdown && filteredLocations.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-48 overflow-y-auto rounded-xl border border-[#d5e0d8] bg-white shadow-lg">
              {filteredLocations.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => selectLocation(loc)}
                  className="w-full border-b border-[#d5e0d8] px-4 py-3 text-left text-slate-950 transition hover:bg-[#eaf5ed] last:border-b-0"
                >
                  {loc}
                </button>
              ))}
            </div>
          )}
        </label>

        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
            <Sprout size={16} className="text-[#1a5c38]" aria-hidden="true" />
            Soil Type
          </span>
          <select
            value={formData.soilType}
            onChange={(event) => updateField('soilType', event.target.value)}
            className="min-h-12 w-full rounded-xl border border-[#d5e0d8] bg-white px-4 text-slate-950 outline-none transition focus:border-[#1a5c38] focus:ring-4 focus:ring-[#1a5c38]/10"
          >
            {soilTypes.map((soilType) => (
              <option key={soilType} value={soilType}>
                {soilType}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
            <Sprout size={16} className="text-[#1a5c38]" aria-hidden="true" />
            Season
          </span>
          <select
            value={formData.season}
            onChange={(event) => updateField('season', event.target.value)}
            className="min-h-12 w-full rounded-xl border border-[#d5e0d8] bg-white px-4 text-slate-950 outline-none transition focus:border-[#1a5c38] focus:ring-4 focus:ring-[#1a5c38]/10"
          >
            {seasons.map((season) => (
              <option key={season} value={season}>
                {season}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
            <Ruler size={16} className="text-[#1a5c38]" aria-hidden="true" />
            Land Size in Acres
          </span>
          <input
            required
            min="0.1"
            step="0.1"
            type="number"
            value={formData.landSize}
            onChange={(event) => updateField('landSize', event.target.value)}
            placeholder="5"
            className="min-h-12 w-full rounded-xl border border-[#d5e0d8] bg-white px-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-[#1a5c38] focus:ring-4 focus:ring-[#1a5c38]/10"
          />
        </label>

        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
            <Droplets size={16} className="text-[#1a5c38]" aria-hidden="true" />
            Water Availability
          </span>
          <select
            value={formData.waterAvailability}
            onChange={(event) => updateField('waterAvailability', event.target.value)}
            className="min-h-12 w-full rounded-xl border border-[#d5e0d8] bg-white px-4 text-slate-950 outline-none transition focus:border-[#1a5c38] focus:ring-4 focus:ring-[#1a5c38]/10"
          >
            {waterOptions.map((waterOption) => (
              <option key={waterOption} value={waterOption}>
                {waterOption}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1a5c38] px-5 py-3 font-bold text-white shadow-sm transition hover:bg-[#134a2c] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoading ? <Loader2 className="animate-spin" size={19} aria-hidden="true" /> : <Sprout size={19} aria-hidden="true" />}
        Find Best Crops
      </button>
    </form>
  );
}

export default LocationForm;
