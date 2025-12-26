import { motion } from "framer-motion";

export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 relative overflow-hidden">

      {/* Background blobs */}
      <div className="absolute top-10 -left-20 w-80 h-80 bg-blue-200 opacity-40 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-200 opacity-40 rounded-full blur-3xl"></div>

      <motion.div
        className="relative z-10 px-10 py-24"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {children}
      </motion.div>

    </div>
  );
}
