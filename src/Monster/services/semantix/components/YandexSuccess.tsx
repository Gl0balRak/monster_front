import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_CONFIG, buildUrl } from "../config/api.ts";

function YandexSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const yandex_token = params.get("token");

    if (yandex_token) {
      const url = new URL(buildUrl(API_CONFIG.ENDPOINTS.YANDEX_SET_TOKEN));
      url.searchParams.append("yandex_token", yandex_token);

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
    // localStorage.setItem("yandex_token", token);
    // Здесь можно обновить глобальное состояние авторизации
    navigate("/"); // или на нужную страницу
  }, [navigate]);

  return `<div>Авторизация через Яндекс...</div>`;
}

export default YandexSuccess;