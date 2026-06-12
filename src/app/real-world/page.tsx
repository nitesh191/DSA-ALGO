'use client'
import { motion } from 'framer-motion'
import { useState } from 'react'
import Link from 'next/link'

/* ─── Data ─── */
const REAL_WORLD_ALGORITHMS = [
  {
    id: 'dijkstra-astar',
    title: "Dijkstra's & A* Search",
    subtitle: 'Shortest-Path Algorithms',
    description:
      "These algorithms power every turn-by-turn navigation system on Earth. Dijkstra\u2019s algorithm finds the shortest path between nodes in a weighted graph, while A* extends it with a heuristic to reach the goal faster.",
    realWorld: [
      'Google Maps & Apple Maps route planning',
      'GPS navigation systems in vehicles',
      'Network packet routing (OSPF protocol)',
      'Robotics path planning & autonomous vehicles',
    ],
    icon: 'route',
    accentColor: '#6EC6FF',
    accentGlow: 'rgba(110, 198, 255, 0.15)',
    accentBorder: 'rgba(110, 198, 255, 0.25)',
    gradient: 'linear-gradient(135deg, rgba(110,198,255,0.08) 0%, rgba(110,198,255,0.02) 100%)',
    learnUrl: 'https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm',
    pageUrl: '/real-world/dijkstra-astar',
  },
  {
    id: 'pagerank',
    title: 'PageRank Algorithm',
    subtitle: 'The Cornerstone of Google Search',
    description:
      'Invented by Larry Page and Sergey Brin, PageRank revolutionized web search by treating the internet as a directed graph. It assigns importance scores to pages based on the quantity and quality of incoming links.',
    realWorld: [
      'Google Search ranking engine',
      'Academic citation analysis (h-index)',
      'Social network influence scoring',
      'Recommendation systems & fraud detection',
    ],
    icon: 'hub',
    accentColor: '#C8A2FF',
    accentGlow: 'rgba(200, 162, 255, 0.15)',
    accentBorder: 'rgba(200, 162, 255, 0.25)',
    gradient: 'linear-gradient(135deg, rgba(200,162,255,0.08) 0%, rgba(200,162,255,0.02) 100%)',
    learnUrl: 'https://en.wikipedia.org/wiki/PageRank',
    pageUrl: '/real-world/pagerank',
  },
  {
    id: 'huffman',
    title: 'Huffman Coding',
    subtitle: 'Data Compression',
    description:
      'Huffman coding is a lossless data compression algorithm that assigns variable-length codes to characters based on their frequency. More frequent characters get shorter codes, achieving near-optimal compression ratios.',
    realWorld: [
      'ZIP, GZIP & RAR file compression',
      'JPEG, PNG & TIFF image formats',
      'MP3 & FLAC audio encoding',
      'HTTP/2 header compression (HPACK)',
    ],
    icon: 'compress',
    accentColor: '#4ade80',
    accentGlow: 'rgba(74, 222, 128, 0.15)',
    accentBorder: 'rgba(74, 222, 128, 0.25)',
    gradient: 'linear-gradient(135deg, rgba(74,222,128,0.08) 0%, rgba(74,222,128,0.02) 100%)',
    learnUrl: 'https://en.wikipedia.org/wiki/Huffman_coding',
    pageUrl: '/real-world/huffman',
  },
  {
    id: 'rsa',
    title: 'RSA Encryption',
    subtitle: 'Public-Key Cryptography',
    description:
      'RSA underpins the security of the internet. It uses the mathematical difficulty of factoring large prime numbers to create a public-private key pair, enabling secure communication between parties who have never met.',
    realWorld: [
      'HTTPS / TLS securing every website',
      'Online banking & payment systems',
      'Digital signatures & certificates',
      'Secure email (PGP / S/MIME)',
    ],
    icon: 'lock',
    accentColor: '#fb923c',
    accentGlow: 'rgba(251, 146, 60, 0.15)',
    accentBorder: 'rgba(251, 146, 60, 0.25)',
    gradient: 'linear-gradient(135deg, rgba(251,146,60,0.08) 0%, rgba(251,146,60,0.02) 100%)',
    learnUrl: 'https://en.wikipedia.org/wiki/RSA_(cryptosystem)',
    pageUrl: '/real-world/rsa',
  },
  {
    id: 'fft',
    title: 'Fast Fourier Transform',
    subtitle: 'Signal Processing',
    description:
      'The FFT decomposes a signal into its constituent frequencies in O(n log n) time instead of O(n\u00B2). It is considered one of the most important algorithms of the 20th century, enabling modern telecommunications.',
    realWorld: [
      '5G / 4G LTE cellular networks (OFDM)',
      'Audio processing & music production',
      'Medical imaging (MRI & CT scans)',
      'Speech recognition & noise cancellation',
    ],
    icon: 'graphic_eq',
    accentColor: '#22d3ee',
    accentGlow: 'rgba(34, 211, 238, 0.15)',
    accentBorder: 'rgba(34, 211, 238, 0.25)',
    gradient: 'linear-gradient(135deg, rgba(34,211,238,0.08) 0%, rgba(34,211,238,0.02) 100%)',
    learnUrl: 'https://en.wikipedia.org/wiki/Fast_Fourier_transform',
    pageUrl: '/real-world/fft',
  },
  {
    id: 'mapreduce',
    title: 'MapReduce',
    subtitle: 'Distributed Computing',
    description:
      "MapReduce is a programming model for processing massive datasets across thousands of machines in parallel. It splits work into 'Map' (transform) and 'Reduce' (aggregate) phases, enabling petabyte-scale computation.",
    realWorld: [
      'Google Search index generation',
      'Apache Hadoop & Spark clusters',
      'Facebook analytics & data pipelines',
      'Large-scale machine learning training',
    ],
    icon: 'cloud_sync',
    accentColor: '#fbbf24',
    accentGlow: 'rgba(251, 191, 36, 0.15)',
    accentBorder: 'rgba(251, 191, 36, 0.25)',
    gradient: 'linear-gradient(135deg, rgba(251,191,36,0.08) 0%, rgba(251,191,36,0.02) 100%)',
    learnUrl: 'https://en.wikipedia.org/wiki/MapReduce',
    pageUrl: '/real-world/mapreduce',
  },
  {
    id: 'bloom',
    title: 'Bloom Filters',
    subtitle: 'Probabilistic Data Structures',
    description:
      'A Bloom filter can tell you if an element is definitely NOT in a set or POSSIBLY in it, using minimal memory. This space-efficient trade-off makes it invaluable for systems handling billions of lookups per second.',
    realWorld: [
      'Google Chrome safe browsing (malware URLs)',
      'Database query optimization (Apache Cassandra)',
      'Spam email filtering',
      'Content delivery networks (Akamai, Cloudflare)',
    ],
    icon: 'filter_alt',
    accentColor: '#f472b6',
    accentGlow: 'rgba(244, 114, 182, 0.15)',
    accentBorder: 'rgba(244, 114, 182, 0.25)',
    gradient: 'linear-gradient(135deg, rgba(244,114,182,0.08) 0%, rgba(244,114,182,0.02) 100%)',
    learnUrl: 'https://en.wikipedia.org/wiki/Bloom_filter',
    pageUrl: '/real-world/bloom',
  },
  {
    id: 'kmeans',
    title: 'K-Means Clustering',
    subtitle: 'Machine Learning',
    description:
      'K-Means is one of the most widely used unsupervised learning algorithms. It partitions data into K clusters by iteratively assigning points to the nearest centroid and updating centroids to minimize within-cluster variance.',
    realWorld: [
      'Customer segmentation & marketing analytics',
      'Image compression & color quantization',
      'Anomaly detection in cybersecurity',
      'Document clustering & topic modeling',
    ],
    icon: 'scatter_plot',
    accentColor: '#a78bfa',
    accentGlow: 'rgba(167, 139, 250, 0.15)',
    accentBorder: 'rgba(167, 139, 250, 0.25)',
    gradient: 'linear-gradient(135deg, rgba(167,139,250,0.08) 0%, rgba(167,139,250,0.02) 100%)',
    learnUrl: 'https://en.wikipedia.org/wiki/K-means_clustering',
    pageUrl: '/real-world/kmeans',
  },
]

