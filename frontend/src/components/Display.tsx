interface DisplayProps {
  value: string;
  expression?: string | null;
  error?: string | null;
}

export function Display({ value, expression, error }: DisplayProps) {
  return (
    <div className="bg-gray-900 rounded-xl p-4 mb-4 min-h-[80px] flex flex-col items-end justify-end overflow-hidden">
      {error && (
        <span className="text-red-400 text-sm mb-1 truncate w-full text-right">
          {error}
        </span>
      )}
      {!error && expression && (
        <span className="text-gray-500 text-sm mb-1 truncate w-full text-right font-mono">
          {expression}
        </span>
      )}
      <span
        data-testid="display-value"
        className={`font-mono font-light truncate w-full text-right ${
          error ? 'text-gray-500 text-2xl' : 'text-white text-4xl'
        }`}
      >
        {value}
      </span>
    </div>
  );
}
