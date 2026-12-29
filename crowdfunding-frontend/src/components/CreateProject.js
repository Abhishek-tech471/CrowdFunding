import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock3, Wallet } from 'lucide-react';
import { sepolia } from '../utils/web3';
import { dateLabel } from '../utils/projects';
import useTransaction from '../hooks/useTransaction';
import TransactionStatus from './TransactionStatus';

export default function CreateProject({ refresh, wallet }) {
  const [form, setForm] = useState({ title: '', description: '', goal: '', days: '7' });
  const [created, setCreated] = useState(null);
  const transaction = useTransaction(wallet);
  const deadline = new Date(Date.now() + Number(form.days) * 86400000);
  const change = event => setForm({ ...form, [event.target.name]: event.target.value });

  function submit(event) {
    event.preventDefault();
    transaction.send((account, contract) => contract.methods.createProject(
      form.title.trim(), form.description.trim(), sepolia.utils.toWei(form.goal, 'ether'), Number(form.days) * 1440
    ).send({ from: account }), receipt => {
      setCreated(receipt.events?.ProjectCreated?.returnValues.projectId?.toString() || 'explore');
      refresh();
    });
  }

  if (created) return (
    <section className="frame page success">
      <span className="success-icon"><Check /></span>
      <h1>Project launched</h1>
      <p>{form.title}</p>
      <TransactionStatus transaction={transaction} />
      <a className="button primary" href={created === 'explore' ? '#/explore' : '#/projects/' + created}>
        View project <ArrowRight />
      </a>
    </section>
  );

  return (
    <section className="frame page">
      <a href="#/explore" className="back"><ArrowLeft /> Explore projects</a>
      <h1>Start a project</h1>
      <div className="split">
        <form className="panel form-panel" onSubmit={submit}>
          <fieldset disabled={transaction.pending}>
            <label>Project title
              <input name="title" placeholder="Give your project a name" value={form.title} onChange={change} required
                pattern=".*\S.*" maxLength="100" />
            </label>
            <label>Project description
              <textarea name="description" placeholder="What are you building and how will you use the funds?"
                value={form.description} onChange={change} required rows="5" maxLength="2000" />
            </label>
            <div className="form-row">
              <label>Funding goal (ETH)
                <input name="goal" type="text" inputMode="decimal" placeholder="0.05" value={form.goal} onChange={change}
                  pattern="(?!0*(?:\.0*)?$)(?:[0-9]+(?:\.[0-9]{1,18})?|\.[0-9]{1,18})" required />
              </label>
              <label>Duration (days)
                <input name="days" type="number" min="1" max="3650" step="1" value={form.days} onChange={change} required />
              </label>
            </div>
            <button className="button primary" type="submit" disabled={!form.title.trim() || !form.description.trim()}>
              <Wallet /> {transaction.pending ? 'Launching…' : 'Launch project'}
            </button>
          </fieldset>
          <TransactionStatus transaction={transaction} />
        </form>
        <aside className="panel aside">
          <h2>Campaign summary</h2>
          <dl>
            <div><dt>Network</dt><dd>Sepolia testnet</dd></div>
            <div><dt>Goal</dt><dd>{form.goal || '0'} ETH</dd></div>
            <div><dt>Estimated deadline</dt><dd>{form.days && Number(form.days) > 0 ? dateLabel(deadline) : '—'}</dd></div>
          </dl>
          <div className="info-line"><Clock3 /><p>The funding period starts when Sepolia confirms your transaction. You can claim funds after the deadline if you reach your goal.</p></div>
          <div className="info-line"><Wallet /><p>Use a wallet with Sepolia ETH for gas. Your title and description will be public on-chain.</p></div>
        </aside>
      </div>
    </section>
  );
}
