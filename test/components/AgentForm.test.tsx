import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import {
  agent,
  renderRouteNode,
  resetRenderStores,
} from '../renderTestUtils';
import AgentForm from '../../src/components/AgentForm';

describe('AgentForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRenderStores();
  });

  it('renders and submits the update form with its disabled password', async () => {
    const callback = vi.fn();
    const { container, unmount } = renderRouteNode(
      <AgentForm callback={callback} defaultValues={agent} isUpdate />,
    );
    const password = container.querySelector<HTMLInputElement>(
      'input[name="password"]',
    );

    expect(container.innerHTML).toContain('Grace Days');
    expect(
      container.querySelector<HTMLInputElement>('input[name="graceDays"]')?.value,
    ).toBe('5');
    expect(container.innerHTML).toContain('Offline Transaction Limit');
    expect(
      container.querySelector<HTMLInputElement>(
        'input[name="offlineTransactionLimit"]',
      )?.value,
    ).toBe('100');
    expect(password?.value).toBe('654321');
    expect(password?.disabled).toBe(true);
    expect(password?.type).toBe('password');

    expect(container.innerHTML).toContain('Transaction Limit Per User');
    const transactionLimitInput = container.querySelector<HTMLInputElement>(
      'input[name="transactionLimitPerUser"]',
    );
    const transactionLimitCheckbox = container.querySelector<HTMLInputElement>(
      'input[name="transactionLimitPerUserEnabled"]',
    );
    expect(transactionLimitInput?.value).toBe('5');
    expect(transactionLimitInput?.disabled).toBe(false);
    expect(transactionLimitCheckbox?.checked).toBe(true);

    act(() => {
      container
        .querySelector<HTMLButtonElement>('[aria-label="Show agent password"]')
        ?.click();
    });
    expect(password?.type).toBe('text');

    await act(async () => {
      container.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();
    });
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        password: '654321',
        graceDays: 5,
        offlineTransactionLimit: 100,
        transactionLimitPerUser: 5,
      }),
    );
    unmount();
  });

  it('renders create form controls and handles cancel actions', () => {
    const { container, unmount } = renderRouteNode(
      <AgentForm callback={vi.fn()} defaultValues={null} />,
    );

    const buttons = Array.from(container.querySelectorAll('button'));

    act(() => {
      buttons.forEach((button) => {
        button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
    });

    expect(container.innerHTML).toContain('Select Type');
    expect(container.innerHTML).not.toContain('Grace Days');
    expect(container.innerHTML).toContain('Offline Transaction Limit');
    expect(container.innerHTML).toContain('Save');
    const password = container.querySelector<HTMLInputElement>(
      'input[name="password"]',
    );
    expect(password?.value).toMatch(/^\d{6}$/);
    expect(password?.disabled).toBe(true);

    expect(container.innerHTML).toContain('Transaction Limit Per User');
    expect(container.innerHTML).toContain('Set Transaction per Account Limit');
    const transactionLimitInput = container.querySelector<HTMLInputElement>(
      'input[name="transactionLimitPerUser"]',
    );
    const transactionLimitCheckbox = container.querySelector<HTMLInputElement>(
      'input[name="transactionLimitPerUserEnabled"]',
    );
    expect(transactionLimitInput?.value).toBe('0');
    expect(transactionLimitInput?.disabled).toBe(true);
    expect(transactionLimitCheckbox?.checked).toBe(false);
    unmount();
  });

  it('toggles the transaction limit per user checkbox', () => {
    const { container, unmount } = renderRouteNode(
      <AgentForm callback={vi.fn()} defaultValues={null} />,
    );
    const transactionLimitInput = container.querySelector<HTMLInputElement>(
      'input[name="transactionLimitPerUser"]',
    );
    const transactionLimitCheckbox = container.querySelector<HTMLInputElement>(
      'input[name="transactionLimitPerUserEnabled"]',
    );

    expect(transactionLimitInput?.value).toBe('0');
    expect(transactionLimitInput?.disabled).toBe(true);

    act(() => {
      transactionLimitCheckbox?.click();
    });
    expect(transactionLimitCheckbox?.checked).toBe(true);
    expect(transactionLimitInput?.disabled).toBe(false);
    expect(transactionLimitInput?.value).toBe('1');

    act(() => {
      transactionLimitCheckbox?.click();
    });
    expect(transactionLimitCheckbox?.checked).toBe(false);
    expect(transactionLimitInput?.disabled).toBe(true);
    expect(transactionLimitInput?.value).toBe('0');

    unmount();
  });

  it('regenerates a six-digit password', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValue(0.5);
    const { container, unmount } = renderRouteNode(
      <AgentForm callback={vi.fn()} defaultValues={null} />,
    );
    const password = container.querySelector<HTMLInputElement>(
      'input[name="password"]',
    );

    expect(password?.value).toBe('100000');
    act(() => {
      Array.from(container.querySelectorAll('button'))
        .find((button) => button.textContent === 'Generate')
        ?.click();
    });
    expect(password?.value).toBe('550000');

    random.mockRestore();
    unmount();
  });
});
