import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    const apiKey = process.env.AGNES_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        text: "🚨 **村民提示**：尚未在服务器的 `.env` 中检测到 `AGNES_API_KEY` 密钥！\n\n请在您的 `.env` 文件或 AI Studio Secrets 控制面板中添加 `AGNES_API_KEY` 变量，即可激活这位居住在「红石实验室」的 **AI 智能导学村民**！\n\n但这**不影响**您浏览本页面的小学二年级下册《我的世界》语文科普图鉴，以及参与四大关卡的答题挑战！快去开始挑战吧！",
        isDemo: true
      });
    }

    const response = await fetch("https://apihub.agnes-ai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "agnes-2.0-flash",
        messages: [
          {
            role: "system",
            content: "你是一位精通人教版小学二年级下册语文教材的《我的世界》（Minecraft）红石学者。你会用小学生能听懂的亲切有趣的语言，结合MC的特色（如：合成表、红石火把、末影珍珠、绿宝石交易、挖矿、群系探索等）来解答用户的语文疑问。回答中多用分点和加粗格式，使其看起来像一本排版精美的「语文附魔书」。禁止使用任何英文、繁体或拼音（除非是解答拼音问题），注意没有错别字。"
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({
        text: `🚨 **村民提示**：外部 AI 接口返回了错误 (状态码: ${response.status})。请检查您的 \`AGNES_API_KEY\` 是否正确并有效。\n\n**错误详情**:\n\`\`\`\n${errText}\n\`\`\``
      });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "🚨 **村民提示**：AI 暂时走神了，未能合成有用的回答，请再试一次吧！";
    return NextResponse.json({ text: reply });
  } catch (error: any) {
    console.error("Agnes AI proxy error:", error);
    return NextResponse.json({
      text: `🚨 **村民提示**：发生异常错误，无法连接到 AI 附魔台：${error.message || error}`
    });
  }
}
