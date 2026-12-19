import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";

import { FLUSH, PAUSE, persistReducer, persistStore, PURGE, REGISTER, REHYDRATE} from "redux-persist";

import storage from "redux-persist/lib/storage";

const persitConfig = {
  key: "root",
  storage,
  whitelist: ["auth"],
};

const persistedReducer = persistReducer(persitConfig, authReducer);

export const store = configureStore({
  reducer: {
    auth: persistedReducer, // this key must be "auth" if you are using state.auth
  },
  
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoreActions: [FLUSH, REHYDRATE, PAUSE, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
