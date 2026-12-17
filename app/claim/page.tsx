"use client";
import { Howl } from "howler";
import { useState } from "react";
import { toast } from "sonner";
import { sendMessage } from "@/app/actions/claim";

const claim = new Howl({
  src: ["https://cdn.mikn.dev/web/Hatekin/audio/claim.mp3"],
});

const okashiidaro = new Howl({
  src: ["https://cdn.mikn.dev/web/Hatekin/audio/okashiidaro.mp3"],
});

const yabee = new Howl({
  src: ["https://cdn.mikn.dev/web/Hatekin/audio/yabee.mp3"],
});

export default function Page() {
  const [message, setMessage] = useState<string>();
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!message || message.length < 1) {
      okashiidaro.play();
      return toast.error("メッセージを入力してください。");
    }
    if (message.length > 1000) {
      okashiidaro.play();
      return toast.error("メッセージは1000文字以下でお願いします。");
    }

    setSending(true);
    try {
      const { default: Cap } = await import("cap-widget");
      const endpoint = process.env.NEXT_PUBLIC_CAP_ENDPOINT?.replace(/\/+$/, "");
      const cap = new Cap({
        apiEndpoint: `${endpoint}/${process.env.NEXT_PUBLIC_CAP_SITEKEY}/`,
      });
      const { token } = await cap.solve();
      await sendMessage(message, token);
      toast.success("メッセージを送信しました！");
      setMessage("");
    } catch (err) {
      yabee.play();
      return toast.error("メッセージを送信できませんでした。");
    } finally {
      setSending(false);
    }
  };

  return (
    <main>
      <div className={"flex h-screen flex-col items-center justify-center"}>
        <h1 className="mt-3 py-3 font-bold text-3xl">問い合わせフォーム</h1>
        <textarea
          className="textarea mt-5 w-9/12"
          onChange={(e) => setMessage(e.target.value)}
          onClick={() => claim.play()}
          placeholder="あ、おい"
          value={message}
        />
        <div className="mt-3 flex flex-row items-center justify-center px-2">
          <button className={"btn btn-primary w-full"} disabled={sending} onClick={send}>
            {sending ? <span className="loading loading-dots" /> : "送信"}
          </button>
        </div>
      </div>
    </main>
  );
}
