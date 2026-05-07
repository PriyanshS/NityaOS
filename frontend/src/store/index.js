import { configureStore, createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: JSON.parse(localStorage.getItem('nityaos_user') || 'null'),
    token: localStorage.getItem('nityaos_token') || null,
    isAuthenticated: !!localStorage.getItem('nityaos_token'),
  },
  reducers: {
    setAuth: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      localStorage.setItem('nityaos_token', action.payload.token);
      localStorage.setItem('nityaos_user', JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('nityaos_token');
      localStorage.removeItem('nityaos_user');
    },
  },
});

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    searchOpen: false,
    activeModal: null,
  },
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    setSidebarOpen: (state, action) => { state.sidebarOpen = action.payload; },
    setSearchOpen: (state, action) => { state.searchOpen = action.payload; },
    setActiveModal: (state, action) => { state.activeModal = action.payload; },
  },
});

export const { setAuth, logout } = authSlice.actions;
export const { toggleSidebar, setSidebarOpen, setSearchOpen, setActiveModal } = uiSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    ui: uiSlice.reducer,
  },
});
