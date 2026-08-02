export interface Plan {
  id: string | number;
  name: string;
  slug: string;
  description: string;
  paypal_plan_id: string;
  price: number;
  currency: string;
  interval: 'MONTH' | 'YEAR';
  features: string[];
  is_active: boolean;
}

export type SubscriptionStatus =
  | 'APPROVAL_PENDING'
  | 'APPROVED'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface Subscription {
  id?: string;
  paypal_subscription_id: string;
  status: SubscriptionStatus;
  user_id?: string;
  subscriber_email?: string;
  subscriber_name?: string;
  current_period_start?: string;
  current_period_end?: string;
  next_billing_time?: string;
  canceled_at?: string;
  cancellation_reason?: string;
  plan?: Plan;
  last_payment?: {
    amount: {
      currency_code: string;
      value: string;
    };
    time: string;
  };
}

export interface PaymentLog {
  id: string;
  paypal_sale_id: string;
  amount: number;
  currency: string;
  status: string;
  event_type: string;
  paid_at: string;
}

export interface WebhookEvent {
  id: string;
  event_type: string;
  resource_type: string;
  create_time: string;
  summary: string;
  resource: any;
}
