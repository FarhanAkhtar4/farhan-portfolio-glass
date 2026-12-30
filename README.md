# Farhan Akhtar Makandar — Portfolio

Optical Glass portfolio. Next.js App Router, TypeScript strict, Tailwind, Framer Motion, Lucide.

## Run
```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm run start
```

## Update content
All profile/project/skill data lives in `data/portfolio.ts` (single source of truth).
Resume PDF: `public/resume/Farhan_Akhtar_Resume.pdf` (download buttons bind to `/resume/Farhan_Akhtar_Resume.pdf`).

## Notes
- Print stylesheet outputs a clean ATS resume (Print Resume button).
- Architecture drawers + resume modal: Esc to close, focus restored.
- Respects prefers-reduced-motion.
