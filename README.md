# Salesforce Revenue City

Follow a simulated sale of 100 enterprise licenses to ABC Corporation through six districts and 23 business steps. The city runs in Lightning Web Components on Experience Cloud. All records and financial calculations stay in the browser. The simulator uses no Apex or live customer records.

## Explore the city

Open `journey-city.html` directly in a browser for the standalone prototype. The Salesforce version lives in `force-app/main/default/lwc`. Use **Next Step** to advance, **Previous** to revisit earlier record states and **Reset** to restart. The transaction panel links related records. Day and Night switch the artwork without restarting the journey.

## Test locally

With Node.js and npm installed, run `npm install` followed by `npm test`. The Jest tests cover navigation, record relationships and financial calculations. They simulate the map geometry. Check the actual layout and animation in Experience Builder Preview.

## Install in Experience Cloud

Use Salesforce CLI with an authenticated target org that supports API 68.0. To deploy just the four LWC bundles and two static resources, run the following command after substituting your org alias.

```sh
sf project deploy start --manifest manifest/revenue-city.xml --target-org YOUR_ORG_ALIAS
```

Add **Salesforce Revenue City** to a full-width section of a dedicated LWR site in Experience Builder. Preview both themes, toggle the transaction panel and verify that navigation fits below the site header. Site creation, access settings and publication are separate from component deployment.

## Guest access

The simulator needs no business object permissions. The profile under `force-app/main/default/profiles` is a partial, org-specific set of revocations. The JSON under `scripts/revenue-city` describes the guest file-access setting for the Revenue City network. Neither is in the component manifest. Review dependencies and profile names before using these in another org. Avoid deploying the full source directory indiscriminately.
