import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function POST(req: Request) {
    try {
        const { action, key } = await req.json();
        // action: load | unload

        if (!['load', 'unload'].includes(action)) {
            return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }

        const scriptPath = '/Users/coltonbatts/skills-workshop/skills-workshop/lm-manage.sh';
        const { stdout, stderr } = await execAsync(`${scriptPath} ${action} ${key}`);

        return NextResponse.json({ stdout, stderr });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
