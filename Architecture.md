# Scout Agent - Final Setup & Integration Guide

## ✅ Complete System Overview

A fully integrated Scout Agent system with:
- **Backend**: Strands Agent with Gemini 2.5 Flash
- **Frontend**: React UI with real-time scout management
- **API**: Yutori scouting platform integration

## 🏗️ Architecture

```
User → Frontend (React) → Backend (FastAPI + Strands) → Yutori API
                              ↓
                         Gemini 2.5 Flash
```

## 📦 What's Included

### Backend Features
✅ Gemini 2.5 Flash LLM integration  
✅ 3-4 enhanced prompt generation  
✅ Full Yutori API integration (6 tools)  
✅ RESTful API with FastAPI  
✅ Error handling & validation  

### Frontend Features
✅ Scout creation with enhanced prompts  
✅ Scouts list with status badges  
✅ Scout updates viewer  
✅ Delete scouts  
✅ Search & filter  
✅ Loading states & animations  
✅ Toast notifications  

## 🚀 Quick Setup

### 1. Backend Setup

```bash
cd backend/scout

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
```

Edit `.env`:
```env
# Yutori API
YUTORI_API_KEY=your_yutori_key_here

# Gemini API
GEMINI_API_KEY=your_gemini_key_here

# Model Config
MODEL_PROVIDER=gemini
MODEL_NAME=gemini-2.0-flash-exp

# Server
HOST=0.0.0.0
PORT=8000
```

**Get API Keys:**
- **Yutori**: https://scouts.yutori.com → Settings → Billing
- **Gemini**: https://aistudio.google.com/app/apikey

Start server:
```bash
./run.sh
# Or: python api/server.py
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

Edit `.env`:
```env
VITE_SCOUT_API_URL=http://localhost:8000
```

Start frontend:
```bash
npm run dev
```

### 3. Verify Setup

```bash
# Test backend health
curl http://localhost:8000/health

# Test enhance endpoint
curl -X POST http://localhost:8000/enhance \
  -H "Content-Type: application/json" \
  -d '{"query": "Monitor Tesla news"}'
```

Open browser: http://localhost:5173

## 📋 Complete User Flow

### 1. Create a Scout

1. Click "New Scout" button
2. Enter query: "Monitor Tesla news"
3. Click "Generate Enhanced Prompts"
4. Wait for 3-4 options to appear
5. Click any option to create scout
6. See success notification
7. Scout appears in list

### 2. View Scout Updates

1. Find scout in list
2. Click "View Updates" button
3. Modal opens with updates
4. See content and citations
5. Click sources to visit URLs

### 3. Delete a Scout

1. Find scout in list
2. Click "Delete" button
3. Confirm deletion
4. Scout is removed

### 4. Search Scouts

1. Type in search bar
2. Results filter in real-time
3. Search by name or query

## 🔌 API Endpoints

### POST /enhance
Generate enhanced prompts

**Request:**
```json
{
  "query": "Monitor AI developments"
}
```

**Response:**
```json
{
  "enhanced_prompts": [
    "Tell me about the latest AI news, research papers, product launches...",
    "Monitor AI breakthroughs in machine learning, neural networks...",
    "Track AI company announcements, funding rounds, acquisitions..."
  ]
}
```

### POST /scouts
Create a scout

**Request:**
```json
{
  "query": "Monitor AI developments...",
  "output_interval": 86400,
  "user_timezone": "America/Los_Angeles"
}
```

**Response:**
```json
{
  "scout_id": "uuid",
  "query": "Monitor AI developments...",
  "display_name": "AI Developments",
  "next_run": "2026-01-17T10:00:00Z",
  "created_at": "2026-01-16T10:00:00Z"
}
```

### GET /scouts
List all scouts

**Response:**
```json
{
  "scouts": [
    {
      "id": "uuid",
      "query": "Monitor...",
      "display_name": "Scout Name",
      "status": "active",
      "created_at": "2026-01-16T10:00:00Z",
      "next_output_timestamp": "2026-01-17T10:00:00Z",
      "output_interval": 86400
    }
  ],
  "total": 1
}
```

### GET /scouts/{id}/updates
Get scout updates

**Response:**
```json
{
  "updates": [
    {
      "id": "update-id",
      "timestamp": 1737676800,
      "content": "Update content...",
      "citations": [
        {
          "id": "cite-id",
          "url": "https://example.com",
          "preview_data": {}
        }
      ]
    }
  ],
  "total_updates": 1,
  "next_cursor": null,
  "prev_cursor": null
}
```

### DELETE /scouts/{id}
Delete a scout

**Response:**
```json
{
  "message": "Scout deleted successfully"
}
```

## 🎨 Frontend Components

### ScoutAgent.tsx
Main component with:
- Scout creation modal
- Scouts list display
- Updates viewer modal
- Search functionality
- Delete confirmation

### scoutApi.ts
API client with functions:
- `enhancePrompt(query)`
- `createScout(query, interval, timezone)`
- `listScouts()`
- `getScout(id)`
- `getScoutUpdates(id, pageSize)`
- `deleteScout(id)`
- `checkHealth()`

## 🔧 Configuration

### Backend Environment Variables

```env
# Required
YUTORI_API_KEY=sk_live_...
GEMINI_API_KEY=...

