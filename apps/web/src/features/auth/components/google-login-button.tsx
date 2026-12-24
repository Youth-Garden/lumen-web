'use client';

import { Button } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';

interface GoogleLoginButtonProps {
  disabled: boolean;
  onSuccess: (accessToken: string) => void;
}

function GoogleButton({ disabled, onSuccess }: GoogleLoginButtonProps) {
  const openGoogleLogin = useGoogleLogin({
    prompt: 'select_account',
    onSuccess: (response) => onSuccess(response.access_token),
  });

  return (
    <Button
      variant="outline"
      type="button"
      disabled={disabled}
      className="w-full"
      onClick={() => openGoogleLogin()}
    >
      <Icons name="google" className="h-4 w-4" />
      Google
    </Button>
  );
}

/** The provider downloads Google's script, so it must not wrap the whole app. */
export function GoogleLoginButton(props: GoogleLoginButtonProps) {
  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}>
      <GoogleButton {...props} />
    </GoogleOAuthProvider>
  );
}
