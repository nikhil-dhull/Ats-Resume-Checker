# API Reference

Base URL: `http://localhost/api/v1`  
Interactive docs: `http://localhost/docs`

## Authentication

All protected endpoints require:
```
Authorization: Bearer <access_token>
```

### Register
`POST /auth/register`
```json
{
  "email": "user@example.com",
  "password": "mypassword",
  "full_name": "Jane Smith",
  "github_username": "janesmith"
}
```

### Login
`POST /auth/login` (form-data: `username`, `password`)

Response:
```json
{ "access_token": "eyJ...", "token_type": "bearer", "expires_in": 1800 }
```

---

## Analysis

### Start Analysis
`POST /analysis/`
```json
{
  "analysis_type": "github",
  "github_username": "torvalds",
  "target_role": "Senior Systems Engineer"
}
```
Returns `{ "analysis_id": "...", "status": "pending" }` immediately.

### Poll Status
`GET /analysis/{analysis_id}`

Returns full analysis doc including `result` when `status = "completed"`.

### List Analyses
`GET /analysis/?page=1&page_size=10`

---

## GitHub

### Validate Username
`GET /github/validate/{username}` — No auth required.

### Fetch Profile
`GET /github/profile/{username}` — Auth required.

---

## Resume

### Analyze Resume
`POST /resume/analyze` — multipart/form-data  
Fields: `file` (PDF/DOCX/TXT), `target_role` (optional string)

---

## Recommendations

### Get Recommendations
`GET /recommendations/{analysis_id}` — Auth required.

Returns array of recommendations with `category`, `priority`, `action_items`, `resources`.
