export default function Suggestions() {
  const suggestions = [
    { name: 'Sarah Jenkins', role: 'Frontend Engineer', mutual: '3 mutual connections', initial: 'S', color: 'bg-blue-100 text-blue-600' },
    { name: 'Alex Rivera', role: 'Product Designer', mutual: '1 mutual connection', initial: 'A', color: 'bg-indigo-100 text-indigo-600' },
    { name: 'Dr. Emily Chen', role: 'AI Researcher', mutual: 'Suggested for you', initial: 'E', color: 'bg-teal-100 text-teal-600' },
  ];

  return (
    <aside className="w-80 flex-shrink-0 hidden xl:block sticky top-[5rem] h-[calc(100vh-5rem)] overflow-y-auto p-4">
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h2 className="font-semibold text-gray-900 mb-4 flex justify-between items-center">
          People you may know
          <span className="text-xs text-brand-blue font-medium cursor-pointer hover:underline">See all</span>
        </h2>

        <div className="flex flex-col gap-4">
          {suggestions.map((person, idx) => (
            <div key={idx} className="flex items-start gap-3 justify-between group">
              <div className="flex gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${person.color}`}>
                  {person.initial}
                </div>
                <div className="flex flex-col">
                  <span className="font-medium text-sm text-gray-900 group-hover:text-brand-blue transition-colors cursor-pointer">{person.name}</span>
                  <span className="text-xs text-gray-500">{person.role}</span>
                  <span className="text-[10px] text-gray-400 mt-0.5">{person.mutual}</span>
                </div>
              </div>
              <button className="w-8 h-8 rounded-full bg-gray-50 text-brand-blue hover:bg-brand-blue hover:text-white transition-all flex items-center justify-center flex-shrink-0 group-hover:shadow-md">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
