const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const errorMessages = {
  "Book not found": "Kitob topilmadi",
  "Author not found": "Muallif topilmadi",
  "User not found": "Foydalanuvchi topilmadi",
  "Invalid email or password": "Email yoki parol xato",
  "Email already registered": "Bu email allaqachon ro'yxatdan o'tgan",
  "Authorization token is required": "Avval tizimga kiring",
  "Invalid or expired token": "Sessiya muddati tugagan, qaytadan kiring",
  "Forbidden: insufficient permissions": "Ruxsat yetarli emas",
};

async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Serverga ulanib bo'lmadi. Backend ishlayotganini tekshiring.");
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    // Token yo'q yoki muddati o'tgan bo'lsa — login sahifasiga qaytaramiz
    if (
      res.status === 401 &&
      !path.startsWith("/api/users/login") &&
      !path.startsWith("/api/users/register")
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    throw new Error(
      errorMessages[data?.error] || data?.error || `Xatolik (${res.status})`
    );
  }

  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};
