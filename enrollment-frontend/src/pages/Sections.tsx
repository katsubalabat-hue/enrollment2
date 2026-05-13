import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Sections() {
  const [sections, setSections] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);

  const [subjectId, setSubjectId] = useState("");
  const [sectionName, setSectionName] = useState("");
  const [maxCapacity, setMaxCapacity] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [error, setError] = useState("");

  const isAdmin = localStorage.getItem("is_staff") === "true";

  const fetchSections = async () => {
    try {
      const res = await api.get("sections/");
      setSections(res.data);
    } catch (err) {
      console.error("Error fetching sections:", err);
      setError("Failed to load sections.");
    }
  };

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

    if (!subjectId || !sectionName || !maxCapacity) {
      setError("Please fill all fields.");
      return;
    }

    const isDuplicate = sections.some(
      (sec) =>
        sec.subject === Number(subjectId) &&
        sec.section_name.toLowerCase().trim() ===
          sectionName.toLowerCase().trim() &&
        sec.id !== editingId
    );

    if (isDuplicate) {
      setError("Section already exists for this subject.");
      return;
    }

    try {
      if (editingId) {
        await api.put(`sections/${editingId}/`, {
          subject: subjectId,
          section_name: sectionName.trim(),
          max_capacity: Number(maxCapacity),
        });
      } else {
        await api.post("sections/", {
          subject: subjectId,
          section_name: sectionName.trim(),
          max_capacity: Number(maxCapacity),
        });
      }

      setSubjectId("");
      setSectionName("");
      setMaxCapacity("");
      setEditingId(null);
      setError("");

      fetchSections();
    } catch (err: any) {
      if (err.response?.status === 403) {
        setError("You are not allowed to modify sections.");
      } else if (err.response?.data?.section_name) {
        setError(err.response.data.section_name[0]);
      } else if (err.response?.data?.non_field_errors) {
        setError(err.response.data.non_field_errors[0]);
      } else {
        setError("Something went wrong.");
      }
    }
  };

  const handleEdit = (sec: any) => {
    setSubjectId(sec.subject);
    setSectionName(sec.section_name);
    setMaxCapacity(String(sec.max_capacity));
    setEditingId(sec.id);
    setError("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this section?")) return;

    try {
      await api.delete(`sections/${id}/`);
      fetchSections();
    } catch (err: any) {
      if (err.response?.status === 403) {
        setError("You are not allowed to delete sections.");
      } else {
        setError("Failed to delete section.");
      }
    }
  };

  useEffect(() => {
    fetchSections();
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
          <select
            className="border p-2 rounded w-full"
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setError("");
            }}
          >
            <option value="">Select Subject</option>

            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.subject_code} - {sub.subject_name}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Section Name"
            className="border p-2 rounded w-full"
            value={sectionName}
            onChange={(e) => {
              setSectionName(e.target.value);
              setError("");
            }}
          />

          <input
            type="number"
            placeholder="Max Capacity"
            className="border p-2 rounded w-full"
            value={maxCapacity}
            onChange={(e) => {
              setMaxCapacity(e.target.value);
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
              <th className="py-2">Subject</th>
              <th>Section</th>
              <th>Capacity</th>
              {isAdmin && <th>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {sections.map((sec) => (
              <tr key={sec.id} className="border-b">
                <td className="py-2">
                  {sec.subject_code} - {sec.subject_name}
                </td>

                <td>{sec.section_name}</td>

                <td>
                  {sec.current_count}/{sec.max_capacity}
                </td>

                {isAdmin && (
                  <td className="flex gap-2 py-2">
                    <button
                      onClick={() => handleEdit(sec)}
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
                      onClick={() => handleDelete(sec.id)}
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
        {sections.map((sec) => (
          <div
            key={sec.id}
            className="bg-white p-4 shadow rounded border"
          >
            <p className="font-semibold">
              {sec.subject_code} - {sec.subject_name}
            </p>

            <p className="text-sm text-gray-700 mt-1">
              Section: {sec.section_name}
            </p>

            <p className="text-sm mt-1">
              Capacity: {sec.current_count}/{sec.max_capacity}
            </p>

            {isAdmin && (
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleEdit(sec)}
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
                  onClick={() => handleDelete(sec.id)}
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