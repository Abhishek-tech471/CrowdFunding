import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Clock3, Wallet } from 'lucide-react';
import { Cover, Progress, Status } from './ProjectCard';
import { ProjectState } from './ProjectList';
import TransactionStatus from './TransactionStatus';
import { dateLabel, eth, explorer, projectStatus, recentActivity, shortAddress } from '../utils/projects';
import { sepolia } from '../utils/web3';
import useTransaction from '../hooks/useTransaction';

const labels = {
  ProjectCreated: 'Project created',
  Funded: 'Contribution',
  FundsClaimed: 'Funds claimed',
  Refunded: 'Refund issued',
};

function Activity({ events }) {
  return (
    <section className="activity">
      <h2>On-chain activity</h2>
      {events.length === 0 && <p className="muted">No recent transactions available.</p>}
      {events.map(event => (
        <a href={explorer + '/tx/' + event.tx} target="_blank" rel="noreferrer" key={event.tx} className="event">
          <div>
            <strong>{labels[event.event]}</strong>
            <span>{event.time ? dateLabel(new Date(event.time * 1000)) : 'Block ' + event.block}
              {event.investor && ' · ' + shortAddress(event.investor)}</span>
          </div>
          <strong>{event.amount && eth(event.amount) + ' ETH'}</strong>
          <ArrowUpRight />
        </a>
      ))}
    </section>
  );
}

function ProjectAction({ project, status, wallet, refresh }) {
  const [amount, setAmount] = useState('');
  const transaction = useTransaction(wallet);
  const creator = project.creator === wallet.account;
  const active = status === 'Active';
  const claim = status === 'Ready to claim';
  const refund = status === 'Ended' && project.balance > 0n;

  function send(event) {
    event.preventDefault();
    transaction.send((from, contract) => {
      if (active) {
        const value = sepolia.utils.toWei(amount, 'ether');
        return contract.methods.fundProject(project.id).send({ from, value });
      }
      const method = claim ? contract.methods.claimFunds : contract.methods.refund;
      return method(project.id).send({ from });
    }, () => {
      setAmount('');
      refresh();
    });
  }

  let explanation;
  if (status === 'Funded') explanation = 'The creator reached the goal and claimed the funds.';
  else if (active && creator) explanation = 'You created this project. Other wallets can contribute until the deadline.';
  else if (active) explanation = 'Your contribution goes to the smart contract. You can request a refund if the goal is missed.';
  else if (claim) explanation = 'The goal was reached. The creator can now claim the funds.';
  else if (refund) explanation = 'The goal was missed. Backers can request a refund from the wallet they used to contribute.';
  else explanation = 'The funding period ended below the goal. No funds remain in the contract.';

  const canAct = (active && !creator) || (claim && creator) || (refund && !creator);
  return (
    <div className="project-action">
      <p>{explanation}</p>
      {canAct && <form onSubmit={send}>
        {active && <label>Contribution (ETH)
          <input required type="text" inputMode="decimal" value={amount} onChange={event => setAmount(event.target.value)}
            disabled={transaction.pending} placeholder="0.01" pattern="(?!0*(?:\.0*)?$)(?:[0-9]+(?:\.[0-9]{1,18})?|\.[0-9]{1,18})" />
        </label>}
        <button type="submit" className="button primary" disabled={transaction.pending}>
          <Wallet /> {transaction.pending ? 'Confirming…' : active ? 'Fund project' : claim ? 'Claim funds' : 'Request refund'}
        </button>
      </form>}
      <TransactionStatus transaction={transaction} />
    </div>
  );
}

function Detail({ project, now, wallet, refresh }) {
  const [events, setEvents] = useState(project.events);
  useEffect(() => {
    if (project.events.length) return;
    let current = true;
    recentActivity(project.id).then(records => {
      if (current) setEvents(records);
    }).catch(() => { if (current) setEvents([]); });
    return () => { current = false; };
  }, [project]);
  const status = projectStatus(project, now);
  const payout = events.find(event => event.event === 'FundsClaimed');
  const summary = payout ? { ...project, raised: sepolia.utils.toBigInt(payout.amount) } : project;
  return (
    <div className="split">
      <article className="detail-main">
        <div className="detail-image"><Cover project={project} /></div>
        <div className="detail-title">
          <Status status={status} />
          <h1>{project.title || 'Untitled project'}</h1>
          <a className="creator" href={explorer + '/address/' + project.creator} target="_blank" rel="noreferrer">
            <span className="avatar" /> {shortAddress(project.creator)} <ArrowUpRight />
          </a>
        </div>
        <p className="description">{project.description}</p>
      </article>
      <aside className="panel aside">
        <h2>Funding overview</h2>
        <Progress project={summary} />
        <dl>
          <div><dt>Goal</dt><dd>{eth(project.goal)} ETH</dd></div>
          <div><dt>Contract balance</dt><dd>{eth(project.balance)} ETH</dd></div>
          <div><dt><Clock3 /> Deadline</dt><dd>{dateLabel(project.deadline)}</dd></div>
          <div><dt>Network</dt><dd>Sepolia testnet</dd></div>
        </dl>
        <ProjectAction project={project} status={status} wallet={wallet} refresh={refresh} />
      </aside>
      <Activity events={events} />
    </div>
  );
}

export default function ProjectDetail({ id, projects, loading, error, refresh, now, wallet }) {
  const project = projects.find(item => item.id === id);
  return (
    <section className="frame page">
      <a href="#/explore" className="back"><ArrowLeft /> All projects</a>
      {!project && <ProjectState loading={loading} error={error} refresh={refresh} />}
      {project && <Detail project={project} now={now} wallet={wallet} refresh={refresh} />}
      {!project && !loading && !error && <p>Project not found.</p>}
    </section>
  );
}