/* ─── Animated illustration: Dijkstra / A* graph ─── */
function GraphIllustration() {
  return (
    <svg viewBox="0 0 220 130" fill="none" style={{ width: '100%', height: '100%' }}>
      {/* Edges */}
      <motion.line
        x1="30" y1="65" x2="90" y2="30"
        stroke="rgba(110,198,255,0.25)" strokeWidth="2"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 1, delay: 0.3 }}
      />
      <motion.line
        x1="30" y1="65" x2="90" y2="100"
        stroke="rgba(110,198,255,0.25)" strokeWidth="2"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 1, delay: 0.4 }}
      />
      <motion.line
        x1="90" y1="30" x2="150" y2="50"
        stroke="rgba(110,198,255,0.5)" strokeWidth="2.5"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 1, delay: 0.6 }}
      />
      <motion.line
        x1="90" y1="100" x2="150" y2="50"
        stroke="rgba(110,198,255,0.25)" strokeWidth="2"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 1, delay: 0.7 }}
      />
      <motion.line
        x1="150" y1="50" x2="195" y2="65"
        stroke="rgba(110,198,255,0.5)" strokeWidth="2.5"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 1, delay: 0.9 }}
      />
      {/* Nodes */}
      {[
        { cx: 30, cy: 65, r: 8, delay: 0, label: 'A', highlight: true },
        { cx: 90, cy: 30, r: 7, delay: 0.2, label: 'B', highlight: true },
        { cx: 90, cy: 100, r: 7, delay: 0.25, label: 'C', highlight: false },
        { cx: 150, cy: 50, r: 7, delay: 0.5, label: 'D', highlight: true },
        { cx: 195, cy: 65, r: 8, delay: 0.8, label: 'E', highlight: true },
      ].map((n) => (
        <motion.g key={n.label}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: n.delay }}
          style={{ transformOrigin: `${n.cx}px ${n.cy}px` }}
        >
          {n.highlight && (
            <circle cx={n.cx} cy={n.cy} r={n.r + 6} fill="none" stroke="rgba(110,198,255,0.15)" strokeWidth="1" />
          )}
          <circle cx={n.cx} cy={n.cy} r={n.r}
            fill={n.highlight ? 'rgba(110,198,255,0.2)' : 'rgba(110,198,255,0.08)'}
            stroke={n.highlight ? '#6EC6FF' : 'rgba(110,198,255,0.3)'}
            strokeWidth="1.5"
          />
          <text x={n.cx} y={n.cy + 4} textAnchor="middle"
            fill={n.highlight ? '#6EC6FF' : 'rgba(110,198,255,0.5)'}
            fontSize="9" fontFamily="Sora, sans-serif" fontWeight="600"
          >
            {n.label}
          </text>
        </motion.g>
      ))}
      {/* Shortest path arrow pulse */}
      <motion.circle
        cx="30" cy="65" r="3" fill="#6EC6FF"
        animate={{ cx: [30, 90, 150, 195], cy: [65, 30, 50, 65] }}
        transition={{ duration: 3, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
        opacity={0.7}
      />
    </svg>
  )
}

