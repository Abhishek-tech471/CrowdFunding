import { fireEvent, render, screen } from '@testing-library/react';

test('reads Sepolia projects and blocks writes on the wrong network', async () => {
  global.TextEncoder = require('util').TextEncoder;
  Object.defineProperty(window, 'crypto', { value: require('crypto').webcrypto, configurable: true });
  let chain = '0x1';
  const wallet = {
    request: jest.fn(async ({ method }) => {
      if (method === 'eth_chainId') return chain;
      if (method === 'eth_accounts') return [];
      return ['0x1111111111111111111111111111111111111111'];
    }),
    on: jest.fn(),
    removeListener: jest.fn(),
  };
  window.ethereum = wallet;
  window.scrollTo = jest.fn();
  const App = require('./App').default;
  const { sepolia } = require('./utils/web3');
  const read = jest.spyOn(sepolia.currentProvider, 'request').mockResolvedValue({
    jsonrpc: '2.0',
    id: 1,
    result: sepolia.eth.abi.encodeParameter('uint256', 0),
  });
  const dialog = window.HTMLDialogElement.prototype;
  dialog.showModal = function () { this.open = true; };
  dialog.close = function () { this.open = false; };

  try {
    render(<App />);
    expect(await screen.findByText('No projects found.')).toBeInTheDocument();
    expect(read).toHaveBeenCalledWith(expect.objectContaining({ method: 'eth_call' }));
    expect(wallet.request).not.toHaveBeenCalledWith(expect.objectContaining({ method: 'eth_call' }));

    fireEvent.click(screen.getByRole('button', { name: 'Connect wallet' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Switch your wallet to Sepolia and try again.');
    expect(wallet.request).not.toHaveBeenCalledWith(expect.objectContaining({ method: 'eth_sendTransaction' }));

    // A wallet can switch networks while its popup is open without sending a chainChanged event.
    chain = '0xaa36a7';
    fireEvent.click(screen.getByRole('button', { name: 'Switch to Sepolia' }));
    expect(await screen.findByRole('button', { name: /0x1111…1111/ })).toBeInTheDocument();
    expect(wallet.request).not.toHaveBeenCalledWith(expect.objectContaining({ method: 'wallet_switchEthereumChain' }));
  } finally {
    read.mockRestore();
    delete dialog.showModal;
    delete dialog.close;
    delete window.ethereum;
  }
});
