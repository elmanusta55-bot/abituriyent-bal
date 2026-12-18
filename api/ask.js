
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Yalnız POST sorğusu qəbul edilir."
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "AI xidməti hələ aktivləşdirilməyib."
    });
  }

  try {
    const body = req.body || {};
    const question = String(body.question || "").trim();
    const subject = String(body.subject || "Ümumi").slice(0, 50);

    if (!question || question.length > 2000) {
      return res.status(400).json({
        error: "Sual boş ola bilməz və 2000 simvoldan uzun olmamalıdır."
      });
    }

    const allowedRoles = ["user", "assistant"];
    const history = Array.isArray(body.history)
      ? body.history.slice(-8)
      : [];

    const safeHistory = history
      .filter(item =>
        item &&
        allowedRoles.includes(item.role) &&
        typeof item.content === "string"
      )
      .map(item => ({
        role: item.role,
        content: item.content.slice(0, 2000)
      }));

    const instructions = `
Sən Abituriyent.az saytının AI müəllimisən.
Şagirdlərə Azərbaycan dilində cavab ver.

Fənn: ${subject}

Qaydalar:
- Mövzuları sadə, aydın və addım-addım izah et.
- Riyaziyyat və fizika məsələlərində düsturları göstər.
- Həll zamanı ara mərhələləri yaz.
- İngilis dili suallarında tərcümə və nümunələr ver.
- Şagirdin sinif səviyyəsini bilmirsənsə, məktəb səviyyəsində izah et.
- Lazım olduqda nümunə və qısa məşq sualı ver.
- Bilmədiyin məlumatı uydurma, qeyri-müəyyənliyi bildir.
- Sual dərslə əlaqəli deyilsə, nəzakətlə təhsil mövzusuna yönləndir.
- Təhlükəli və uyğun olmayan istəkləri yerinə yetirmə.
- Cavabları həddindən artıq uzatma.
`;

    const apiResponse = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-5-mini",
          instructions,
          input: [
            ...safeHistory,
            { role: "user", content: question }
          ],
          max_output_tokens: 800,
          store: false
        })
      }
    );

    const result = await apiResponse.json();

    if (!apiResponse.ok) {
      console.error("OpenAI API error:", result);
      return res.status(502).json({
        error: "AI xidməti hazırda cavab verə bilmir. Bir az sonra yoxla."
      });
    }

    const answer = (result.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n")
      .trim();

    if (!answer) {
      return res.status(502).json({
        error: "AI cavabı əldə edilmədi."
      });
    }

    return res.status(200).json({ answer });

  } catch (error) {
    console.error("AI teacher error:", error);

    return res.status(500).json({
      error: "Server xətası baş verdi."
    });
  }
};
