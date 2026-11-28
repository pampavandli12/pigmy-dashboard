import { create } from 'zustand';
import {
  fetchUserAccounts,
  updateUserAccounts,
  updateUserPhoneNumber,
} from '../services/account';
import { useAlertStore } from './AlertStore';
import { Severity, Status } from '../types/sharedEnums';
import type {
  AccountFetchResponse,
  AccountUpdatePayload,
  ParsedPhoneNumberRow,
} from '../types/Accounts';
import { mapAccountsToAgents } from '../utils/helpers';
import { useAgentStore } from './AgentStore';
import { useAuthStore } from './AuthStore';
import { getBankTypeHandler } from '../bankTypes';
import { FileParseError } from '../bankTypes/parseUtils';

interface AccountState {
  uploadUserAccountStatus: Status;
  uploadUserAccount: (fileContent: string) => Promise<void>;
  userAccounts: AccountFetchResponse;
  userAccountsLoadingStatus: Status;
  userPhoneNumberUpdateStatus: Status;
}
type Action = {
  uploadUserAccount: (fileContent: string) => Promise<void>;
  fetchUserAccounts: () => Promise<void>;
  updateUserAccounts: (accounts: ParsedPhoneNumberRow[]) => Promise<void>;
  updateUserPhoneNumber: (
    updateMobileNumber: string,
    userId: number,
  ) => Promise<void>;
};
export const useAccountStore = create<AccountState & Action>((set) => ({
  uploadUserAccountStatus: Status.Idle,
  userAccounts: [],
  userAccountsLoadingStatus: Status.Idle,
  userPhoneNumberUpdateStatus: Status.Idle,
  fetchUserAccounts: async () => {
    const fetchAgents = useAgentStore.getState().fetchAgents;

    set({ userAccountsLoadingStatus: Status.Loading });

    try {
      // Agent names are needed to map accounts. Ensure they are loaded and awaited
      // (covers idle, error, and an in-flight fetch from another screen).
      if (useAgentStore.getState().agents.length === 0) {
        await fetchAgents();
      }
      const bankCode = useAuthStore.getState().bankCode ?? '';
      const accounts = await fetchUserAccounts(bankCode);
      const agents = useAgentStore.getState().agents;
      set({
        userAccounts: mapAccountsToAgents(accounts, agents),
        userAccountsLoadingStatus: Status.Success,
      });
      const alertStore = useAlertStore.getState();
      alertStore.showAlert(
        true,
        'User accounts fetched successfully.',
        Severity.Success,
      );
    } catch (error) {
      console.error('Failed to fetch user accounts:', error);
      set({ userAccountsLoadingStatus: Status.Error });
      const alertStore = useAlertStore.getState();
      alertStore.showAlert(
        true,
        'Failed to fetch user accounts. Please try again.',
        Severity.Error,
      );
    }
  },
  uploadUserAccount: async (fileContent: string) => {
    const alertStore = useAlertStore.getState();
    const { bankCode, bankType } = useAuthStore.getState();
    set({ uploadUserAccountStatus: Status.Loading });

    try {
      await getBankTypeHandler(bankType).uploadAccounts({
        fileContent,
        bankCode: bankCode || '',
      });
      // Refresh via the store action so the mapped `userAccounts` state updates.
      await useAccountStore.getState().fetchUserAccounts();
      set({ uploadUserAccountStatus: Status.Success });
      alertStore.showAlert(
        true,
        'Customers are added successfully...',
        Severity.Success,
      );
    } catch (error) {
      console.error('Failed to upload accounts:', error);
      set({ uploadUserAccountStatus: Status.Error });
      alertStore.showAlert(
        true,
        error instanceof FileParseError
          ? error.message
          : 'Failed to upload accounts. Please try again.',
        Severity.Error,
      );
    }
  },
  updateUserAccounts: async (accountData: ParsedPhoneNumberRow[]) => {
    const alertStore = useAlertStore.getState();
    const authStore = useAuthStore.getState();
    set({ userPhoneNumberUpdateStatus: Status.Loading });
    try {
      const payload: AccountUpdatePayload = {
        bankCode: authStore.bankCode || '',
        userDetailsList: accountData,
      };
      await updateUserAccounts(payload);
      // Refresh via the store action so the mapped `userAccounts` state updates.
      await useAccountStore.getState().fetchUserAccounts();
      set({ userPhoneNumberUpdateStatus: Status.Success });
      alertStore.showAlert(
        true,
        'Accounts updated successfully.',
        Severity.Success,
      );
    } catch (error) {
      console.error('Failed to update accounts:', error);
      alertStore.showAlert(
        true,
        'Failed to update accounts. Please try again.',
        Severity.Error,
      );
      set({ userPhoneNumberUpdateStatus: Status.Error });
    }
  },
  updateUserPhoneNumber: async (updateMobileNumber: string, userId: number) => {
    const alertStore = useAlertStore.getState();
    set({ userPhoneNumberUpdateStatus: Status.Loading });
    try {
      await updateUserPhoneNumber(updateMobileNumber, userId);
      // Refresh via the store action so the mapped `userAccounts` state updates.
      await useAccountStore.getState().fetchUserAccounts();
      set({ userPhoneNumberUpdateStatus: Status.Success });
      alertStore.showAlert(
        true,
        'Phone number updated successfully.',
        Severity.Success,
      );
    } catch (error) {
      console.error('Failed to update phone number:', error);
      alertStore.showAlert(
        true,
        'Failed to update phone number. Please try again.',
        Severity.Error,
      );
      set({ userPhoneNumberUpdateStatus: Status.Error });
    }
  },
}));
