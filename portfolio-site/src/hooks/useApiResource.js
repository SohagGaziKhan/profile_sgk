import { useEffect, useState } from 'react';
import { getApiData } from '../api/client.js';

export default function useApiResource(path) {
  const [resource, setResource] = useState({ data: null, meta: null, loading: true, error: '' });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const refresh = () => setRevision((value) => value + 1);
    window.addEventListener('portfolio:content-updated', refresh);
    return () => window.removeEventListener('portfolio:content-updated', refresh);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setResource({ data: null, meta: null, loading: true, error: '' });

    getApiData(path, { signal: controller.signal })
      .then(({ data, meta }) => setResource({ data, meta: meta || null, loading: false, error: '' }))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setResource({ data: null, meta: null, loading: false, error: error.message });
        }
      });

    return () => controller.abort();
  }, [path, revision]);

  return resource;
}
