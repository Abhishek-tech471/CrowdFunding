import history from './history.json';
import { readContract } from './contract';
import { sepolia } from './web3';

export const explorer = 'https://sepolia.etherscan.io';
export const contractUrl = explorer + '/address/' + readContract.options.address;

export function shortAddress(address) {
  return address.slice(0, 6) + '…' + address.slice(-4);
}

export function eth(wei) {
  return sepolia.utils.fromWei(wei, 'ether');
}

export function dateLabel(date) {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function projectStatus(project, now) {
  if (project.claimed) return 'Funded';
  if (project.deadline > now) return 'Active';
  return project.balance >= project.goal ? 'Ready to claim' : 'Ended';
}

export async function loadProjects() {
  const count = Number(await readContract.methods.projectCount().call());
  const projects = [];
  // Limit concurrent requests as the directory grows.
  for (let start = 1; start <= count; start += 6) {
    const ids = Array.from({ length: Math.min(6, count - start + 1) }, (_, i) => start + i);
    const batch = await Promise.all(ids.map(id => readContract.methods.projects(id).call()));
    batch.forEach((record, index) => {
      const id = ids[index];
      const events = history.filter(event => event.id === id);
      const payout = events.find(event => event.event === 'FundsClaimed');
      projects.push({
        id,
        title: record.title,
        description: record.description,
        creator: record.creator.toLowerCase(),
        deadline: new Date(Number(record.deadline) * 1000),
        goal: record.goalAmount,
        balance: record.amountRaised,
        claimed: record.fundsClaimed,
        // The contract clears the balance after a payout. Use the actual payout event.
        raised: record.fundsClaimed ? (payout ? sepolia.utils.toBigInt(payout.amount) : null) : record.amountRaised,
        events,
      });
    });
  }
  return projects.reverse();
}

export async function recentActivity(id) {
  const block = Number(await sepolia.eth.getBlockNumber());
  const logs = await readContract.getPastEvents('allEvents', {
    fromBlock: Math.max(0, block - 49000),
    toBlock: block,
    topics: [null, sepolia.eth.abi.encodeParameter('uint256', id)],
  });
  return logs.map(log => ({
    event: log.event,
    tx: log.transactionHash,
    amount: log.returnValues.amount?.toString(),
    investor: log.returnValues.investor,
    block: Number(log.blockNumber),
  }));
}
