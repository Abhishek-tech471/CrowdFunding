import { useCallback, useEffect, useRef, useState } from 'react';
import { loadProjects } from '../utils/projects';

export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const request = useRef(0);

  const refresh = useCallback(async () => {
    const current = ++request.current;
    setLoading(true);
    setError('');
    try {
      const records = await loadProjects();
      if (current === request.current) setProjects(records);
    } catch (err) {
      if (current === request.current) setError('Unable to load projects from Sepolia. Try refreshing.');
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const pending = request;
    refresh();
    return () => { pending.current++; };
  }, [refresh]);

  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  return { projects, error, loading, refresh, now };
}
