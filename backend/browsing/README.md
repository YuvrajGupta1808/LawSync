# Browsing Agent - AI-Powered Form Filling

Intelligent web automation and form filling using Yutori Browsing API with Strands Agents.

## Features

- 🤖 **AI Form Analysis**: Automatically detect form fields on any webpage
- ✍️ **Smart Form Filling**: Generate intelligent prompts for accurate form completion
- 🔄 **Task Management**: Create, monitor, and manage browsing tasks
- 🎯 **Strands Integration**: Leverage Strands Agents for intelligent automation
- 📊 **Status Tracking**: Real-time task status and results

## Architecture

```
┌─────────────┐
│   Frontend  │
│   (React)   │
└──────┬──────┘
       │
       ├─────────────────────────────────┐
       │                                 │
┌──────▼──────┐                  ┌──────▼──────┐
│  Analyze    │                  │   Create    │
│   Form      │                  │    Task     │
└──────┬──────┘                  └──────┬──────┘
       │                                 │
┌──────▼──────────────────────────────┬─▼──────┐
│         Browsing Agent API           │        │
│  ┌────────────────┐  ┌─────────────┐│        │
│  │ Form Analyzer  │  │ Form Filler ││        │
│  │ Agent (Strands)│  │Agent(Strands)│        │
│  └────────────────┘  └─────────────┘│        │
└──────────────────────────────────────┼────────┘
                                       │
                              ┌────────▼────────┐
                              │  Yutori API     │
                              │ (n1 Browsing)   │
                              └─────────────────┘
```

## Setup

### 1. Install Dependencies

```bash
cd backend/browsing
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
YUTORI_API_KEY=your_yutori_api_key
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o
PORT=8002
```

### 3. Run the Server

```bash
python api/server.py
```

Server will start on `http://localhost:8002`

API docs available at `http://localhost:8002/docs`

## API Endpoints

### 1. Analyze Form

Detect form fields on a webpage using AI.

```bash
POST /api/forms/analyze
```

**Request:**
```json
{
  "url": "https://example.com/contact",
  "description": "Contact form for customer inquiries"
}
```

**Response:**
```json
{
  "form_type": "contact",
  "form_name": "Contact Form",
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
      "required": true
    },
    {
      "name": "message",
      "type": "textarea",
      "label": "Message",
      "required": true
    }
  ],
  "submit_button_text": "Submit"
}
```

### 2. Create Task

Create a browsing task to fill a form.

```bash
POST /api/tasks/create
```

**Request:**
```json
{
  "url": "https://example.com/contact",
  "description": "Fill out contact form",
  "form_data": {
    "full_name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "message": "I'm interested in your services"
  },
  "use_smart_prompt": true
}
```

**Response:**
```json
{
  "task_id": "task_abc123",
  "status": "queued",
  "message": "Browsing task created successfully",
  "yutori_task_url": "https://yutori.com/tasks/task_abc123"
}
```

### 3. Get Task Status

Check the status of a browsing task.

```bash
GET /api/tasks/{task_id}/status
```

**Response:**
```json
{
  "task_id": "task_abc123",
  "status": "succeeded",
  "result": "Form submitted successfully",
  "structured_result": {
    "fields_filled": 4,
    "submission_status": "success"
  }
}
```

## Usage Examples

### Example 1: Simple Contact Form

```python
import httpx
import asyncio

async def fill_contact_form():
    async with httpx.AsyncClient() as client:
        # Create task
        response = await client.post(
            "http://localhost:8002/api/tasks/create",
            json={
                "url": "https://example.com/contact",
                "description": "Fill contact form",
                "form_data": {
                    "name": "John Doe",
                    "email": "john@example.com",
                    "message": "Hello!"
                },
                "use_smart_prompt": True
            }
        )
        
        task = response.json()
        task_id = task["task_id"]
        print(f"Task created: {task_id}")
        
        # Poll for status
        while True:
            status_response = await client.get(
                f"http://localhost:8002/api/tasks/{task_id}/status"
            )
            status = status_response.json()
            
            print(f"Status: {status['status']}")
            
            if status["status"] in ["succeeded", "failed"]:
                print(f"Result: {status.get('result')}")
                break
            
            await asyncio.sleep(5)

asyncio.run(fill_contact_form())
```

### Example 2: Job Application Form

