import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AuthSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      // Save token
      localStorage.setItem("token", token);

      // Decode basic payload (optional)
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        localStorage.setItem("user", JSON.stringify(payload));
      } catch (e) {
        console.warn("Invalid JWT payload", e);
      }

      // Redirect to homepage or dashboard
      navigate("/");
    } else {
      navigate("/");
    }
  }, [navigate]);

  return <p>Logging you in with Google...</p>;
}
