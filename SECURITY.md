# Security Policy

## Supported Versions

Currently, only the latest version of Don'tForgetMy receives security updates.

| Version | Supported          |
| ------- | ------------------ |
| Latest  | :white_check_mark: |
| < Latest| :x:                |

## Reporting a Vulnerability

We take the security of Don'tForgetMy seriously. If you discover a security vulnerability, please follow these steps:

### How to Report

1. **Do NOT** open a public GitHub issue for security vulnerabilities
2. Instead, please report security issues by creating a private security advisory on GitHub:
   - Go to the Security tab
   - Click "Report a vulnerability"
   - Fill out the advisory form with details

Alternatively, you can email the maintainers directly (contact info in repository).

### What to Include

Please include the following information in your report:

- Description of the vulnerability
- Steps to reproduce the issue
- Potential impact
- Suggested fix (if you have one)
- Your contact information

### What to Expect

- We will acknowledge receipt of your vulnerability report within 48 hours
- We will provide a more detailed response within 7 days
- We will work on a fix and keep you updated on the progress
- Once the vulnerability is fixed, we will publicly disclose it (with credit to you, if desired)

## Security Best Practices for Users

Since Don'tForgetMy stores data locally in your browser:

- Keep your browser up to date
- Use a secure device
- Be cautious when exporting data (exported files contain your unencrypted data)
- Clear your browser data if you stop using the app and want to remove all data
- Use browser-level encryption if your device supports it

## Privacy

Don'tForgetMy is designed with privacy in mind:

- All data is stored locally in IndexedDB (no server storage)
- No data is transmitted to external servers
- No tracking or analytics (unless explicitly added and disclosed)
- No third-party scripts or services (except for necessary dependencies)

## Dependencies

We regularly update dependencies to address security vulnerabilities. If you notice an outdated or vulnerable dependency, please report it.
