import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getRenderStoreState,
  renderRoute,
  resetRenderStores,
} from '../renderTestUtils';
import Reports from '../../src/views/Reports';

describe('Reports', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRenderStores();
  });

  it('renders reports', () => {
    expect(renderRoute(<Reports />)).toContain('Reports');
  });

  it('fetches agents and initial report data for the current branch', () => {
    renderRoute(<Reports />);

    const { reportStore } = getRenderStoreState();
    expect(reportStore.fetchAgents).toHaveBeenCalledWith('BANK1');
    expect(reportStore.fetchReportData).toHaveBeenCalledWith(
      expect.objectContaining({
        bankCode: 'BANK1',
        agent: 'ALL',
        schemeType: 'ALL',
        collectionStatus: 'ALL',
      }),
    );
  });

  it('renders successfully when sub-branches are present', () => {
    const { auth } = getRenderStoreState();
    auth.subBranches = [
      { bankCode: 'BANK2', bankName: 'Branch Two', city: 'Madurai' },
    ];

    const html = renderRoute(<Reports />);

    expect(html).toContain('Test Bank');
    expect(html).toContain('Chennai');
    expect(html).toContain('Apply Filter');
  });

  it('renders successfully when sub-branches is not an array', () => {
    const { auth } = getRenderStoreState();
    // @ts-expect-error simulating a backend response that omits this field
    auth.subBranches = undefined;

    const html = renderRoute(<Reports />);

    expect(html).toContain('Reports');
    expect(html).toContain('Apply Filter');
  });

  it('shows the total collected amount across all report rows in the grid footer', () => {
    const { reportStore } = getRenderStoreState();
    reportStore.reportData = [
      {
        accountNumber: 100,
        customerName: 'Asha',
        collectedAmount: 1000,
        schemeName: 'Daily',
        status: 'C',
        agentName: 'Agent One',
        collectedDate: '2026-04-27',
      },
      {
        accountNumber: 101,
        customerName: 'Bala',
        collectedAmount: 2345,
        schemeName: 'Daily',
        status: 'C',
        agentName: 'Agent One',
        collectedDate: '2026-04-28',
      },
    ];

    const html = renderRoute(<Reports />);

    expect(html).toContain('Total Collected Amount: 3,345');
  });

  it('shows a zero total collected amount when there is no report data', () => {
    const html = renderRoute(<Reports />);

    expect(html).toContain('Total Collected Amount: 0');
  });
});
