
import React, { useState, useCallback, useEffect } from 'react';
import { LanguageCode } from '../types';
import type { Language } from '../types';
import { SUPPORTED_LANGUAGES } from '../constants';
import { translateText } from '../services/geminiService';
import LanguageSelector from './LanguageSelector';
import TranslationTextArea from './TranslationTextArea';
import { SwapIcon } from './icons/SwapIcon';

const Translator: React.FC = () => {
  const [sourceLang, setSourceLang] = useState<Language>(SUPPORTED_LANGUAGES[0]);
  const [targetLang, setTargetLang] = useState<Language>(SUPPORTED_LANGUAGES[1]);
  const [sourceText, setSourceText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleTranslate = useCallback(async () => {
    if (!sourceText.trim()) {
        setTranslatedText('');
        return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await translateText(sourceText, sourceLang.name, targetLang.name);
      setTranslatedText(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      setTranslatedText('');
    } finally {
      setIsLoading(false);
    }
  }, [sourceText, sourceLang, targetLang]);

  const handleSwapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };
  
  return (
    <div className="w-full max-w-5xl mx-auto bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border border-gray-700">
        <div className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-2 items-center mb-4">
                <LanguageSelector
                    selectedLanguage={sourceLang}
                    onSelectLanguage={setSourceLang}
                    languages={SUPPORTED_LANGUAGES.filter(lang => lang.code !== targetLang.code)}
                />
                <div className="flex justify-center md:hidden">
                    <button
                        onClick={handleSwapLanguages}
                        className="p-2 rounded-full bg-gray-700 hover:bg-indigo-600 text-gray-300 hover:text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        aria-label="Swap languages"
                    >
                        <SwapIcon className="w-5 h-5 rotate-90" />
                    </button>
                </div>
                <div className="hidden md:flex items-center justify-center px-4">
                    <div className="w-full h-px bg-gray-700"></div>
                     <button
                        onClick={handleSwapLanguages}
                        className="p-2 -mx-6 rounded-full bg-gray-700 hover:bg-indigo-600 text-gray-300 hover:text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 z-10"
                        aria-label="Swap languages"
                    >
                        <SwapIcon className="w-6 h-6" />
                    </button>
                    <div className="w-full h-px bg-gray-700"></div>
                </div>

                <LanguageSelector
                    selectedLanguage={targetLang}
                    onSelectLanguage={setTargetLang}
                    languages={SUPPORTED_LANGUAGES.filter(lang => lang.code !== sourceLang.code)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <TranslationTextArea
                    id="source-text"
                    value={sourceText}
                    onChange={(e) => setSourceText(e.target.value)}
                    placeholder="Enter text..."
                    isReadOnly={false}
                />
                <TranslationTextArea
                    id="translated-text"
                    value={translatedText}
                    placeholder={isLoading ? "Translating..." : "Translation"}
                    isLoading={isLoading}
                    isReadOnly={true}
                />
            </div>
            {error && <p className="text-red-400 text-center mt-4 text-sm">{error}</p>}

             <div className="mt-6 flex justify-center">
                <button
                    onClick={handleTranslate}
                    disabled={isLoading || !sourceText}
                    className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                >
                    {isLoading ? 'Translating...' : 'Translate'}
                </button>
            </div>
        </div>
    </div>
  );
};

export default Translator;
