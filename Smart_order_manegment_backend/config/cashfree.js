
import { Cashfree as CashfreePayout } from "cashfree-payout";
import { Cashfree } from "cashfree-pg";

// Payout Client
let payoutInstance;
let cashfreeClient;

export function getCashfreePayoutClient() {
  const clientId = process.env.CASHFREE_PAYOUT_CLIENT_ID?.trim();
  const clientSecret = process.env.CASHFREE_PAYOUT_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    throw new Error("Cashfree Payout credentials missing");
  }

  if (!payoutInstance) {
    CashfreePayout.XClientId = clientId;
    CashfreePayout.XClientSecret = clientSecret;

    CashfreePayout.XEnvironment =
      process.env.CASHFREE_PAYOUT_ENV === "production"
        ? CashfreePayout.Environment.PRODUCTION
        : CashfreePayout.Environment.SANDBOX;

    payoutInstance = CashfreePayout;
  }

  return payoutInstance;
}

// Payment Gateway Client
export function getCashfreeClient() {
  if (cashfreeClient) return cashfreeClient;

  const clientId = process.env.CASHFREE_APP_ID?.trim();
  const clientSecret = process.env.CASHFREE_SECRET_KEY?.trim();

  if (!clientId || !clientSecret) {
    throw new Error("Cashfree PG credentials missing");
  }

  const environment =
    process.env.CASHFREE_PG_ENV === "production"
      ? Cashfree.PRODUCTION
      : Cashfree.SANDBOX;

  cashfreeClient = new Cashfree(
    environment,
    clientId,
    clientSecret
  );

  return cashfreeClient;
}