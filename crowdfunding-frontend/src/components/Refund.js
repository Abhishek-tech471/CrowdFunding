import React, { useState } from 'react';
import contract from '../utils/contract';
import { getSepoliaAccount } from '../utils/web3';

const Refund = ({ projectId }) => {
  const [message, setMessage] = useState('');

  const handleRefund = async () => {
    try {
      const account = await getSepoliaAccount();

      // Call the refund function in the smart contract
      await contract.methods.refund(projectId).send({
        from: account,
      });

      setMessage('Refund successful!');
    } catch (err) {
      console.error(err);
      setMessage(err.message || 'Transaction failed. Please try again.');
    }
  };

  return (
    <div>
      <button onClick={handleRefund} className="btn btn-warning mt-3">
        Request Refund
      </button>
      {message && <p className="mt-3">{message}</p>}
    </div>
  );
};

export default Refund;