import { ArrowUpRight, Plus } from 'lucide-react';

export default function Hero() {
  return (
    <section className="hero frame">
      <div className="hero-copy">
        <h1>Fund ideas.<br />Build <em>together.</em></h1>
        <p>Launch a project or back a creator with Sepolia ETH. Smart contracts handle payouts and refunds.</p>
        <div className="actions">
          <a className="button primary" href="#/explore">Explore projects <ArrowUpRight /></a>
          <a className="button outline" href="#/start"><Plus /> Start a project</a>
        </div>
      </div>
      <div className="hero-art">
        <img src={process.env.PUBLIC_URL + '/launch.webp'} alt="" width="1536" height="1024" fetchPriority="high" />
      </div>
    </section>
  );
}
