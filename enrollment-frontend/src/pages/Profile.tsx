import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Profile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get("profile/");
      setProfile(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const formData = new FormData();
    formData.append("profile_picture", file);

    try {
      setUploading(true);

      await api.patch("profile/upload-picture/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      fetchProfile();
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (loading)
    return <div className="p-6 text-gray-600">Loading...</div>;

  if (!profile)
    return <div className="p-6 text-red-500">No profile found</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        Student Profile
      </h1>

      <div
        className="
          bg-white
          p-4
          sm:p-6
          shadow
          rounded
          w-full
          max-w-md
        "
      >
        {/* PROFILE IMAGE */}
        <div className="mb-4 text-center">
          <img
            src={
              profile.profile_picture ||
              "https://via.placeholder.com/150"
            }
            alt="Profile"
            className="w-32 h-32 rounded-full object-cover mx-auto border"
          />

          <div className="mt-3">
            <label
              className="
                inline-block
                bg-blue-500
                hover:bg-blue-600
                text-white
                px-4
                py-2
                rounded
                w-full
                md:w-auto
                cursor-pointer
                transition
              "
            >
              {uploading ? "Uploading..." : "Upload Photo"}

              <input
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <p className="mb-1">
          <strong>Name:</strong>{" "}
          {profile.first_name} {profile.last_name}
        </p>

        <p className="mb-1">
          <strong>Email:</strong>{" "}
          {profile.email}
        </p>

        <p className="mb-1">
          <strong>Total Units:</strong>{" "}
          {profile.total_units}
        </p>

        <p>
          <strong>Max Units:</strong>{" "}
          {profile.max_units}
        </p>
      </div>
    </div>
  );
}