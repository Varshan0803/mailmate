import { motion } from 'framer-motion';

interface StatCardProps {
  label: string;
  value: number;
  decorationColor?: string; // e.g., "bg-blue-500"
}

export function StatCard({ label, value, decorationColor = "bg-blue-500" }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }}
      transition={{ type: "spring", stiffness: 300 }}
      className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm transition-shadow relative overflow-hidden"
    >
      <div className={`absolute top-0 left-0 w-1 h-full ${decorationColor}`} />
      <div className="text-gray-500 text-sm mb-2">{label}</div>
      <div className="text-gray-900 text-3xl font-semibold">{value}</div>
    </motion.div>
  );
}
