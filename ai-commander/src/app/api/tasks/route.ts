import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execAsync = promisify(exec);

export async function POST(req: Request) {
    try {
        const { task } = await req.json();
        // task: check | setup | etc

        const scriptPath = path.resolve(process.cwd(), '../devai.sh');
        const { stdout, stderr } = await execAsync(`${scriptPath} ${task}`);

        return NextResponse.json({ stdout, stderr });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
