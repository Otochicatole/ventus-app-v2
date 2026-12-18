import { configureStore } from "@reduxjs/toolkit";
import { ventusApi } from "./api/ventus-api";
import cmsUiReducer from "./slices/cms-ui-slice";

export function makeStore() {
    return configureStore({
        reducer: {
            [ventusApi.reducerPath]: ventusApi.reducer,
            cmsUi: cmsUiReducer,
        },
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware().concat(ventusApi.middleware),
    });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
