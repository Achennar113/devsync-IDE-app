type Props = {
  output: string[];
  error: string | null;
};

export default function OutputPanel({ output, error }: Props) {
  return (
    <div className="h-full bg-gray-900 text-sm text-gray-200 p-4 overflow-auto">
      <div className="font-semibold text-gray-400 mb-2">Output</div>

      {error && (
        <div className="text-red-400 whitespace-pre-wrap">
          Error: {error}
        </div>
      )}

      {!error && output.length === 0 && (
        <div className="text-gray-500">
          Output will appear here
        </div>
      )}

      {output.map((line, i) => (
        <div key={i} className="whitespace-pre-wrap">
          {line}
        </div>
      ))}
    </div>
  );
}
