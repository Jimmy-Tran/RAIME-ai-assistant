
import { useRef, useState, type FormEvent, type ChangeEvent } from 'react'
import {
  Archive,
  ArrowUp,
  Bot,
  ChevronDown,
  CircleHelp,
  Code,
  FileText,
  Folder,
  Globe,
  Image,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Settings,
  Sparkles,
  Video,
  X,
  Clock,
} from 'lucide-react'
import './App.css'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

type Conversation = {
  id: number
  title: string
  messages: Message[]
}

const initialConversations: Conversation[] = [
  {
    id: 1,
    title: 'Can I get a refund for my flight?',
    messages: [],
  },
  {
    id: 2,
    title: 'Summarise my employment contract',
    messages: [],
  },
  {
    id: 3,
    title: 'Understanding my insurance coverage',
    messages: [],
  },
  {
    id: 4,
    title: 'University lecture notes summary',
    messages: [],
  },
  {
    id: 5,
    title: 'What does my warranty cover?',
    messages: [],
  },
  {
    id: 6,
    title: 'Review my travel documents',
    messages: [],
  },
]

const suggestions = [
  {
    title: 'Document summaries',
    description: 'Turn lengthy documents into clear, concise summaries.',
    icon: FileText,
    prompt: 'Can you summarise my uploaded documents?',
  },
  {
    title: 'Ask your documents',
    description: 'Find answers directly from your personal files.',
    icon: Bot,
    prompt: 'What are the most important things in my documents?',
  },
  {
    title: 'Understand anything',
    description: 'Explain complex information in simple language.',
    icon: Sparkles,
    prompt: 'Explain something from my documents in simple terms.',
  },
]

