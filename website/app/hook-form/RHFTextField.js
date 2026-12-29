import PropTypes from 'prop-types';
// form
import { useFormContext, Controller } from 'react-hook-form';
// @mui
import { TextField } from '@mui/material';

// ----------------------------------------------------------------------

RHFTextField.propTypes = {
  name: PropTypes.string.isRequired,
  helperText: PropTypes.node,
  rules: PropTypes.object,
  onChange: PropTypes.func, // Optional - Controller handles it if not provided
};

export default function RHFTextField({ name, helperText, rules, onChange, ...other }) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          fullWidth
          size='small'
          value={typeof field.value === 'number' && field.value === 0 ? '' : field.value}
          error={!!error}
          helperText={error ? error?.message : helperText}
          onChange={(e) => {
            if (onChange) {
              // Custom onChange handles the form update (e.g., using setValue)
              onChange(e)
            } else {
              // Default: use field's onChange
              field.onChange(e)
            }
          }}
          {...other}
        />
      )}
    />
  );
}