/* ─── Animated illustration: PageRank web graph ─── */
function PageRankIllustration() {
  const nodes = [
    { cx: 110, cy: 40, r: 14, importance: 1 },
    { cx: 50, cy: 75, r: 9, importance: 0.6 },
    { cx: 170, cy: 75, r: 10, importance: 0.7 },
    { cx: 35, cy: 115, r: 7, importance: 0.4 },
    { cx: 85, cy: 115, r: 7, importance: 0.4 },
    { cx: 145, cy: 110, r: 8, importance: 0.5 },
    { cx: 190, cy: 110, r: 6, importance: 0.3 },
  ]
  const edges = [
    [1, 0], [2, 0], [3, 1], [4, 1], [4, 0], [5, 2], [6, 2], [5, 0],
  ]
  return (
    <svg viewBox="0 0 220 140" fill="none" style={{ width: '100%', height: '100%' }}>
      {/* Edges */}
      {edges.map(([from, to], i) => (
        <motion.line key={i}
          x1={nodes[from].cx} y1={nodes[from].cy}
          x2={nodes[to].cx} y2={nodes[to].cy}
          stroke="rgba(200,162,255,0.2)" strokeWidth="1.5"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay: i * 0.12 }}
        />
      ))}
      {/* Nodes with pulsing importance */}
      {nodes.map((n, i) => (
        <motion.g key={i}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
          style={{ transformOrigin: `${n.cx}px ${n.cy}px` }}
        >
          <motion.circle
            cx={n.cx} cy={n.cy} r={n.r + 4}
            fill="none" stroke={`rgba(200,162,255,${n.importance * 0.25})`} strokeWidth="1"
            animate={{ r: [n.r + 4, n.r + 8, n.r + 4] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
          />
          <circle cx={n.cx} cy={n.cy} r={n.r}
            fill={`rgba(200,162,255,${n.importance * 0.2})`}
            stroke={`rgba(200,162,255,${0.4 + n.importance * 0.5})`}
            strokeWidth="1.5"
          />
          {i === 0 && (
            <text x={n.cx} y={n.cy + 4} textAnchor="middle"
              fill="#C8A2FF" fontSize="10" fontFamily="Sora, sans-serif" fontWeight="700"
            >
              ★
            </text>
          )}
        </motion.g>
      ))}
    </svg>
  )
}

