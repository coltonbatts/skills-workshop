import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function GET() {
    try {
        const reportPath = '/Users/coltonbatts/skills-workshop/skills-workshop/audit-report.md';
        const content = await fs.readFile(reportPath, 'utf8');
        return NextResponse.json({ content });
    } catch (error: unknown) {
        // Return 404 if file doesn't exist yet
        return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }
}
