import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function POST(req: Request) {
    try {
        const { skill, args } = await req.json();
        // skill: audit | benchmark 

        let command = '';
        const workshopPath = '/Users/coltonbatts/skills-workshop/skills-workshop';

        if (skill === 'audit') {
            const model = args.model || 'liquid/lfm2.5-1.2b';
            command = `${workshopPath}/audit.sh ${model} ${args.strict ? '--strict' : ''} ${args.diff ? '--diff' : ''}`;
        } else if (skill === 'benchmark') {
            command = `${workshopPath}/benchmark.sh`;
        } else {
            return NextResponse.json({ error: 'Unknown skill' }, { status: 400 });
        }

        const { stdout, stderr } = await execAsync(command);
        return NextResponse.json({ stdout, stderr });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