/* ─── Animated illustration: Huffman Tree ─── */
function HuffmanIllustration() {
  const nodes = [
    { x: 110, y: 25, label: '', r: 10, delay: 0 },
    { x: 60, y: 65, label: '0', r: 8, delay: 0.15 },
    { x: 160, y: 65, label: '1', r: 8, delay: 0.2 },
    { x: 35, y: 105, label: 'A', r: 10, delay: 0.3 },
    { x: 85, y: 105, label: '0', r: 7, delay: 0.35 },
    { x: 135, y: 105, label: 'B', r: 10, delay: 0.4 },
    { x: 185, y: 105, label: '1', r: 7, delay: 0.45 },
  ]
  const edges: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]
  return (
    <svg viewBox="0 0 220 130" fill="none" style={{ width: '100%', height: '100%' }}>
      {edges.map(([a, b], i) => (
        <motion.line key={i}
          x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y}
          stroke="rgba(74,222,128,0.3)" strokeWidth="2"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
        />
      ))}
      {nodes.map((n, i) => (
        <motion.g key={i}
          initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: n.delay }}
          style={{ transformOrigin: `${n.x}px ${n.y}px` }}
        >
          <circle cx={n.x} cy={n.y} r={n.r}
            fill={n.label.length === 1 && n.label !== '0' && n.label !== '1' ? 'rgba(74,222,128,0.25)' : 'rgba(74,222,128,0.1)'}
            stroke={n.label.length === 1 && n.label !== '0' && n.label !== '1' ? '#4ade80' : 'rgba(74,222,128,0.3)'}
            strokeWidth="1.5"
          />
          <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#4ade80"
            fontSize={n.label.length === 1 && n.label !== '0' && n.label !== '1' ? '10' : '8'}
            fontFamily="Space Mono, monospace" fontWeight="700">
            {n.label}
          </text>
        </motion.g>
      ))}
    </svg>
  )
}

/* ─── Animated illustration: RSA Encryption ─── */
function RSAIllustration() {
  return (
    <svg viewBox="0 0 220 130" fill="none" style={{ width: '100%', height: '100%' }}>
      {/* Lock icon */}
      <motion.rect x="80" y="50" width="60" height="50" rx="6"
        fill="rgba(251,146,60,0.15)" stroke="#fb923c" strokeWidth="2"
        initial={{ scale: 0 }} animate={{ scale: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        style={{ transformOrigin: '110px 75px' }}
      />
      <motion.path d="M 95 50 L 95 38 A 15 15 0 0 1 125 38 L 125 50"
        stroke="#fb923c" strokeWidth="3" fill="none" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      />
      {/* Key dot */}
      <motion.circle cx="110" cy="72" r="4" fill="#fb923c"
        initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }}
        transition={{ duration: 0.4, delay: 0.7 }}
      />
      <motion.line x1="110" y1="76" x2="110" y2="88" stroke="#fb923c" strokeWidth="2" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.9 }}
      />
      {/* Data flow arrows */}
      {[{ x: 25, label: 'Plain' }, { x: 195, label: 'Cipher' }].map((item, i) => (
        <motion.g key={i}
          initial={{ opacity: 0, x: i === 0 ? -10 : 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1 + i * 0.2 }}
        >
          <rect x={item.x - 20} y="60" width="40" height="20" rx="4"
            fill="rgba(251,146,60,0.08)" stroke="rgba(251,146,60,0.2)" strokeWidth="1" />
          <text x={item.x} y="74" textAnchor="middle" fill="#fb923c"
            fontSize="7" fontFamily="Space Mono, monospace" fontWeight="700">
            {item.label}
          </text>
        </motion.g>
      ))}
      {/* Arrows */}
      <motion.line x1="45" y1="70" x2="75" y2="70" stroke="rgba(251,146,60,0.4)" strokeWidth="1.5"
        markerEnd="url(#arrOrange)" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, delay: 1.3 }} />
      <motion.line x1="145" y1="70" x2="170" y2="70" stroke="rgba(251,146,60,0.4)" strokeWidth="1.5"
        markerEnd="url(#arrOrange)" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, delay: 1.5 }} />
      <defs>
        <marker id="arrOrange" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(251,146,60,0.6)" />
        </marker>
      </defs>
    </svg>
  )
}

