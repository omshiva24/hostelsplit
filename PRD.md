# HostelSplit — one-page PRD

## Problem
After a trip, a mess party or a group order, hostel friends lose track of who paid what.
Settling up takes many confusing UPI payments, and someone always ends up paying more.

## Users
College students (hostel friends, trip groups, flatmates) in India, mostly on Android phones.

## MVP features (must have)
1. Create a group and add members (name + optional UPI ID).
2. Add an expense: what, amount in ₹, who paid, split equally between chosen members.
3. Balances: how much each person gets back or owes.
4. Settle up: a short list of payments ("A pays B ₹X"), at most one less than the number of people.
5. One-tap "Pay via UPI" button for each payment when the receiver has a UPI ID.
6. Share the group with friends as a link, and copy a WhatsApp-ready summary.
7. Works offline and can be installed on the phone home screen (PWA).

## Out of scope (not now)
Login, cloud database, unequal splits, multiple currencies, payment tracking.

## Rules
- Money is stored as whole paise (integers). Never use decimal rupees in calculations.
- All data stays on the user's phone (localStorage). No server, no API keys.
- Must work on a ₹10,000 Android phone: fast, small, readable.

## Screens
Expenses · Balances · Settle up · About

## Done means
Tests pass, the app builds, it is deployed on Vercel, and a real group of 4 friends can settle a trip with it.
