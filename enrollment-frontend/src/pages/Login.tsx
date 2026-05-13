import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/jwt/create/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.access) {
        localStorage.setItem("token", data.access);
        localStorage.setItem("refresh", data.refresh);

        console.log("LOGIN SUCCESS:", data);

        window.location.href = "/profile";
      } else {
        console.log("LOGIN FAILED:", data);
        alert(data?.detail || data?.message || "Invalid credentials");
      }
    } catch (err) {
      console.error(err);
      alert("Server error. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f0] flex items-center justify-center font-sans">
      <div
        className="
          bg-white
          p-10
          rounded-xl
          shadow-md
          w-full
          max-w-[420px]
          m-4
        "
      >
        <h2 className="text-center text-xl font-semibold mb-6">
          Login to your account
        </h2>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          {/* EMAIL */}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="
              border
              p-2
              rounded
              w-full
            "
          />

          {/* PASSWORD */}
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="
              border
              p-2
              rounded
              w-full
            "
          />

          {/* BUTTON */}
          <button
            type="submit"
            className="
              bg-black
              hover:opacity-90
              text-white
              p-2
              rounded
              w-full
              md:w-auto
              transition
            "
          >
            Sign In
          </button>
        </form>

        {/* REGISTER LINK */}
        <p className="mt-4 text-center text-sm">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-black">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;