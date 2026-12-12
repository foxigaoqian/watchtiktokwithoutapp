
import React from 'react';

export const Contact: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <div className="py-16 bg-white min-h-screen">
      <div className="container mx-auto px-4 max-w-3xl">
        <button onClick={onBack} className="mb-8 text-sm font-bold text-pink-600 hover:underline flex items-center gap-2">
          ← Back to Home
        </button>
        <h1 className="text-4xl font-black mb-4">Contact Us</h1>
        <p className="text-gray-600 mb-12 text-lg">Have a question, feedback, or a bug report? We'd love to hear from you.</p>

        <p className="text-gray-600">Email us at{' '}
          <a className="font-bold text-pink-700 underline break-all" href="mailto:support@watchtiktokwithoutapp.com">support@watchtiktokwithoutapp.com</a>.
          {' '}If your email app doesn’t open, copy the address into a new message.
        </p>
      </div>
    </div>
  );
};
