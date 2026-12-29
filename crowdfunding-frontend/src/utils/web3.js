import Web3 from 'web3';

export const sepolia = new Web3('https://ethereum-sepolia-rpc.publicnode.com');
export const SEPOLIA_ID = 11155111;

export function networkName(chain) {
  if (chain === SEPOLIA_ID) return 'Sepolia';
  if (chain === 1) return 'Ethereum Mainnet';
  return chain ? 'Chain ' + chain : 'Network unavailable';
}

export async function getSepoliaAccount(provider = window.ethereum) {
  if (!provider) throw new Error('Connect a browser wallet to continue.');

  const [account] = await provider.request({ method: 'eth_requestAccounts' });
  if (!account) throw new Error('Connect a wallet account to continue.');

  const chain = Number(await provider.request({ method: 'eth_chainId' }));
  if (chain !== SEPOLIA_ID) {
    throw new Error(networkName(chain) + ' · Switch your wallet to Sepolia and try again.');
  }
  return account;
}

export default window.ethereum ? new Web3(window.ethereum) : sepolia;
