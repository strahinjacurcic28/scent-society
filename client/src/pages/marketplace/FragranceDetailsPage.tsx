
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { catalogueApi } from '../../api/catalogue.api';
import type { Fragrance } from '../../types/catalogue.types';

export default function FragranceDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const [fragrance, setFragrance] = useState<Fragrance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    const loadFragrance = async () => {
      if (!id) {
        setError('Invalid fragrance ID.');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        const result = await catalogueApi.getFragranceById(id);

        if (isActive) {
          setFragrance(result);
        }
      } catch {
        if (isActive) {
          setError('Fragrance not found or failed to load.');
          setFragrance(null);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadFragrance();

    return () => {
      isActive = false;
    };
  }, [id]);

  if (isLoading) {
    return <p>Loading fragrance details...</p>;
  }

  if (error || !fragrance) {
    return (
      <section>
        <p role="alert">{error || 'Fragrance not found.'}</p>
        <Link to="/marketplace">Back to marketplace</Link>
      </section>
    );
  }

  const noteCategories = [
    { key: 'TOP', label: 'Top notes' },
    { key: 'MIDDLE', label: 'Middle notes' },
    { key: 'BASE', label: 'Base notes' },
  ] as const;

  return (
    <section>
      <Link to="/marketplace">← Back to marketplace</Link>

      <header>
        <h1>{fragrance.name}</h1>
        <h2>{fragrance.brand.name}</h2>
      </header>

      <div>
        <p>
          <strong>Concentration:</strong> {fragrance.concentration}
        </p>

        <p>
          <strong>Gender:</strong> {fragrance.gender}
        </p>

        {fragrance.releaseYear && (
          <p>
            <strong>Release year:</strong> {fragrance.releaseYear}
          </p>
        )}
      </div>

      {fragrance.description && (
        <section>
          <h2>Description</h2>
          <p>{fragrance.description}</p>
        </section>
      )}

      <section>
        <h2>Fragrance notes</h2>

        {noteCategories.map((category) => {
          const categoryNotes = fragrance.notes.filter(
            (item) => item.category === category.key,
          );

          return (
            <div key={category.key}>
              <h3>{category.label}</h3>

              {categoryNotes.length === 0 ? (
                <p>No notes listed.</p>
              ) : (
                <ul>
                  {categoryNotes.map((item) => (
                    <li key={`${item.fragranceId}-${item.noteId}`}>
                      {item.note.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>

      <section>
        <h2>Marketplace listings</h2>
        <p>
          Listings for this fragrance will appear here once listing
          functionality is implemented.
        </p>
      </section>
    </section>
  );
}
