# Real-World Data Collection Guidelines - ServicePrint-X

> [!IMPORTANT]
> **Data Privacy & Anonymization Requirements**

When introducing operational repair records from a real-world repair business into ServicePrint-X, you MUST strictly adhere to the following rules:

1. **Obtain Explicit Business Permission**: Ensure the business owner or service manager has authorized data collection.
2. **Use Anonymized Job IDs**: Use artificial format IDs like `REAL-JOB-001`, `REAL-JOB-002`.
3. **NEVER Include Personally Identifiable Information (PII)**:
   - NO customer names
   - NO phone numbers
   - NO email addresses
   - NO home or delivery addresses
   - NO IMEI or serial numbers
   - NO payment or financial records
4. **No Data Fabrication**: Never fabricate fake missing observations into real-world dataset files.
5. **Dataset Source Labeling**: Real-world uploaded data will be stored with `dataset_source = REAL_WORLD_USER_COLLECTED`.
