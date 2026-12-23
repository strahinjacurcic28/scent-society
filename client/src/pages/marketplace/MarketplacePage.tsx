
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogueApi } from '../../api/catalogue.api';
import type {
  Brand,
  Fragrance,
  FragranceConcentration,
  FragranceFilters,
  FragranceGender,
  Note,
} from '../../types/catalogue.types';

export default function MarketplacePage() {
  const [fragrances, setFragrances] = useState<Fragrance[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  const [search, setSearch] = useState('');
  const [brandId, setBrandId] = useState('');
  const [concentration, setConcentration] =
    useState<FragranceConcentration | ''>('');
  const [gender, setGender] = useState<FragranceGender | ''>('');
  const [noteId, setNoteId] = useState('');
  const [sortBy, setSortBy] =
    useState<FragranceFilters['sortBy']>('name');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Load brands and notes when the page mounts.
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [brandsData, notesData] = await Promise.all([
          catalogueApi.getBrands(),
          catalogueApi.getNotes(),
        ]);

        setBrands(brandsData);
        setNotes(notesData);
      } catch {
        setError('Failed to load catalogue filters.');
      }
    };

    loadFilters();
  }, []);

  // Load fragrances whenever a filter or page changes.
  useEffect(() => {
    let isActive = true;

    const loadFragrances = async () => {
      setIsLoading(true);
      setError('');

      try {
        const result = await catalogueApi.getFragrances({
          q: search.trim() || undefined,
          brandId: brandId || undefined,
          concentration: concentration || undefined,
          gender: gender || undefined,
          noteId: noteId || undefined,
          sortBy,
          page,
          limit: 12,
        });

        if (!isActive) return;

        setFragrances(result.data);
        setTotal(result.meta.total);
        setTotalPages(result.meta.totalPages);
      } catch {
        if (!isActive) return;

        setError('Failed to load fragrances. Please try again.');
        setFragrances([]);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadFragrances();

    return () => {
      isActive = false;
    };
  }, [search, brandId, concentration, gender, noteId, sortBy, page]);

  const resetFilters = () => {
    setSearch('');
    setBrandId('');
    setConcentration('');
    setGender('');
    setNoteId('');
    setSortBy('name');
    setPage(1);
  };

  return (
    <section>
      <h1>Marketplace</h1>
      <p>Discover fragrances from our community.</p>

      <div>
        <label htmlFor="search">Search fragrances</label>
        <input
          id="search"
          type="search"
          placeholder="Search by fragrance or brand..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
      </div>

      <div>
        <label htmlFor="brand">Brand</label>
        <select
          id="brand"
          value={brandId}
          onChange={(event) => {
            setBrandId(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All brands</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="concentration">Concentration</label>
        <select
          id="concentration"
          value={concentration}
          onChange={(event) => {
            setConcentration(
              event.target.value as FragranceConcentration | '',
            );
            setPage(1);
          }}
        >
          <option value="">All concentrations</option>
          <option value="EDT">Eau de Toilette</option>
          <option value="EDP">Eau de Parfum</option>
          <option value="PARFUM">Parfum</option>
          <option value="EXTRAIT">Extrait</option>
          <option value="COLOGNE">Cologne</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      <div>
        <label htmlFor="gender">Gender</label>
        <select
          id="gender"
          value={gender}
          onChange={(event) => {
            setGender(event.target.value as FragranceGender | '');
            setPage(1);
          }}
        >
          <option value="">All genders</option>
          <option value="MEN">Men</option>
          <option value="WOMEN">Women</option>
          <option value="UNISEX">Unisex</option>
        </select>
      </div>

      <div>
        <label htmlFor="note">Fragrance note</label>
        <select
          id="note"
          value={noteId}
          onChange={(event) => {
            setNoteId(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All notes</option>
          {notes.map((note) => (
            <option key={note.id} value={note.id}>
              {note.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="sort">Sort by</label>
        <select
          id="sort"
          value={sortBy}
          onChange={(event) => {
            setSortBy(
              event.target.value as FragranceFilters['sortBy'],
            );
            setPage(1);
          }}
        >
          <option value="name">Name</option>
          <option value="newest">Recently added</option>
          <option value="releaseYear">Release year</option>
        </select>
      </div>

      <button type="button" onClick={resetFilters}>
        Clear filters
      </button>

      <hr />

      <p>
        {total} fragrances found
      </p>

      {isLoading && <p>Loading fragrances...</p>}

      {error && <p role="alert">{error}</p>}

      {!isLoading && !error && fragrances.length === 0 && (
        <p>No fragrances found. Try changing your filters.</p>
      )}

      {!isLoading && fragrances.length > 0 && (
        <div>
          {fragrances.map((fragrance) => (
            <article key={fragrance.id}>
              <h2>
                <Link to={`/fragrance/${fragrance.id}`}>
                  {fragrance.name}
                </Link>
              </h2>

              <p>{fragrance.brand.name}</p>

              <p>
                {fragrance.concentration} · {fragrance.gender}
              </p>

              {fragrance.releaseYear && (
                <p>Released: {fragrance.releaseYear}</p>
              )}

              {fragrance.description && (
                <p>{fragrance.description}</p>
              )}

              <div>
                <strong>Notes</strong>

                {fragrance.notes.length === 0 ? (
                  <p>No notes listed.</p>
                ) : (
                  <ul>
                    {fragrance.notes.map((item) => (
                      <li key={`${item.fragranceId}-${item.noteId}`}>
                        {item.note.name} ({item.category})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {!isLoading && totalPages > 1 && (
        <div>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
