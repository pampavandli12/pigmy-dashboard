import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  Box,
  Button,
  MenuItem,
  Typography,
  Paper,
  Select,
  FormControl,
  InputLabel,
  Checkbox,
  ListItemText,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import { DataGrid } from '@mui/x-data-grid';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { styled } from '@mui/material/styles';
import type { AccountFetchResponse } from '../types/Accounts';
import { Severity, Status } from '../types/sharedEnums';
import { useAccountStore } from '../store/AccountStore';
import { useAgentStore } from '../store/AgentStore';
import NoRowsOverlay from '../components/NoRowsOverlay';
import { parseCSVFile } from '../utils/helpers';
import { useAlertStore } from '../store/AlertStore';

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

type AccountRow = AccountFetchResponse[number];

const PHONE_NUMBER_ERROR_MESSAGE = 'Phone number must be 10 digits.';

const normalizePhoneNumber = (value: unknown) => String(value ?? '').trim();

const isValidPhoneNumber = (value: unknown) =>
  /^\d{10}$/.test(normalizePhoneNumber(value));

const NoAccountsOverlay = () => (
  <NoRowsOverlay message='No accounts found. Please upload accounts to view them here.' />
);
const NoResultsOverlay = () => (
  <NoRowsOverlay message='No accounts match the selected filters.' />
);
const gridSlots = {
  noRowsOverlay: NoAccountsOverlay,
  noResultsOverlay: NoResultsOverlay,
};

