# SCRUM-101 E-commerce Checkout Test Plan

## Application Overview

Comprehensive test plan for the e-commerce checkout process on SauceDemo, ensuring all acceptance criteria from SCRUM-101 are validated. Tests cover happy path scenarios, negative validations, edge cases, and navigation flows.

## Test Scenarios

### 1. Checkout Flow Tests

**Seed:** `tests/seed.spec.ts`

#### 1.1. Happy Path: Complete Checkout with Single Item

**File:** `tests/checkout/happy-path-complete-checkout.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com
    - expect: Login page displays with username and password fields
    - expect: Accepted usernames and password are listed
  2. Enter username 'standard_user' and password 'secret_sauce', click Login
    - expect: Login successful, redirected to products page
    - expect: Products are displayed with names, descriptions, prices, and Add to Cart buttons
  3. Click 'Add to cart' for Sauce Labs Backpack
    - expect: Button changes to 'Remove'
    - expect: Shopping cart badge shows '1'
  4. Click the shopping cart icon
    - expect: Cart page displays with item details: name, description, price, quantity
    - expect: Continue Shopping and Checkout buttons are visible
  5. Click Checkout button
    - expect: Checkout information page displays with First Name, Last Name, Zip/Postal Code fields
    - expect: Cancel and Continue buttons are visible
  6. Click Continue without filling any fields
    - expect: Error message 'First Name is required' appears
    - expect: Fields show error indicators
  7. Fill First Name 'John', Last Name 'Doe', Zip/Postal Code '12345'
    - expect: Error message disappears
    - expect: Fields are filled
  8. Click Continue
    - expect: Redirected to checkout overview page
    - expect: Item summary, payment info 'SauceCard #31337', shipping 'Free Pony Express Delivery!', price breakdown (item total, tax, total) are displayed
    - expect: Cancel and Finish buttons are visible
  9. Click Finish
    - expect: Redirected to order confirmation page
    - expect: Success message 'Thank you for your order!' and dispatch message are displayed
    - expect: 'Back Home' button is visible
    - expect: Shopping cart badge is removed
  10. Click 'Back Home'
    - expect: Redirected to products page

#### 1.2. Edge Case: Attempt Checkout with Empty Cart

**File:** `tests/checkout/empty-cart-checkout.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com
    - expect: Login page displays
  2. Login with standard_user/secret_sauce
    - expect: Login successful, redirected to products page
  3. Click shopping cart icon
    - expect: Cart page displays empty
    - expect: No items listed
    - expect: Continue Shopping button visible
    - expect: Checkout button disabled or not present
  4. Attempt to click Checkout (if available)
    - expect: Checkout button is not clickable or shows error

#### 1.3. Happy Path: Checkout with Multiple Items

**File:** `tests/checkout/multiple-items-checkout.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com
    - expect: Login page displays
  2. Login with standard_user/secret_sauce
    - expect: Login successful
  3. Add Sauce Labs Backpack and Sauce Labs Bike Light to cart
    - expect: Cart badge shows '2'
  4. Go to cart
    - expect: Cart page shows both items with quantities, descriptions, prices
  5. Proceed through checkout, fill info, overview shows correct totals
    - expect: Total price reflects sum of items
  6. Finish order
    - expect: Order completes successfully

#### 1.4. Validation: Empty Required Fields

**File:** `tests/checkout/validation-empty-fields.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com
    - expect: Login page displays
  2. Login and add item to cart
    - expect: Login successful
  3. Go to cart and click Checkout
    - expect: Checkout info page displays
  4. Leave all fields empty, click Continue
    - expect: Error 'First Name is required' appears
  5. Fill First Name, leave others empty, click Continue
    - expect: Error 'Last Name is required' appears
  6. Fill First and Last Name, leave Zip empty, click Continue
    - expect: Error 'Postal Code is required' appears

#### 1.5. Validation: Invalid Data Entry

**File:** `tests/checkout/validation-invalid-data.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com
    - expect: Login page displays
  2. Login and add item to cart
    - expect: Login successful
  3. Go to cart and click Checkout
    - expect: Checkout info page displays
  4. Fill fields with special characters (e.g., First Name: '@#$%', Last Name: '123!', Zip: 'ABC!@')
    - expect: Fields accept special characters without error
  5. Click Continue
    - expect: Proceeds to overview (since no validation for special chars)
  6. Verify shipping info shows the entered data
    - expect: Overview displays with entered info

#### 1.6. Navigation: Cancel at Checkout Information

**File:** `tests/checkout/cancel-at-info.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com
    - expect: Login page displays
  2. Login and add item to cart
    - expect: Login successful
  3. Go to cart and click Checkout
    - expect: Checkout info page displays
  4. Fill First Name 'John', Last Name 'Doe', Zip '12345'
    - expect: Fill fields
  5. Click Cancel
    - expect: Redirected back to cart page
    - expect: Item still in cart

#### 1.7. Navigation: Cancel at Checkout Overview

**File:** `tests/checkout/cancel-at-overview.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com
    - expect: Login page displays
  2. Login and add item to cart
    - expect: Login successful
  3. Go to cart and click Checkout
    - expect: Checkout info page displays
  4. Fill valid info, click Continue
    - expect: Fill fields and proceed
  5. Verify overview
    - expect: Overview page displays
  6. Click Cancel
    - expect: Redirected back to cart page
    - expect: Item still in cart

#### 1.8. Cart Management: Remove Item

**File:** `tests/checkout/remove-item-from-cart.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com
    - expect: Login page displays
  2. Login and add item to cart
    - expect: Login successful
  3. Go to cart
    - expect: Cart page shows item
  4. Click Remove button on the item
    - expect: Item removed from cart
    - expect: Cart badge updates to '0'
    - expect: Cart shows empty

#### 1.9. Navigation: Continue Shopping from Cart

**File:** `tests/checkout/continue-shopping.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com
    - expect: Login page displays
  2. Login and add item to cart
    - expect: Login successful
  3. Go to cart
    - expect: Cart page shows item
  4. Click Continue Shopping
    - expect: Redirected back to products page
    - expect: Item still in cart

#### 1.10. Navigation: Back Button Behavior

**File:** `tests/checkout/navigation-back-from-cart.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com
    - expect: Login page displays
  2. Login and add item to cart
    - expect: Login successful
  3. Go to cart
    - expect: Cart page shows item
  4. Use browser back button
    - expect: Browser back navigates to products page
  5. Use browser forward button
    - expect: Forward returns to cart
