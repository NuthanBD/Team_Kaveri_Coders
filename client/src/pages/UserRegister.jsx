import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AuthCard } from "./UserLogin";
import { useAuth } from "../auth/useAuth";

export default function UserRegister() {
  const { isAuthenticated, register } = useAuth();
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const navigate = useNavigate();
  if (isAuthenticated) return <Navigate to="/help" replace />;
  async function submit(event) { event.preventDefault(); setError(""); try { await register({ name, email, password, role: "USER" }); navigate("/help", { replace: true }); } catch (caught) { setError(caught.message); } }
  return <AuthCard eyebrow="CITIZEN REGISTRATION" title="Create Account" subtitle="Create a secure account to contact emergency responders." onSubmit={submit} error={error} fields={{ name, email, password, setName, setEmail, setPassword }} footer={<><span>Already registered?</span> <Link className="text-red-300" to="/user-login">Sign in</Link></>} />;
}