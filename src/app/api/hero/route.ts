import { NextResponse } from 'next/server';
import heroData from '@/data/hero.json';

export async function GET() {
  try {
    return NextResponse.json(heroData, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch hero data' },
      { status: 500 }
    );
  }
}