/* ─── Animated illustration: FFT Waveform ─── */
function FFTIllustration() {
  const bars = Array.from({ length: 16 }, (_, i) => ({
    x: 20 + i * 12,
    h: 10 + Math.sin(i * 0.8) * 20 + Math.sin(i * 1.6) * 10 + 25,
    delay: i * 0.06,
  }))
  return (
    <svg viewBox="0 0 220 130" fill="none" style={{ width: '100%', height: '100%' }}>
      {/* Frequency bars */}
      {bars.map((bar, i) => (
        <motion.rect key={i}
          x={bar.x} y={130 - bar.h} width="8" height={bar.h}
          rx="2" fill={`rgba(34,211,238,${0.2 + (bar.h / 65) * 0.5})`}
          stroke="rgba(34,211,238,0.3)" strokeWidth="0.5"
          initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
          transition={{ duration: 0.4, delay: bar.delay }}
          style={{ transformOrigin: `${bar.x + 4}px 130px` }}
        />
      ))}
      {/* Wave overlay */}
      <motion.path
        d="M 10 65 Q 35 30 60 65 Q 85 100 110 65 Q 135 30 160 65 Q 185 100 210 65"
        stroke="#22d3ee" strokeWidth="2" fill="none" opacity={0.4}
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, delay: 0.5 }}
      />
    </svg>
  )
}

/* ─── Animated illustration: MapReduce ─── */
function MapReduceIllustration() {
  return (
    <svg viewBox="0 0 220 130" fill="none" style={{ width: '100%', height: '100%' }}>
      {/* Input docs */}
      {[0, 1, 2].map((i) => (
        <motion.rect key={`doc-${i}`}
          x={15 + i * 20} y={15 + i * 8} width="30" height="22" rx="3"
          fill="rgba(251,191,36,0.1)" stroke="rgba(251,191,36,0.3)" strokeWidth="1"
          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.12 }}
        />
      ))}
      <motion.text x="40" y="72" textAnchor="middle" fill="#fbbf24"
        fontSize="8" fontFamily="Space Mono, monospace" fontWeight="700"
        initial={{ opacity: 0 }} animate={{ opacity: 0.6 }}
        transition={{ delay: 0.4 }}>
        INPUT
      </motion.text>
      {/* Map phase */}
      {[0, 1, 2, 3].map((i) => (
        <motion.g key={`map-${i}`}
          initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5 + i * 0.1 }}
          style={{ transformOrigin: `${110}px ${25 + i * 26}px` }}
        >
          <rect x="95" y={15 + i * 26} width="30" height="18" rx="4"
            fill="rgba(251,191,36,0.15)" stroke="#fbbf24" strokeWidth="1.5" />
          <text x="110" y={27 + i * 26} textAnchor="middle" fill="#fbbf24"
            fontSize="7" fontFamily="Space Mono, monospace" fontWeight="700">
            MAP
          </text>
        </motion.g>
      ))}
      {/* Reduce phase */}
      <motion.rect x="165" y="40" width="40" height="50" rx="6"
        fill="rgba(251,191,36,0.2)" stroke="#fbbf24" strokeWidth="2"
        initial={{ scale: 0 }} animate={{ scale: 1 }}
        transition={{ delay: 1, duration: 0.4 }}
        style={{ transformOrigin: '185px 65px' }}
      />
      <motion.text x="185" y="62" textAnchor="middle" fill="#fbbf24"
        fontSize="8" fontFamily="Space Mono, monospace" fontWeight="700"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}>
        REDUCE
      </motion.text>
      <motion.text x="185" y="78" textAnchor="middle" fill="rgba(251,191,36,0.5)"
        fontSize="14" fontFamily="Sora, sans-serif" fontWeight="700"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}>
        &Sigma;
      </motion.text>
      {/* Connecting arrows */}
      {[0, 1, 2].map((i) => (
        <motion.line key={`arr1-${i}`}
          x1="65" y1={30 + i * 8} x2="93" y2={24 + i * 26}
          stroke="rgba(251,191,36,0.25)" strokeWidth="1"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ delay: 0.3 + i * 0.1 }}
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <motion.line key={`arr2-${i}`}
          x1="127" y1={24 + i * 26} x2="163" y2="65"
          stroke="rgba(251,191,36,0.25)" strokeWidth="1"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ delay: 0.8 + i * 0.08 }}
        />
      ))}
    </svg>
  )
}

