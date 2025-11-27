import csv
import random
from datetime import date, timedelta

# --- Configuration for Next Gen Electronics ---
# Custom Picklist Values we defined
PRODUCT_INTERESTS = ['Components', 'Circuit Boards', 'Generators', 'Consulting']
LEAD_SOURCES = ['Web', 'Trade Show', 'Partner Referral', 'Cold Call']

# --- Helper Functions ---

def generate_contact_info(name):
    """Generates realistic email and phone based on the name."""
    email_domain = random.choice(['techsolutions.com', 'ngelectronics.net', 'inovatech.org'])
    email = f"{name.lower().replace(' ', '.')}@{email_domain}"
    phone = f"({random.randint(200, 999)}) {random.randint(100, 999)}-{random.randint(1000, 9999)}"
    return email, phone

def generate_date(days_ago):
    """Generates a date string for the ActivityDate field."""
    return (date.today() - timedelta(days=days_ago)).strftime("%Y-%m-%d")

# --- Define the Leads for Testing ---
# We define specific test cases to trigger the Validation Rules and Flow

test_leads = [
    # 1. The "Happy Path" Lead: Should trigger the Flow and pass all rules.
    {
        'FirstName': 'Liam',
        'LastName': 'Anderson',
        'Company': 'Apex Systems Inc',
        'LeadSource': 'Web',
        'Product_Interest__c': random.choice(PRODUCT_INTERESTS),
        'Budget_Confirmed__c': 'TRUE',
        'Test_Case': 'Flow Trigger/Good Data'
    },
    # 2. The Validation Rule Failure Lead: Missing required contact info (Phone or Email).
    {
        'FirstName': 'Nina',
        'LastName': 'Rodriguez',
        'Company': 'Data Leakage Co',
        'LeadSource': 'Trade Show',
        'Product_Interest__c': random.choice(PRODUCT_INTERESTS),
        'Email': '', # INTENTIONALLY BLANK
        'Phone': '', # INTENTIONALLY BLANK
        'Budget_Confirmed__c': 'FALSE',
        'Test_Case': 'Validation Rule 1 Failure (Contact)'
    },
    # 3. The Duplicate Lead: Use the same name/company as the first lead (should be blocked by Duplicate Rule).
    {
        'FirstName': 'Liam',
        'LastName': 'Anderson',
        'Company': 'Apex Systems Inc',
        'LeadSource': 'Cold Call',
        'Product_Interest__c': random.choice(PRODUCT_INTERESTS),
        'Budget_Confirmed__c': 'TRUE',
        'Test_Case': 'Duplicate Rule Failure'
    },
    # 4. Normal, good lead: Won't trigger the flow (not 'Web'), but passes data rules.
    {
        'FirstName': 'Chloe',
        'LastName': 'Hayes',
        'Company': 'Summit Generators',
        'LeadSource': 'Partner Referral',
        'Product_Interest__c': 'Generators',
        'Budget_Confirmed__c': 'TRUE',
        'Test_Case': 'Standard Good Lead'
    },
    # 5. Lead for Conversion Test: Needs to be converted manually later to test Conversion Gate.
    {
        'FirstName': 'Ethan',
        'LastName': 'Chen',
        'Company': 'Circuit Dynamics',
        'LeadSource': 'Web',
        'Product_Interest__c': 'Circuit Boards',
        'Budget_Confirmed__c': 'FALSE',
        'Test_Case': 'Conversion Gate Test'
    },
]

# --- Write to CSV ---
filename = 'next_gen_test_leads.csv'

# Define all required fields, including the standard ones not used in our custom fields
fieldnames = [
    'FirstName', 'LastName', 'Company', 'Email', 'Phone', 
    'LeadSource', 'Product_Interest__c', 'Budget_Confirmed__c', 'Test_Case'
]

with open(filename, 'w', newline='') as csvfile:
    writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
    writer.writeheader()

    for lead in test_leads:
        # Populate missing standard fields (Email/Phone) if they weren't explicitly blanked for the test
        if 'Email' not in lead or 'Email' == '':
            email, phone = generate_contact_info(f"{lead['FirstName']} {lead['LastName']}")
            lead['Email'] = email
            lead['Phone'] = phone
        
        # Ensure custom fields are present for all rows to match the header
        lead.setdefault('Product_Interest__c', random.choice(PRODUCT_INTERESTS))
        lead.setdefault('Budget_Confirmed__c', random.choice(['TRUE', 'FALSE']))

        writer.writerow(lead)

print(f"✅ Success! Test data generated and saved to '{filename}'")
print("\n--- Test Lead Cases ---")
for i, lead in enumerate(test_leads):
    print(f"{i+1}. {lead['Test_Case']}: {lead['FirstName']} {lead['LastName']} ({lead['Company']})")