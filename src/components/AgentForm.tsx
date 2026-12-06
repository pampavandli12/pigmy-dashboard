import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  IconButton,
  FormControl,
  Select,
  MenuItem,
  FormHelperText,
  Alert,
  FormControlLabel,
  Switch,
  Checkbox,
  InputAdornment,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import Container from '@mui/material/Container';
import { useForm, Controller, useWatch } from 'react-hook-form';
import {
  addAgentSchema,
  updateAgentSchema,
  type AddAgentFormInput,
  type AddAgentFormValues,
  type UpdateAgentFormValues,
} from '../utils/formSchemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';

const generateSixDigitPassword = () =>
  String(Math.floor(100000 + Math.random() * 900000));

type AgentFormProps =
  | {
      isUpdate?: false;
      defaultValues?: Partial<AddAgentFormValues> | null;
      callback: (data: AddAgentFormValues) => void;
    }
  | {
      isUpdate: true;
      defaultValues?: Partial<UpdateAgentFormValues> | null;
      callback: (data: UpdateAgentFormValues) => void;
    };

function AddAgent(props: AgentFormProps) {
  const isUpdate = props.isUpdate === true;
  const { defaultValues = null, callback } = props;
  const [initialPassword] = useState(generateSixDigitPassword);
  const [showPassword, setShowPassword] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<AddAgentFormInput, unknown, AddAgentFormValues>({
    resolver: zodResolver(isUpdate ? updateAgentSchema : addAgentSchema),
    mode: 'onChange', // better UX
    defaultValues: {
      status: 'Active',
      password: initialPassword,
      transactionLimitPerUser: 0,
    },
  });
  const navigate = useNavigate();
  const transactionLimitPerUserValue = useWatch({
    control,
    name: 'transactionLimitPerUser',
  }) as number | undefined;
  const transactionLimitEnabled = (transactionLimitPerUserValue ?? 0) > 0;

  useEffect(() => {
    if (defaultValues) {
      reset({
        ...defaultValues,
        status: defaultValues.status ?? 'Active',
        transactionLimitPerUser: defaultValues.transactionLimitPerUser ?? 0,
      });
    }
  }, [defaultValues, reset]);

  const handleCancel = () => {
    // Handle cancel action
    navigate(-1); // Go back to previous page
  };

  const submitForm = handleSubmit((data) => {
    if (isUpdate) {
      (callback as (values: UpdateAgentFormValues) => void)(
        data as UpdateAgentFormValues,
      );
      return;
    }

    (callback as (values: AddAgentFormValues) => void)(data);
  });

  return (
    <Container
      maxWidth={false}
      sx={{ width: { xs: '100%', md: '70%' }, mx: 'auto', py: 6 }}
    >
      <Box sx={{ width: '100%' }}>
        {/* Back Link */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            mb: 3,
            cursor: 'pointer',
            color: '#666666',
            fontSize: '14px',
            fontWeight: 500,
            '&:hover': {
              color: '#333333',
            },
          }}
        >
          <IconButton
            onClick={() => navigate(-1)}
            size='small'
            sx={{
              p: 0,
              mr: 1,
              color: '#666666',
              '&:hover': { backgroundColor: 'transparent', color: '#333333' },
            }}
            aria-label='back'
          >
            <ArrowBackIcon sx={{ fontSize: '20px' }} /> &nbsp;{' '}
            <Typography sx={{ fontSize: '14px' }}>
              Back to Agent Management
            </Typography>
          </IconButton>
        </Box>

        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant='h4' sx={{ fontWeight: 700, mb: 1 }}>
            {isUpdate ? 'Edit Agent' : 'Add New Agent'}
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '15px' }}>
            {isUpdate
              ? 'Update the details of this agent account.'
              : 'Fill in the details below to create a new agent account.'}
          </Typography>
        </Box>

        {/* Form Card */}
        <Paper
          elevation={1}
          sx={{
            padding: 4,
            borderRadius: '12px',
          }}
        >
          <Box
            component='form'
            onSubmit={submitForm}
            noValidate
            sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}
          >
            {/* Name Field */}
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Name
              </Typography>
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <TextField
                    fullWidth
                    {...field}
                    name='name'
                    placeholder='e.g., John Doe'
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    variant='outlined'
                    size='medium'
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '6px',
                      },
                    }}
                  />
                )}
              />
            </Box>

            {/* Phone Field */}
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Phone
              </Typography>
              <Controller
                name='phone'
                control={control}
                render={({ field }) => (
                  <TextField
                    fullWidth
                    {...field}
                    name='phone'
                    type='number'
                    placeholder='Enter phone number'
                    error={!!errors.phone}
                    helperText={errors.phone?.message}
                    variant='outlined'
                    size='medium'
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '6px',
                      },
                    }}
                  />
                )}
              />
            </Box>

            {/* address Field */}
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Address
              </Typography>
              <Controller
                name='address'
                control={control}
                render={({ field }) => (
                  <TextField
                    fullWidth
                    {...field}
                    name='address'
                    placeholder='Enter Address'
                    error={!!errors.address}
                    helperText={errors.address?.message}
                    variant='outlined'
                    size='medium'
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '6px',
                      },
                    }}
                  />
                )}
              />
            </Box>

            {/* Password Field */}
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Password
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <Controller
                  name='password'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      fullWidth
                      {...field}
                      name='password'
                      type={showPassword ? 'text' : 'password'}
                      disabled
                      error={!!errors.password}
                      helperText={errors.password?.message}
                      variant='outlined'
                      size='medium'
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton
                                aria-label={
                                  showPassword
                                    ? 'Hide agent password'
                                    : 'Show agent password'
                                }
                                onClick={() => setShowPassword((shown) => !shown)}
                                edge='end'
                              >
                                {showPassword ? (
                                  <VisibilityOffIcon />
                                ) : (
                                  <VisibilityIcon />
                                )}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                      sx={{
                        flex: 1,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '6px',
                        },
                      }}
                    />
                  )}
                />
                <Button
                  variant='outlined'
                  onClick={() =>
                    setValue('password', generateSixDigitPassword(), {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  sx={{ alignSelf: errors.password ? 'flex-start' : 'center' }}
                >
                  Generate
                </Button>
              </Box>
            </Box>

            {/* Email Field */}

            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Email
              </Typography>
              <Controller
                name='email'
                control={control}
                render={({ field }) => (
                  <TextField
                    fullWidth
                    {...field}
                    name='email'
                    placeholder='Enter Email'
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    variant='outlined'
                    size='medium'
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '6px',
                      },
                    }}
                  />
                )}
              />
            </Box>

            {/* Agent Code */}
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Agent Code
              </Typography>
              <Controller
                name='agentCode'
                control={control}
                disabled={isUpdate} // Disable agent code input during update
                render={({ field }) => (
                  <TextField
                    fullWidth
                    {...field}
                    name='agentCode'
                    type='number'
                    placeholder='Enter Agent Code'
                    error={!!errors.agentCode}
                    helperText={errors.agentCode?.message}
                    variant='outlined'
                    size='medium'
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '6px',
                      },
                    }}
                  />
                )}
              />
            </Box>
            {/* Agent Type */}
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Agent Type
              </Typography>

              <Controller
                name='type'
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.type}>
                    <Select
                      {...field}
                      value={field.value || ''}
                      displayEmpty
                      readOnly={isUpdate} // Disable type selection during update
                      size='medium'
                      sx={{
                        borderRadius: '6px',
                      }}
                      renderValue={(selected) => {
                        if (!selected) {
                          return (
                            <span style={{ color: '#9e9e9e' }}>
                              Select Type
                            </span>
                          );
                        }
                        return (
                          selected.charAt(0).toUpperCase() + selected.slice(1)
                        );
                      }}
                    >
                      <MenuItem value='' disabled>
                        Select Type
                      </MenuItem>

                      <MenuItem value='agent'>agent</MenuItem>
                      <MenuItem value='employee'>employee</MenuItem>
                    </Select>

                    <FormHelperText>{errors.type?.message}</FormHelperText>
                  </FormControl>
                )}
              />
            </Box>
            {/* Agent Status */}
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Status
              </Typography>
              <Controller
                name='status'
                control={control}
                render={({ field }) => (
                  <FormControl error={!!errors.status}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={(field.value ?? 'Active') === 'Active'}
                          onChange={(_, checked) =>
                            field.onChange(checked ? 'Active' : 'inactive')
                          }
                          onBlur={field.onBlur}
                          inputRef={field.ref}
                        />
                      }
                      label={
                        (field.value ?? 'Active') === 'Active'
                          ? 'Active'
                          : 'inactive'
                      }
                    />
                    <FormHelperText>{errors.status?.message}</FormHelperText>
                    <FormHelperText>
                      Disabling the agent will remove them from the system and
                      prevent them from logging in.
                    </FormHelperText>
                  </FormControl>
                )}
              />
            </Box>
            {/* Limit Amount */}
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Limit Amount
              </Typography>
              <Controller
                name='limitAmount'
                control={control}
                render={({ field }) => (
                  <TextField
                    fullWidth
                    {...field}
                    name='limitAmount'
                    placeholder='Enter Limit Amount'
                    error={!!errors.limitAmount}
                    helperText={errors.limitAmount?.message}
                    variant='outlined'
                    size='medium'
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '6px',
                      },
                    }}
                  />
                )}
              />
            </Box>
            {/* Offline Transaction Limit */}
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Offline Transaction Limit
              </Typography>
              <Controller
                name='offlineTransactionLimit'
                control={control}
                render={({ field }) => (
                  <TextField
                    fullWidth
                    {...field}
                    name='offlineTransactionLimit'
                    placeholder='Enter Offline Transaction Limit'
                    error={!!errors.offlineTransactionLimit}
                    helperText={errors.offlineTransactionLimit?.message}
                    variant='outlined'
                    size='medium'
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '6px',
                      },
                    }}
                  />
                )}
              />
            </Box>
            {/* Transaction Limit Per User */}
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#333333',
                  mb: 1,
                }}
              >
                Transaction Limit Per User
              </Typography>
              <Controller
                name='transactionLimitPerUser'
                control={control}
                render={({ field }) => (
                  <TextField
                    fullWidth
                    {...field}
                    name='transactionLimitPerUser'
                    type='number'
                    disabled={!transactionLimitEnabled}
                    placeholder='Enter Transaction Limit Per User'
                    error={!!errors.transactionLimitPerUser}
                    helperText={errors.transactionLimitPerUser?.message}
                    variant='outlined'
                    size='medium'
                    slotProps={{
                      htmlInput: { min: transactionLimitEnabled ? 1 : 0 },
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '6px',
                      },
                    }}
                  />
                )}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name='transactionLimitPerUserEnabled'
                    checked={transactionLimitEnabled}
                    onChange={(_, checked) =>
                      setValue('transactionLimitPerUser', checked ? 1 : 0, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                  />
                }
                label='Set Transaction per Account Limit'
              />
            </Box>
            {isUpdate && (
              <Box>
                <Typography
                  sx={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#333333',
                    mb: 1,
                  }}
                >
                  Grace Days
                </Typography>
                <Controller
                  name='graceDays'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      fullWidth
                      {...field}
                      name='graceDays'
                      type='number'
                      placeholder='Enter grace days'
                      error={!!errors.graceDays}
                      helperText={errors.graceDays?.message}
                      variant='outlined'
                      size='medium'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '6px',
                        },
                      }}
                    />
                  )}
                />
              </Box>
            )}
            {/* Action Buttons */}
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                justifyContent: 'flex-end',
                mt: 2,
              }}
            >
              <Button
                variant='outlined'
                onClick={handleCancel}
                sx={{
                  color: '#333333',
                  borderColor: '#e0e0e0',
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '14px',
                  px: 3,
                  py: 1,
                  '&:hover': {
                    backgroundColor: '#f5f5f5',
                    borderColor: '#d0d0d0',
                  },
                }}
              >
                Cancel
              </Button>
              <Button
                variant='contained'
                type='submit'
                startIcon={<SaveIcon />}
                disabled={isSubmitting}
                sx={{
                  backgroundColor: '#1976d2',
                  color: '#ffffff',
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '14px',
                  px: 3,
                  py: 1,
                  '&:hover': {
                    backgroundColor: '#1565c0',
                  },
                }}
              >
                Save
              </Button>
              {errors.root && (
                <Alert sx={{ marginBottom: 2 }} severity='warning'>
                  {errors.root.message}
                </Alert>
              )}
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}

export default AddAgent;
