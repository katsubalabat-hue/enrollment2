import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Students() {
  const [students, setStudents] = useState<any[]>([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [maxUnits, setMaxUnits] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [error, setError] = useState("");

  const isAdmin = localStorage.getItem("is_staff") === "true";

  const fetchStudents = async () => {
    try {
      const res = await api.get("students/");
      setStudents(res.data);
    } catch (err) {
      console.error("Error fetching students:", err);
      setError("Failed to load students.");
    }
  };

  const handleSubmit = async () => {
    setError("");

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !maxUnits.trim()
    ) {
      setError("Please fill in all fields including Max Units.");
      return;
    }

    const isDuplicate = students.some(
      (s) =>
        s.email.toLowerCase().trim() === email.toLowerCase().trim() &&
        s.id !== editingId
    );

    if (isDuplicate) {
      setError("Email already exists.");
      return;
    }

    try {
      if (editingId) {
        await api.put(`students/${editingId}/`, {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          email: email.trim(),
          max_units: Number(maxUnits),
        });
      } else {
        await api.post("students/", {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          email: email.trim(),
          max_units: Number(maxUnits),
        });
      }

      setFirstName("");
      setLastName("");
      setEmail("");
      setMaxUnits("");
      setEditingId(null);
      setError("");

      fetchStudents();
    } catch (err: any) {
      console.error(err);

      if (err.response?.status === 403) {
        setError("You are not allowed to modify students.");
      } else if (err.response?.data?.email) {
        setError(err.response.data.email[0]);
      } else {
        setError("Something went wrong.");
      }
    }
  };

  const handleEdit = (student: any) => {
    setFirstName(student.first_name);
    setLastName(student.last_name);
    setEmail(student.email);
    setMaxUnits(String(student.max_units));
    setEditingId(student.id);
    setError("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this student?")) return;

    try {
      await api.delete(`students/${id}/`);
      fetchStudents();
    } catch (err: any) {
      console.error(err);

      if (err.response?.status === 403) {
        setError("You are not allowed to delete students.");
      } else {
        setError("Failed to delete student.");
      }
    }
  };

  useEffect(() => {
    fetchStudents();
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
            placeholder="First Name"
            className="border p-2 rounded w-full"
            value={firstName}
            onChange={(e) => {
              setFirstName(e.target.value);
              setError("");
            }}
          />

          <input
            placeholder="Last Name"
            className="border p-2 rounded w-full"
            value={lastName}
            onChange={(e) => {
              setLastName(e.target.value);
              setError("");
            }}
          />

          <input
            placeholder="Email"
            className="border p-2 rounded w-full"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
          />

          <input
            type="number"
            placeholder="Max Units"
            className="border p-2 rounded w-full"
            value={maxUnits}
            onChange={(e) => {
              setMaxUnits(e.target.value);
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
              <th className="py-2">Name</th>
              <th>Email</th>
              <th>Units</th>
              {isAdmin && <th>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="border-b">
                <td className="py-2">
                  {s.first_name} {s.last_name}
                </td>
                <td>{s.email}</td>
                <td>
                  {s.total_units} / {s.max_units}
                </td>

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
        {students.map((s) => (
          <div
            key={s.id}
            className="bg-white p-4 shadow rounded border"
          >
            <p className="font-semibold">
              {s.first_name} {s.last_name}
            </p>

            <p className="text-sm text-gray-600">{s.email}</p>

            <p className="text-sm mt-1">
              Units: {s.total_units} / {s.max_units}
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