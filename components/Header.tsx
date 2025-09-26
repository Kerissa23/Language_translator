
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-4 px-6 text-center">
      <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
        Indic Language Translator
      </h1>
      <p className="text-gray-400 mt-1 text-sm md:text-base">Bridging Linguistic Barriers with AI</p>
    </header>
  );
};

export default Header;
