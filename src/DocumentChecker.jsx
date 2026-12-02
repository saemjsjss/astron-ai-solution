import React from 'react';
import { FileSearch, Lock } from 'lucide-react';
import { DocCheckVideo } from './DocCheckVideo.jsx';

export const DocumentCheckerSection = () => (
  <section id="doc-checker" className="py-24 lg:py-28 bg-white border-b border-[#EBEBEB] scroll-mt-16">
    <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A0908] text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-3">
          <FileSearch className="w-3.5 h-3.5" /> Student document checker
        </div>
        <h2 className="ax-display text-[34px] sm:text-[50px] leading-[1.04] font-semibold">
          Find the wrong document before the university does.
        </h2>
        <p className="mt-3 text-[16.5px] text-[#6B6B6B]">
          Before a file reaches the university, the checker tests its type, damage, size, blur, dates, names and
          duplicates — by fixed rules, not guesses. AI steps in only when the rules cannot decide. The student gets
          the fix message and uploads again; your staff open only complete files.
        </p>
        <p className="mt-2 text-sm font-semibold text-[#13836E] flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" /> Student files stay on your agency's own server.
        </p>
      </div>

      <div className="mt-8 max-w-[860px]">
        <DocCheckVideo />
        <p className="mt-2 px-1 text-xs text-[#6B6B6B]">
          AI can read and understand text; this checker does not. It is for the checks where a guess is not good enough.
        </p>
      </div>
    </div>
  </section>
);
