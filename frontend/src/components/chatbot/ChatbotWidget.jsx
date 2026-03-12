import { useState, useCallback, useRef } from 'react';
import { MessageCircle } from 'lucide-react';
import ChatWindow from './ChatWindow';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'bot',
  content: "Hi there! 👋 I'm the **QuickBus Assistant**. How can I help you today?\n\nYou can ask me about:\n- 🚌 Bus routes & schedules\n- 🎫 Booking & cancellations\n- 💰 Pricing & offers",
};

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [isTyping, setIsTyping] = useState(false);
  const idCounter = useRef(1);

  const handleSendMessage = useCallback((text) => {
    const userMsg = { id: `user-${idCounter.current++}`, role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    // Simulate bot response (replace with actual API call)
    setTimeout(() => {
      const botMsg = {
        id: `bot-${idCounter.current++}`,
        role: 'bot',
        content: "Thanks for your message! I'm a UI demo right now. Connect me to the chatbot backend to get real responses. 🚀",
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 1500);
  }, []);

  return (
    <>
      {isOpen && (
        <ChatWindow
          messages={messages}
          onSendMessage={handleSendMessage}
          isTyping={isTyping}
          onClose={() => setIsOpen(false)}
        />
      )}

      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-dropdown flex items-center justify-center hover:scale-105 hover:shadow-auth transition-all duration-200"
          aria-label="Open chat"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}
    </>
  );
};

export default ChatbotWidget;
