import React, { useState } from "react";
import { Bell, Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AnnouncementManager() {
  const [showForm, setShowForm] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    type: "general",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.title || !formData.content) return;

    const newAnnouncement = {
      id: Date.now(),
      ...formData,
      created_at: new Date().toISOString(),
    };

    setAnnouncements([newAnnouncement, ...announcements]);
    setFormData({ title: "", content: "", type: "general" });
    setShowForm(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 bg-[#0F153A]/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-[0px_0px_30px_#1a1a3f50]"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg">
            <Bell className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">Announcements</h2>
            <p className="text-gray-400">Manage site announcements</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-6 py-3 font-semibold text-white transition-all duration-300 shadow-lg bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl hover:from-purple-600 hover:to-pink-600 shadow-purple-500/30 hover:shadow-purple-500/50"
        >
          <Plus className="w-5 h-5" />
          New Announcement
        </motion.button>
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0F153A]/95 backdrop-blur-xl border border-white/20 rounded-3xl p-8 w-full max-w-xl shadow-[0px_0px_50px_#6C4EFF55]"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">Create Announcement</h3>
                <motion.button 
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowForm(false)}
                  className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/10"
                >
                  <X className="w-6 h-6" />
                </motion.button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  placeholder="Announcement Title"
                  className="w-full px-4 py-3 bg-[#070B26]/80 border border-white/10 rounded-xl text-white outline-none focus:border-purple-500/50 focus:shadow-[0px_0px_20px_#6C4EFF22] transition-all placeholder-gray-500"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
                <textarea
                  placeholder="Announcement Content"
                  className="w-full px-4 py-3 bg-[#070B26]/80 border border-white/10 rounded-xl text-white outline-none focus:border-purple-500/50 focus:shadow-[0px_0px_20px_#6C4EFF22] transition-all placeholder-gray-500 h-32 resize-none"
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                />
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3 font-semibold text-white transition-all duration-300 shadow-lg bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl hover:from-purple-600 hover:to-pink-600 shadow-purple-500/30 hover:shadow-purple-500/50"
                >
                  Add Announcement
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Announcement List */}
      <div className="space-y-4">
        {announcements.length === 0 ? (
          <div className="py-12 text-center">
            <Bell className="w-16 h-16 mx-auto mb-4 text-gray-600 opacity-50" />
            <p className="text-gray-400">No announcements yet.</p>
            <p className="text-sm text-gray-500 mt-2">Click "New Announcement" to create one</p>
          </div>
        ) : (
          announcements.map((a, index) => (
            <motion.div 
              key={a.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="p-6 bg-[#070B26]/60 backdrop-blur-xl border border-white/10 rounded-2xl hover:border-purple-500/30 transition-all hover:shadow-[0px_0px_20px_#6C4EFF22]"
            >
              <h3 className="text-lg font-bold text-white mb-2">{a.title}</h3>
              <p className="text-gray-300 whitespace-pre-wrap mb-3">{a.content}</p>
              <p className="text-xs text-gray-500">
                Added: {new Date(a.created_at).toLocaleString()}
              </p>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}
