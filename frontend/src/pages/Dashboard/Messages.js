import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { getMessages } from '../../lib/api';
import { MessageSquare, Calendar } from 'lucide-react';

const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await getMessages();
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div>
        <h1 className="text-2xl font-bold mb-6">پیام‌ها</h1>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6B6B] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : messages.length > 0 ? (
          <div className="bg-white rounded-lg shadow-md divide-y">
            {messages.map((message) => (
              <div key={message.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-lg">{message.subject || 'بدون موضوع'}</h3>
                  <span className="text-sm text-slate-500 flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(message.created_at).toLocaleDateString('fa-IR')}
                  </span>
                </div>
                <p className="text-slate-700">{message.content}</p>
                {!message.is_read && (
                  <span className="inline-block mt-2 text-xs bg-[#FF6B6B] text-white px-2 py-1 rounded">
                    جدید
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-slate-400 mb-4">
              <MessageSquare className="w-24 h-24 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold mb-2">پیامی وجود ندارد</h3>
            <p className="text-slate-600">پیام‌های دریافتی شما در اینجا نمایش داده می‌شود</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Messages;
