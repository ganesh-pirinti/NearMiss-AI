# Security policy

## Scope

This repository is a local frontend prototype. It currently has no backend API, authentication service, database, remote video upload or model-serving endpoint.

## Reporting a vulnerability

Please do not publish sensitive vulnerability details, exposed credentials or real footage in a public issue. Contact the repository maintainer privately through the contact method listed on the Git hosting profile. Include affected files or flows, impact, reproduction steps and a proposed mitigation when possible.

## Security expectations for future integrations

- Never commit secrets or credentials. Use environment variables and a managed secret store.
- Apply authentication and role-based access controls to media and review records.
- Validate media type, size, duration and decoder behaviour server-side before processing.
- Use secure transport, least privilege, audit logging, defined retention and deletion processes.
- Restrict access to identifiable video and document authorisation for every source.
- Treat uploaded media and metadata as untrusted input; isolate and monitor processing workers.
- Perform privacy and threat modelling before collecting operational footage.

## Demo disclosure

The current file chooser only updates the browser UI with a local filename. It does not upload, persist or analyse the selected file. Production use would require a separately designed and reviewed ingestion and processing service.
