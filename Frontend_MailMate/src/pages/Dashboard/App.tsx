import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { StatCard } from './components/StatCard';
import { CampaignTable } from './components/CampaignTable';
import { CampaignPreviewModal } from './components/CampaignPreviewModal';
import { campaignService, Campaign } from '../../services/campaigns';
import { Search } from 'lucide-react';
import { PageTransition } from '../../components/PageTransition';
import { motion } from 'framer-motion';

function App() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([
    { label: 'Total Contacts', value: 0 },
    { label: 'Active Contacts', value: 0 },
    { label: 'Total Campaigns', value: 0 },
  ]);
  const [error, setError] = useState<string | null>(null);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');

  // View Modal State
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const data = await campaignService.getCampaigns();
      console.log('Fetched campaigns:', data);
      setCampaigns(data);

      // Fetch dashboard stats
      console.log('Fetching dashboard stats...');
      const statsData = await campaignService.getDashboardStats();
      console.log('Fetched stats:', statsData);

      setStats([
        { label: 'Total Contacts', value: statsData.total_contacts },
        { label: 'Active Contacts', value: statsData.active_contacts },
        { label: 'Total Campaigns', value: statsData.total_campaigns },
      ]);

      // Removed "recent_campaigns" overwrite to show ALL campaigns
    } catch (error: any) {
      console.error('Failed to fetch campaigns or stats:', error);
      setError(error.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleNewCampaign = () => {
    window.location.href = '/campaigns';
  };

  const handleViewAnalytics = (campaignId: string) => {
    window.location.href = `/analytics?id=${campaignId}`;
  };

  const handleViewCampaign = async (campaignId: string) => {
    try {
      const campaign = await campaignService.getCampaign(campaignId);
      if (campaign) {
        try {
          const htmlContent = await campaignService.getCampaignPreview(campaignId);
          setSelectedCampaign({ ...campaign, html_content: htmlContent });
        } catch (previewError) {
          console.error("Failed to fetch preview:", previewError);
          // Fallback to campaign content (which might have relative URLs or be empty)
          setSelectedCampaign(campaign);
        }
        setIsPreviewOpen(true);
      }
    } catch (error) {
      console.error("Failed to fetch campaign details:", error);
      alert("Failed to load campaign details");
    }
  };

  const filteredCampaigns = campaigns.filter(campaign =>
    campaign.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <PageTransition className="p-8">
          {/* Error Alert */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-gray-900 font-bold text-3xl">Dashboard</h1>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNewCampaign}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 shadow-lg"
            >
              <span>+</span>
              <span>New Campaign</span>
            </motion.button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {stats.map((stat, index) => {
              const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500'];
              return (
                <StatCard
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                  decorationColor={colors[index % colors.length]}
                />
              );
            })}
          </div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6"
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search campaigns..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </motion.div>

          {/* Campaigns Table */}
          {loading ? (
            <div className="flex items-center justify-center p-12 text-gray-400">Loading campaigns...</div>
          ) : (
            <CampaignTable
              campaigns={filteredCampaigns.map(c => ({
                id: c.id,
                title: c.name,
                status: c.status,
                created: new Date(c.created_at).toLocaleDateString()
              }))}
              onViewAnalytics={handleViewAnalytics}
              onView={handleViewCampaign}
            />
          )}
        </PageTransition>
      </main>

      {/* Preview Modal */}
      <CampaignPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title={selectedCampaign?.name || 'Campaign Preview'}
        content={selectedCampaign?.html_content || '<p class="text-gray-500 italic">No content available.</p>'}
      />
    </div>
  );
}

export default App;
