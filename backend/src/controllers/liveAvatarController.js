
export async function createLiveAvatarToken(req, res) {
  try {
    const apiKey = process.env.LIVEAVATAR_API_KEY;
    const avatarId = process.env.LIVEAVATAR_AVATAR_ID;

    if (!apiKey) {
      return res.status(500).json({
        message: "Thiếu LIVEAVATAR_API_KEY trong backend/.env"
      });
    }

    if (!avatarId) {
      return res.status(500).json({
        message: "Thiếu LIVEAVATAR_AVATAR_ID trong backend/.env"
      });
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

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("LiveAvatar token error:", data);
      return res.status(response.status).json({
        message: data.message || data.error || "Không tạo được LiveAvatar session"
      });
    }

    const sessionToken =
      data?.data?.session_token || data?.session_token;

    if (!sessionToken) {
      console.error("LiveAvatar response:", data);
      return res.status(502).json({
        message: "LiveAvatar không trả về session_token hợp lệ"
      });
    }

    res.json({
      success: true,
      sessionToken
    });
  } catch (error) {
    console.error("Create LiveAvatar token error:", error);
    res.status(500).json({
      message: error.message || "Lỗi kết nối LiveAvatar"
    });
  }
}
