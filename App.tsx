
import React from 'react';
import Translator from './components/Translator';
import Header from './components/Header';
import Footer from './components/Footer';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white flex flex-col font-sans">
      <Header />
      <main className="flex-grow flex items-center justify-center p-4">
        <Translator />
      </main>
      <Footer />
    </div>
  );
};

export default App;
