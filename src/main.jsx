import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { ClerkProvider, useAuth } from "@clerk/clerk-react";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";

const CONVEX_URL = import.meta.env.VITE_CONVEX_URL || "";
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "";

// Show a helpful error message in the UI if environment variables are missing
const ErrorMessage = () => (
  <div style={{ 
    display: 'flex', 
    flexDirection: 'column', 
    alignItems: 'center', 
    justifyContent: 'center', 
    height: '100vh',
    padding: '2rem',
    fontFamily: 'system-ui, sans-serif'
  }}>
    <h1 style={{ color: '#ef4444', marginBottom: '1rem' }}>⚠️ Missing Environment Variables</h1>
    <div style={{ 
      background: '#f3f4f6', 
      padding: '1.5rem', 
      borderRadius: '8px',
      maxWidth: '600px',
      lineHeight: '1.6'
    }}>
      <p style={{ marginBottom: '1rem' }}>Please create a <code style={{ background: '#e5e7eb', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>.env</code> file in the project root with:</p>
      <pre style={{ 
        background: '#1f2937', 
        color: '#f9fafb', 
        padding: '1rem', 
        borderRadius: '4px',
        overflow: 'auto',
        fontSize: '0.875rem'
      }}>
{`VITE_CONVEX_URL=https://your-deployment.convex.cloud
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here`}
      </pre>
      <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#6b7280' }}>
        Get your Convex URL by running: <code style={{ background: '#e5e7eb', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>npx convex dev</code>
        <br />
        Get your Clerk key from: <a href="https://dashboard.clerk.com" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>https://dashboard.clerk.com</a>
      </p>
    </div>
  </div>
);

const root = ReactDOM.createRoot(document.getElementById("root"));

if (!PUBLISHABLE_KEY || !CONVEX_URL) {
  root.render(<ErrorMessage />);
} else {
  const convex = new ConvexReactClient(CONVEX_URL);
  
  root.render(
    <React.StrictMode>
      <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
        <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ConvexProviderWithClerk>
      </ClerkProvider>
    </React.StrictMode>
  );
}
