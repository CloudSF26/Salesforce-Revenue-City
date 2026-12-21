<h1>Salesforce Lead-to-Revenue Process</h1>

An interactive, city-based Salesforce business process simulator that visualizes the complete Lead-to-Revenue lifecycle.

Travel through six business districts and 23 interconnected business processes, following a single customer transaction from the initial marketing campaign to financial reporting.

Each building represents a business process, and the journey illustrates how customer information, products, quotations, contracts, invoices and payments are connected across the enterprise.
_________________________________________________________________________________________________________________________________________________________________________________________________
**🌐 Live Demonstration**

**OPEN LINK IN INCOGNITO WINDOW** || Visit: [https://ashish-9134-sf-dev-ed.develop.my.site.com/revenuecity]

No Salesforce login is required when guest access is configured.

Use the link and interact with Experience Cloud site and follow the entire simulated Salesforce's Sales and Revenue process with a mock transaction 

The application is built using Salesforce Experience Cloud and Lightning Web Components (LWC). All business records and financial transactions are simulated.
Business scenario
A software company sells 100 enterprise software licenses to ABC Corporation through a 12-month subscription.
Transaction details	Value
Customer	ABC Corporation
Product	Enterprise Software License
Quantity	100
Subscription duration	12 months
List price per license	$100/month
Discount	10%
Monthly billing	$9,000
Total contract value	$108,000
_________________________________________________________________________________________________________________________________________________________________________________________________
**🧭 How to Navigate**

Begin at the illuminated START gate and follow the vehicle as it travels through the city.
Control	Description
NEXT STEP →	Advance to the next business process
← Previous	Return to the previous step
↻ Reset	Restart the journey
☀ Day / 🌙 Night	Switch between city themes
Journey View	Zoom into the active business location
City Overview	View the entire city
Show / Hide Transaction	Display or collapse the transaction details
Related Records	Explore connected business records
Record History	Review record status changes
_________________________________________________________________________________________________________________________________________________________________________________________________
**Visual indicators**

- 🟡 Illuminated building — Current business process.
- ✅ Green checkmark — Completed business process.
- 🚗 Moving vehicle — Transaction progression.
- 🛣️ Highlighted road — Journey completed so far.
🏙️ End-to-End Business Process Flow
The city is organized into six districts representing different stages of the customer and revenue lifecycle.
```mermaid
flowchart TD
    START([🚦 PROCESS START])

    subgraph D1["01 · Marketing & Customer Acquisition"]
        A1[01. Campaign]
        A2[02. Lead]
        A3[03. Lead Qualification]
        A4[04. Lead Conversion]
        A1 --> A2 --> A3 --> A4
    end

    subgraph D2["02 · Sales Cloud"]
        B1[05. Account & Contact]
        B2[06. Opportunity]
        B3[07. Opportunity Products]
        B1 --> B2 --> B3
    end

    subgraph D3["03 · Revenue Cloud — CPQ"]
        C1[08. Product Configuration]
        C2[09. Pricing & Discounting]
        C3[10. Quote]
        C4[11. Quote Approval]
        C5[12. Customer Acceptance]
        C1 --> C2 --> C3 --> C4 --> C5
    end

    subgraph D4["04 · Contract & Order Management"]
        D41[13. Contract / Agreement]
        D42[14. Order & Order Products]
        D43[15. Order Fulfillment]
        D44[16. Asset / Subscription]
        D41 --> D42 --> D43 --> D44
    end

    subgraph D5["05 · Revenue Cloud — Billing"]
        E1[17. Billing Schedule]
        E2[18. Invoice & Invoice Lines]
        E3[19. Payment Collection]
        E4[20. Payment Allocation]
        E1 --> E2 --> E3 --> E4
    end

    subgraph D6["06 · Financial Management"]
        F1[21. Revenue Recognition]
        F2[22. General Ledger / ERP]
        F3[23. Financial Reporting]
        F1 --> F2 --> F3
    end

    END([🏁 PROCESS END])

    START --> A1
    A4 --> B1
    B3 --> C1
    C5 --> D41
    D44 --> E1
    E4 --> F1
    F3 --> END

    style START fill:#16a34a,color:#fff,stroke:#15803d
    style END fill:#16a34a,color:#fff,stroke:#15803d

    style D1 fill:#f3e8ff,stroke:#9333ea,color:#581c87
    style D2 fill:#e0f2fe,stroke:#0284c7,color:#075985
    style D3 fill:#ffedd5,stroke:#ea580c,color:#9a3412
    style D4 fill:#ccfbf1,stroke:#0d9488,color:#115e59
    style D5 fill:#dcfce7,stroke:#16a34a,color:#166534
    style D6 fill:#fef3c7,stroke:#d97706,color:#92400e
```
_________________________________________________________________________________________________________________________________________________________________________________________________
**🛠️ Technology Stack**

Salesforce Experience Cloud • Lightning Web Components • Lightning Web Runtime • JavaScript • HTML • CSS • SVG • Salesforce Static Resources

_________________________________________________________________________________________________________________________________________________________________________________________________
Developed By 
Ashish Kumar