/* ─── Animated illustration: Bloom Filter ─── */
function BloomIllustration() {
  const bits = Array.from({ length: 16 }, (_, i) => ({
    x: 18 + i * 12,
    active: [2, 5, 7, 10, 13].includes(i),
  }))
  return (
    <svg viewBox="0 0 220 130" fill="none" style={{ width: '100%', height: '100%' }}>
      {/* Bit array */}
      {bits.map((b, i) => (
        <motion.rect key={i}
          x={b.x} y="50" width="10" height="30" rx="2"
          fill={b.active ? 'rgba(244,114,182,0.35)' : 'rgba(244,114,182,0.06)'}
          stroke={b.active ? '#f472b6' : 'rgba(244,114,182,0.15)'}
          strokeWidth="1"
          initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
          transition={{ delay: i * 0.04 }}
          style={{ transformOrigin: `${b.x + 5}px 65px` }}
        />
      ))}
      {/* Hash arrows */}
      {[{ from: 60, to: 2 }, { from: 110, to: 7 }, { from: 160, to: 13 }].map((h, i) => (
        <motion.g key={i}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.8 + i * 0.15 }}
        >
          <text x={h.from} y="30" textAnchor="middle" fill="#f472b6"
            fontSize="8" fontFamily="Space Mono, monospace" fontWeight="700">
            h{i + 1}()
          </text>
          <line x1={h.from} y1="34" x2={18 + h.to * 12 + 5} y2="48"
            stroke="rgba(244,114,182,0.3)" strokeWidth="1" strokeDasharray="3 2" />
        </motion.g>
      ))}
      {/* Labels */}
      <motion.text x="110" y="105" textAnchor="middle" fill="rgba(244,114,182,0.5)"
        fontSize="8" fontFamily="Space Mono, monospace" fontWeight="700"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}>
        BIT ARRAY [0,0,1,0,0,1,0,1,0,0,1,0,0,1,0,0]
      </motion.text>
      {/* Pulsing on active bits */}
      {bits.filter(b => b.active).map((b, i) => (
        <motion.rect key={`pulse-${i}`}
          x={b.x - 2} y={48} width="14" height="34" rx="3"
          fill="none" stroke="rgba(244,114,182,0.3)" strokeWidth="1"
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
    </svg>
  )
}

/* ─── Animated illustration: K-Means Clustering ─── */
function KMeansIllustration() {
  const clusters = [
    { cx: 55, cy: 45, color: 'rgba(244,114,182,0.7)', points: [{x:45,y:35},{x:65,y:40},{x:50,y:55},{x:60,y:50},{x:40,y:48}] },
    { cx: 160, cy: 40, color: 'rgba(34,211,238,0.7)', points: [{x:150,y:30},{x:170,y:35},{x:155,y:50},{x:165,y:45},{x:175,y:28}] },
    { cx: 110, cy: 100, color: 'rgba(74,222,128,0.7)', points: [{x:100,y:90},{x:120,y:95},{x:105,y:110},{x:115,y:105},{x:125,y:100}] },
  ]
  return (
    <svg viewBox="0 0 220 130" fill="none" style={{ width: '100%', height: '100%' }}>
      {clusters.map((cl, ci) => (
        <motion.g key={ci}>
          {/* Cluster boundary */}
          <motion.circle cx={cl.cx} cy={cl.cy} r={32}
            fill="none" stroke={cl.color} strokeWidth="1" strokeDasharray="3 3" opacity={0.4}
            animate={{ r: [30, 34, 30] }}
            transition={{ duration: 3, repeat: Infinity, delay: ci * 0.5 }}
          />
          {/* Points */}
          {cl.points.map((p, pi) => (
            <motion.circle key={pi} cx={p.x} cy={p.y} r={3.5}
              fill={cl.color}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: ci * 0.2 + pi * 0.06 }}
              style={{ transformOrigin: `${p.x}px ${p.y}px` }}
            />
          ))}
          {/* Centroid */}
          <motion.g
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ duration: 0.4, delay: ci * 0.2 + 0.3 }}
            style={{ transformOrigin: `${cl.cx}px ${cl.cy}px` }}>
            <circle cx={cl.cx} cy={cl.cy} r={5} fill={cl.color} />
            <text x={cl.cx} y={cl.cy + 3.5} textAnchor="middle" fill="#0a0c10"
              fontSize="6" fontFamily="Space Mono, monospace" fontWeight="700">
              C{ci + 1}
            </text>
          </motion.g>
        </motion.g>
      ))}
    </svg>
  )
}

