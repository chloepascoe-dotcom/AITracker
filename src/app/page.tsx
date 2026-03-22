'use client'

import { useState, useEffect } from 'react'

interface Project {
  id: string
  title: string
  owner: string
  status: 'in-progress' | 'complete' | 'rolled-out'
  startDate: string
  targetCompletion: string
  completionDate: string
  win1: string
  win2: string
  bottleneck: string
  bottleneckType: 'current' | 'solved'
  whatsNext: string
  weekOf: string
}

const getWeekOf = () => {
  const now = new Date()
  const day = now.getDay()
  const diff = now.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(now.setDate(diff))
  return monday.toISOString().split('T')[0]
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([])
  const [slackWebhook, setSlackWebhook] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('ai-projects')
    const webhook = localStorage.getItem('slack-webhook')
    if (stored) setProjects(JSON.parse(stored))
    if (webhook) setSlackWebhook(webhook)
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('ai-projects', JSON.stringify(projects))
    }
  }, [projects, mounted])

  useEffect(() => {
    if (mounted && slackWebhook) {
      localStorage.setItem('slack-webhook', slackWebhook)
    }
  }, [slackWebhook, mounted])

  const addProject = () => {
    const newProject: Project = {
      id: Date.now().toString(),
      title: '',
      owner: '',
      status: 'in-progress',
      startDate: '',
      targetCompletion: '',
      completionDate: '',
      win1: '',
      win2: '',
      bottleneck: '',
      bottleneckType: 'current',
      whatsNext: '',
      weekOf: getWeekOf(),
    }
    setProjects([...projects, newProject])
  }

  const updateProject = (id: string, field: keyof Project, value: string) => {
    setProjects(projects.map(p =>
      p.id === id ? { ...p, [field]: value } : p
    ))
  }

  const deleteProject = (id: string) => {
    if (confirm('Delete this project?')) {
      setProjects(projects.filter(p => p.id !== id))
    }
  }

  const sendToSlack = async () => {
    if (!slackWebhook) {
      alert('Please add your Slack webhook URL in settings first.')
      setShowSettings(true)
      return
    }

    const weekOf = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })

    const blocks = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `Paid Media AI Project Update - Week of ${weekOf}`,
        },
      },
      { type: 'divider' },
    ]

    projects.forEach(project => {
      if (project.title) {
        blocks.push({
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*${project.title}*\n_Owner: ${project.owner || 'Unassigned'} | Status: ${project.status}_`,
          },
        } as any)

        if (project.win1 || project.win2) {
          blocks.push({
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*Wins:*\n${project.win1 ? `• ${project.win1}` : ''}${project.win2 ? `\n• ${project.win2}` : ''}`,
            },
          } as any)
        }

        if (project.bottleneck) {
          blocks.push({
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*${project.bottleneckType === 'current' ? 'Current Blocker' : 'Solved This Week'}:* ${project.bottleneck}`,
            },
          } as any)
        }

        if (project.whatsNext) {
          blocks.push({
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*What's Next:* ${project.whatsNext}`,
            },
          } as any)
        }

        blocks.push({ type: 'divider' } as any)
      }
    })

    try {
      const response = await fetch('/api/slack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhook: slackWebhook, blocks }),
      })

      if (response.ok) {
        alert('Posted to Slack!')
      } else {
        alert('Failed to post to Slack. Check your webhook URL.')
      }
    } catch (error) {
      alert('Error posting to Slack.')
    }
  }

  if (!mounted) return null

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-white mb-2">
            Paid Media AI Project Tracker
          </h1>
          <p className="text-white/60 text-sm">Weekly progress updates from the team</p>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center mb-6">
          <span className="bg-gradient-to-r from-sg-orange to-sg-orange-light text-white px-4 py-2 rounded-full text-sm font-semibold">
            Week of {new Date(getWeekOf()).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
          <div className="flex gap-3">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              Settings
            </button>
            <button
              onClick={sendToSlack}
              className="bg-sg-teal hover:bg-sg-teal-light text-white px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              Post to Slack
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-white rounded-2xl p-6 mb-6 shadow-xl">
            <h3 className="font-semibold text-sg-dark mb-4">Slack Integration</h3>
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Paste your Slack webhook URL here"
                value={slackWebhook}
                onChange={(e) => setSlackWebhook(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm"
              />
              <button
                onClick={() => setShowSettings(false)}
                className="bg-sg-dark text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                Save
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Get your webhook URL from: Slack → Apps → Incoming Webhooks → Add to Slack → Choose #int_paidheros
            </p>
          </div>
        )}

        {/* Projects */}
        {projects.map((project) => (
          <div key={project.id} className="bg-white rounded-2xl mb-6 shadow-xl overflow-hidden">
            {/* Project Header */}
            <div className="bg-gradient-to-r from-sg-teal to-sg-teal-light p-5 flex justify-between items-center">
              <input
                type="text"
                placeholder="Project Title"
                value={project.title}
                onChange={(e) => updateProject(project.id, 'title', e.target.value)}
                className="bg-white/20 text-white placeholder-white/70 font-semibold text-lg px-4 py-2 rounded-lg w-80 border-0 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <div className="flex items-center gap-3">
                <select
                  value={project.status}
                  onChange={(e) => updateProject(project.id, 'status', e.target.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase cursor-pointer border-0 ${
                    project.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                    project.status === 'complete' ? 'bg-green-100 text-green-800' :
                    'bg-sg-dark text-white'
                  }`}
                >
                  <option value="in-progress">In Progress</option>
                  <option value="complete">Complete</option>
                  <option value="rolled-out">Rolled Out</option>
                </select>
                <button
                  onClick={() => deleteProject(project.id)}
                  className="text-white/70 hover:text-white text-xl"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Project Body */}
            <div className="p-6">
              {/* Meta Row */}
              <div className="grid grid-cols-4 gap-4 mb-6 pb-6 border-b border-gray-100">
                <div>
                  <label className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-2">Owner</label>
                  <input
                    type="text"
                    placeholder="Team member"
                    value={project.owner}
                    onChange={(e) => updateProject(project.id, 'owner', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-2">Start Date</label>
                  <input
                    type="date"
                    value={project.startDate}
                    onChange={(e) => updateProject(project.id, 'startDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-2">Target Completion</label>
                  <input
                    type="date"
                    value={project.targetCompletion}
                    onChange={(e) => updateProject(project.id, 'targetCompletion', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-2">Completion Date</label>
                  <input
                    type="date"
                    value={project.completionDate}
                    onChange={(e) => updateProject(project.id, 'completionDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Wins Section */}
              <div className="mb-6">
                <h4 className="text-sm uppercase tracking-wide text-sg-teal font-bold mb-4 flex items-center gap-2">
                  <span className="w-1 h-4 bg-sg-teal rounded"></span>
                  Notable Project Wins This Week
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-orange-50 border-l-4 border-sg-orange rounded-lg p-4">
                    <span className="text-xs uppercase text-gray-500 block mb-2">Win #1</span>
                    <textarea
                      placeholder="Describe a notable milestone or progress..."
                      value={project.win1}
                      onChange={(e) => updateProject(project.id, 'win1', e.target.value)}
                      className="w-full bg-transparent border-0 text-sm resize-none focus:outline-none"
                      rows={3}
                    />
                  </div>
                  <div className="bg-orange-50 border-l-4 border-sg-orange rounded-lg p-4">
                    <span className="text-xs uppercase text-gray-500 block mb-2">Win #2</span>
                    <textarea
                      placeholder="Describe another achievement..."
                      value={project.win2}
                      onChange={(e) => updateProject(project.id, 'win2', e.target.value)}
                      className="w-full bg-transparent border-0 text-sm resize-none focus:outline-none"
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {/* Bottleneck Section */}
              <div className="bg-gradient-to-r from-red-50 to-red-50/50 border-l-4 border-red-500 rounded-lg p-5 mb-6">
                <h4 className="text-sm uppercase tracking-wide text-red-700 font-bold mb-3 flex items-center gap-2">
                  <span className="w-1 h-4 bg-red-500 rounded"></span>
                  Bottleneck
                </h4>
                <div className="flex gap-2 mb-3">
                  <button
                    onClick={() => updateProject(project.id, 'bottleneckType', 'current')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                      project.bottleneckType === 'current'
                        ? 'bg-red-500 text-white'
                        : 'bg-white border border-gray-200 text-gray-600 hover:border-red-300'
                    }`}
                  >
                    Current Blocker
                  </button>
                  <button
                    onClick={() => updateProject(project.id, 'bottleneckType', 'solved')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                      project.bottleneckType === 'solved'
                        ? 'bg-red-500 text-white'
                        : 'bg-white border border-gray-200 text-gray-600 hover:border-red-300'
                    }`}
                  >
                    Solved This Week
                  </button>
                </div>
                <textarea
                  placeholder="What's slowing progress or what did you overcome?"
                  value={project.bottleneck}
                  onChange={(e) => updateProject(project.id, 'bottleneck', e.target.value)}
                  className="w-full bg-transparent border-0 text-sm resize-none focus:outline-none"
                  rows={2}
                />
              </div>

              {/* What's Next Section */}
              <div className="bg-gradient-to-r from-teal-50 to-teal-50/50 border-l-4 border-sg-teal rounded-lg p-5">
                <h4 className="text-sm uppercase tracking-wide text-sg-teal font-bold mb-3 flex items-center gap-2">
                  <span className="w-1 h-4 bg-sg-teal rounded"></span>
                  What's Next
                </h4>
                <textarea
                  placeholder="What are the next steps for the coming week?"
                  value={project.whatsNext}
                  onChange={(e) => updateProject(project.id, 'whatsNext', e.target.value)}
                  className="w-full bg-transparent border-0 text-sm resize-none focus:outline-none"
                  rows={2}
                />
              </div>
            </div>
          </div>
        ))}

        {/* Add Project Button */}
        <button
          onClick={addProject}
          className="w-full bg-white/10 hover:bg-white/20 border-2 border-dashed border-white/30 hover:border-white/50 rounded-2xl p-10 text-white/70 hover:text-white text-lg font-medium transition"
        >
          + Add Project
        </button>
      </div>
    </main>
  )
}
