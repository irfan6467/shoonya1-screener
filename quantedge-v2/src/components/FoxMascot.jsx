/**
 * FoxMascot — Pure SVG/CSS MetaMask fox replica
 * Replicates the exact fox geometry from the MetaMask site:
 * - Orange triangular ear wings at the bottom
 * - Fox head with SVG polygon geometry
 * - Follows mouse cursor via JS transform
 */
import { useEffect, useRef } from "react";

export function FoxEars() {
  return (
    <div className="fox-ears-in w-full flex justify-center" style={{ pointerEvents: 'none' }}>
      {/* SVG Geometric fox — inspired by MetaMask site bottom decoration */}
      <svg
        viewBox="0 0 900 520"
        className="w-full max-w-4xl"
        style={{ display: 'block' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left dark ear wing */}
        <polygon points="0,520 340,520 220,220" fill="#7B1A00" />
        {/* Left outer orange */}
        <polygon points="0,520 340,520 180,340" fill="#E8400C" />
        {/* Left inner bright orange */}
        <polygon points="100,520 360,520 240,300" fill="#F6851B" />

        {/* Right dark ear wing */}
        <polygon points="900,520 560,520 680,220" fill="#7B1A00" />
        {/* Right outer orange */}
        <polygon points="900,520 560,520 720,340" fill="#E8400C" />
        {/* Right inner bright orange */}
        <polygon points="800,520 540,520 660,300" fill="#F6851B" />
      </svg>
    </div>
  );
}

export function FoxHead() {
  const foxRef = useRef(null);
  const rafRef = useRef(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!foxRef.current) return;
      const rect = foxRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      targetRef.current = {
        x: ((e.clientX - cx) / window.innerWidth) * 18,
        y: ((e.clientY - cy) / window.innerHeight) * 10,
      };
    };

    const animate = () => {
      const t = targetRef.current;
      const c = currentRef.current;
      c.x += (t.x - c.x) * 0.08;
      c.y += (t.y - c.y) * 0.08;
      if (foxRef.current) {
        foxRef.current.style.transform = `translate(${c.x}px, ${c.y}px)`;
      }
      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      className="float-fox"
      style={{ willChange: 'transform', display: 'inline-block' }}
    >
      <div ref={foxRef} style={{ willChange: 'transform', display: 'inline-block' }}>
        {/* MetaMask fox head SVG — faithful geometric replica */}
        <svg
          viewBox="0 0 318.6 318.6"
          width="280"
          height="280"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Main body orange */}
          <polygon points="274.1,35.5 177.2,103.1 193.7,61.8" fill="#E2761B" stroke="#E2761B" strokeWidth="0.5"/>
          {/* Left body */}
          <polygon points="44.4,35.5 140.5,104 124.9,61.8" fill="#E4761B" stroke="#E4761B" strokeWidth="0.5"/>

          {/* Face sections */}
          <polygon points="238.3,206.8 211.8,247.4 268.5,263.4 285.2,207.7" fill="#E4761B" stroke="#E4761B" strokeWidth="0.5"/>
          <polygon points="33.4,207.7 50.1,263.4 106.8,247.4 80.3,206.8" fill="#E4761B" stroke="#E4761B" strokeWidth="0.5"/>

          {/* Upper face */}
          <polygon points="103.6,138.2 87.2,162.5 142.8,165.2 141.3,104.7" fill="#E4761B" stroke="#E4761B" strokeWidth="0.5"/>
          <polygon points="215,138.2 177.3,104 142.8,165.2 198.3,162.5" fill="#E4761B" stroke="#E4761B" strokeWidth="0.5"/>

          {/* Snout area */}
          <polygon points="106.8,247.4 139.8,230.8 111.2,208.1" fill="#E4761B" stroke="#E4761B" strokeWidth="0.5"/>
          <polygon points="179.2,230.8 211.8,247.4 207.4,208.1" fill="#E4761B" stroke="#E4761B" strokeWidth="0.5"/>

          {/* Inner snout */}
          <polygon points="139.8,230.8 179.2,230.8 207.4,208.1 111.2,208.1" fill="#F6851B" stroke="#F6851B" strokeWidth="0.5"/>

          {/* White patches */}
          <polygon points="142.8,165.2 139.8,230.8 181.2,218.7 198.3,162.5" fill="#CD6116" stroke="#CD6116" strokeWidth="0.5"/>
          <polygon points="87.2,162.5 103.6,138.2 87.8,203.3 111.2,208.1" fill="#CD6116" stroke="#CD6116" strokeWidth="0.5"/>
          <polygon points="215,138.2 231.5,162.5 207.4,208.1 231.1,203.3" fill="#CD6116" stroke="#CD6116" strokeWidth="0.5"/>

          {/* Chin */}
          <polygon points="111.2,208.1 87.8,203.3 103.6,218.7 142.8,165.2" fill="#E4751F" stroke="#E4751F" strokeWidth="0.5"/>
          <polygon points="207.4,208.1 231.1,203.3 215,218.7 198.3,162.5" fill="#E4751F" stroke="#E4751F" strokeWidth="0.5"/>
          <polygon points="179.2,230.8 181.2,218.7 198.3,162.5" fill="#E4751F" stroke="#E4751F" strokeWidth="0.5"/>
          <polygon points="139.8,230.8 142.8,165.2 118.3,218.7" fill="#E4751F" stroke="#E4751F" strokeWidth="0.5"/>

          {/* Eyes — white */}
          <polygon points="124.9,186.5 140.5,203.1 130.5,186.5" fill="white"/>
          <polygon points="177.7,186.5 168.1,186.5 181.2,203.1" fill="white"/>

          {/* Pupils */}
          <ellipse cx="132" cy="192" rx="6" ry="7" fill="#1A1A1A" />
          <ellipse cx="174" cy="192" rx="6" ry="7" fill="#1A1A1A" />

          {/* Forehead bands */}
          <polygon points="193.7,61.8 177.3,104 215,138.2 238.9,126.3" fill="#763D16" stroke="#763D16" strokeWidth="0.5"/>
          <polygon points="124.9,61.8 103.6,138.2 87.2,162.5 79.1,126.3" fill="#763D16" stroke="#763D16" strokeWidth="0.5"/>

          {/* Top head panels */}
          <polygon points="193.7,61.8 238.9,126.3 274.1,35.5" fill="#F6851B" stroke="#F6851B" strokeWidth="0.5"/>
          <polygon points="44.4,35.5 79.1,126.3 124.9,61.8" fill="#F6851B" stroke="#F6851B" strokeWidth="0.5"/>
          <polygon points="124.9,61.8 177.3,104 193.7,61.8 159.3,40" fill="#F6851B" stroke="#F6851B" strokeWidth="0.5"/>

          {/* Ear tips */}
          <polygon points="159.3,40 124.9,61.8 177.3,104" fill="#763D16" stroke="#763D16" strokeWidth="0.5"/>
        </svg>
      </div>
    </div>
  );
}
