const locations = [
  { country: "United States", opens: 210 },
  { country: "United Kingdom", opens: 76 },
];

export function TopLocationsTable() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="mb-6">Top Locations</h2>
      
      <div className="space-y-4">
        <div className="flex justify-between text-xs text-gray-400 uppercase">
          <div>Country</div>
          <div>Opens</div>
        </div>
        
        {locations.map((location) => (
          <div key={location.country} className="flex justify-between items-center">
            <div className="text-sm">{location.country}</div>
            <div className="text-sm">{location.opens}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
