# Redux Setup Documentation

This folder contains the Redux Toolkit setup for the application.

## Folder Structure

```
redux/
├── store.ts              # Redux store configuration
├── hooks.ts              # Typed Redux hooks
├── services/             # API service layer (to be created when APIs are provided)
└── slices/              # Redux slices with AsyncThunk (to be created when APIs are provided)
```

## Current Setup

Redux Toolkit is installed and configured. The store is ready for slices to be added.

## Usage

### Using Redux Hooks in Components

```typescript
import { useAppDispatch, useAppSelector } from '@/redux/hooks'

function MyComponent() {
  const dispatch = useAppDispatch()
  
  // Access state (after slices are created)
  // const { data } = useAppSelector((state) => state.yourSlice)

  // Dispatch actions (after slices are created)
  // dispatch(yourAction())

  return (
    // Your component JSX
  )
}
```

## Next Steps

When APIs are provided, slices and services will be created following this structure:

1. **Services** (`redux/services/`) - API service functions
2. **Slices** (`redux/slices/`) - Redux slices with AsyncThunk for async operations
3. **Store** - Slices will be added to `redux/store.ts`

## Adding New Slices (When APIs are provided)

1. Create a service file in `redux/services/`
2. Create a slice file in `redux/slices/`
3. Import and add the slice to `redux/store.ts`

Example structure (to be implemented):

```typescript
// redux/services/exampleService.ts
export const exampleService = {
  getData: async () => {
    // API call here
  }
}

// redux/slices/exampleSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { exampleService } from '../services/exampleService'

export const fetchData = createAsyncThunk(
  'example/fetchData',
  async (_, { rejectWithValue }) => {
    try {
      return await exampleService.getData()
    } catch (error: any) {
      return rejectWithValue(error.message)
    }
  }
)

const exampleSlice = createSlice({
  name: 'example',
  initialState: { data: null, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchData.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchData.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchData.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

export default exampleSlice.reducer
```
