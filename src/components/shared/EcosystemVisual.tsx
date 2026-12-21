import React from 'react';

export function EcosystemVisual() {
  const nodes = [
    { label: 'People', sub: 'Teams & Decision Owners', x: 110, y: 78 },
    { label: 'Knowledge', sub: 'SOPs & Expertise', x: 370, y: 78 },
    { label: 'Technology', sub: 'Digital & AI Systems', x: 470, y: 200 },
    { label: 'Operations', sub: 'Processes & Workflows', x: 370, y: 322 },
    { label: 'Supply Chain', sub: 'Inventory & Logistics', x: 110, y: 322 },
    { label: 'Enterprise', sub: 'Commercial Value', x: 30, y: 200 },
  ];

  return (
    <div className="bg-[#FFFFFF] border border-[#DCE5EF] rounded-md p-5 sm:p-6">
      <svg
        viewBox="0 0 600 400"
        className="w-full h-auto block"
        role="img"
        aria-label="PALAPA Connected Business Ecosystem Diagram uniting People, Knowledge, Technology, Operations, and Supply Chain"
      >
        <defs>
          <pattern id="palapa-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#EAF0F6" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="600" height="400" fill="#F5F7FA" rx="6" />
        <rect width="600" height="400" fill="url(#palapa-grid)" rx="6" />

        {/* Outer ring linking ecosystem nodes */}
        <polygon
          points="155,95 445,95 510,200 445,305 155,305 90,200"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Spokes connecting hub to nodes */}
        <g stroke="#477BAA" strokeWidth="1.5" strokeOpacity="0.65">
          <line x1="300" y1="200" x2="155" y2="95" />
          <line x1="300" y1="200" x2="445" y2="95" />
          <line x1="300" y1="200" x2="510" y2="200" />
          <line x1="300" y1="200" x2="445" y2="305" />
          <line x1="300" y1="200" x2="155" y2="305" />
          <line x1="300" y1="200" x2="90" y2="200" />
        </g>

        {/* Central Hub */}
        <circle cx="300" cy="200" r="64" fill="#142B45" />
        <circle cx="300" cy="200" r="56" fill="none" stroke="#477BAA" strokeWidth="1.5" />
        <text
          x="300"
          y="194"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="14"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="1.5"
        >
          PALAPA
        </text>
        <text
          x="300"
          y="214"
          textAnchor="middle"
          fill="#EAF0F6"
          fontSize="9.5"
          fontWeight="500"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.8"
        >
          CONNECTED CORE
        </text>

        {/* Ecosystem Nodes */}
        {nodes.map((node, i) => {
          const boxCoords = [
            { bx: 58, by: 48 },
            { bx: 378, by: 48 },
            { bx: 432, by: 170 },
            { bx: 378, by: 292 },
            { bx: 58, by: 292 },
            { bx: 18, by: 170 },
          ][i];

          return (
            <g key={node.label}>
              <rect
                x={boxCoords.bx}
                y={boxCoords.by}
                width="150"
                height="56"
                rx="6"
                fill="#FFFFFF"
                stroke="#477BAA"
                strokeOpacity="0.45"
                strokeWidth="1.25"
              />
              <text
                x={boxCoords.bx + 14}
                y={boxCoords.by + 24}
                fill="#142B45"
                fontSize="12.5"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {node.label}
              </text>
              <text
                x={boxCoords.bx + 14}
                y={boxCoords.by + 41}
                fill="#477BAA"
                fontSize="10.5"
                fontWeight="500"
                fontFamily="DM Sans, sans-serif"
              >
                {node.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
