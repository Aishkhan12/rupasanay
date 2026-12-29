# Redux Utilities

## Reusable AsyncThunk Helper

The `createApiAsyncThunk` utility simplifies creating AsyncThunk functions for API calls.

### Usage Example

```typescript
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import { myService } from '../services/myService'

// Create AsyncThunk with just 3 parameters
export const fetchData = createApiAsyncThunk<ResponseType, RequestType>(
  'sliceName/actionName',
  myService.getData,
  'Custom error message (optional)'
)

// In your slice
const mySlice = createSlice({
  name: 'mySlice',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchData.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchData.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchData.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Error occurred'
      })
  },
})
```

### Benefits

- **Less boilerplate**: No need to write try-catch blocks every time
- **Consistent error handling**: Standardized error message handling
- **Type-safe**: Full TypeScript support
- **Reusable**: Use the same pattern across all API calls

