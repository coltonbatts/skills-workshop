import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execAsync = promisify(exec);

export async function POST(req: Request) {
    try {
        const { action, key } = await req.json();
        // action: load | unload

        if (!['load', 'unload'].includes(action)) {
            return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }

        const scriptPath = path.resolve(process.cwd(), '../lm-manage.sh');
        const { stdout, stderr } = await execAsync(`${scriptPath} ${action} ${key}`);

        return NextResponse.json({ stdout, stderr });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
