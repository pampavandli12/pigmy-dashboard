import type { CreateDepositPayload } from '../types/Agent';
import type { CreateDepositInput } from './types';

// Banksoft and peocit build an identical deposit request payload from the form values.
export const buildCreateDepositPayload = ({
  agentCode,
  agentName,
  bankCode,
  formValues,
}: CreateDepositInput): CreateDepositPayload => ({
  name: agentName,
  agentCode,
  bankCode,
  depositingAmount: formValues.depositingAmount,
  voucherId: formValues.voucherId,
});
