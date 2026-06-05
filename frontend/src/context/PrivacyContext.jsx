import React, { createContext, useContext, useState } from "react";

const PrivacyContext = createContext();

export function PrivacyProvider({ children }) {
  const [privacyMode, setPrivacyMode] = useState(false);
  return (
    <PrivacyContext.Provider value={{ privacyMode, setPrivacyMode }}>
      {children}
    </PrivacyContext.Provider>
  );
}

export function usePrivacy() {
  return useContext(PrivacyContext);
}
