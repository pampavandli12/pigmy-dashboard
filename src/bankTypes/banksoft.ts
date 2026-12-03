import { createBanksoftDeposit, exportDepositById } from '../services/agents';
import type { CreateDepositResponse } from '../types/Agent';
import { uploadBanksoftAccounts } from '../services/account';
import type { UploadUserAccountPayload } from '../types/Accounts';
import { generateDepositDatFile } from '../utils/helpers';
import { buildCreateDepositPayload } from './depositPayload';
import {
  requireNumber,
  splitAccountsFile,
  toDashDate,
  toNumber,
  trimColumn,
} from './parseUtils';
import type { BankTypeHandler, UploadAccountsInput } from './types';

const buildUploadAccountsPayload = ({
  fileContent,
  bankCode,
}: UploadAccountsInput): UploadUserAccountPayload => {
  const { header, rows } = splitAccountsFile(fileContent);
  const headerColumns = header.split(',');
  // Header carries the agent context and a single deposit date shared by all customers.
  const agentCode = requireNumber(headerColumns[1], 'agent code');
  const lastDepositDate = toDashDate(headerColumns[5]);

  const userList: UploadUserAccountPayload['users'] = [];
  rows.forEach((element) => {
    const [schemeId, accountNumber, , customerName, currentBalance] =
      element.split(',');
    if (!trimColumn(accountNumber) || !trimColumn(customerName)) return; // skip invalid lines
    userList.push({
      schemeId: trimColumn(schemeId),
      accountNumber: trimColumn(accountNumber),
      customerName: trimColumn(customerName),
      currentBalance: toNumber(currentBalance),
      lastDepositDate,
    });
  });
  return {
    agentCode,
    bankCode,
    users: userList,
  };
};

export const banksoftHandler: BankTypeHandler = {
  uploadAccounts: (input) =>
    uploadBanksoftAccounts(buildUploadAccountsPayload(input)),
  createDeposit: async (input) => {
    const response = await createBanksoftDeposit(
      buildCreateDepositPayload(input),
    );
    generateDepositDatFile(response);
  },
  exportDeposit: async ({
    depositId,
    agentCode,
    date,
    depositedAmount,
    bankCode,
  }) => {
    const response = await exportDepositById<CreateDepositResponse>(
      depositId,
      agentCode,
      date,
      depositedAmount,
      bankCode,
    );
    generateDepositDatFile(response);
  },
};
