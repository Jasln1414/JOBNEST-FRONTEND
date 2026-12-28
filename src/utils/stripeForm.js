const ADDRESS = 'https://js.stripe.com/endive/stripe.js'; // Stripe asks to load it from there, not to keep a copy
let script;

const loadStripe = () => {
  script ??= new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = ADDRESS;
    tag.onload = () => resolve(window.Stripe);
    tag.onerror = () => {
      script = null; // the next try loads it again
      tag.remove();
      reject(new Error('Stripe could not be loaded'));
    };
    document.head.append(tag);
  });
  return script;
};

// Stripe allows one form at a time, so a new one waits until the last is gone.
let last = Promise.resolve();

// Shows Stripe's payment form in the element. Returns a function that removes it.
const showStripeForm = (element, { client_secret: secret, publishable_key: key }, onReady, onError) => {
  let closed = false;
  let form;
  last = last.then(async () => {
    try {
      const Stripe = await loadStripe();
      if (closed) return;
      form = await Stripe(key).createEmbeddedCheckoutPage({ fetchClientSecret: async () => secret });
      if (closed) {
        form.destroy();
        return;
      }
      form.mount(element);
      onReady();
    } catch (error) {
      console.error('Payment form:', error.message);
      if (!closed) onError();
    }
  });
  return () => {
    if (closed) return;
    closed = true;
    form?.destroy();
  };
};

export default showStripeForm;
