import { Button } from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';

interface GoogleLoginButtonProps {
  clientId: string;
  disabled: boolean;
  onSuccess: (accessToken: string) => void;
}

function GoogleButton({
  disabled,
  onSuccess,
}: Omit<GoogleLoginButtonProps, 'clientId'>) {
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
      <Icons name="google" className="size-4" />
      Google
    </Button>
  );
}

/** The provider downloads Google's script, so it must not wrap the whole app. */
export function GoogleLoginButton({
  clientId,
  ...props
}: GoogleLoginButtonProps) {
  return (
    <GoogleOAuthProvider clientId={clientId}>
      <GoogleButton {...props} />
    </GoogleOAuthProvider>
  );
}
