import React, { useEffect } from 'react'
import { loadStripe } from '@stripe/stripe-js';

import { IEvent } from '@/lib/database/models/event.model';
import { Button } from '../ui/button';
import { checkoutOrder, createOrder } from '@/lib/actions/order.actions';
import { useRouter } from 'next/navigation';

const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
if (stripeKey) {
  loadStripe(stripeKey);
}

const Checkout = ({ event, userId }: { event: IEvent, userId: string }) => {
  const isStripeConfigured = !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  const router = useRouter();

  useEffect(() => {
    // Check to see if this is a redirect back from Checkout
    const query = new URLSearchParams(window.location.search);
    if (query.get('success')) {
      console.log('Order placed! You will receive an email confirmation.');
    }

    if (query.get('canceled')) {
      console.log('Order canceled -- continue to shop around and checkout when you’re ready.');
    }
  }, []);

  const onCheckout = async () => {
    if (event.isFree) {
      const order = {
        stripeId: '',
        eventId: event._id,
        buyerId: userId,
        totalAmount: '0',
        createdAt: new Date(),
      }

      await createOrder(order);
      router.push('/profile');
      return;
    }

    if (!isStripeConfigured) {
      alert("Stripe is not configured yet. Please add your API keys.");
      return;
    }

    const order = {
      eventTitle: event.title,
      eventId: event._id,
      price: event.price,
      isFree: event.isFree,
      buyerId: userId
    }

    await checkoutOrder(order);
  }

  return (
    <form action={onCheckout} method="post">
      <Button 
        type="submit" 
        role="link" 
        size="lg" 
        className="button sm:w-fit"
        title={!isStripeConfigured && !event.isFree ? "Stripe API keys are missing" : ""}
      >
        {event.isFree ? 'Get Ticket' : 'Buy Ticket'}
      </Button>
    </form>
  )
}

export default Checkout
