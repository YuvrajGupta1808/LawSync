# LawSync.io - AI Legal Intelligence Platform

A professional multi-page AI-powered legal research platform with specialized agents for intelligent discovery and conversational analysis.

## Features

### 🏠 Home Page
- Professional landing page with feature highlights
- Clear navigation to specialized agents
- Enterprise-grade feature showcase
- Responsive design with smooth animations

### 🔍 Scout Agent
- Intelligent discovery and research
- AI-powered prompt enhancement
- Smart website selection
- 10 curated scouting results
- Source quality ranking

### 💬 Chat Agent
- Natural conversational interface
- Context-aware responses
- Interactive Q&A
- Detailed legal analysis
- Conversation memory

## Project Structure

```
src/
├── pages/
│   ├── Home.tsx           # Landing page
│   ├── ScoutAgent.tsx     # Scout agent interface
│   ├── ChatAgent.tsx      # Chat agent interface
│   └── NotFound.tsx       # 404 page
├── components/
│   ├── layout/
│   │   ├── Header.tsx     # Navigation header
│   │   └── Sidebar.tsx    # Conversation sidebar
│   ├── features/
│   │   ├── ChatInterface.tsx    # Chat UI component
│   │   ├── AgentStatus.tsx      # Agent status panel
│   │   └── QuickActions.tsx     # Quick action buttons
│   └── ui/                # shadcn/ui components
└── App.tsx               # Main app with routing
```

## Getting Started

```sh
# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:5173`

## Navigation

- **/** - Home page with agent selection
- **/scout** - Scout Agent for intelligent discovery
- **/chat** - Chat Agent for conversational research

## Technologies

- **Vite** - Fast build tool and dev server
- **TypeScript** - Type-safe development
- **React** - UI framework
- **React Router** - Client-side routing
- **shadcn/ui** - High-quality UI components
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **Lucide React** - Beautiful icons

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run tests
- `npm run lint` - Lint code

## Design Principles

- **No Hardcoded Content** - All content is dynamic and configurable
- **Professional UI** - Clean, modern design with smooth animations
- **Responsive** - Works seamlessly on all device sizes
- **Accessible** - Built with accessibility best practices
- **Type-Safe** - Full TypeScript coverage for reliability

## Powered By

Built with the Yutori API for enterprise-grade AI capabilities.
