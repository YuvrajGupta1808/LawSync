# Browsing Agent Architecture

## Overview
AI-powered form filling and web automation using Yutori Browsing API with Strands Agents.

## System Flow

### 1. Form Discovery Phase
```
User provides URL → Agent analyzes page → Detects form fields → Returns schema
```

### 2. Data Collection Phase
```
User provides data → System maps data to fields → Validates completeness
```

### 3. Execution Phase
```
Create browsing task → Agent fills form → Returns results
```

## Components

### A. Form Analyzer Agent (Strands)
**Purpose**: Analyze a webpage and extract form structure

**Input**:
- URL of the page
- Optional: specific form selector

**Output**:
```json
{
  "forms": [
    {
      "form_id": "contact-form",
      "fields": [
        {
          "name": "full_name",
          "type": "text",
          "label": "Full Name",
          "required": true,
          "placeholder": "John Doe"
        },
        {
          "name": "email",
          "type": "email",
          "label": "Email Address",
          "required": true,
          "validation": "email"
        },
        {
          "name": "phone",
          "type": "tel",
          "label": "Phone Number",
          "required": false
        },
        {
          "name": "message",
          "type": "textarea",
          "label": "Message",
          "required": true
        }
      ],
      "submit_button": "Submit"
    }
  ]
}
```

### B. Form Filler Agent (Strands)
**Purpose**: Execute form filling using Yutori Browsing API

**Input**:
- URL
- Form data mapping
- Task description

**Output**:
- Task ID
- Status updates
- Screenshots
- Success/failure result

## Data Flow

### Step 1: Analyze Form
```python
# User provides URL
url = "https://example.com/contact"

# Agent analyzes and returns form schema
form_schema = analyze_form(url)
```

### Step 2: Collect User Data
```python
# Frontend presents form fields to user
user_data = {
    "full_name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "message": "I'm interested in your services"
}
```

### Step 3: Execute Form Filling
```python
# Create browsing task with structured data
task = create_browsing_task(
    url=url,
    task="Fill out the contact form",
    form_data=user_data,
    form_schema=form_schema
)
```

## Yutori API Integration

### Create Task Endpoint
```
POST /v1/browsing/tasks
```

**Request Body**:
```json
{
  "task": "Fill out the contact form with the provided information. Full Name: John Doe, Email: john@example.com, Phone: +1234567890, Message: I'm interested in your services. After filling, click the Submit button.",
  "start_url": "https://example.com/contact"
}
```

### Get Status Endpoint
```
GET /v1/browsing/tasks/{task_id}
```

**Response**:
```json
{
  "task_id": "task_123",
  "status": "succeeded",
  "result": "Form submitted successfully",
  "structured_result": {
    "fields_filled": 4,
    "submission_status": "success",
    "confirmation_message": "Thank you for contacting us"
  },
  "webhook_url": "https://example.com/webhook"
}
```

## Strands Agent Prompt Strategy

### Form Analysis Prompt
```
You are a form analysis expert. Analyze the webpage at {url} and identify all form fields.

For each form field, extract:
1. Field name/id
2. Field type (text, email, tel, textarea, select, checkbox, radio)
3. Label text
4. Whether it's required
5. Placeholder text
6. Any validation hints

Return a structured JSON schema of all forms on the page.
```

### Form Filling Prompt
```
You are a form filling assistant. Your task is to:

1. Navigate to: {url}
2. Locate the form with these fields: {field_list}
3. Fill each field with the corresponding data:
   {data_mapping}
4. Verify all required fields are filled
5. Click the submit button
6. Confirm submission success

Be precise and wait for page loads between actions.
```

## Implementation Phases

### Phase 1: Basic Form Filling (MVP)
- User provides URL + manual data entry
- Simple text field filling
- Submit button clicking

### Phase 2: Smart Form Detection
- Automatic form field discovery
- Dynamic form generation in UI
- Field type detection

### Phase 3: Advanced Features
- Multi-page forms
- File uploads
- CAPTCHA handling (manual intervention)
- Conditional fields
- Form validation handling

### Phase 4: Intelligence Layer
- Auto-fill from user profile
- Learn from previous submissions
- Suggest data based on context
- Batch form filling

## Security Considerations

1. **Data Privacy**: Never store sensitive form data
2. **API Keys**: Secure storage of Yutori API keys
3. **Rate Limiting**: Respect API limits
4. **Validation**: Validate all user inputs
5. **Logging**: Log actions without sensitive data

## Error Handling

1. **Form Not Found**: Guide user to correct URL
2. **Field Mismatch**: Notify user of missing/extra fields
3. **Submission Failed**: Provide error details and retry option
4. **Timeout**: Set reasonable timeouts and notify user
5. **API Errors**: Graceful degradation with clear messages
