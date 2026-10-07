---
name: NEXT Store change scope
description: Preserve the existing NEXT Store experience when making scoped improvements.
---

For NEXT Store changes, make additive changes only in the areas the user requests; preserve existing layout, products, cart, checkout, database, authentication, and functionality unless the request explicitly changes them.

The store's customer fulfillment policy is branch reservation and pickup only. Keep delivery fees and customer delivery addresses out of new checkout and orders. Retain historical delivery records unchanged.

**Why:** the user explicitly asked for scoped improvements without rebuilding or redesigning the store.

**How to apply:** Avoid broad redesigns, migrations, auth changes, and unrelated edits; check the current implementation before changing it.

**Why:** the user explicitly replaced delivery with branch pickup and instructed not to alter prior orders.

**How to apply:** New orders should use branch pickup. Do not reintroduce customer delivery addresses or delivery fees, and keep legacy delivery details available for historical records.
