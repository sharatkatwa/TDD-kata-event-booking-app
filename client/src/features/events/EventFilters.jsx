import { Calendar, DollarSign, Search, X } from "lucide-react";
import Button from "../../components/ui/Button.jsx";

const CATEGORY_TABS = [
  { label: "All", value: "All" },
  { label: "Concerts", value: "concert" },
  { label: "Conferences", value: "conference" },
  { label: "Sports", value: "sports" },
  { label: "Theatre", value: "theatre" },
];

export default function EventFilters({
  searchTerm,
  onSearchChange,
  category,
  onCategoryChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  priceRange,
  onPriceRangeChange,
  onClearFilters,
  hasActiveFilters,
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="bg-surface rounded-xl border border-outline-variant p-4 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        {/* Search Box */}
        <div className="relative flex-1 flex items-center">
          <Search
            className="h-4 w-4 text-on-surface-variant absolute left-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search events"
            placeholder="Search events, venues or event codes..."
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-background border border-outline-variant text-on-surface placeholder:text-on-surface-variant text-body-md focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 focus:outline-none transition-colors duration-150"
          />
        </div>

        {/* Date Range & Price Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:w-auto">
          <label className="flex items-center gap-2 bg-background border border-outline-variant rounded-lg px-3 h-10">
            <Calendar
              className="h-4 w-4 text-on-surface-variant shrink-0"
              aria-hidden="true"
            />
            <span className="sr-only">Start date</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              aria-label="From date"
              className="bg-transparent border-none p-0 text-body-sm text-on-surface focus:outline-none w-full"
            />
          </label>

          <label className="flex items-center gap-2 bg-background border border-outline-variant rounded-lg px-3 h-10">
            <Calendar
              className="h-4 w-4 text-on-surface-variant shrink-0"
              aria-hidden="true"
            />
            <span className="sr-only">End date</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              aria-label="To date"
              className="bg-transparent border-none p-0 text-body-sm text-on-surface focus:outline-none w-full"
            />
          </label>

          <label className="flex items-center gap-2 bg-background border border-outline-variant rounded-lg px-3 h-10">
            <DollarSign
              className="h-4 w-4 text-on-surface-variant shrink-0"
              aria-hidden="true"
            />
            <select
              value={priceRange}
              onChange={(e) => onPriceRangeChange(e.target.value)}
              aria-label="Price range"
              className="bg-transparent border-none p-0 pr-2 text-body-md text-on-surface focus:outline-none w-full"
            >
              <option value="all">Any Price</option>
              <option value="under100">Under $100</option>
              <option value="100to200">$100 – $200</option>
              <option value="over200">$200+</option>
            </select>
          </label>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="md"
            onClick={onClearFilters}
            leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
          >
            Reset
          </Button>
        )}
      </div>

      {/* Category Pills */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Event categories"
      >
        {CATEGORY_TABS.map((tab) => {
          const isActive = category === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onCategoryChange(tab.value)}
              className={`px-4 py-2 rounded-full text-label-md transition-colors duration-150 ${
                isActive
                  ? "bg-primary-container text-on-primary shadow-xs"
                  : "bg-surface border border-outline-variant text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
