import type { HistoryEntry } from '../types';

interface HistoryProps {
  entries: HistoryEntry[];
  onSelect: (result: number) => void;
  onClear: () => void;
}

export function History({ entries, onSelect, onClear }: HistoryProps) {
  if (entries.length === 0) {
    return (
      <div className="mt-4 text-gray-600 text-sm text-center py-3">
        No history yet
      </div>
    );
  }

  return (
    <div className="mt-4 w-80">
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-gray-500 text-xs uppercase tracking-wider">History</span>
        <button
          onClick={onClear}
          className="text-gray-600 hover:text-gray-400 text-xs transition-colors"
        >
          Clear
        </button>
      </div>
      <ul className="max-h-48 overflow-y-auto space-y-1">
        {entries.map((entry) => (
          <li key={entry.id}>
            <button
              onClick={() => onSelect(entry.result)}
              className="w-full text-right px-3 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 transition-colors group"
            >
              <span className="block text-gray-500 text-xs group-hover:text-gray-400">
                {entry.expression}
              </span>
              <span className="block text-white text-lg font-mono font-light">
                {entry.result}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
