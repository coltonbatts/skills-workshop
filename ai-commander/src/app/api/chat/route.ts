import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { provider, model, messages } = await req.json();

        let url = '';
        if (provider === 'ollama') {
            url = 'http://localhost:11434/api/chat';
        } else if (provider === 'lmstudio') {
            url = 'http://localhost:1234/v1/chat/completions';
        } else {
            return NextResponse.json({ error: 'Unknown provider' }, { status: 400 });
        }

        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model,
                messages,
                stream: false
            })
        });

        if (!res.ok) {
            const err = await res.text();
            throw new Error(err || 'Failed to communicate with provider');
        }

        const data = await res.json();

        // Normalize response
        let content = '';
        if (provider === 'ollama') {
            content = data.message.content;
        } else {
            content = data.choices[0].message.content;
        }

        return NextResponse.json({ content });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
