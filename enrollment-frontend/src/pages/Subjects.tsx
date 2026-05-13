import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Subjects() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [units, setUnits] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [error, setError] = useState("");

  const isAdmin = localStorage.getItem("is_staff") === "true";

  const fetchSubjects = async () => {
    try {
      const res = await api.get("subjects/");
      setSubjects(res.data);
    } catch (err) {
      console.error("Error fetching subjects:", err);
    }
  };

  const handleSubmit = async () => {
    setError("");

    if (!subjectCode.trim() || !subjectName.trim() || !units.trim()) {
      setError("Please fill in subject code, name, and units.");
      return;
    }

    if (isNaN(Number(units))) {
      setError("Units must be a valid number.");
      return;
    }

    const isDuplicate = subjects.some(
      (s) =>
        s.subject_code.toLowerCase().trim() ===
          subjectCode.toLowerCase().trim() &&
        s.id !== editingId
    );

    if (isDuplicate) {
      setError("Subject code already exists.");
      return;
    }

    try {
      if (editingId) {
        await api.put(`subjects/${editingId}/`, {
          subject_code: subjectCode.trim(),
          subject_name: subjectName.trim(),
          units: Number(units),
        });
      } else {
        await api.post("subjects/", {
          subject_code: subjectCode.trim(),
          subject_name: subjectName.trim(),
          units: Number(units),
        });
      }

      setSubjectCode("");
      setSubjectName("");
      setUnits("");
      setEditingId(null);
      setError("");

      fetchSubjects();
    } catch (err: any) {
      if (err.response?.status === 403) {
        setError("You are not allowed to modify subjects.");
      } else if (err.response?.data?.subject_code) {
        setError(err.response.data.subject_code[0]);
      } else {
        setError("Error saving subject.");
      }
    }
  };

  const handleEdit = (subject: any) => {
    setSubjectCode(subject.subject_code);
    setSubjectName(subject.subject_name);
    setUnits(String(subject.units));
    setEditingId(subject.id);
    setError("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this subject?")) return;

    try {
      await api.delete(`subjects/${id}/`);
      fetchSubjects();
    } catch (err: any) {
      if (err.response?.status === 403) {
        setError("You are not allowed to delete subjects.");
      } else {
        setError("Failed to delete subject.");
      }
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  return (
    <div>
      {/* ERROR */}
      {error && (
        <div className="bg-red-100 text-red-700 p-2 mb-3 rounded">
          {error}
        </div>
      )}

      {/* ADMIN FORM */}
      {isAdmin && (
        <div className="flex flex-col md:flex-row gap-2 mb-4">
          <input
            type="text"
            placeholder="Subject Code"
            className="border p-2 rounded w-full"
            value={subjectCode}
            onChange={(e) => {
              setSubjectCode(e.target.value);
              setError("");
            }}
          />

          <input
            type="text"
            placeholder="Subject Name"
            className="border p-2 rounded w-full"
            value={subjectName}
            onChange={(e) => {
              setSubjectName(e.target.value);
              setError("");
            }}
          />

          <input
            type="number"
            placeholder="Units"
            className="border p-2 rounded w-full"
            value={units}
            onChange={(e) => {
              setUnits(e.target.value);
              setError("");
            }}
          />

          <button
            onClick={handleSubmit}
            className="
              bg-blue-500
              hover:bg-blue-600
              text-white
              px-4
              py-2
              rounded
              w-full
              md:w-auto
              transition
            "
          >
            {editingId ? "Update" : "Add"}
          </button>
        </div>
      )}

      {/* ===================== DESKTOP TABLE ===================== */}
      <div className="hidden md:block bg-white p-4 shadow rounded">
        <table className="w-full">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Code</th>
              <th>Name</th>
              <th>Units</th>
              {isAdmin && <th>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {subjects.map((s) => (
              <tr key={s.id} className="border-b">
                <td className="py-2">{s.subject_code}</td>
                <td>{s.subject_name}</td>
                <td>{s.units}</td>

                {isAdmin && (
                  <td className="flex gap-2 py-2">
                    <button
                      onClick={() => handleEdit(s)}
                      className="
                        bg-yellow-400
                        hover:bg-yellow-500
                        text-black
                        px-3
                        py-1
                        rounded
                        transition
                      "
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(s.id)}
                      className="
                        bg-red-500
                        hover:bg-red-600
                        text-white
                        px-3
                        py-1
                        rounded
                        transition
                      "
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ===================== MOBILE CARDS ===================== */}
      <div className="md:hidden space-y-3">
        {subjects.map((s) => (
          <div
            key={s.id}
            className="bg-white p-4 shadow rounded border"
          >
            <p className="font-semibold">{s.subject_code}</p>

            <p className="text-sm text-gray-700">
              {s.subject_name}
            </p>

            <p className="text-sm mt-1">
              Units: {s.units}
            </p>

            {isAdmin && (
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleEdit(s)}
                  className="
                    bg-yellow-400
                    hover:bg-yellow-500
                    text-black
                    px-3
                    py-1
                    rounded
                    w-full
                    transition
                  "
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(s.id)}
                  className="
                    bg-red-500
                    hover:bg-red-600
                    text-white
                    px-3
                    py-1
                    rounded
                    w-full
                    transition
                  "
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}