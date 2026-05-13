import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Enrollments() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);

  const [subjectId, setSubjectId] = useState<number | "">("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // AUTH CHECK + LOAD DATA
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    const fetchData = async () => {
      try {
        const [subjectsRes, enrollmentsRes] = await Promise.all([
          api.get("subjects/"),
          api.get("enrollments/"),
        ]);

        setSubjects(subjectsRes.data);
        setEnrollments(enrollmentsRes.data);
      } catch (err) {
        console.error("LOAD ERROR:", err);
        alert("Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ENROLL FUNCTION (SECURE)
  const enroll = async () => {
    if (!subjectId) {
      alert("Please select a subject");
      return;
    }

    try {
      setSubmitting(true);

      const res = await api.post("enrollments/", {
        subject: Number(subjectId), // 🔥 IMPORTANT FIX
      });

      alert(`Status: ${res.data.status}`);

      setSubjectId("");

      // refresh enrollments
      const updated = await api.get("enrollments/");
      setEnrollments(updated.data);

    } catch (err: any) {
      console.error("ENROLL ERROR:", err?.response?.data || err);

      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.detail ||
        JSON.stringify(err?.response?.data) ||
        "Error enrolling";

      alert(msg);

    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold mb-4">
        Enroll in Subject
      </h1>

      {/* ================= FORM ================= */}
      <div className="flex flex-col md:flex-row gap-2 mb-6">
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(Number(e.target.value))}
          className="border p-2 rounded w-full"
        >
          <option value="">Select Subject</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.subject_name}
            </option>
          ))}
        </select>

        <button
          onClick={enroll}
          disabled={submitting}
          className="
            bg-green-500
            hover:bg-green-600
            disabled:bg-gray-400
            text-white
            px-4
            py-2
            rounded
            w-full
            md:w-auto
            transition
          "
        >
          {submitting ? "Enrolling..." : "Enroll"}
        </button>
      </div>

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden md:block bg-white shadow p-4 rounded">
        <h2 className="font-semibold mb-3">
          My Enrollments
        </h2>

        {enrollments.length === 0 ? (
          <p>No enrollments yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2">Subject</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {enrollments.map((e) => (
                <tr key={e.id} className="border-b">
                  <td className="py-2">{e.subject_name}</td>
                  <td>
                    <span
                      className={
                        e.status === "ENROLLED"
                          ? "text-green-600"
                          : e.status === "WAITLISTED"
                          ? "text-yellow-600"
                          : "text-red-600"
                      }
                    >
                      {e.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ================= MOBILE CARDS ================= */}
      <div className="md:hidden space-y-3">
        <h2 className="font-semibold mb-2">
          My Enrollments
        </h2>

        {enrollments.length === 0 ? (
          <p>No enrollments yet.</p>
        ) : (
          enrollments.map((e) => (
            <div
              key={e.id}
              className="bg-white shadow rounded border p-4 flex flex-col gap-2"
            >
              <p>
                <span className="font-semibold">Subject:</span>{" "}
                {e.subject_name}
              </p>

              <p>
                <span className="font-semibold">Status:</span>{" "}
                <span
                  className={
                    e.status === "ENROLLED"
                      ? "text-green-600"
                      : e.status === "WAITLISTED"
                      ? "text-yellow-600"
                      : "text-red-600"
                  }
                >
                  {e.status}
                </span>
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}