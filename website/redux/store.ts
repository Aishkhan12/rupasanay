import { configureStore } from '@reduxjs/toolkit'
import authSlice from './slices/authSlice'
import bidsSlice from './slices/bidsSlice'
import gameTypeRatesSlice from './slices/gameTypeRatesSlice'
import marketsSlice from './slices/marketsSlice'
import faqsSlice from './slices/faqsSlice'
import helpSupportSlice from './slices/helpSupportSlice'
import whatsappGroupSlice from './slices/whatsappGroupSlice'
import marqueeMessageSlice from './slices/marqueeMessageSlice'
import marketResultsSlice from './slices/marketResultsSlice'
import profileSlice from './slices/profileSlice'
import bankDetailsSlice from './slices/bankDetailsSlice'
import upiDetailsSlice from './slices/upiDetailsSlice'
import ledgersSlice from './slices/ledgersSlice'
import withdrawSlice from './slices/withdrawSlice'
import starlineMarketReducer from './slices/starlineMarketSlice'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    bids: bidsSlice,
    starlineMarket: starlineMarketReducer,
    gameTypeRates: gameTypeRatesSlice,
    markets: marketsSlice,
    faqs: faqsSlice,
    helpSupport: helpSupportSlice,
    whatsappGroup: whatsappGroupSlice,
    marqueeMessage: marqueeMessageSlice,
    marketResults: marketResultsSlice,
    profile: profileSlice,
    bankDetails: bankDetailsSlice,
    upiDetails: upiDetailsSlice,
    ledgers: ledgersSlice,
    withdraw: withdrawSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

