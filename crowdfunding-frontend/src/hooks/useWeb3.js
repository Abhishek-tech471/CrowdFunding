import { useEffect, useState } from 'react';
import { getSepoliaAccount, SEPOLIA_ID } from '../utils/web3';

function injectedWallets() {
  const injected = window.ethereum;
  if (!injected) return [];
  const providers = injected.providers?.length ? injected.providers : [injected];
  return providers.map(provider => ({
    provider,
    name: provider.isBraveWallet ? 'Brave Wallet' : provider.isMetaMask ? 'MetaMask' : 'Browser wallet',
  }));
}

export const useWeb3 = () => {
  const [wallets, setWallets] = useState(injectedWallets);
  const [selected, setSelected] = useState(null);
  const [session, setSession] = useState({});
  const wallet = wallets.find(item => item.provider === selected) || wallets[0];
  const provider = wallet?.provider;
  const { account = '', chain = null } = session.provider === provider ? session : {};

  useEffect(() => {
    function announce({ detail }) {
      const { info, provider } = detail || {};
      if (!provider?.request || !info?.name) return;
      setWallets(current => {
        const announced = { provider, name: info.name, id: info.uuid };
        if (current.some(item => item.provider === provider)) {
          return current.map(item => item.provider === provider ? announced : item);
        }
        return [...current.filter(item => item.name !== 'Browser wallet'), announced];
      });
    }

    window.addEventListener('eip6963:announceProvider', announce);
    window.dispatchEvent(new Event('eip6963:requestProvider'));
    return () => window.removeEventListener('eip6963:announceProvider', announce);
  }, []);

  useEffect(() => {
    if (!provider) return;
    let active = true;
    let revision = 0;
    async function sync() {
      const request = ++revision;
      const [accounts, network] = await Promise.all([
        provider.request({ method: 'eth_accounts' }).catch(() => []),
        provider.request({ method: 'eth_chainId' }).catch(() => null),
      ]);
      if (active && request === revision) {
        setSession({ provider, account: accounts[0]?.toLowerCase() || '', chain: Number(network) || null });
      }
    }

    sync();
    provider.on('accountsChanged', sync);
    provider.on('chainChanged', sync);
    window.addEventListener('focus', sync);
    return () => {
      active = false;
      provider.removeListener('accountsChanged', sync);
      provider.removeListener('chainChanged', sync);
      window.removeEventListener('focus', sync);
    };
  }, [provider]);

  async function connect(target = provider, switchNetwork = false) {
    if (!target) throw new Error('Connect a browser wallet to continue.');
    setSelected(target);
    if (switchNetwork) {
      const current = Number(await target.request({ method: 'eth_chainId' }));
      if (current !== SEPOLIA_ID) {
        await target.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x' + SEPOLIA_ID.toString(16) }],
        });
      }
    }
    const address = await getSepoliaAccount(target);
    setSession({ provider: target, account: address.toLowerCase(), chain: SEPOLIA_ID });
    return address;
  }

  return { account, chain, wallets, provider, name: wallet?.name, connect };
};
