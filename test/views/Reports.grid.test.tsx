// Renders Reports with the real MUI DataGrid. Do not import renderTestUtils
// here: it mocks the grid, which hides pagination and row id bugs.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import Reports from '../../src/views/Reports';
import type { ReportResponse } from '../../src/types/Report';

const stores = vi.hoisted(() => ({
  auth: {
    subBranches: [],
    schemes: [],
    bankCode: 'BANK1',
    bankName: 'Test Bank',
    city: 'Chennai',
  },
  report: {
    agents: [],
    agentLoadingStatus: 'Success',
    reportLoadingStatus: 'Success',
    reportData: [] as unknown[],
    fetchAgents: () => {},
    fetchReportData: () => Promise.resolve(),
  },
}));

vi.mock('../../src/store/AuthStore', () => ({
  useAuthStore: (selector: (state: typeof stores.auth) => unknown) =>
    selector(stores.auth),
}));
vi.mock('../../src/store/ReportStore', () => ({
  useReportStore: (selector: (state: typeof stores.report) => unknown) =>
    selector(stores.report),
}));

const ROW_COUNT = 170;

const buildRows = (count: number): ReportResponse[] =>
  Array.from({ length: count }, (_, index) => ({
    accountNumber: index + 1,
    customerName: `Customer ${index + 1}`,
    collectedAmount: 100,
    schemeName: 'Pigmy Deposit',
    status: 'Deposited',
    agentName: 'Agent One',
    collectedDate: '2026-04-27',
  }));

describe('Reports with the real DataGrid', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const rows = buildRows(ROW_COUNT);
    // The server can return two identical records; both must be shown.
    rows[1] = { ...rows[0] };
    stores.report.reportData = rows;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const renderReports = async () => {
    await act(async () => {
      root.render(<Reports />);
    });
  };

  const displayedRows = () =>
    container.querySelector('.MuiTablePagination-displayedRows')?.textContent;

  const customerNames = () =>
    Array.from(
      container.querySelectorAll('.MuiDataGrid-row [data-field="customerName"]'),
    ).map((cell) => cell.textContent);

  it('pages through a large report without crashing', async () => {
    await renderReports();

    expect(displayedRows()).toBe('1–25 of 170');
    expect(container.textContent).toContain('Total Collected Amount: 17,000');

    await act(async () => {
      container
        .querySelector<HTMLButtonElement>('[aria-label="Go to next page"]')
        ?.click();
    });

    expect(displayedRows()).toBe('26–50 of 170');
    expect(customerNames()[0]).toBe('Customer 26');
  });

  it('shows identical records as separate rows with unique keys', async () => {
    const consoleError = vi.spyOn(console, 'error');

    await renderReports();

    expect(customerNames().slice(0, 3)).toEqual([
      'Customer 1',
      'Customer 1',
      'Customer 3',
    ]);
    expect(consoleError.mock.calls.flat().join(' ')).not.toContain('same key');
  });
});
