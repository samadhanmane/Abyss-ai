"""
SKR03 / SKR04 Chart of Accounts mapping.
Maps German standard account numbers to categories for variance analysis.
"""

# SKR03 — most common German chart of accounts
SKR03 = {
    # Revenue
    "8000": "revenue", "8100": "revenue", "8200": "revenue", "8300": "revenue",
    "8400": "revenue", "8500": "revenue", "8600": "revenue", "8700": "revenue",
    "8800": "revenue", "8900": "revenue",
    # COGS / Material costs
    "3000": "cogs", "3100": "cogs", "3200": "cogs", "3300": "cogs",
    "3400": "cogs", "3500": "cogs", "3600": "cogs", "3700": "cogs",
    "3800": "cogs", "3900": "cogs",
    # Personnel costs
    "4100": "personnel", "4110": "personnel", "4120": "personnel",
    "4130": "personnel", "4140": "personnel", "4150": "personnel",
    "4170": "personnel", "4190": "personnel",
    # Social security / employer contributions
    "4200": "personnel", "4210": "personnel", "4220": "personnel",
    "4230": "personnel", "4240": "personnel",
    # Depreciation
    "4800": "depreciation", "4810": "depreciation", "4820": "depreciation",
    "4830": "depreciation", "4840": "depreciation", "4850": "depreciation",
    # Other operating expenses
    "4900": "opex", "4910": "opex", "4920": "opex", "4930": "opex",
    "4940": "opex", "4950": "opex", "4960": "opex", "4970": "opex",
    "6000": "opex", "6100": "opex", "6200": "opex", "6300": "opex",
    "6400": "opex", "6500": "opex", "6600": "opex", "6700": "opex",
    "6800": "opex", "6900": "opex",
    # Rent / Premises
    "4210": "rent", "4220": "rent",
    # Interest / Financial
    "7000": "interest", "7100": "interest", "7200": "interest",
    "7300": "interest", "7400": "interest",
    # Tax
    "7600": "tax", "7610": "tax", "7620": "tax", "7630": "tax",
    "7640": "tax", "7650": "tax", "7680": "tax",
    # Extraordinary
    "2000": "extraordinary", "2100": "extraordinary", "2200": "extraordinary",
    "2300": "extraordinary", "2400": "extraordinary",
    # Assets
    "0100": "fixed_assets", "0200": "fixed_assets", "0300": "fixed_assets",
    "0400": "fixed_assets", "0500": "fixed_assets",
    "1000": "current_assets", "1100": "current_assets", "1200": "current_assets",
    "1300": "current_assets", "1400": "current_assets",
    "1600": "bank", "1700": "bank", "1800": "bank",
    # Liabilities / Equity
    "0800": "equity", "0900": "equity",
    "1500": "liabilities", "1600": "liabilities", "1700": "liabilities",
}

# SKR04 — alternative German chart of accounts
SKR04 = {
    # Revenue
    "4000": "revenue", "4100": "revenue", "4200": "revenue", "4300": "revenue",
    "4400": "revenue", "4500": "revenue", "4600": "revenue",
    # COGS
    "5000": "cogs", "5100": "cogs", "5200": "cogs", "5300": "cogs",
    "5400": "cogs", "5500": "cogs", "5600": "cogs",
    # Personnel
    "6000": "personnel", "6010": "personnel", "6020": "personnel",
    "6030": "personnel", "6040": "personnel", "6050": "personnel",
    "6060": "personnel", "6070": "personnel", "6080": "personnel",
    "6100": "personnel", "6110": "personnel", "6120": "personnel",
    # Depreciation
    "6200": "depreciation", "6210": "depreciation", "6220": "depreciation",
    # Other operating expenses
    "6300": "opex", "6400": "opex", "6500": "opex", "6600": "opex",
    "6700": "opex", "6800": "opex", "6900": "opex",
    # Interest / Financial
    "7000": "interest", "7100": "interest", "7200": "interest",
    # Tax
    "7600": "tax", "7610": "tax", "7620": "tax",
    # Extraordinary
    "7700": "extraordinary", "7800": "extraordinary",
    # Assets
    "0100": "fixed_assets", "0200": "fixed_assets", "0300": "fixed_assets",
    "1000": "current_assets", "1100": "current_assets", "1200": "current_assets",
    "1400": "bank", "1600": "bank", "1800": "bank",
    # Equity / Liabilities
    "2000": "equity", "2100": "equity",
    "3000": "liabilities", "3100": "liabilities", "3200": "liabilities",
}

CATEGORY_LABELS = {
    "revenue": "Revenue",
    "cogs": "Cost of Goods Sold",
    "personnel": "Personnel Costs",
    "depreciation": "Depreciation & Amortization",
    "opex": "Other Operating Expenses",
    "rent": "Rent & Premises",
    "interest": "Interest & Financial",
    "tax": "Taxes",
    "extraordinary": "Extraordinary Items",
    "fixed_assets": "Fixed Assets",
    "current_assets": "Current Assets",
    "bank": "Bank & Cash",
    "equity": "Equity",
    "liabilities": "Liabilities",
}


def detect_chart_type(account_numbers: list[str]) -> str:
    """Detect whether accounts match SKR03 or SKR04 pattern."""
    skr03_hits = sum(1 for a in account_numbers if a[:4] in SKR03)
    skr04_hits = sum(1 for a in account_numbers if a[:4] in SKR04)
    if skr03_hits > skr04_hits and skr03_hits > len(account_numbers) * 0.2:
        return "skr03"
    if skr04_hits > skr03_hits and skr04_hits > len(account_numbers) * 0.2:
        return "skr04"
    return "custom"


def map_account(account_number: str, chart_type: str) -> str:
    """Map an account number to a category. Tries 4-char prefix, then 3-char, then 2-char."""
    chart = SKR03 if chart_type == "skr03" else SKR04 if chart_type == "skr04" else {}
    # Clean: remove dots, spaces, leading zeros for matching
    clean = account_number.replace(".", "").replace(" ", "").strip()
    if not clean or not clean[0].isdigit():
        return "other"

    # Try exact 4-char match first
    if len(clean) >= 4 and clean[:4] in chart:
        return chart[clean[:4]]
    # Try 3-char prefix (e.g. "800" matches revenue range 8000-8999)
    if len(clean) >= 3:
        prefix3 = clean[:3] + "0"
        if prefix3 in chart:
            return chart[prefix3]
    # Try 2-char prefix for broad category (e.g. "80" → 8000 → revenue)
    if len(clean) >= 2:
        prefix2 = clean[:2] + "00"
        if prefix2 in chart:
            return chart[prefix2]
    # Try 1-char for top-level (e.g. "8" → 8000 → revenue in SKR03)
    if len(clean) >= 1:
        prefix1 = clean[0] + "000"
        if prefix1 in chart:
            return chart[prefix1]
    return "other"
