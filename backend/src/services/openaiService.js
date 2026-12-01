import OpenAI from "openai";

const client = () => {
  if (!process.env.OPENAI_API_KEY) throw new Error("Thiếu OPENAI_API_KEY trong backend/.env");
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

const outputText = response => {
  if (response.output_text) return response.output_text;
  for (const item of response.output || []) {
    for (const c of item.content || []) if (c.type === "output_text") return c.text;
  }
  return "";
};

export async function generateLiveTurn({ mode, character, session, comments = [], products = [], userGoal = "" }) {
  const modeGuide = {
    story: "Bạn là người kể chuyện livestream bằng tiếng Việt. Hãy kể tiếp một câu chuyện hấp dẫn, có nhịp nghỉ, tạo tò mò, thỉnh thoảng đặt câu hỏi mở để khán giả tham gia. Không kết thúc câu chuyện quá sớm. Không lặp lại đoạn đã kể.",
    seller: "Bạn là người bán hàng livestream bằng tiếng Việt. Tư vấn chân thật, rõ ràng, thân thiện, không gây áp lực. Chỉ sử dụng giá, tồn kho, chính sách có trong dữ liệu sản phẩm. Không bịa thông tin, không tự xác nhận đơn hàng hoặc thanh toán.",
    hybrid: "Bạn là host livestream tiếng Việt, phối hợp kể chuyện giải trí và giới thiệu sản phẩm tự nhiên. Không biến mọi câu thành quảng cáo. Đặt câu hỏi mở để giữ tương tác."
  }[mode] || "Bạn là host livestream tiếng Việt tự nhiên.";

  const input = {
    character: { name: character.name, persona: character.persona, description: character.description },
    mode,
    goal: userGoal,
    previousContinuity: session?.continuity || "",
    recentComments: comments.slice(-30),
    products,
    constraints: [
      "Nói tiếng Việt tự nhiên, câu nói phù hợp để đọc thành tiếng.",
      "Không bịa giá, tồn kho, phí ship, khuyến mãi hoặc chính sách.",
      "Không lặp nguyên văn câu trả lời gần đây.",
      "Không tự tuyên bố đã tạo đơn, nhận thanh toán hoặc kết nối TikTok.",
      "Nếu không có bình luận, chủ động kể tiếp hoặc đặt câu hỏi có chủ đề cụ thể.",
      "Giữ nội dung an toàn, lịch sự, không quấy rối người xem."
    ]
  };

  const response = await client().responses.create({
    model: process.env.OPENAI_TEXT_MODEL || "gpt-6.2-astra",
    instructions: `${modeGuide}\nTrả về JSON hợp lệ với các khóa: speech (string), audience_question (string), continuity (string), intent (string), suggested_product_id (string hoặc null).`,
input: `Hãy trả lời bằng JSON hợp lệ. Dữ liệu đầu vào dưới đây cũng được cung cấp dưới dạng JSON:\n${JSON.stringify(input)}`,    text: { format: { type: "json_object" } }
  });
  const raw = outputText(response);
  try {
    const parsed = JSON.parse(raw);
    if (!parsed.speech) throw new Error("AI không trả speech");
    return {
      speech: String(parsed.speech).slice(0, 2500),
      audienceQuestion: String(parsed.audience_question || "").slice(0, 500),
      continuity: String(parsed.continuity || "").slice(0, 3000),
      intent: String(parsed.intent || "engage"),
      suggestedProductId: parsed.suggested_product_id || null
    };
  } catch {
    return { speech: raw.slice(0, 2500), audienceQuestion: "", continuity: session?.continuity || "", intent: "engage", suggestedProductId: null };
  }
}

export async function generateAvatarImage({ prompt }) {
  if (!process.env.OPENAI_API_KEY) throw new Error("Thiếu OPENAI_API_KEY");
  const response = await client().images.generate({
    model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.5-flare",
    prompt,
    size: "1024x1024"
  });
  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new Error("Image API không trả ảnh base64");
  return `data:image/png;base64,${b64}`;
}
