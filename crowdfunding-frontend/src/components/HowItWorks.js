import { ArrowRight, ArrowUpRight, Clock3, HandCoins, Rocket } from 'lucide-react';
import { contractUrl } from '../utils/projects';

const steps = [
  { icon: Rocket, title: 'Launch a project', body: 'Set a goal in ETH and a funding period in days. Once you sign the transaction, the contract records your project and starts the countdown.' },
  { icon: HandCoins, title: 'Back a creator', body: 'Choose an active project and contribute Sepolia ETH. The contract holds contributions until the deadline. Creators can’t fund their own campaigns.' },
  { icon: Clock3, title: 'Settle after the deadline', body: 'If the goal is reached, the creator can claim the funds. Otherwise, each backer can request a refund from the wallet they used to contribute.' },
];

const questions = [
  ['Do I need a wallet?', 'Anyone can browse. To create a campaign, contribute, claim funds or request a refund, connect a browser wallet such as MetaMask and select Sepolia.'],
  ['What does a transaction cost?', 'FundChain uses Sepolia test ETH. The contract charges no platform fee. Your wallet displays the network gas cost before you sign.'],
  ['Why is the balance zero on a funded project?', 'The contract clears the project balance when the creator claims the funds. The payout event records the amount paid. You can open that transaction from the project page.'],
  ['Where can I verify a contribution?', 'Open the project and select an event under On-chain activity. The transaction on Sepolia Etherscan shows the sender, value and confirmation status.'],
];

export default function HowItWorks() {
  return (
    <section className="frame page guide">
      <h1>How it works</h1>
      <p className="intro">FundChain runs on Ethereum’s Sepolia testnet. A Solidity smart contract manages the funds for every project.</p>
      <div className="steps">
        {steps.map(({ icon: Icon, title, body }) => (
          <article key={title}>
            <Icon />
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <section className="example">
        <div>
          <h2>Follow a real payout</h2>
          <p>See how three contributions funded the JS operating system project, then open the creator’s claim on Etherscan.</p>
        </div>
        <a className="button primary" href="#/projects/7">View project <ArrowRight /></a>
      </section>
      <div className="faq">
        <h2>Common questions</h2>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
          <a href={contractUrl} target="_blank" rel="noreferrer" className="text-link">View the smart contract <ArrowUpRight /></a>
        </div>
      </div>
    </section>
  );
}
