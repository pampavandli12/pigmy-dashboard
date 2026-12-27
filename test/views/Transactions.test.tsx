import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getRenderStoreState,
  renderRoute,
  resetRenderStores,
} from '../renderTestUtils';
import Transactions from '../../src/views/Transactions';

describe('Transactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRenderStores();
  });

  it('renders transactions for an agent route', () => {
    expect(
      renderRoute(
        <Transactions />,
        '/agents/transactions/77',
        '/agents/transactions/:agentCode',
      ),
    ).toContain('Transactions List');
  });

  it('renders a void action for each transaction row', () => {
    const { agentStore } = getRenderStoreState();
    agentStore.transactions = [
      {
        trasactionId: 1830001,
        accountNumber: 100,
        customerName: 'Asha',
        collectedAmount: 50,
        status: 'C',
        schemeName: 'Daily',
      },
    ];

    const html = renderRoute(
      <Transactions />,
      '/agents/transactions/77',
      '/agents/transactions/:agentCode',
    );

    expect(html).toContain('Void');
  });

  it('shows collected and deposited totals in the footer', () => {
    const { agentStore } = getRenderStoreState();
    const row = (
      trasactionId: number,
      status: string,
      collectedAmount: number,
    ) => ({
      trasactionId,
      accountNumber: 100,
      customerName: 'Asha',
      collectedAmount,
      status,
      schemeName: 'Daily',
    });
    agentStore.transactions = [
      row(1, 'C', 50),
      row(2, 'C', 25),
      row(3, 'Deposited', 100),
      row(4, 'Deposited', 200),
      row(5, 'Pending', 400),
      row(6, 'Failed', 800),
    ] as typeof agentStore.transactions;

    const html = renderRoute(
      <Transactions />,
      '/agents/transactions/77',
      '/agents/transactions/:agentCode',
    );

    expect(html).toContain('Total Collected Amount: 75');
    expect(html).toContain('Total Deposited Amount: 300');
  });
});

