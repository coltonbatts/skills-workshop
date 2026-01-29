import React, { useState } from 'react';

// NOTE: This component is INTENTIONALLY BROKEN to test the Audit Skill.
// It lacks 'use client' but uses useState, which is a RSC violation.

export default function ProblematicComponent() {
  const [count, setCount] = useState(0);

  async function fetchData() {
    // Improperly mixing data fetching in a component that should be client-side
    const res = await fetch('https://api.example.com/data');
    return res.json();
  }

  return (
    <div>
      <h1>Count: {count}</h1>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}
