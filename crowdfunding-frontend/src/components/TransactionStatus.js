import { ArrowUpRight } from 'lucide-react';
import { explorer } from '../utils/projects';

export default function TransactionStatus({ transaction }) {
  const { error, message, hash } = transaction;
  if (error) return <p className="error" role="alert">{error}</p>;
  if (!message) return null;
  return (
    <div className="transaction-status" role="status">
      <p>{message}</p>
      {hash && <a className="text-link" href={explorer + '/tx/' + hash} target="_blank" rel="noreferrer">
        View transaction <ArrowUpRight />
      </a>}
    </div>
  );
}
