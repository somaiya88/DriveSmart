// src/simulator/BasicControlReport.jsx
//
// End-of-session report for Level 1 / Session 1 ("Basic Control").
// Rendered instead of the generic completion modal ONLY when
// sessionState.isBasicControl is true — every other session keeps
// using the existing modal in DrivingHUD.jsx untouched.
import React from "react";
import { CheckCircle2, XCircle, Trophy } from "lucide-react";

export default function BasicControlReport({ sessionState, onFinishSession }) {
  const { score, status, ruleChecklist, passed, sessionNumber } = sessionState;
  const failed = status === "FAILED" || (status === "COMPLETED" && !passed);

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="max-w-md w-full rounded-xl border-2 border-cyan-500 bg-gray-950 p-6 shadow-2xl shadow-cyan-950/50 animate-in fade-in zoom-in duration-200">
        <div className="text-center mb-4">
          <Trophy className={`h-12 w-12 mx-auto mb-2 ${passed ? "text-emerald-400" : "text-red-400"}`} />
          <h2 className="text-xl font-bold uppercase tracking-wider text-white">Level 1 — Session {sessionNumber} Report</h2>
        </div>

        {/* Rule checklist */}
        <div className="rounded-lg border border-cyan-500/30 bg-black/40 p-3 mb-4 space-y-1.5">
          {ruleChecklist.map((rule) => (
            <div key={rule.id} className="flex items-center gap-2 text-sm">
              {rule.passed ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
              )}
              <span className={rule.passed ? "text-emerald-300" : "text-red-300"}>{rule.label}</span>
            </div>
          ))}
        </div>

        {/* Final score */}
        <div className="rounded-lg border border-cyan-500/40 bg-cyan-950/20 p-4 mb-4 text-center">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Final Score</div>
          <div className="text-4xl font-extrabold text-white mb-2">{score} / 100</div>
          <div
            className={`inline-block rounded-full px-4 py-1 text-sm font-bold uppercase tracking-wider ${
              passed ? "bg-emerald-500 text-black" : "bg-red-500 text-black"
            }`}
          >
            {passed ? "PASSED" : "FAILED"}
          </div>
          <div className="text-[11px] text-gray-500 mt-2">Pass mark: 60 / 100</div>
        </div>

        <button
          type="button"
          onClick={onFinishSession}
          className="w-full rounded-lg bg-cyan-500 py-3 text-sm font-bold text-black uppercase tracking-wider hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
