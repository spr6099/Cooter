import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  // console.log(isAuthenticated);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // console.log(form)
      const res = await login(form);
      console.log(res.status);
      alert("login success");
      if (res.status === 201) {
        navigate("/dashboard");
      }
    } catch (error) {
      console.log(error);
      alert(error?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center p-5">
      <div className="  max-w-xl w-full p-2">
        <h2 className="text-center text-2xl font-semibold">Login</h2>
        <form className="grid gap-5 p-5" onSubmit={handleSubmit}>
          <input
            className="border px-3 py-2 rounded-md"
            placeholder="Enter Email"
            name="email"
            value={form.email}
            onChange={handleChange}
          />
          <input
            className="border px-3 py-2 rounded-md"
            placeholder="Enter Password"
            name="password"
            value={form.password}
            onChange={handleChange}
          />

          <button
            className="bg-blue-500 py-2 rounded-md text-white"
            type="submit"
          >
            Submit
          </button>

          <Link to="/forgot-password">forgot password</Link>
        </form>
      </div>
    </div>
  );
};

export default Login;