# Optional (with defaults)
YUTORI_API_BASE_URL=https://api.yutori.com
MODEL_PROVIDER=gemini
MODEL_NAME=gemini-2.0-flash-exp
HOST=0.0.0.0
PORT=8000
```

### Frontend Environment Variables

```env
VITE_SCOUT_API_URL=http://localhost:8000
```

## 🧪 Testing

### Backend Tests

```bash
# Health check
curl http://localhost:8000/health

# Enhance prompt
curl -X POST http://localhost:8000/enhance \
  -H "Content-Type: application/json" \
  -d '{"query": "Monitor SpaceX"}'

# List scouts
curl http://localhost:8000/scouts
```

### Frontend Tests

1. Open http://localhost:5173
2. Navigate to Scout Agent
3. Create a scout
4. View updates
5. Delete scout
6. Search scouts

## 🐛 Troubleshooting

### Backend Issues

**"GEMINI_API_KEY is required"**
- Add your Gemini API key to `.env`
- Get key from https://aistudio.google.com/app/apikey

**"YUTORI_API_KEY is required"**
- Add your Yutori API key to `.env`
- Get key from https://scouts.yutori.com

**"Module not found: strands"**
- Run `pip install -r requirements.txt`

**Port 8000 in use**
- Change PORT in `.env`
- Update VITE_SCOUT_API_URL in frontend

### Frontend Issues

**"Failed to fetch"**
- Verify backend is running
- Check VITE_SCOUT_API_URL
- Check browser console

**"Network error"**
- Backend must be on port 8000
- Or update frontend .env

**No scouts showing**
- Check backend logs
- Verify Yutori API key
- Try creating a new scout

## 📊 Features Breakdown

### Prompt Enhancement
- User enters simple query
- Gemini generates 3-4 variations
- Each covers different angle:
  - Broad monitoring
  - Specific focus
  - Technical details
  - Competitive intelligence

### Scout Management
- Create scouts with one click
- View all scouts in list
- See status (active/paused/done)
- Delete scouts
- Search and filter

### Updates Viewer
- Click "View Updates" on any scout
- Modal shows all updates
- Formatted timestamps
- Citations with links
- Scrollable content

### UI/UX
- Loading states everywhere
- Toast notifications
- Smooth animations
- Responsive design
- Error handling

## 🎯 Best Practices

### Creating Scouts
- Be specific in your query
- Review all enhanced options
- Choose the most relevant one
- Monitor interval: 86400s (daily) recommended

### Managing Scouts
- Delete unused scouts
- Check updates regularly
- Use search to find scouts
- Keep scout names descriptive

### API Usage
- Yutori API has rate limits
- Don't create too many scouts
- Delete scouts you don't need
- Check updates periodically

## 📈 Next Steps

### Immediate
1. ✅ Set up API keys
2. ✅ Start both servers
3. ✅ Create first scout
4. ✅ View updates

### Future Enhancements
- [ ] Pause/resume scouts
- [ ] Edit scout queries
- [ ] Export updates
- [ ] Email notifications
- [ ] Analytics dashboard
- [ ] Bulk operations
- [ ] Scout templates
- [ ] Sharing scouts

## 🔐 Security

### API Keys
- Never commit `.env` files
- Use environment variables
- Rotate keys regularly
- Keep keys secure

### CORS
- Backend allows all origins (dev)
- Configure for production
- Use proper domains

### Rate Limiting
- Yutori API has limits
- Implement client-side throttling
- Handle 429 errors gracefully

## 📚 Documentation

- **Backend**: `backend/scout/README.md`
- **API Docs**: http://localhost:8000/docs (FastAPI auto-docs)
- **Yutori**: https://docs.yutori.com
- **Gemini**: https://ai.google.dev/gemini-api/docs
- **Strands**: https://strandsagents.com

## 🎉 Success Checklist

- [ ] Backend starts without errors
- [ ] Frontend loads at localhost:5173
- [ ] Health check returns 200
- [ ] Can generate enhanced prompts
- [ ] Can create scouts
- [ ] Scouts appear in list
- [ ] Can view updates
- [ ] Can delete scouts
- [ ] Search works
- [ ] No console errors

## 💡 Tips

1. **Start Simple**: Create one scout first
2. **Test Thoroughly**: Try all features
3. **Monitor Logs**: Check backend terminal
4. **Use DevTools**: Browser console helps
5. **Read Errors**: Error messages are helpful

## 🆘 Support

- **Yutori Docs**: https://docs.yutori.com
- **Gemini Docs**: https://ai.google.dev/gemini-api/docs
- **Strands Docs**: https://strandsagents.com
- **FastAPI Docs**: https://fastapi.tiangolo.com

---

**You're all set!** 🎊

Open http://localhost:5173 and start creating scouts!
