import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { webhook, blocks } = await request.json()

    if (!webhook) {
      return NextResponse.json({ error: 'No webhook URL provided' }, { status: 400 })
    }

    const response = await fetch(webhook, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ blocks }),
    })

    if (response.ok) {
      return NextResponse.json({ success: true })
    } else {
      const text = await response.text()
      return NextResponse.json({ error: text }, { status: response.status })
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to send to Slack' }, { status: 500 })
  }
}
