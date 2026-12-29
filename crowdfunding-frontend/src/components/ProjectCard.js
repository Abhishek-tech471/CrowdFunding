import { ArrowUpRight, Check, Clock3, Layers } from 'lucide-react';
import { dateLabel, eth, projectStatus, shortAddress } from '../utils/projects';

const covers = {
  1: 'metro', 7: 'computer', 8: 'identity', 9: 'gallery',
  12: 'rings', 13: 'cubes', 14: 'keyboard', 15: 'ribbon',
};

export function Cover({ project }) {
  const cover = covers[project.id];
  return (
    <div className={'cover ' + (cover || 'abstract tone-' + (project.id % 5))} aria-hidden="true">
      {!cover && <Layers size={50} strokeWidth={1.25} />}
    </div>
  );
}

export function Status({ status }) {
  return (
    <span className={'status ' + status.toLowerCase().replaceAll(' ', '-')}>
      {status === 'Funded' ? <Check /> : <span className="dot" />}
      {status}
    </span>
  );
}

export function Progress({ project }) {
  const { raised, goal } = project;
  if (raised === null) return <p className="muted">Funds paid to the creator</p>;
  const percent = Number(raised * 10000n / goal) / 100;
  return (
    <div className="progress">
      <div className="progress-label">
        <span><strong>{eth(raised)} ETH</strong> raised</span>
        <strong>{percent}%</strong>
      </div>
      <progress value={Math.min(percent, 100)} max="100" aria-label="Funding progress" />
    </div>
  );
}

export default function ProjectCard({ project, now }) {
  const status = projectStatus(project, now);
  return (
    <a className="project-card" href={'#/projects/' + project.id}>
      <div className="card-image">
        <Cover project={project} />
        <Status status={status} />
      </div>
      <div className="card-body">
        <div className="card-title">
          <h3>{project.title || 'Untitled project'}</h3>
          <ArrowUpRight />
        </div>
        <div className="creator"><span className="avatar" /> {shortAddress(project.creator)}</div>
        <Progress project={project} />
        <div className="card-footer">
          <span>Goal {eth(project.goal)} ETH</span>
          <span><Clock3 /> {dateLabel(project.deadline)}</span>
        </div>
      </div>
    </a>
  );
}
