"use client";

import React, { createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCurrentUserOptions, UserReadable } from "@kpi/api";
import { useAuth } from "./AuthContext";

type UserContextType = {
  user: UserReadable | null;
  isLoading: boolean;
  error: Error | null;
};

const UserContext = createContext<UserContextType>({
  user: null,
  isLoading: false,
  error: null,
});

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();

  const {
    data: user,
    isPending: isLoading,
    error,
  } = useQuery({
    ...getCurrentUserOptions(),
    enabled: isAuthenticated,
  });

  return (
    <UserContext.Provider
      value={{
        user: user || null,
        isLoading,
        error,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
