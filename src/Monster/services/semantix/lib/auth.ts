// Утилита для работы с авторизацией и cookies

export async function ensureAuthenticated(): Promise<void> {
  // Проверяем наличие access_token в cookies
  const cookies = document.cookie.split(";");
  const accessTokenCookie = cookies.find((cookie) =>
    cookie.trim().startsWith("access_token="),
  );

  if (!accessTokenCookie) {
    // Если токена нет, получаем его
    try {
      const response = await fetch("/semantix/authorize", {
        method: "POST",
        credentials: "include", // Включаем cookies
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Authentication failed: ${response.status}`);
      }

      const result = await response.json();
      console.log("Авторизация успешна:", result.message);
    } catch (error) {
      console.error("Ошибка авторизации:", error);
      throw error;
    }
  }
}

// Функция для выполнения запросов с автоматической авторизацией
export async function authenticatedFetch(
  url: string,
  options: RequestInit = {},
): Promise<Response> {
  // Убеждаемся что есть токен
  await ensureAuthenticated();

  // Выполняем запрос с включенными cookies
  const response = await fetch(url, {
    ...options,
    credentials: "include", // Всегда включаем cookies
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  return response;
}