function App() {
  const [conversations, setConversations] = useState(initialConversations)
  const [activeId, setActiveId] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [attachedFiles, setAttachedFiles] = useState<File[]>([])
  const [activePage, setActivePage] = useState('Chat')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const activeConversation = conversations.find(
      (conversation) => conversation.id === activeId,
  )

  const messages = activeConversation?.messages ?? []

  const createNewChat = () => {
    const newConversation: Conversation = {
      id: Date.now(),
      title: 'New chat',
      messages: [],
    }

    setConversations((previous) => [newConversation, ...previous])
    setActiveId(newConversation.id)
    setMessage('')
    setAttachedFiles([])
    setActivePage('Chat')
  }

  const selectConversation = (id: number) => {
    setActiveId(id)
    setActivePage('Chat')
  }

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    setAttachedFiles((previous) => [...previous, ...files])
    event.target.value = ''
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!message.trim() && attachedFiles.length === 0) return

    let conversationId = activeId

    if (conversationId === null) {
      conversationId = Date.now()
      setConversations((previous) => [
        {
          id: conversationId!,
          title: message.trim().slice(0, 40) || 'New chat',
          messages: [],
        },
        ...previous,
      ])
      setActiveId(conversationId)
    }

    const content = message.trim() || `Attached ${attachedFiles.length} file(s).`

    setConversations((previous) =>
        previous.map((conversation) =>
            conversation.id === conversationId
                ? {
                  ...conversation,
                  title:
                      conversation.messages.length === 0
                          ? content.slice(0, 40)
                          : conversation.title,
                  messages: [
                    ...conversation.messages,
                    { role: 'user', content },
                  ],
                }
                : conversation,
        ),
    )

    setMessage('')
    setAttachedFiles([])
  }

  const useSuggestion = (prompt: string) => {
    setMessage(prompt)
  }

  const navigation = [
    { name: 'Explore', icon: Sparkles },
    { name: 'Documents', icon: Archive },
    { name: 'Collections', icon: Folder },
    { name: 'History', icon: Clock },
  ]

  return (
      <main className="raime-app">
        <aside className="icon-rail">
          <button className="brand-icon" aria-label="RAIME home" onClick={createNewChat}>
            <Bot size={23} />
          </button>

          <div className="rail-divider" />

          <div className="rail-navigation">
            {navigation.map(({ name, icon: Icon }) => (
                <button
                    key={name}
                    className={`rail-button ${activePage === name ? 'active' : ''}`}
                    title={name}
                    onClick={() => setActivePage(name)}
                >
                  <Icon size={19} />
                </button>
            ))}

            <div className="rail-divider" />

            <button
                className={`rail-button ${activePage === 'Chat' ? 'active' : ''}`}
                title="Chat"
                onClick={() => setActivePage('Chat')}
            >
              <MessageCircle size={19} />
            </button>

            <button className="rail-button" title="Images">
              <Image size={19} />
            </button>

            <button className="rail-button" title="Video">
              <Video size={19} />
            </button>

            <button className="rail-button" title="Developer tools">
              <Code size={19} />
            </button>
          </div>

          <div className="rail-bottom">
            <button className="rail-button" title="Help">
              <CircleHelp size={19} />
            </button>
            <button
                className="rail-button"
                title="Settings"
                onClick={() => setActivePage('Settings')}
            >
              <Settings size={19} />
            </button>
          </div>
        </aside>

        {sidebarOpen && (
            <aside className="history-sidebar">
              <div className="history-header">
                <h2>Chat History</h2>
                <button
                    className="icon-button"
                    title="Close history"
                    onClick={() => setSidebarOpen(false)}
                >
                  <X size={17} />
                </button>
              </div>

              <button className="new-chat-button" onClick={createNewChat}>
                <Plus size={18} />
                New Chat
              </button>

              <div className="history-search">
                <Search size={15} />
                <span>Search conversations</span>
              </div>

              <div className="history-list">
                <p className="history-label">TODAY</p>

                {conversations.slice(0, 3).map((conversation) => (
                    <button
                        key={conversation.id}
                        className={`history-item ${activeId === conversation.id ? 'selected' : ''}`}
                        onClick={() => selectConversation(conversation.id)}
                    >
                      <span>{conversation.title}</span>
                      {activeId === conversation.id && (
                          <MoreHorizontal size={17} />
                      )}
                    </button>
                ))}

                <p className="history-label">YESTERDAY</p>

                {conversations.slice(3, 5).map((conversation) => (
                    <button
                        key={conversation.id}
                        className={`history-item ${activeId === conversation.id ? 'selected' : ''}`}
                        onClick={() => selectConversation(conversation.id)}
                    >
                      <span>{conversation.title}</span>
                    </button>
                ))}

                <p className="history-label">PREVIOUS 7 DAYS</p>

                {conversations.slice(5).map((conversation) => (
                    <button
                        key={conversation.id}
                        className={`history-item ${activeId === conversation.id ? 'selected' : ''}`}
                        onClick={() => selectConversation(conversation.id)}
                    >
                      <span>{conversation.title}</span>
                    </button>
                ))}
              </div>
            </aside>
        )}

        <section className="main-panel">
          <header className="top-bar">
            <div className="top-bar-left">
              {!sidebarOpen && (
                  <button
                      className="icon-button"
                      onClick={() => setSidebarOpen(true)}
                      title="Open history"
                  >
                    <MessageCircle size={19} />
                  </button>
              )}

              <button className="model-selector">
                RAIME 1.0
                <ChevronDown size={17} />
              </button>
            </div>

            <div className="top-bar-right">
              <button className="icon-button" title="Notifications">
                <Globe size={19} />
              </button>
              <div className="profile-avatar">
                <Bot size={21} />
              </div>
            </div>
          </header>

          <div className="chat-content">
            {messages.length === 0 ? (
                <div className="welcome-content">
                  <div className="welcome-heading">
                    <div className="welcome-icon">
                      <Sparkles size={25} />
                    </div>

                    <h1>
                      {activeConversation ? 'Continue your conversation.' : 'What would you like to discover today?'}
                    </h1>

                    <p>
                      Your personal AI document assistant. Ask questions,
                      explore your files and find the information you need.
                    </p>
                  </div>

                  <form className="prompt-box" onSubmit={handleSubmit}>
                    {attachedFiles.length > 0 && (
                        <div className="attached-files">
                          {attachedFiles.map((file, index) => (
                              <span className="attached-file" key={`${file.name}-${index}`}>
                        <FileText size={14} />
                                {file.name}
                                <button
                                    type="button"
                                    onClick={() =>
                                        setAttachedFiles((previous) =>
                                            previous.filter((_, fileIndex) => fileIndex !== index),
                                        )
                                    }
                                    aria-label={`Remove ${file.name}`}
                                >
                          <X size={13} />
                        </button>
                      </span>
                          ))}
                        </div>
                    )}

                    <textarea
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Ask anything about your documents..."
                        rows={2}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' && !event.shiftKey) {
                            event.preventDefault()
                            event.currentTarget.form?.requestSubmit()
                          }
                        }}
                    />

                    <div className="prompt-toolbar">
                      <div className="prompt-options">
                    <span className="prompt-model">
                      <Bot size={15} />
                      RAIME 1.0
                      <ChevronDown size={14} />
                    </span>
                      </div>

                      <div className="prompt-actions">
                        <button
                            type="button"
                            className="prompt-icon-button"
                            title="Attach documents"
                            onClick={() => fileInputRef.current?.click()}
                        >
                          <Paperclip size={19} />
                        </button>

                        <input
                            ref={fileInputRef}
                            type="file"
                            hidden
                            multiple
                            accept=".pdf,.docx,.txt"
                            onChange={handleFileSelect}
                        />

                        <button
                            type="submit"
                            className="send-button"
                            disabled={!message.trim() && attachedFiles.length === 0}
                            aria-label="Send message"
                        >
                          <ArrowUp size={21} />
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="suggestion-grid">
                    {suggestions.map(({ title, description, icon: Icon, prompt }) => (
                        <button
                            className="suggestion-card"
                            key={title}
                            onClick={() => useSuggestion(prompt)}
                        >
                    <span className="suggestion-icon">
                      <Icon size={21} />
                    </span>
                          <h3>{title}</h3>
                          <p>{description}</p>
                        </button>
                    ))}
                  </div>

                  <p className="welcome-footer">
                    Upload your documents and let RAIME help you understand them.
                  </p>
                </div>
            ) : (
                <div className="conversation-view">
                  <div className="conversation-messages">
                    {messages.map((item, index) => (
                        <div
                            key={index}
                            className={`message-row ${item.role === 'user' ? 'user-message' : ''}`}
                        >
                          {item.role === 'assistant' && (
                              <div className="message-avatar">
                                <Bot size={19} />
                              </div>
                          )}
                          <div className="message-bubble">
                            {item.content}
                          </div>
                        </div>
                    ))}
                  </div>

                  <div className="conversation-note">
                    Your question has been added. Connect the chat API to receive RAIME's answer.
                  </div>

                  <form className="prompt-box conversation-prompt" onSubmit={handleSubmit}>
                <textarea
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Ask a follow-up question..."
                    rows={2}
                />
                    <div className="prompt-toolbar">
                      <button
                          type="button"
                          className="prompt-icon-button"
                          onClick={() => fileInputRef.current?.click()}
                          title="Attach documents"
                      >
                        <Paperclip size={19} />
                      </button>
                      <button
                          type="submit"
                          className="send-button"
                          disabled={!message.trim()}
                          aria-label="Send message"
                      >
                        <ArrowUp size={21} />
                      </button>
                    </div>
                  </form>
                </div>
            )}
          </div>
        </section>
      </main>
  )
}

export default App
