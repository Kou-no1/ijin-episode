# Browser and print QA
Development branch only. No production deployment or actual student records.
Run `node scripts/browser-qa.cjs` with Node 22, playwright-core 1.51.1, Google Chrome, pdfinfo and Japanese fonts. Use CHROME_PATH if necessary.
The script serves the checked-out repository on localhost, blocks external network requests, uses synthetic storage data, and tests the actual app and print pages. Screenshots and PDFs are retained as GitHub Actions artifacts for seven days.
Coverage: 320/390/768/1440px notebook layout, legacy data, reading navigation, drafts, save/reload, failed storage writes, deletion/cancel, teacher hub direct link, monochrome, page count and A4 dimensions. These are automated browser/layout checks, not human visual review, physical device validation, factual review or a publication approval.
