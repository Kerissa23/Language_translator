
import React, { useState } from 'react';
import { CopyIcon } from './icons/CopyIcon';
import { CheckIcon } from './icons/CheckIcon';
import { LoadingSpinner } from './icons/LoadingSpinner';

interface TranslationTextAreaProps {
  id: string;
  value: string;
  onChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  isReadOnly: boolean;
  isLoading?: boolean;
}

const TranslationTextArea: React.FC<TranslationTextAreaProps> = ({
  id,
  value,
  onChange,
  placeholder,
  isReadOnly,
  isLoading = false
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (value) {
      navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="relative w-full h-64">
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        readOnly={isReadOnly}
        placeholder={placeholder}
        className="w-full h-full p-4 bg-gray-900/50 border border-gray-700 rounded-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 resize-none text-base"
        aria-label={id}
      />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 rounded-lg">
          <LoadingSpinner />
        </div>
      )}
      {isReadOnly && !isLoading && value && (
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 p-2 text-gray-400 hover:text-white bg-gray-800/50 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="Copy to clipboard"
        >
          {copied ? <CheckIcon className="w-5 h-5 text-green-400" /> : <CopyIcon className="w-5 h-5" />}
        </button>
      )}
    </div>
  );
};

export default TranslationTextArea;
