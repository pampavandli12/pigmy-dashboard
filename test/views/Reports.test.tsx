import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import {
  getRenderStoreState,
  renderRoute,
  renderRouteNode,
  resetRenderStores,
} from '../renderTestUtils';
import Reports from '../../src/views/Reports';

const loginSchemes = [
  { schemeID: '011D', schemeName: 'Pigmy Deposit' },
  { schemeID: '012D', schemeName: 'Daily Deposit' },
];

const openSchemeSelect = (container: HTMLElement) => {
  const select = container.querySelector('#report-scheme-select');
  act(() => {
    select?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
  });
  return Array.from(document.body.querySelectorAll('[role="option"]'));
};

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

  it('lists the scheme types from the login response in the scheme select', () => {
    getRenderStoreState().auth.schemes = loginSchemes;
    const { container, unmount } = renderRouteNode(<Reports />);

    const options = openSchemeSelect(container).map((o) => o.textContent);

    expect(options).toEqual([
      'All Scheme Types',
      'Pigmy Deposit',
      'Daily Deposit',
    ]);
    unmount();
  });

  it('sends the selected scheme name as schemeType when applying the filter', async () => {
    getRenderStoreState().auth.schemes = loginSchemes;
    const { container, unmount } = renderRouteNode(<Reports />);
    const { reportStore } = getRenderStoreState();

    const pigmy = openSchemeSelect(container).find(
      (o) => o.textContent === 'Pigmy Deposit',
    );
    act(() => {
      pigmy?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    const applyButton = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Apply Filter',
    );
    await act(async () => {
      applyButton?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(reportStore.fetchReportData).toHaveBeenLastCalledWith(
      expect.objectContaining({ schemeType: 'Pigmy Deposit' }),
    );
    unmount();
  });

  it('shows only the all option when schemes is not an array', () => {
    // @ts-expect-error simulating persisted state from before schemes existed
    getRenderStoreState().auth.schemes = undefined;
    const { container, unmount } = renderRouteNode(<Reports />);

    const options = openSchemeSelect(container).map((o) => o.textContent);

    expect(options).toEqual(['All Scheme Types']);
    unmount();
  });
});