```python
async def fill_job_application():
    form_data = {
        "first_name": "Jane",
        "last_name": "Smith",
        "email": "jane.smith@email.com",
        "phone": "+1-555-0123",
        "position": "Software Engineer",
        "experience_years": "5",
        "cover_letter": "I am excited to apply for this position...",
        "resume": "path/to/resume.pdf"  # Note: File uploads need special handling
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:8002/api/tasks/create",
            json={
                "url": "https://company.com/careers/apply",
                "description": "Submit job application",
                "form_data": form_data,
                "use_smart_prompt": True
            }
        )
        
        return response.json()
```

### Example 3: Survey Form

```python
async def fill_survey():
    form_data = {
        "satisfaction": "Very Satisfied",
        "recommend": "Yes",
        "comments": "Great service!",
        "email": "customer@email.com"
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:8002/api/tasks/create",
            json={
                "url": "https://example.com/survey",
                "description": "Complete customer satisfaction survey",
                "form_data": form_data,
                "use_smart_prompt": True
            }
        )
        
        return response.json()
```

## Strands Agent Prompts

### Form Analyzer Prompt Strategy

The Form Analyzer Agent uses this approach:

1. **Analyze URL pattern**: Extract clues from the URL structure
2. **Identify form type**: Contact, registration, survey, application, etc.
3. **Predict fields**: Based on form type and common patterns
4. **Determine requirements**: Which fields are typically required
5. **Generate schema**: Return structured JSON

### Form Filler Prompt Strategy

The Form Filler Agent generates prompts like:

```
Navigate to https://example.com/contact and fill out the form with the following information:

Full Name: John Doe
Email Address: john@example.com
Phone Number: +1234567890
Message: I'm interested in your services

After filling all fields, locate and click the submit button. 
Wait for the submission to complete and confirm success.
```

## Advanced Features

### Custom Form Analysis

```python
# Analyze a specific form with context
response = await client.post(
    "http://localhost:8002/api/forms/analyze",
    json={
        "url": "https://example.com/complex-form",
        "description": "Multi-step registration form with file upload and payment"
    }
)
```

### Batch Form Filling

```python
# Fill multiple forms with same data
urls = [
    "https://site1.com/contact",
    "https://site2.com/inquiry",
    "https://site3.com/feedback"
]

tasks = []
for url in urls:
    response = await client.post(
        "http://localhost:8002/api/tasks/create",
        json={
            "url": url,
            "description": "Fill contact form",
            "form_data": common_data,
            "use_smart_prompt": True
        }
    )
    tasks.append(response.json())
```

## Error Handling

The API provides detailed error messages:

```json
{
  "detail": "Form analysis failed: Unable to detect form fields"
}
```

Common errors:
- `500`: Server error (check logs)
- `400`: Invalid request (check request format)
- `404`: Task not found
- `401`: Invalid API key

## Best Practices

1. **Always validate URLs**: Ensure URLs are accessible
2. **Provide context**: Use the `description` field for better analysis
3. **Handle timeouts**: Browsing tasks can take time
4. **Check status regularly**: Poll every 5-10 seconds
5. **Secure API keys**: Never commit `.env` files
6. **Test forms manually first**: Understand the form before automating

## Limitations

- **CAPTCHA**: Cannot handle CAPTCHA automatically
- **File uploads**: Limited support for file uploads
- **Dynamic forms**: May struggle with heavily dynamic forms
- **Rate limits**: Respect Yutori API rate limits
- **Authentication**: Cannot handle login-protected forms yet

## Troubleshooting

### Agent not responding
- Check OpenAI API key is valid
- Verify internet connection
- Check API rate limits

### Task fails immediately
- Verify URL is accessible
- Check form data format
- Review Yutori API logs

### Form not filled correctly
- Provide more detailed description
- Check field names match
- Test with simpler forms first

## Future Enhancements

- [ ] Multi-page form support
- [ ] File upload handling
- [ ] CAPTCHA detection and notification
- [ ] Form validation error handling
- [ ] Screenshot capture at each step
- [ ] Retry logic for failed tasks
- [ ] Webhook notifications
- [ ] Form template library

## Support

For issues or questions:
1. Check the API docs at `/docs`
2. Review the logs in `logs/`
3. Test with the provided examples
4. Check Yutori API status

## License

MIT License - See LICENSE file for details
