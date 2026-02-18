import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { departments } from "../data/mockData";
import AnnouncementManager from "../components/AnnouncementManager";

const AdminPage = ({ user }) => {
  const navigate = useNavigate();

  // ✅ Hooks must be here at the top
  const [papers, setPapers] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [newPaper, setNewPaper] = useState({
    title: "",
    department: "",
    subject: "",
    year: 2024,
    semester: 1,
    exam_type: "Mid-Sem",
    file: null,
  });

  // ✅ NOW we can check user access
  if (!user || user.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#070B26] via-[#0F153A] to-[#111642]">
        <div className="p-12 text-center bg-white rounded-2xl shadow-lg">
          <Shield className="w-16 h-16 mb-4 text-red-500" />
          <h2 className="text-2xl font-bold">Admin Access Required</h2>
          <p className="text-gray-600 mt-2">Please login as admin.</p>
          <button
            onClick={() => navigate("/login")}
            className="mt-6 px-6 py-3 text-white rounded-xl bg-blue-600 hover:bg-blue-700"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file?.type !== "application/pdf") return alert("Please select a PDF file.");
    setNewPaper({ ...newPaper, file });
  };

  const handleUpload = () => {
    if (!newPaper.title || !newPaper.department || !newPaper.subject || !newPaper.file) {
      alert("Please fill all fields");
      return;
    }

    const fakePaper = { id: Date.now(), ...newPaper, verified: false };
    setPapers([fakePaper, ...papers]);
    setShowUpload(false);

    setNewPaper({
      title: "",
      department: "",
      subject: "",
      year: 2024,
      semester: 1,
      exam_type: "Mid-Sem",
      file: null,
    });
  };

  const toggleVerify = (id) => {
    setPapers(papers.map((p) => (p.id === id ? { ...p, verified: !p.verified } : p)));
  };

  const deletePaper = (id) => {
    if (window.confirm("Delete this paper?")) {
      setPapers(papers.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="min-h-screen px-4 py-8 bg-gradient-to-br from-[#070B26] via-[#0F153A] to-[#111642]">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 text-white flex items-center justify-center rounded-xl">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-600">Manage Question Papers</p>
          </div>
        </div>

        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 px-6 py-3 text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md"
        >
          <Plus className="w-5 h-5" /> Upload Paper
        </button>
      </div>

      <AnnouncementManager />

      {/* UPLOAD MODAL */}
      <AnimatePresence>
        {showUpload && (
          <motion.div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white p-6 rounded-2xl w-full max-w-xl">
              <h2 className="text-2xl font-bold mb-4">Upload Paper</h2>

              <input
                className="w-full p-2 border rounded-xl mb-3"
                placeholder="Title"
                value={newPaper.title}
                onChange={(e) => setNewPaper({ ...newPaper, title: e.target.value })}
              />

              <select
                className="w-full p-2 border rounded-xl mb-3"
                value={newPaper.department}
                onChange={(e) => setNewPaper({ ...newPaper, department: e.target.value })}
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>

              <input
                className="w-full p-2 border rounded-xl mb-3"
                placeholder="Subject"
                value={newPaper.subject}
                onChange={(e) => setNewPaper({ ...newPaper, subject: e.target.value })}
              />

              <input type="file" className="mb-3" accept=".pdf" onChange={handleFileSelect} />

              <button
                onClick={handleUpload}
                className="w-full py-3 text-white bg-purple-600 rounded-xl hover:bg-purple-700"
              >
                Upload
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LIST */}
      <div className="bg-white shadow-lg rounded-2xl p-6 mt-6">
        {papers.length === 0 ? (
          <p className="text-center text-gray-500 py-12">No Papers Yet</p>
        ) : (
          papers.map((p) => (
            <div key={p.id} className="p-4 border rounded-xl mb-3 bg-gray-50 flex justify-between items-center">
              <div>
                <p className="font-bold">{p.title}</p>
                <p className="text-sm text-gray-600">{p.subject} • {p.department}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => toggleVerify(p.id)}
                  className="px-3 py-1 rounded-lg bg-blue-100 text-blue-600"
                >
                  {p.verified ? "Unverify" : "Verify"}
                </button>

                <button
                  onClick={() => deletePaper(p.id)}
                  className="px-3 py-1 rounded-lg bg-red-100 text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default AdminPage;
