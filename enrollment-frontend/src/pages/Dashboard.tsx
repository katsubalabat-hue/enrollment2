import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Dashboard() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await api.get("enrollments/");

      // ✅ Backend already filters by logged-in user
      setData(res.data);
    } catch (err) {
      console.error("Error fetching enrollments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    fetchData();
  }, []);

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold mb-4">
        Enrollment Summary
      </h1>

      {/* ===================== LOADING ===================== */}
      {loading ? (
        <p>Loading enrollments...</p>
      ) : (
        <>
          {/* ===================== DESKTOP TABLE ===================== */}
          <div className="hidden md:block bg-white shadow p-4 rounded">
            {data.length === 0 ? (
              <p>No enrollments yet.</p>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b">
                    <th className="py-2">Student</th>
                    <th>Subject</th>
                    <th>Section</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {data.map((e) => (
                    <tr key={e.id} className="border-b">
                      <td className="py-2">{e.student_name}</td>
                      <td>{e.subject_name}</td>
                      <td>{e.section_name || "N/A"}</td>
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

          {/* ===================== MOBILE CARDS ===================== */}
          <div className="md:hidden space-y-3">
            {data.length === 0 ? (
              <p>No enrollments yet.</p>
            ) : (
              data.map((e) => (
                <div
                  key={e.id}
                  className="bg-white shadow rounded border p-4 flex flex-col gap-2"
                >
                  <p>
                    <span className="font-semibold">Student:</span>{" "}
                    {e.student_name}
                  </p>

                  <p>
                    <span className="font-semibold">Subject:</span>{" "}
                    {e.subject_name}
                  </p>

                  <p>
                    <span className="font-semibold">Section:</span>{" "}
                    {e.section_name || "N/A"}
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
        </>
      )}
    </div>
  );
}