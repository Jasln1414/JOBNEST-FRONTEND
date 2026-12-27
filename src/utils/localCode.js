// While the backend has no email account (local use only), it sends the one-time code with its answer.
export const LOCAL_CODE_EVENT = 'worknest:local-code';

export const announceLocalCode = (response) => {
  const code = response.data?.local_code;
  if (code) window.dispatchEvent(new CustomEvent(LOCAL_CODE_EVENT, { detail: { code, email: response.data.email } }));
  // The code has been used
  if (response.config?.url?.includes('verify-otp')) window.dispatchEvent(new CustomEvent(LOCAL_CODE_EVENT));
  return response;
};