function AccountsView() {
  const [agentFilter, setAgentFilter] = useState<string[]>([]);
  const uploadUserAccountLoading = useAccountStore(
    (state) => state.uploadUserAccountStatus,
  );
  const uploadUserAccount = useAccountStore((state) => state.uploadUserAccount);
  const fetchUserAccounts = useAccountStore((state) => state.fetchUserAccounts);
  const userAccountsLoadingStatus = useAccountStore(
    (state) => state.userAccountsLoadingStatus,
  );
  const userAccounts = useAccountStore((state) => state.userAccounts);
  const updateUserAccounts = useAccountStore(
    (state) => state.updateUserAccounts,
  );
  const userPhoneNumberUpdateStatus = useAccountStore(
    (state) => state.userPhoneNumberUpdateStatus,
  );
  const showAlert = useAlertStore((state) => state.showAlert);
  const updateUserPhoneNumber = useAccountStore(
    (state) => state.updateUserPhoneNumber,
  );

  const agents = useAgentStore((state) => state.agents);
  useEffect(() => {
    fetchUserAccounts();
  }, [fetchUserAccounts]);

  const handleAgentChange = (event: SelectChangeEvent<string[]>) => {
    const value = event.target.value;
    setAgentFilter(
      typeof value === 'string' ? value.split(',') : (value as string[]),
    );
  };

  const isUserAccountsLoading = userAccountsLoadingStatus === Status.Loading;
  const isUploading = uploadUserAccountLoading === Status.Loading;
  const isUpdatingPhoneNumbers = userPhoneNumberUpdateStatus === Status.Loading;

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset the input so re-selecting the same file fires onChange again.
    e.target.value = '';
    if (!file || !(file instanceof Blob)) return;

    const reader = new FileReader();
    reader.onerror = () => {
      showAlert(true, 'Unable to read the selected file.', Severity.Error);
    };
    reader.onload = async (event) => {
      const content = event.target?.result;
      if (typeof content !== 'string' || !content) return;
      await uploadUserAccount(content);
    };
    reader.readAsText(file);
  };
  const handlePhoneNumberUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    try {
      const parsedData = await parseCSVFile(file);
      await updateUserAccounts(parsedData);
    } finally {
      e.target.value = '';
    }
  };

  const filteredAccounts = useMemo(() => {
    return userAccounts.filter((account) =>
      agentFilter.length > 0 ? agentFilter.includes(account.agentName) : true,
    );
  }, [agentFilter, userAccounts]);
  const handlePhoneNumberUpdate = async (
    updatedRow: AccountRow,
    originalRow: AccountRow,
  ) => {
    const mobileNumber = normalizePhoneNumber(updatedRow.mobilenumber);

    if (!isValidPhoneNumber(mobileNumber)) {
      showAlert(true, PHONE_NUMBER_ERROR_MESSAGE, Severity.Error);
      throw new Error(PHONE_NUMBER_ERROR_MESSAGE);
    }

    if (mobileNumber === normalizePhoneNumber(originalRow.mobilenumber)) {
      return originalRow;
    }

    await updateUserPhoneNumber(mobileNumber, updatedRow.userId);

    return { ...updatedRow, mobilenumber: mobileNumber };
  };

  const columns = useMemo<GridColDef<AccountRow>[]>(
    () => [
      {
        field: 'customerName',
        headerName: 'Customer Name',
        flex: 1,
        minWidth: 180,
      },
      { field: 'accountNumber', headerName: 'Account Number', width: 160, valueFormatter: (value) => (Number.isNaN(Number(value)) ? value : Number(value)), },
      {
        field: 'currentBalance',
        headerName: 'Current Balance',
        width: 150,
      },
      {
        field: 'mobilenumber',
        headerName: 'Phone Number',
        width: 160,
        editable: true,
        renderCell: (params) => params.value || 'N/A',
        preProcessEditCellProps: (params) => ({
          ...params.props,
          error: !isValidPhoneNumber(params.props.value),
        }),
      },
      { field: 'lastDepositDate', headerName: 'Deposit Date', width: 140 },
      { field: 'agentName', headerName: 'Agent Name', flex: 1, minWidth: 140 },
    ],
    [],
  );
  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          mb: 1,
        }}
      >
        <Box>
          <Typography variant='h4' sx={{ fontWeight: 800, mb: 0.5, mt: 1 }}>
            Customer Accounts
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 2 }}>
            View, search, and manage all customer accounts.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {/* update phone number */}
          <Button
            component='label'
            role={undefined}
            variant='contained'
            tabIndex={-1}
            loading={isUpdatingPhoneNumbers}
            startIcon={<CloudUploadIcon />}
          >
            Upload phone numbers
            <VisuallyHiddenInput
              type='file'
              accept='.xlsx'
              onChange={handlePhoneNumberUpload}
            />
          </Button>
          {/* // update phone number */}
          <Button
            component='label'
            role={undefined}
            variant='contained'
            tabIndex={-1}
            loading={isUploading}
            startIcon={<CloudUploadIcon />}
          >
            Upload users
            <VisuallyHiddenInput type='file' onChange={handleFileUpload} />
          </Button>
        </Box>
      </Box>

      <Paper
        elevation={1}
        sx={{ p: 3, borderRadius: 2, mb: 3, backgroundColor: 'background.paper' }}
      >
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <Box
            sx={{ display: 'flex', gap: 1, ml: 'auto', alignItems: 'center' }}
          >
            <FormControl size='small' sx={{ minWidth: 240 }}>
              <InputLabel id='agent-filter-label'>Agent</InputLabel>
              <Select
                labelId='agent-filter-label'
                multiple
                value={agentFilter}
                onChange={handleAgentChange}
                renderValue={(selected) => (selected as string[]).join(', ')}
                label='Agent'
                sx={{ textTransform: 'none' }}
              >
                {agents.map((a) => (
                  <MenuItem key={a.id} value={a.name}>
                    <Checkbox checked={agentFilter.indexOf(a.name) > -1} />
                    <ListItemText primary={a.name} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>

        <Box
          sx={{
            width: '100%',
            mt: 2,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box sx={{ flex: 1 }}>
            <DataGrid
              rows={filteredAccounts}
              columns={columns}
              disableRowSelectionOnClick
              loading={isUserAccountsLoading}
              showToolbar
              paginationMode='client'
              processRowUpdate={handlePhoneNumberUpdate}
              onProcessRowUpdateError={() => undefined}
              slots={gridSlots}
              pageSizeOptions={[5, 10, 25]}
              initialState={{
                pagination: { paginationModel: { pageSize: 10, page: 0 } },
              }}
              getRowId={(row) => row.accountNumber}
              sx={{
                border: 'none',
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: '#f6f7f8',
                  color: '#6b7280',
                  fontWeight: 700,
                  borderTopLeftRadius: 8,
                  borderTopRightRadius: 8,
                },
                '& .MuiDataGrid-columnSeparator': { display: 'none' },
                '& .MuiDataGrid-row': { borderBottom: '1px solid #f1f3f5' },
                '& .MuiDataGrid-cell': { py: 1.5 },
              }}
            />
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}

export default AccountsView;
