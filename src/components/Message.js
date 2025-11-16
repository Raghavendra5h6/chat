import React, { useState } from 'react';
import TableView from './TableView';

function Message({ message, onFeedback }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.type === 'user';

  // Convert tableData to a plain text string
  const tableToText = (tableData) => {
    if (!tableData || tableData.length === 0) return '';
    const headers = Object.keys(tableData[0]);
    const rows = tableData.map(row =>
      headers.map(header => row[header]).join('\t')
    );
    return [headers.join('\t'), ...rows].join('\n');
  };

  const handleCopy = async () => {
    try {
      let textToCopy = message.content;
      if (message.tableData && message.tableData.length > 0) {
        textToCopy += '\n\n' + tableToText(message.tableData);
      }

      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`
          max-w-3xl rounded-lg p-4
          ${isUser
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
          }
        `}
      >
        {isUser ? (
          <div className="whitespace-pre-wrap">{message.content}</div>
        ) : (
          <div>
            <div className="whitespace-pre-wrap mb-4">{message.content}</div>

            {message.tableData && message.tableData.length > 0 && (
              <div className="mb-4">
                <TableView data={message.tableData} />
              </div>
            )}

            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-300 dark:border-gray-600">
              {/* Like */}
              <button
                onClick={() => onFeedback(message.id, 'like')}
                className={`
                  p-2 rounded-lg transition-colors
                  ${message.feedback === 'like'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-300'
                  }
                `}
                aria-label="Like"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" 
                  />
                </svg>
              </button>

              {/* Dislike */}
              <button
                onClick={() => onFeedback(message.id, 'dislike')}
                className={`
                  p-2 rounded-lg transition-colors
                  ${message.feedback === 'dislike'
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-300'
                  }
                `}
                aria-label="Dislike"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" 
                  />
                </svg>
              </button>

              {/* Copy */}
              <button
                onClick={handleCopy}
                className={`
                  p-2 rounded-lg transition-colors
                  ${copied
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-300'
                  }
                `}
                aria-label="Copy message"
              >
                {copied ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-2M8 5a2 2 0 002-2h4a2 2 0 002 2M8 5h8"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Message;


