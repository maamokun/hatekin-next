"use server";
import { headers } from "next/headers";

export async function sendMessage(message: string, token: string): Promise<string> {
  const headerList = await headers();
  const ip =
    headerList.get("cf-connecting-ip") ||
    headerList.get("x-forwarded-for") ||
    headerList.get("x-real-ip") ||
    "unknown";

  if (!message || message.length < 1) {
    throw new Error("メッセージを入力してください。");
  }

  if (message.length > 1000) {
    throw new Error("メッセージは1000文字以下でお願いします。");
  }

  const endpoint = process.env.NEXT_PUBLIC_CAP_ENDPOINT?.replace(/\/+$/, "");
  const verify = await fetch(`${endpoint}/${process.env.NEXT_PUBLIC_CAP_SITEKEY}/siteverify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: process.env.CAP_SECRET, response: token }),
  });
  const { success } = await verify.json().catch(() => ({ success: false }));

  if (!success) {
    throw new Error("無効なトークンです。");
  }

  const payload = {
    embeds: [
      {
        title: "新しいクレームです！",
        fields: [
          {
            name: "クレーム内容",
            value: message,
          },
          {
            name: "IPアドレス",
            value: ip,
          },
        ],
        color: 16_711_680,
      },
    ],
  };
  const formData = new FormData();
  formData.append("payload_json", JSON.stringify(payload));

  const response = await fetch(process.env.DISCORD_WEBHOOK_URL || "", {
    method: "POST",
    body: formData,
  });

  if (!response.status || response.status !== 204) {
    const errorText = await response.text();
    console.error("Discord webhook error:", errorText);
    throw new Error("メッセージの送信に失敗しました。");
  }

  return "メッセージを送信しました。";
}