const ILLUSTRATIONS: Record<string, () => React.JSX.Element> = {
  'dijkstra-astar': GraphIllustration,
  'pagerank': PageRankIllustration,
  'huffman': HuffmanIllustration,
  'rsa': RSAIllustration,
  'fft': FFTIllustration,
  'mapreduce': MapReduceIllustration,
  'bloom': BloomIllustration,
  'kmeans': KMeansIllustration,
}

/* ─── Card Component ─── */
function RealWorldCard({
  algo,
  index,
}: {
  algo: (typeof REAL_WORLD_ALGORITHMS)[number]
  index: number
}) {
  const [hovered, setHovered] = useState(false)
  const Illustration = ILLUSTRATIONS[algo.id]

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.15 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        background: hovered ? algo.gradient : 'rgba(26, 28, 32, 0.6)',
        border: `1px solid ${hovered ? algo.accentBorder : 'rgba(243,223,192,0.08)'}`,
        borderRadius: '20px',
        padding: '0',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden',
        boxShadow: hovered
          ? `0 20px 60px ${algo.accentGlow}, 0 0 0 1px ${algo.accentBorder}`
          : '0 4px 12px rgba(0, 0, 0, 0.2)',
        transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
        cursor: 'default',
      }}
    >
      {/* Glow accent bar at top */}
      <div
        style={{
          height: '3px',
          background: `linear-gradient(90deg, transparent, ${algo.accentColor}, transparent)`,
          opacity: hovered ? 1 : 0.3,
          transition: 'opacity 0.4s ease',
        }}
      />

      {/* Illustration area */}
      <div
        style={{
          padding: '28px 32px 0',
          height: '160px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        {/* Background glow */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${algo.accentGlow} 0%, transparent 70%)`,
            opacity: hovered ? 1 : 0.4,
            transition: 'opacity 0.4s ease',
            pointerEvents: 'none',
          }}
        />
        <Illustration />
      </div>

      {/* Content */}
      <div style={{ padding: '24px 32px 28px' }}>
        {/* Subtitle label */}
        <div
          style={{
            fontFamily: 'Sora, sans-serif',
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase' as const,
            color: algo.accentColor,
            marginBottom: '8px',
            opacity: 0.8,
          }}
        >
          {algo.subtitle}
        </div>

        {/* Title */}
        <h2
          style={{
            fontFamily: 'Sora, sans-serif',
            fontSize: '24px',
            fontWeight: 600,
            color: '#e2e2e8',
            margin: '0 0 12px 0',
            letterSpacing: '-0.02em',
            lineHeight: 1.3,
          }}
        >
          {algo.title}
        </h2>

        {/* Description */}
        <p
          style={{
            fontFamily: 'Hanken Grotesk, sans-serif',
            fontSize: '14px',
            lineHeight: 1.7,
            color: '#988f85',
            margin: '0 0 20px 0',
          }}
        >
          {algo.description}
        </p>

        {/* Real-world uses */}
        <div style={{ marginBottom: '24px' }}>
          <div
            style={{
              fontFamily: 'Sora, sans-serif',
              fontSize: '12px',
              fontWeight: 500,
              color: '#cfc5b9',
              marginBottom: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: '16px', color: algo.accentColor }}
            >
              deployed_code
            </span>
            Real-World Applications
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {algo.realWorld.map((use, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.5 + i * 0.1 }}
                style={{
                  fontFamily: 'Hanken Grotesk, sans-serif',
                  fontSize: '13px',
                  color: '#7a756e',
                  padding: '5px 0',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                }}
              >
                <span
                  style={{
                    width: '5px',
                    height: '5px',
                    borderRadius: '50%',
                    background: algo.accentColor,
                    opacity: 0.5,
                    flexShrink: 0,
                    marginTop: '6px',
                  }}
                />
                {use}
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' as const }}>
          {'pageUrl' in algo && algo.pageUrl && (
            <Link
              href={algo.pageUrl}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'Sora, sans-serif',
                fontSize: '13px',
                fontWeight: 600,
                color: '#0a0c10',
                textDecoration: 'none',
                padding: '10px 22px',
                borderRadius: '10px',
                background: algo.accentColor,
                border: 'none',
                transition: 'all 0.25s ease',
                boxShadow: `0 4px 20px ${algo.accentGlow}`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = `0 8px 30px ${algo.accentGlow}`
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = `0 4px 20px ${algo.accentGlow}`
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                play_arrow
              </span>
              Explore Visualization
            </Link>
          )}
          <a
            href={algo.learnUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: 'Sora, sans-serif',
              fontSize: '13px',
              fontWeight: 500,
              color: algo.accentColor,
              textDecoration: 'none',
              padding: '10px 22px',
              borderRadius: '10px',
              background: `${algo.accentColor}10`,
              border: `1px solid ${algo.accentColor}20`,
              transition: 'all 0.25s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = `${algo.accentColor}20`
              e.currentTarget.style.borderColor = `${algo.accentColor}40`
              e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = `${algo.accentColor}10`
              e.currentTarget.style.borderColor = `${algo.accentColor}20`
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            Learn More
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              arrow_forward
            </span>
          </a>
        </div>
      </div>
    </motion.div>
  )
}

