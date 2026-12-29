'use client'

import React from 'react'
import { Box, Typography, IconButton } from '@mui/material'
import { Icon } from '@iconify/react'

export interface BidListTableColumn {
  key: string
  label: string
  minWidth?: number
  align?: 'left' | 'center' | 'right'
  flex?: number
}

export interface BidListTableEntry {
  id: string
  [key: string]: any // Allow any additional fields
}

interface BidListTableProps {
  columns: BidListTableColumn[]
  entries: BidListTableEntry[]
  onDelete?: (id: string) => void
  primaryColor?: string
  emptyMessage?: string
  stretch?: boolean
  renderCell?: (entry: BidListTableEntry, column: BidListTableColumn) => React.ReactNode
}

export default function BidListTable({
  columns,
  entries,
  onDelete,
  primaryColor = '#5B1A8D',
  emptyMessage = 'No data found',
  stretch = false,
  renderCell,
}: BidListTableProps) {
  const defaultRenderCell = (entry: BidListTableEntry, column: BidListTableColumn) => {
    const value = entry[column.key]
    
    // Special handling for Type column
    if (column.key === 'type' || column.key === 'gameType') {
      return (
        <Typography
          sx={{
            minWidth: column.minWidth || 50,
            textAlign: column.align || 'center',
            fontWeight: 600,
            fontSize: '0.85rem',
            textTransform: 'capitalize',
            color: primaryColor,
          }}
        >
          {value}
        </Typography>
      )
    }

    // Special handling for Pana column - show with panaType if available
    if (column.key === 'pana' && entry.panaType) {
      return (
        <Typography
          sx={{
            minWidth: column.minWidth || 50,
            flex: column.flex,
            textAlign: column.align || 'left',
            fontWeight: 600,
            fontSize: '0.85rem',
            color: primaryColor,
          }}
        >
          {value} ({entry.panaType})
        </Typography>
      )
    }

    // Default rendering
    return (
      <Typography
        sx={{
          minWidth: column.minWidth || (column.key === 'points' ? undefined : 50),
          flex: column.flex,
          textAlign: column.align || (column.key === 'points' ? 'center' : 'left'),
          fontWeight: column.key === 'points' ? 500 : 600,
          fontSize: '0.85rem',
          color: column.key === 'points' ? '#000' : primaryColor,
        }}
      >
        {value}
      </Typography>
    )
  }

  const getCellContent = (entry: BidListTableEntry, column: BidListTableColumn) => {
    if (renderCell) {
      return renderCell(entry, column)
    }
    return defaultRenderCell(entry, column)
  }

  return (
    <>
      {/* Table Header */}
      <Box
        sx={{
          maxWidth: stretch ? '100%' : { xs: 320, sm: 400 },
          width: '100%',
          mx: 'auto',
          border: `1px solid ${primaryColor}`,
          bgcolor: primaryColor,
          borderRadius: stretch ? 'clamp(8px, 2.4vw, 12px)' : 0.8,
          px: stretch ? 'clamp(8px, 3vw, 16px)' : 2,
          py: stretch ? 'clamp(8px, 2.4vw, 12px)' : 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#fff',
          fontSize: stretch ? 'clamp(0.68rem, 3vw, 0.85rem)' : '0.75rem',
          fontWeight: 600,
          borderTopLeftRadius:"15px",
          borderTopRightRadius:"15px",
        }}
      >
        {columns.map((column, index) => (
          <Box
            key={column.key}
            sx={{
              minWidth: stretch ? 0 : column.minWidth || (index === 0 ? 50 : column.key === 'points' ? undefined : 50),
              flex: stretch ? 1 : column.flex || (column.key === 'points' ? 1 : undefined),
              textAlign: stretch ? 'center' : column.align || (column.key === 'points' ? 'center' : index === 0 ? 'left' : 'right'),
            }}
          >
            {column.label}
          </Box>
        ))}
      </Box>

      {/* Entries List or No Data */}
      {entries.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 4,
            color: '#999',
            fontSize: '0.9rem',
            maxWidth: stretch ? '100%' : { xs: 320, sm: 400 },
            mx: 'auto',
          }}
        >
          {emptyMessage}
        </Box>
      ) : (
        <Box sx={{ maxWidth: stretch ? '100%' : { xs: 320, sm: 400 }, mx: 'auto' }}>
          {entries.map((entry) => (
            <Box
              key={entry.id}
              sx={{
                bgcolor: '#f5f5f5',
                borderRadius: 1,
                // mb: 1,
                px: stretch ? 'clamp(6px, 2vw, 12px)' : 2,
                py: 0.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                border: '1px solid #e0e0e0',
              }}
            >
              {columns.map((column, index) => {
                // Handle Action column separately
                if (column.key === 'action' && onDelete) {
                  return (
                    <Box
                      key={column.key}
                      sx={{
                        minWidth: stretch ? 0 : column.minWidth || 50,
                        flex: stretch ? 1 : undefined,
                        display: 'flex',
                        justifyContent: stretch ? 'center' : 'flex-end',
                      }}
                    >
                      <IconButton
                        aria-label="delete"
                        onClick={() => onDelete(entry.id)}
                        sx={{
                          color: '#b00000',
                          p: 0.5,
                          '& svg': {
                            fontSize: '1.1rem',
                          },
                        }}
                      >
                        <Icon icon="mdi:delete" width={18} height={18} />
                      </IconButton>
                    </Box>
                  )
                }

                // Render regular cells
                return (
                  <Box key={column.key} sx={{ flex: stretch ? 1 : undefined, minWidth: 0, textAlign: stretch ? 'center' : undefined }}>
                    {getCellContent(entry, column)}
                  </Box>
                )
              })}
            </Box>
          ))}
        </Box>
      )}
    </>
  )
}

