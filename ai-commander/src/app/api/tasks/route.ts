import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function POST(req: Request) {
    try {
        const { task } = await req.json();
        // task: check | setup | etc

        const scriptPath = '/Users/coltonbatts/skills-workshop/skills-workshop/devai.sh';
        const { stdout, stderr } = await execAsync(`${scriptPath} ${task}`);

        return NextResponse.json({ stdout, stderr });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