/* ─── Page ─── */
export default function RealWorldPage() {
  return (
    <div style={{ paddingTop: '100px', minHeight: '100vh' }}>
      <section style={{ padding: '40px 48px 100px', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ marginBottom: '56px', textAlign: 'center' }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 16px',
              borderRadius: '9999px',
              background: 'rgba(243,223,192,0.06)',
              border: '1px solid rgba(243,223,192,0.1)',
              marginBottom: '20px',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#d7c4a6' }}>
              public
            </span>
            <span
              style={{
                fontFamily: 'Sora, sans-serif',
                fontSize: '12px',
                fontWeight: 500,
                color: '#d7c4a6',
                letterSpacing: '0.05em',
              }}
            >
              REAL-WORLD IMPACT
            </span>
          </div>

          <h1
            style={{
              fontFamily: 'Sora, sans-serif',
              fontSize: '42px',
              fontWeight: 600,
              letterSpacing: '-0.03em',
              color: '#e2e2e8',
              margin: '0 0 16px 0',
              lineHeight: 1.2,
            }}
          >
            Algorithms in the{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #f3dfc0, #d7c4a6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Real World
            </span>
          </h1>

          <p
            style={{
              fontFamily: 'Hanken Grotesk, sans-serif',
              fontSize: '17px',
              lineHeight: 1.7,
              color: '#988f85',
              maxWidth: '640px',
              margin: '0 auto',
            }}
          >
            These data structures and algorithms aren&apos;t just theory — they power the technology
            you use every day. Explore how foundational CS concepts shape the modern world.
          </p>
        </motion.div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
            gap: '28px',
          }}
        >
          {REAL_WORLD_ALGORITHMS.map((algo, i) => (
            <RealWorldCard key={algo.id} algo={algo} index={i} />
          ))}
        </div>

        {/* Bottom decorative element */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          style={{
            marginTop: '80px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 24px',
              borderRadius: '12px',
              background: 'rgba(26, 28, 32, 0.5)',
              border: '1px solid rgba(243,223,192,0.06)',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#d7c4a6' }}>
              auto_awesome
            </span>
            <span
              style={{
                fontFamily: 'Hanken Grotesk, sans-serif',
                fontSize: '13px',
                color: '#7a756e',
              }}
            >
              {REAL_WORLD_ALGORITHMS.length} algorithms powering the technology you use every day.
            </span>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
