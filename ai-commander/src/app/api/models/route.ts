import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function GET() {
    try {
        // 1. Fetch LM Studio Models
        let lmStudioModels = [];
        try {
            const res = await fetch('http://localhost:1234/api/v1/models', { signal: AbortSignal.timeout(1000) });
            if (res.ok) {
                const data = await res.json();
                lmStudioModels = data.models.map((m: any) => ({
                    id: m.key,
                    name: m.display_name,
                    provider: 'lmstudio',
                    loaded: m.loaded_instances?.length > 0,
                    details: m
                }));
            }
        } catch (e) {
            console.log('LM Studio not reachable');
        }

        // 2. Fetch Ollama Models
        let ollamaModels = [];
        try {
            const res = await fetch('http://localhost:11434/api/tags', { signal: AbortSignal.timeout(1000) });
            if (res.ok) {
                const data = await res.json();
                ollamaModels = data.models.map((m: any) => ({
                    id: m.name,
                    name: m.name,
                    provider: 'ollama',
                    loaded: true, // Ollama models are generally always available for use if installed
                    details: m
                }));
            }
        } catch (e) {
            console.log('Ollama not reachable');
        }

        return NextResponse.json({
            models: [...lmStudioModels, ...ollamaModels]
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
