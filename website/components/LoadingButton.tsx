'use client'

import { Button, ButtonProps, CircularProgress, SxProps, Theme } from '@mui/material'

interface LoadingButtonProps extends ButtonProps {
  loading?: boolean
}

export default function LoadingButton({ loading, children, disabled, sx, ...props }: LoadingButtonProps) {
  return (
    <Button
      {...props}
      disabled={disabled || loading}
      sx={{
        ...sx,
        position: 'relative',
      } as SxProps<Theme>}
    >
      {loading && (
        <CircularProgress
          size={20}
          sx={{
            position: 'absolute',
            left: '50%',
            marginLeft: '-10px',
            color: props.variant === 'outlined' ? 'inherit' : '#fff',
          }}
        />
      )}
      <span style={{ visibility: loading ? 'hidden' : 'visible' }}>{children}</span>
    </Button>
  )
}
