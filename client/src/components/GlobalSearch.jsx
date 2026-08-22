import { Search, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSearchResults } from "../utils/search";

export default function GlobalSearch({ userRole }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const blurTimeout = useRef(null);
  const results = useMemo(
    () => getSearchResults(query, userRole),
    [query, userRole],
  );
  const hasQuery = query.trim().length > 0;

  function clearSearch() {
    setQuery("");
    setOpen(false);
  }

  function goToResult(path) {
    navigate(path);
    clearSearch();
  }

  return (
    <div
      className="relative hidden md:block"
      onBlur={() => {
        blurTimeout.current = setTimeout(() => setOpen(false), 120);
      }}
      onFocus={() => {
        if (blurTimeout.current) {
          clearTimeout(blurTimeout.current);
        }
        setOpen(true);
      }}
    >
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2">
        <Search size={17} className="text-white/30" />
        <input
          className="w-56 bg-transparent text-sm outline-none placeholder:text-white/25"
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          placeholder="Search operations..."
          value={query}
        />
        {hasQuery && (
          <button
            className="rounded-md p-1 text-white/35 hover:bg-white/5 hover:text-white"
            onClick={clearSearch}
            type="button"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {open && hasQuery && (
        <div className="absolute right-0 top-12 z-50 w-[360px] overflow-hidden rounded-xl border border-white/10 bg-[#0d111a] shadow-2xl shadow-black/40">
          <div className="border-b border-white/10 px-4 py-3 text-xs uppercase tracking-wider text-white/35">
            Search Results
          </div>

          {results.length > 0 ? (
            <div className="max-h-80 overflow-y-auto">
              {results.map((result) => (
                <button
                  className="block w-full px-4 py-3 text-left transition hover:bg-white/[0.04]"
                  key={result.id}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => goToResult(result.path)}
                  type="button"
                >
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-medium">{result.label}</p>
                    <span className="rounded-full bg-red-500/10 px-2 py-1 text-[10px] uppercase text-red-300">
                      {result.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-white/40">{result.meta}</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="px-4 py-6 text-sm text-white/45">
              No matching emergency records found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
