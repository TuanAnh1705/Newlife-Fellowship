/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20' as any,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount, bookingDetailId, checkIn, checkOut } = body;

    console.log('💳 Stripe API Request:', {
      amount,
      bookingDetailId,
      checkIn,
      checkOut,
    });

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    if (!bookingDetailId) {
      return NextResponse.json({ error: 'Missing booking ID' }, { status: 400 });
    }

    const usdCents = Math.max(50, Math.round(amount / 240));

    console.log('💰 Amount conversion:', {
      vndAmount: amount,
      usdCents,
      usdDollars: usdCents / 100,
    });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: usdCents,
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
      metadata: {
        bookingDetailId: String(bookingDetailId),
        checkIn,
        checkOut,
        originalVND: String(amount),
      },
    });

    console.log('PaymentIntent created successfully:', paymentIntent.id);

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
    });

  } catch (error: any) {
    console.error('Stripe Error Details:', {
      type: error.type,
      code: error.code,
      message: error.message,
      statusCode: error.statusCode,
      param: error.param,
    });

    return NextResponse.json({
      error: error.message || 'Payment creation failed',
      type: error.type,
      code: error.code,
    }, { 
      status: error.statusCode || 500 
    });
  }
}
