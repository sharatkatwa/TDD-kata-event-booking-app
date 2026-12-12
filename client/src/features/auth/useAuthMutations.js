import { useMutation } from "@tanstack/react-query";
import { useAuth } from "../../hooks/useAuth.js";
import { loginUser, registerUser } from "./auth.api.js";

export function useLoginMutation() {
  const { setAuthSession } = useAuth();

  return useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      if (data?.accessToken && data?.user) {
        setAuthSession(data.accessToken, data.user);
      }
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: registerUser,
  });
}
