import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Copy, Menu, Wallet, X } from 'lucide-react';
import Hero from './components/Hero';
import ProjectList from './components/ProjectList';
import ProjectDetail from './components/ProjectDetail';
import CreateProject from './components/CreateProject';
import HowItWorks from './components/HowItWorks';
import { useProjects } from './hooks/useProjects';
import { useWeb3 } from './hooks/useWeb3';
import { networkName, SEPOLIA_ID } from './utils/web3';
import { contractUrl, explorer, shortAddress } from './utils/projects';
import './App.css';

const links = [
  ['/', 'Home'],
  ['/explore', 'Explore'],
  ['/how-it-works', 'How it works'],
];

function Brand() {
  return (
    <a className="brand" href="#/">
      <span className="brand-mark" aria-hidden="true"><i /><i /></span>
      FundChain
    </a>
  );
}

function WalletButton({ account, chain, wallets, provider, name, connect }) {
  const dialog = useRef(null);
  const [error, setError] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrongChain = chain && chain !== SEPOLIA_ID;

  async function requestWallet(target, switchNetwork = false) {
    setConnecting(true);
    setError('');
    try {
      await connect(target, switchNetwork);
      dialog.current.close();
    } catch (err) {
      setError(err.message);
      dialog.current.showModal();
    } finally {
      setConnecting(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(account);
      setCopied(true);
    } catch {
      setError('Select the address to copy it manually.');
    }
  }

  return (
    <>
      <button className="button wallet" onClick={() => {
        setCopied(false);
        setError('');
        if (account || wallets.length > 1) dialog.current.showModal();
        else requestWallet(provider);
      }} disabled={connecting}>
        <Wallet />
        {connecting ? 'Connecting…' : account ? shortAddress(account) : 'Connect wallet'}
        {account && <ChevronDown size={15} />}
      </button>
      <dialog ref={dialog} aria-labelledby="wallet-title">
        <div className="dialog-title">
          <h2 id="wallet-title">{account ? 'Your wallet' : 'Connect wallet'}</h2>
          <button className="icon-button" aria-label="Close" onClick={() => dialog.current.close()}><X /></button>
        </div>
        {name && (account || error) && <p>{name} · {networkName(chain)}</p>}
        {account && <>
          <p className="address">{account}</p>
          <div className="actions">
            <button className="button outline" onClick={copy}><Copy /> {copied ? 'Copied' : 'Copy address'}</button>
            <a href={explorer + '/address/' + account} className="text-link" target="_blank" rel="noreferrer">Etherscan <ArrowUpRight /></a>
          </div>
        </>}
        {error && <p role="alert" className="error">{error}</p>}
        {wrongChain && (account || error) && <button className="button primary" onClick={() => requestWallet(provider, true)} disabled={connecting}>Switch to Sepolia</button>}
        {wallets.length > 1 && <div className="wallet-options">
          {wallets.filter(item => !account || item.provider !== provider).map(item => (
            <button key={item.id || item.name} className="button outline" disabled={connecting}
              onClick={() => requestWallet(item.provider)}>{item.name}</button>
          ))}
        </div>}
        {account && <a href="#/explore?mine" className="text-link" onClick={() => dialog.current.close()}>My projects <ArrowUpRight /></a>}
      </dialog>
    </>
  );
}

function Header({ page, wallet }) {
  const [open, setOpen] = useState(false);
  const wrongChain = wallet.account && wallet.chain && wallet.chain !== SEPOLIA_ID;
  return (
    <header className="site-header" onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}>
      <div className="frame header-row">
        <Brand />
        <nav id="navigation" className={open ? 'open' : ''} aria-label="Main">
          {links.map(([url, label]) => (
            <a key={url} href={'#' + url} aria-current={url === page ? 'page' : undefined}
              onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <span className={'network' + (wrongChain ? ' warning' : '')}>
            <span className="dot" />{wrongChain ? networkName(wallet.chain) : 'Sepolia testnet'}
          </span>
          <WalletButton {...wallet} />
          <button className="icon-button menu-toggle" aria-expanded={open} aria-controls="navigation"
            aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  );
}

function currentRoute() {
  return window.location.hash.slice(1) || '/';
}

function App() {
  const [route, setRoute] = useState(currentRoute);
  const data = useProjects();
  const wallet = useWeb3();
  const [path, query] = route.split('?');
  const detail = path.match(/^\/projects\/(\d+)$/);
  const page = detail ? '/explore' : path;

  useEffect(() => {
    const change = () => setRoute(currentRoute());
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  useEffect(() => {
    document.title = (links.find(([url]) => url === page)?.[1] || 'Start a project') + ' · FundChain';
    window.scrollTo(0, 0);
  }, [page, route]);

  const shared = { ...data, account: wallet.account };
  return (
    <div className="App">
      <Header page={page} wallet={wallet} />
      <main>
        {path === '/' && <><Hero /><ProjectList {...shared} featured /></>}
        {path === '/explore' && <ProjectList key={route} {...shared} mine={query === 'mine'} />}
        {detail && <ProjectDetail wallet={wallet} key={detail[1]} id={Number(detail[1])} {...shared} />}
        {path === '/start' && <CreateProject wallet={wallet} refresh={data.refresh} />}
        {path === '/how-it-works' && <HowItWorks />}
        {!detail && !links.some(([url]) => url === path) && path !== '/start' &&
          <section className="frame page"><h1>Page unavailable</h1><a href="#/" className="text-link">Back home</a></section>}
      </main>
      <footer className="site-footer">
        <div className="frame">
          <Brand />
          <span>Ethereum Sepolia testnet</span>
          <a className="text-link" target="_blank" rel="noreferrer" href={contractUrl}>Smart contract <ArrowUpRight /></a>
        </div>
      </footer>
    </div>
  );
}

export default App;
