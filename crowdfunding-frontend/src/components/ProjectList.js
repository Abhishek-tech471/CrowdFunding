import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Plus, RefreshCw, Search, X } from 'lucide-react';
import ProjectCard from './ProjectCard';
import { projectStatus } from '../utils/projects';

const featuredIds = [7, 8, 9];

export function ProjectState({ loading, error, refresh }) {
  if (loading) return <div className="notice" role="status">Loading projects from Sepolia…</div>;
  if (!error) return null;
  return (
    <div className="notice" role="alert">
      <p>{error}</p>
      <button className="button outline" onClick={refresh}><RefreshCw /> Retry</button>
    </div>
  );
}

export default function ProjectList({ featured, projects, loading, error, refresh, now, account, mine }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState('Featured');
  const query = search.trim().toLowerCase();
  const filtered = projects.filter(project =>
    (!mine || project.creator === account) &&
    (status === 'All' || projectStatus(project, now) === status) &&
    [project.title, project.description, project.creator].some(value => value.toLowerCase().includes(query))
  );
  if (sort === 'Oldest') filtered.reverse();
  if (sort === 'Deadline') filtered.sort((a, b) => a.deadline - b.deadline);
  if (sort === 'Featured') {
    const rank = project => featuredIds.includes(project.id) ? featuredIds.indexOf(project.id) : featuredIds.length;
    filtered.sort((a, b) => rank(a) - rank(b));
  }
  const visible = featured ? featuredIds.map(id => projects.find(project => project.id === id)).filter(Boolean) : filtered;

  return (
    <section className={'frame ' + (featured ? 'spotlight' : 'page')}>
      <div className="section-header">
        {featured ? <>
          <h2>Project spotlight</h2>
          <a className="text-link" href="#/explore">View all projects <ArrowRight /></a>
        </> : <>
          <h1>{mine ? 'My projects' : 'Explore projects'}</h1>
          <a className="button primary" href="#/start"><Plus /> Start a project</a>
        </>}
      </div>
      {!featured && <>
        <div className="filters">
          <label className="search">
            <Search />
            <input type="search" placeholder="Search projects or creators" aria-label="Search projects or creators"
              value={search} onChange={event => setSearch(event.target.value)} />
            {search && <button className="icon-button" onClick={() => setSearch('')} aria-label="Clear search"><X /></button>}
          </label>
          <select aria-label="Filter by status" value={status} onChange={event => setStatus(event.target.value)}>
            {['All', 'Active', 'Ready to claim', 'Funded', 'Ended'].map(option =>
              <option key={option} value={option}>{option === 'All' ? 'All statuses' : option}</option>)}
          </select>
          <select aria-label="Sort projects" value={sort} onChange={event => setSort(event.target.value)}>
            <option>Featured</option><option>Newest</option><option>Oldest</option><option>Deadline</option>
          </select>
          <button className="icon-button refresh" aria-label="Refresh projects" disabled={loading} onClick={refresh}>
            <RefreshCw />
          </button>
        </div>
        <div className="results">
          <span aria-live="polite">{!loading && !error && visible.length + (visible.length === 1 ? ' project' : ' projects')}</span>
          {mine ? <a href="#/explore" className="text-link">All projects <ArrowUpRight /></a> :
            account && <a href="#/explore?mine" className="text-link">My projects <ArrowUpRight /></a>}
        </div>
      </>}
      <ProjectState loading={loading} error={error} refresh={refresh} />
      {!loading && !error && (visible.length > 0 ?
        <div className="project-grid">
          {visible.map(project => <ProjectCard key={project.id} project={project} now={now} />)}
        </div> :
        <div className="notice">
          <p>{mine && !account ? 'Connect your wallet to see your projects.' : 'No projects found.'}</p>
          {(query || status !== 'All') &&
            <button className="button outline" onClick={() => { setSearch(''); setStatus('All'); }}>Clear filters</button>}
        </div>
      )}
    </section>
  );
}
