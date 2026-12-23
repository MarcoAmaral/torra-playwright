# Traceability matrix

Generated from docs/test-cases. Regenerate it with npm run trace:update.

| Basis | Case | Title | Technique | Tags | Spec |
| --- | --- | --- | --- | --- | --- |
| V10-SHELL-01 | TC-TORRA-001 | The site root redirects to Torra and the shell shows its landmarks | Use case | @smoke @e2e @p0 @automated @shell | tests/ui/shell.spec.ts |
| V10-SHELL-02 | TC-TORRA-002 | The release picker shows v1.0 and the cart is empty | Checklist-based | @smoke @e2e @p0 @automated @shell | tests/ui/shell.spec.ts |
| V10-SHOP-01 | TC-TORRA-030 | The shop lists seven coffees | Equivalence partitioning | @smoke @e2e @p0 @automated @shop | tests/ui/shop.spec.ts |
| V10-PLATFORM-01 | TC-TORRA-110 | The health endpoint reports ok | Use case | @smoke @api @p0 @automated @platform | tests/api/health.spec.ts |
| V10-PLATFORM-02 | TC-TORRA-111 | The releases list names a shipped latest release | Use case | @smoke @api @p0 @automated @platform | tests/api/releases.spec.ts |
| V10-SANDBOX-01 | TC-TORRA-120 | A pool sandbox is clean and on v1.0 | Equivalence partitioning | @smoke @api @p0 @automated @sandbox | tests/api/sandbox.spec.ts |
| V10-SANDBOX-02 | TC-TORRA-121 | Changing the mode without the clean key is refused | Error guessing | @smoke @api @p0 @automated @sandbox | tests/api/sandbox.spec.ts |
