// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { PersistGate } from 'redux-persist/integration/react';
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App";
import { GOOGLE_CLIENT_ID } from './Api/config';
import './Styles/theme.css';
import './Styles/layout.css';
import './Styles/landing.css';
import './Styles/profile.css';
import './Styles/candidate.css';
import './Styles/employer.css';
import './Styles/admin.css';
import './Styles/careers.css';
import './Styles/applications.css';
import './Styles/vivid.css';
import { store, persistor } from "./Redux/store"; // Import both store and persistor


ReactDOM.createRoot(document.getElementById("root")).render(
  // <React.StrictMode> // Uncomment if you want StrictMode
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Provider store={store}>
        <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
          <App />
        </PersistGate>
      </Provider>
    </GoogleOAuthProvider>
  // </React.StrictMode>
);