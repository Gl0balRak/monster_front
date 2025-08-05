import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_CONFIG, buildUrl } from "../config/api.ts";

function GoogleSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const google_token = params.get("token");
    const google_refresh_token = params.get("refresh_token");

    if (google_token) {
      const url = new URL(buildUrl(API_CONFIG.ENDPOINTS.GOOGLE_SET_TOKEN));
      url.searchParams.append("google_token", google_token);
      url.searchParams.append("refresh_token", google_refresh_token);

      const token = localStorage.getItem('access_token');
      const response = fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
      });
      console.log(response);
    }
    else {
      console.log("Токен не найден в запросе SET_TOKEN");
    }

    navigate("/"); // или на нужную страницу
  }, [navigate]);

  return `<div>Авторизация через Google...</div>`;
}

export default GoogleSuccess;