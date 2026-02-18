"use client";

import { useEffect, useState } from "react";

export function ChatWelcome() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Only show if we haven't dismissed it or stored a flag (optional logic)
    // For now, we just show it at the top of the chat history
    setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] rounded-2xl rounded-bl-none bg-blue-50 border border-blue-100 px-4 py-3 text-sm text-gray-800 shadow-sm">
        <p className="font-semibold text-blue-800 mb-1">Welcome!</p>
        <p>
          Hello! As EduNex, the assistant for Nilgiri College of Arts and Science.
          <br />
          How can I help you today?
        </p>
      </div>
    </div>
  );
}