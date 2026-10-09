---
name: NEXT Store change scope
description: Preserve the existing NEXT Store experience when making scoped improvements.
---

For NEXT Store changes, make additive changes only in the areas the user requests; preserve existing layout, products, cart, checkout, database, authentication, and functionality unless the request explicitly changes them.

The store offers both branch reservation/pickup and delivery. Delivery costs 300 EGP; only delivery orders collect an address. Retain historical delivery records unchanged.

**Why:** the user explicitly asked for scoped improvements without rebuilding or redesigning the store.

**How to apply:** Avoid broad redesigns, migrations, auth changes, and unrelated edits; check the current implementation before changing it.

**Why:** the user restored delivery alongside branch pickup and set its fee to 300 EGP.

**How to apply:** Keep pickup free, charge 300 EGP for delivery, require an address for delivery orders, and leave existing orders unchanged.
