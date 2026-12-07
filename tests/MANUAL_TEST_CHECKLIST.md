# Manual test checklist (real orders and admin)

The automated tests (`npm test`, `npm run test:e2e`) never log in, pay or place orders,
because the site uses the live database. Run these by hand after each release,
on a phone, with a test customer account and small, real orders you then cancel or refund.

Mark each line ✅ or ❌ and note what you saw.

## 1. Account
- [ ] Register a new account with a phone number. You land back where you started (cart if you came from the cart).
- [ ] Log out, log in with phone + password.
- [ ] Log in with **Sign in with email** using the admin email. You go straight to the admin dashboard.
- [ ] Forgot password: the reset email arrives, the link works once, then expires.

## 2. Cart and delivery charge
| Cart | Pincode | Payment | Expected delivery charge |
|---|---|---|---|
| One toy under ₹800 | outside Guntur (e.g. 500001) | Online | ₹50 |
| Toys worth ₹800 or more | outside Guntur | Online | Free |
| Toys worth ₹800 or more | outside Guntur | Cash on Delivery | ₹20 (COD fee) |
| 1 baby food item | outside Guntur | Online | ₹50, and the food minimum message appears |
| 2 baby food items | Guntur (522007) | Online | Free |
| Order over ₹4,000 | outside Guntur | — | Cash on Delivery not offered |
| Order over ₹4,000 | Guntur (522007) | — | Cash on Delivery offered |

- [ ] The total on the payment step equals the total in the cart.
- [ ] A coupon gives the discount shown, and is refused when expired or below its minimum.

## 3. Placing orders (small value)
- [ ] **Cash on Delivery**: order is placed, confirmation email arrives, stock of the product goes down by the quantity ordered.
- [ ] **UPI / card (Razorpay)**: payment completes, order shows as paid, confirmation email arrives.
- [ ] Close the Razorpay window without paying: the order shows payment failed and the stock comes back.
- [ ] Retry payment on that order from My Orders: it can be paid.
- [ ] Two phones try to buy the **last** unit at the same time: only one order goes through.

## 4. After the order
- [ ] Cancel an order before it ships: it is cancelled, stock comes back, an online payment is refunded.
- [ ] An order that has shipped can no longer be cancelled.
- [ ] Exchange request within 3 days of delivery is accepted; after 3 days it is refused.
- [ ] Refund request waits for admin approval (no automatic refund).

## 5. Admin
- [ ] Edit a product's price: the product page shows the new price within a few seconds.
- [ ] Change stock to 0: the product shows Out of Stock.
- [ ] Add a banner: it shows on the home page within a minute.
- [ ] Update an order's status to Shipped: the customer gets the email and sees tracking.
- [ ] Approve a refund and an exchange: amounts are correct.

## 6. Google
- [ ] https://search.google.com/test/rich-results on a product page: **Merchant listings** valid.
- [ ] Merchant Center → Products: no "price mismatch" or "shipping mismatch" warnings.
