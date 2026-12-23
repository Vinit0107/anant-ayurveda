import { NextResponse } from 'next/server';
import productsData from '@/data/products.json';

// GET all products
export async function GET() {
  try {
    return NextResponse.json(productsData, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

