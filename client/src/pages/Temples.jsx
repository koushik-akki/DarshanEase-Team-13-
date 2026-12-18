import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Sparkles, ArrowRight, Landmark } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import templeService, { resolveTempleImage } from '../services/templeService';

const STATE_OPTIONS = [
  { value: 'Andhra Pradesh', label: 'Andhra Pradesh' },
  { value: 'Kerala', label: 'Kerala' },
  { value: 'Telangana', label: 'Telangana' },
  { value: 'Tamil Nadu', label: 'Tamil Nadu' },
  { value: 'Karnataka', label: 'Karnataka' },
];

const Temples = () => {
  const [temples, setTemples] = useState([]);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTemples = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await templeService.getTemples({
        search,
        state: stateFilter,
        activeOnly: true,
        page,
        limit: 9
      });
      setTemples(res.data?.items || []);
      setPages(res.data?.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load temples.');
    } finally {
      setLoading(false);
    }
  }, [search, stateFilter, page]);

  useEffect(() => {
    fetchTemples();
  }, [fetchTemples]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">
              Sacred Destinations
            </p>
            <h1 className="text-3xl font-display font-extrabold text-gold-gradient mt-1">
              Explore Sacred Temples
            </h1>
            <p className="text-sm text-emerald-200/75 mt-1">
              Search by temple name, deity, or city to view live darshan slots and ticket categories.
            </p>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
          <SearchBar
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search Tirumala, Sabarimala, Srisailam..."
            className="md:col-span-2"
          />
          <Select
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setPage(1);
            }}
            options={STATE_OPTIONS}
            placeholder="All States"
          />
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <Loader size="lg" label="Loading Sacred Shrines..." />
        ) : temples.length === 0 ? (
          <EmptyState
            icon={Landmark}
            title="No matching temples found"
            description="Try clearing your search or selecting a different state filter."
            actionText="Reset Filters"
            onAction={() => {
              setSearch('');
              setStateFilter('');
              setPage(1);
            }}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {temples.map((temple) => (
                <div key={temple._id} className="glass rounded-2xl overflow-hidden temple-card-3d flex flex-col">
                  <div className="relative">
                    <img
                      src={resolveTempleImage(temple.image)}
                      alt={temple.name}
                      className="w-full h-48 object-cover border-b border-amber-400/20"
                    />
                    <Badge variant="primary" className="absolute top-3 right-3 backdrop-blur-md bg-emerald-950/85">
                      {temple.state}
                    </Badge>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-xl font-display font-bold text-amber-100">{temple.name}</h3>
                      <p className="text-xs text-amber-300/90 flex items-center gap-1.5">
                        <MapPin size={13} />
                        <span>{temple.location}, {temple.state}</span>
                      </p>
                      <p className="text-xs text-emerald-200/80 flex items-center gap-1.5">
                        <Sparkles size={13} className="text-amber-300" />
                        <span>{temple.deity}</span>
                      </p>
                      <p className="text-xs text-emerald-100/75 line-clamp-3 leading-relaxed">
                        {temple.description}
                      </p>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-amber-400/15">
                      <p className="text-[11px] text-emerald-200/70 flex items-center gap-1.5">
                        <Clock size={12} className="text-amber-300" />
                        <span className="truncate">{temple.timings}</span>
                      </p>
                      <Link to={`/temples/${temple._id}`} className="block">
                        <Button className="w-full justify-between">
                          <span>View Slots &amp; Book</span>
                          <ArrowRight size={16} />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Pagination currentPage={page} totalPages={pages} onPageChange={setPage} />
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Temples;
