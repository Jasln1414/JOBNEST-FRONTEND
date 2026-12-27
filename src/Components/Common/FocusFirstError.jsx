import { useEffect } from 'react';
import { useFormikContext } from 'formik';

// After a refused submit, moves to the first field with a problem. Long forms hide it otherwise.
function FocusFirstError() {
  const { submitCount, isSubmitting, errors } = useFormikContext();

  useEffect(() => {
    if (!submitCount || isSubmitting) return;
    const field = [...document.querySelectorAll('form [name]')].find((element) => errors[element.name]);
    field?.scrollIntoView({ block: 'center' });
    field?.focus({ preventScroll: true });
    // Only after a submit, not while the user is typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitCount, isSubmitting]);

  return null;
}

export default FocusFirstError;
