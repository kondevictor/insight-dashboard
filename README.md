# Document & Image Insight Dashboard

A simple full-stack web app built with **Next.js** that lets a user upload a
file (text, image, PDF, or Word document), stores it locally, runs a basic
analysis on it, and displays aggregate statistics across all uploads on a
dashboard.

---

## Features

- **Upload page** — pick a file, click **Process File**, and see the
  extracted metadata immediately.
- **Local storage** — uploaded files are saved to an `/uploads` directory on
  disk; metadata about each file is recorded in a local **SQLite** database.
- **Automatic analysis on upload**:
  - Text files (`.txt`, `.md`, `.csv`, `.json`) → word count, character
    count, line count.
  - Image files (`.jpg`, `.png`, `.gif`, `.webp`) → width, height, format.
  - PDF / Word / other files → basic file size metadata (no specialized
    parser implemented yet — see [Reflection](#reflection)).
- **Analytics dashboard** — total uploads, uploads grouped by file type,
  average size/word count/dimensions across all uploads, and a list of
  recent uploads.
- **REST API** that can be tested independently in Postman.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) |
| Database | SQLite via `better-sqlite3` |
| Image metadata | `sharp` |
| Styling | Tailwind CSS |
| Package manager | npm |

---

## Project Structure

```
insight-dashboard/
├── app/
│   ├── page.js                     # Upload page (client component)
│   ├── dashboard/
│   │   └── page.js                 # Analytics dashboard page
│   └── api/
│       ├── upload/
│       │   └── route.js            # POST /api/upload
│       ├── analytics/
│       │   └── route.js            # GET /api/analytics
│       └── uploads/[id]/
│           └── route.js            # DELETE /api/uploads/:id (bonus)
├── lib/
│   ├── db.js                       # SQLite connection + schema setup
│   └── processors/
│       ├── BaseProcessor.js        # Base class w/ default process()
│       ├── TextProcessor.js        # extends BaseProcessor
│       ├── ImageProcessor.js       # extends BaseProcessor
│       └── index.js                # factory: picks the right processor
├── uploads/                        # Uploaded files are stored here (gitignored)
├── data/                           # app.db (SQLite file) lives here (gitignored)
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm (comes with Node.js)

### 1. Install dependencies
```bash
npm install
```

### 2. Run the development server
```bash
npm run dev
```

### 3. Open the app
- Upload page: [http://localhost:3000](http://localhost:3000)
- Dashboard: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

Upload a file on the home page, click **Process File**, and its metadata
will appear on screen. Then visit the dashboard to see it reflected in the
aggregate stats.

No environment variables or API keys are required to run this project —
everything runs locally against a SQLite file created automatically on
first run at `data/app.db`.

---

## REST API Reference

### `POST /api/upload`
Uploads a file, saves it to `/uploads`, runs the matching processor, and
stores a record in the database.

- **Body:** `multipart/form-data` with a single field named `file`
- **Success response** `201`:
  ```json
  {
    "success": true,
    "id": 1,
    "category": "text",
    "result": { "wordCount": 42, "charCount": 231, "lineCount": 6 }
  }
  ```
- **Error responses** `400`: missing file, unsupported file type, or file
  over the 10MB size limit.

### `GET /api/analytics`
Returns aggregate statistics across all stored uploads.

- **Success response** `200`:
  ```json
  {
    "total": 5,
    "byType": [
      { "file_category": "text", "count": 3 },
      { "file_category": "image", "count": 2 }
    ],
    "averages": {
      "avgSizeBytes": 15234.4,
      "avgWordCount": 128.3,
      "avgCharCount": 745.1,
      "avgWidth": 1024,
      "avgHeight": 768
    },
    "recent": [
      { "id": 5, "original_name": "photo.png", "file_category": "image", "size_bytes": 204800, "created_at": "2026-07-10T09:00:00.000Z" }
    ]
  }
  ```

### `DELETE /api/uploads/:id` *(bonus)*
Deletes an upload's database record and its file from disk.

- **Success response** `200`: `{ "success": true }`
- **Error response** `404`: upload not found

### Testing with Postman
1. Open Postman and create a new request.
2. **POST** `http://localhost:3000/api/upload` → Body tab → select
   `form-data` → add key `file`, set its type to **File**, choose a file
   from your computer → **Send**.
3. **GET** `http://localhost:3000/api/analytics` → **Send** → confirm the
   counts/averages update after each upload.
4. *(Bonus)* **DELETE** `http://localhost:3000/api/uploads/1` → **Send** →
   confirm the record and file are removed.

---

## Database Schema

A single `uploads` table in SQLite (`data/app.db`):

| Column | Type | Notes |
|---|---|---|
| id | INTEGER PK | Auto-increment |
| original_name | TEXT | Name of the file as uploaded |
| stored_name | TEXT | Unique name used on disk in `/uploads` |
| mime_type | TEXT | Browser-reported MIME type |
| file_category | TEXT | `text`, `image`, `pdf`, `word`, or `other` |
| size_bytes | INTEGER | File size in bytes |
| word_count | INTEGER | Text files only |
| char_count | INTEGER | Text files only |
| line_count | INTEGER | Text files only |
| width | INTEGER | Image files only |
| height | INTEGER | Image files only |
| format | TEXT | Image files only |
| extra_json | TEXT | Full raw processor result, JSON-encoded |
| created_at | TEXT | ISO timestamp |

---

## Design Notes: Object-Oriented Processors

File analysis is handled by a small class hierarchy under `lib/processors/`:

- **`BaseProcessor`** — the base class. Its constructor stores the file
  path, and its `process()` method provides a sensible default (basic file
  stats only). This means `BaseProcessor` can be used directly as a
  fallback for file types with no specialized analysis (PDF, Word, other),
  instead of needing a separate "generic" class.
- **`TextProcessor extends BaseProcessor`** — overrides `process()` to
  compute word count, character count, and line count.
- **`ImageProcessor extends BaseProcessor`** — overrides `process()` to
  read width, height, and format via `sharp`.
- **`getProcessor()`** (in `lib/processors/index.js`) — a factory function
  that inspects the uploaded file's MIME type/extension and returns the
  correct processor instance. This keeps the API route free of
  type-checking logic — it just calls `processor.process()`.

---

## Reflection

Building this in a short amount of time meant keeping scope tight: the
biggest early hurdle was getting `better-sqlite3` and `sharp` (both native
Node modules) to install cleanly, and learning that Next.js App Router
route handlers can read `multipart/form-data` uploads natively via
`request.formData()` without needing a separate parsing library. Structuring
the analysis logic as a small class hierarchy (`BaseProcessor` →
`TextProcessor` / `ImageProcessor`) made the upload route itself very thin —
it just asks a factory function for the right processor and calls
`process()`, without needing to know how each file type is actually
analyzed. With more time, I'd add real PDF text extraction and Word
document parsing instead of falling back to basic file-size metadata,
pagination on the dashboard's recent uploads list, and a proper chart
visualization instead of a table.

---

## Bonus Features Implemented

- [ ] `DELETE /api/uploads/:id` endpoint + delete button on dashboard
- [ ] Input validation (file size limit, allowed extensions)
- [ ] Unit test for a processor
- [ ] Chart visualization on the dashboard

*(Check off whichever of these you actually built before submitting.)*

---

## License

This project was built as a coding assignment and is provided as-is for
educational purposes.
"# insight-dashboard-2" 
"# insight-dashboard" 
