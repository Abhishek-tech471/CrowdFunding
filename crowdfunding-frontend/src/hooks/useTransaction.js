import { useRef, useState } from 'react';
import { walletContract } from '../utils/contract';

export default function useTransaction(wallet) {
  const [state, setState] = useState({});
  const sending = useRef(false);

  async function send(transaction, onSuccess) {
    if (sending.current) return;
    sending.current = true;
    setState({ pending: true, message: 'Confirm the request in your wallet.' });
    try {
      if (wallet.wallets.length > 1 && !wallet.account) {
        throw new Error('Choose a wallet using Connect wallet, then try again.');
      }
      const account = await wallet.connect();
      const contract = walletContract(wallet.provider);
      const receipt = await transaction(account, contract).on('transactionHash', hash => {
        setState({ pending: true, hash, message: 'Waiting for Sepolia confirmation…' });
      });
      setState({ hash: receipt.transactionHash, message: 'Transaction confirmed.' });
      onSuccess(receipt);
    } catch (err) {
      setState({ error: err.code === 4001 ? 'Request cancelled.' : err.message || 'Transaction failed.' });
    } finally {
      sending.current = false;
    }
  }

  return { ...state, send };
}
