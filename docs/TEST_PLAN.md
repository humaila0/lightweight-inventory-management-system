# Test Plan — Inventory Management System

## Objective
Verify product, stock, supplier, and dashboard features work correctly.

## Test Environment
- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- Browser: Chromium (Playwright headless)

## Test Cases

| ID | Module | Scenario | Steps | Expected |
|----|--------|----------|-------|----------|
| TC-001 | Product | Add Product | Fill form, Save | Product appears in list |
| TC-002 | Product | Update Product | Edit, change name, Update | Name updates in list |
| TC-003 | Product | Delete Product | Delete, confirm dialog | Product removed |
| TC-004 | Product | Search Product | Type in search box | Matching products shown |
| TC-005 | Stock | Stock In | Select product, Stock In | Quantity increases |
| TC-006 | Stock | Stock Out | Select product, Stock Out | Quantity decreases |
| TC-007 | Stock | Negative Stock | Stock Out more than available | Error message shown |
| TC-008 | Supplier | Add Supplier | Fill form, Save | Supplier in list |
| TC-009 | Supplier | Update Supplier | Edit, Update | Name updates |
| TC-010 | Supplier | Delete Supplier | Delete, confirm | Supplier removed |
| TC-011 | Dashboard | Statistics | Open Dashboard | Totals and alerts display |

## Pass Criteria
All automated tests pass. Manual smoke test on all 4 pages.
