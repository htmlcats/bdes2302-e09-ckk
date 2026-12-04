"use client";

import { useState } from "react";

type ChatMessage = {
    label: string;
    text: string;
};

type ChatResponse = {
    steps?: Array<{
        content?: Array<{
            text?: string;
        }>;
    }>;
};

export default function Home() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const [status, setStatus] = useState("Loading chat...");
    const [loading, setLoading] = useState(false);

    function addMessage(label: string, text: string) {
        setMessages((prev) => [...prev, { label, text }]);

        setTimeout(scroll, 100);
        function scroll() {
            document.getElementById("history")?.scrollTo({
                top: 9999999999
            });
        }

    }

    function showReply(data: ChatResponse) {
        const message = data.steps?.[1]?.content?.[0]?.text;
        if (!message) {
            throw new Error("The chat response did not contain a reply.");
        }
        addMessage("Robot 🤖", message);
    }

    async function sendMessage() {
        if (!input.trim() || loading) return;

        const message = input.trim();

        addMessage("You", message);
        setInput("");
        setLoading(true);
        setStatus("Thinking...");

        try {

            const payload = {
                    "model": "gemini-flash-lite-latest",
                    "input": "Respond to the following chat history ... Keep it conversational, and short --- 2 sentence max " + JSON.stringify(messages) + " My message: " + message
            };

            const url = 'https://htmlcats.com/api/ai/request';
            const options = {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(payload)
            };

            const response = await fetch(url, options);
            if (!response.ok) {
                throw new Error(`Chat request failed with status ${response.status}.`);
            }

            const data: ChatResponse = await response.json();
            showReply(data);
            setStatus("Ready");

        } catch (error) {
            console.error(error);
            addMessage("System", "Something went wrong. Please try again.");
            setStatus("Error");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="mx-auto w-full lg:w-2xl p-4 font-sans">
            <h1 className="mb-4 text-xl font-bold">
                Gemini Chatbot
            </h1>

            {/* Chat messages */}
            <div className="mb-4 h-64 overflow-y-auto border border-gray-300 p-2" id="history">
                {messages.map((message, index) => (
                    <div key={index} className="mb-2">
                        <strong>{message.label}:</strong>{" "}
                        {message.text}
                    </div>
                ))}
            </div>

            {/* Chat form */}
            <div>
                <label
                    htmlFor="message-input"
                    className="mb-1 block"
                >
                    Message
                </label>

                <textarea
                    id="message-input"
                    name="message"
                    rows={3}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="mb-2 block w-full border border-gray-300 p-2"
                />

                <button
                    type="button"
                    onClick={sendMessage}
                    disabled={!input.trim() || loading}
                    className="border border-gray-300 px-3 py-1 disabled:opacity-50"
                >
                    {loading ? "Sending..." : "Send"}
                </button>

                <p className="mt-2 text-sm text-gray-500">
                    {status}
                </p>
            </div>
        </main>
    );
}