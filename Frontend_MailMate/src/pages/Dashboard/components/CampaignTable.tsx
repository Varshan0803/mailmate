import { motion } from 'framer-motion';

interface Campaign {
  id: string;
  title: string;
  status: string;
  created: string;
}

interface CampaignTableProps {
  campaigns: Campaign[];
  onViewAnalytics: (campaignId: string) => void;
  onView: (campaignId: string) => void;
}

const tableVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const rowVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export function CampaignTable({
  campaigns,
  onViewAnalytics,
  onView,
}: CampaignTableProps) {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "sending":
        return "bg-yellow-100 text-yellow-700";
      case "sent":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg border border-gray-200 overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 flex items-center justify-between border-b border-gray-200 bg-gray-50/50">
        <h3 className="text-gray-900 font-bold">Campaigns</h3>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase font-semibold">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase font-semibold">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase font-semibold">
                Created
              </th>
              <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase font-semibold">
                Actions
              </th>
            </tr>
          </thead>
          <motion.tbody
            variants={tableVariants}
            initial="hidden"
            animate="visible"
          >
            {campaigns.length === 0 ? (
              <motion.tr variants={rowVariants}>
                <td colSpan={4} className="px-6 py-4 text-center text-gray-500 italic">
                  No campaigns found.
                </td>
              </motion.tr>
            ) : (
              campaigns.map((campaign) => (
                <motion.tr
                  key={campaign.id}
                  variants={rowVariants}
                  whileHover={{ backgroundColor: "rgba(249, 250, 251, 0.8)" }}
                  className="border-b border-gray-100 last:border-0 transition-colors"
                >
                  <td className="px-6 py-4 text-gray-900 font-medium">
                    {campaign.title}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        campaign.status,
                      )}`}
                    >
                      {campaign.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-sm">
                    {campaign.created}
                  </td>
                  <td className="px-6 py-4 flex gap-3">
                    <button
                      onClick={() => onView(campaign.id)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:underline"
                    >
                      View
                    </button>
                    <button
                      onClick={() => onViewAnalytics(campaign.id)}
                      className="text-gray-600 hover:text-gray-900 text-sm hover:underline"
                    >
                      Analytics
                    </button>
                  </td>
                </motion.tr>
              )))}
          </motion.tbody>
        </table>
      </div>
    </motion.div>
  );
}