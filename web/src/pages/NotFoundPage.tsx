import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { AlertCircle, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased flex flex-col selection:bg-[#3E6AE1] selection:text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-16 sm:px-6 flex flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-[4px] bg-zinc-900 border border-zinc-800 text-rose-500 mb-4">
          <AlertCircle className="h-8 w-8" />
        </div>

        <h1 className="text-4xl font-bold font-mono tracking-tight text-white sm:text-5xl">
          404 - Page Not Found
        </h1>

        <p className="mt-3 text-sm text-zinc-400 max-w-md">
          The route you are trying to access does not exist in this Edge AI Classification web application.
        </p>

        <Link
          to="/"
          className="mt-6 flex items-center gap-2 rounded-[4px] bg-[#3E6AE1] px-6 h-[40px] text-xs font-medium text-white hover:bg-[#3459c5] transition-colors duration-300 shadow-md"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Classifier</span>
        </Link>
      </main>

      <Footer />
    </div>
  );
};
