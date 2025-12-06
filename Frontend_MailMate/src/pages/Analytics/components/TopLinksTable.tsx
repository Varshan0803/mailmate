const links = [
  { url: "/product/new-feature", clicks: 142 },
  { url: "/blog/announcement", clicks: 98 },
];

export function TopLinksTable() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="mb-6">Top Links Clicked</h2>
      
      <div className="space-y-4">
        <div className="flex justify-between text-xs text-gray-400 uppercase">
          <div>URL</div>
          <div>Total Clicks</div>
        </div>
        
        {links.map((link) => (
          <div key={link.url} className="flex justify-between items-center">
            <div className="text-sm">{link.url}</div>
            <div className="text-sm">{link.clicks}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
