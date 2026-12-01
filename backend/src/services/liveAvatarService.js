
export async function createLiveAvatarToken(avatarId) {
  const apiKey = process.env.LIVEAVATAR_API_KEY;

  if (!apiKey) {
    const error = new Error(
      "Chưa cấu hình LIVEAVATAR_API_KEY trong backend .env"
    );
    error.status = 503;
    throw error;
  }

  if (!avatarId) {
    const error = new Error("Thiếu LiveAvatar ID");
    error.status = 400;
    throw error;
  }

  const response = await fetch(
    "https://api.liveavatar.com/v1/sessions/token",
    {
      method: "POST",
      headers: {
        "X-API-KEY": apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        mode: "LITE",
        avatar_id: avatarId
      })
    }
  );

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error(
      "LiveAvatar token error:",
      response.status,
      result?.message || result?.error || "Unknown error"
    );

    const error = new Error(
      result?.message ||
      result?.error ||
      `LiveAvatar trả về lỗi HTTP ${response.status}`
    );

    error.status = 502;
    throw error;
  }

  const sessionToken =
    result?.data?.session_token ||
    result?.session_token;

  if (!sessionToken) {
    const error = new Error(
      "LiveAvatar không trả về session_token hợp lệ"
    );
    error.status = 502;
    throw error;
  }

  return sessionToken;
}
