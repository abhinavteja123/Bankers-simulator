import React, { useMemo, useState, useEffect, useRef } from "react";

// Banker's Algorithm Visual Simulator - Enhanced with Step-by-Step Visualization
// — Graph-based view with allocation (solid → from R to P) and request/need (dashed → from P to R)
// Single-file React component; uses Tailwind for styling. Paste into any React app and render <BankersSimulator />.

export default function BankersSimulator() {
  // ============================================================
  // SECTION 1: DEFAULT CONFIGURATION
  // ============================================================
  // 📝 CHANGE HERE: Modify the default initial state of the system
  // This is the classic textbook-safe example from Operating Systems textbooks
  
  const defaultData = {
    P: 5,              // Number of Processes (can be 1-8)
    R: 3,              // Number of Resource types (can be 1-6)
    available: [3, 3, 2],  // Available instances of each resource type [R0, R1, R2]
    
    // Max Matrix: Maximum demand of each process for each resource
    // Format: max[process_id][resource_id]
    // Example: max[0][0] = 7 means Process P0 needs maximum 7 instances of Resource R0
    max: [
      [7, 5, 3],  // P0 needs max: 7 of R0, 5 of R1, 3 of R2
      [3, 2, 2],  // P1 needs max: 3 of R0, 2 of R1, 2 of R2
      [9, 0, 2],  // P2 needs max: 9 of R0, 0 of R1, 2 of R2
      [2, 2, 2],  // P3 needs max: 2 of R0, 2 of R1, 2 of R2
      [4, 3, 3],  // P4 needs max: 4 of R0, 3 of R1, 3 of R2
    ],
    
    // Allocation Matrix: Currently allocated resources to each process
    // Format: alloc[process_id][resource_id]
    // Example: alloc[2][0] = 3 means Process P2 currently holds 3 instances of Resource R0
    alloc: [
      [0, 1, 0],  // P0 currently holds: 0 of R0, 1 of R1, 0 of R2
      [2, 0, 0],  // P1 currently holds: 2 of R0, 0 of R1, 0 of R2
      [3, 0, 2],  // P2 currently holds: 3 of R0, 0 of R1, 2 of R2
      [2, 1, 1],  // P3 currently holds: 2 of R0, 1 of R1, 1 of R2
      [0, 0, 2],  // P4 currently holds: 0 of R0, 0 of R1, 2 of R2
    ],
  };
  
  // 📊 IMPORTANT FORMULA: Need Matrix is automatically calculated as:
  // Need[i][j] = Max[i][j] - Allocation[i][j]
  // This represents how many more resources each process needs to complete

  // ============================================================
  // SECTION 2: STATE MANAGEMENT
  // ============================================================
  // React state hooks to manage application data
  
  // Core system state
  const [P, setP] = useState(defaultData.P);           // Number of processes
  const [R, setR] = useState(defaultData.R);           // Number of resource types
  const [available, setAvailable] = useState(defaultData.available);  // Available resources vector
  const [max, setMax] = useState(defaultData.max);     // Maximum demand matrix
  const [alloc, setAlloc] = useState(defaultData.alloc);  // Current allocation matrix
  
  // UI state
  const [showNeed, setShowNeed] = useState(true);      // Toggle to show/hide need edges in graph
  const [message, setMessage] = useState("");          // Status message to display
  const [safeSeq, setSafeSeq] = useState(null);        // Safe sequence result
  
  // Request simulation state
  const [requestProc, setRequestProc] = useState(0);   // Selected process for request
  const [request, setRequest] = useState(Array(R).fill(0));  // Request vector
  
  // Step-by-step visualization state
  const [isStepMode, setIsStepMode] = useState(false);  // Whether in step-by-step mode
  const [algorithmSteps, setAlgorithmSteps] = useState([]);  // Array of recorded steps
  const [currentStep, setCurrentStep] = useState(0);    // Current step index
  const [isPlaying, setIsPlaying] = useState(false);    // Auto-play state
  const [playSpeed, setPlaySpeed] = useState(2000);    // 📝 CHANGE HERE: Auto-play speed in milliseconds (2000 = 2 seconds)
  const playIntervalRef = useRef(null);                 // Reference to auto-play interval timer

  // Effect to sync request array with R changes
  useEffect(() => {
    if (request.length !== R) {
      setRequest(Array(R).fill(0));
    }
  }, [R]);

  // Effect for auto-play
  useEffect(() => {
    if (isPlaying && isStepMode && algorithmSteps.length > 0) {
      playIntervalRef.current = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= algorithmSteps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, playSpeed);
    } else {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    }
    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, [isPlaying, isStepMode, algorithmSteps, playSpeed, currentStep]);

  // ============================================================
  // SECTION 3: CALCULATED VALUES & HELPER FUNCTIONS
  // ============================================================
  
  // 🧮 BANKER'S ALGORITHM FORMULA:
  // Need[i][j] = Max[i][j] - Allocation[i][j]
  // This calculates how many MORE resources each process needs to complete
  // Example: If Max = 7 and Allocation = 3, then Need = 4
  const need = useMemo(() =>
    max.map((row, i) => row.map((v, j) => v - (alloc[i]?.[j] ?? 0)))
  , [max, alloc]);

  // ----- Helper Functions for Data Validation -----
  
  // Ensures matrix has correct dimensions and all values are numbers
  const clampMatrix = (mat, p = P, r = R) =>
    Array.from({ length: p }, (_, i) =>
      Array.from({ length: r }, (_, j) => Number(mat?.[i]?.[j] ?? 0))
    );
  
  // Ensures vector has correct length and all values are numbers
  const clampVector = (vec, r = R) =>
    Array.from({ length: r }, (_, j) => Number(vec?.[j] ?? 0));

  // ----- Input/Output Formatting Functions -----
  // These functions convert between user input (text) and internal data structures
  
  // Converts multi-line text to matrix (for Max and Allocation input)
  // Example input: "7 5 3\n3 2 2" -> [[7,5,3], [3,2,2]]
  const parseCSVMatrix = (text, p = P, r = R) => {
    const rows = text.trim().split(/\n|;/).filter(Boolean);
    const parsed = rows.map((row) => row.split(/[ ,\t]+/).map(Number));
    return clampMatrix(parsed, p, r);
  };
  
  // Converts matrix to multi-line text for display
  const formatCSVMatrix = (mat) => mat.map((row) => row.join(" ")).join("\n");
  
  // Converts space-separated text to vector (for Available and Request input)
  // Example input: "3 3 2" -> [3, 3, 2]
  const parseCSVVector = (text, r = R) => {
    if (!text || text.trim() === '') {
      return Array(r).fill(0);
    }
    const parsed = text.trim().split(/[ ,\t]+/).map(v => {
      const num = Number(v);
      return isNaN(num) ? 0 : num;  // Convert NaN to 0 for safety
    });
    return clampVector(parsed, r);
  };
  
  // Converts vector to space-separated text for display
  const formatCSVVector = (vec) => vec.join(" ");

  // ============================================================
  // SECTION 4: BANKER'S ALGORITHM IMPLEMENTATION
  // ============================================================
  // 🎯 CORE ALGORITHM: Safety Check (Deadlock Avoidance)
  // 
  // Algorithm Steps:
  // 1. Initialize Work = Available, Finish[i] = false for all processes
  // 2. Find process i where Finish[i] = false AND Need[i] ≤ Work
  // 3. If found: Work = Work + Allocation[i], Finish[i] = true, add to sequence
  // 4. Repeat step 2-3 until no such process exists
  // 5. If all Finish[i] = true, system is SAFE; otherwise UNSAFE
  //
  // Parameters:
  //   av: Available resources vector
  //   al: Allocation matrix
  //   mx: Maximum demand matrix
  //   recordSteps: Whether to record each step for visualization
  
  function bankersSafety(av, al, mx, recordSteps = false) {
    // Initialize algorithm variables
    const work = [...av];  // 🔄 Work vector: simulates available resources (starts as copy of Available)
    const finish = Array(P).fill(false);  // Finish array: tracks completed processes
    const needM = mx.map((row, i) => row.map((v, j) => v - (al[i]?.[j] ?? 0)));  // Calculate Need matrix
    const seq = [];  // Safe sequence: order in which processes can safely execute
    let progressed = true;  // Flag to track if algorithm is making progress
    const steps = [];  // Array to store step-by-step execution data

    // Initial state
    if (recordSteps) {
      steps.push({
        type: 'init',
        description: '🎬 Starting Banker\'s Algorithm Safety Check',
        details: `Initial Work (Available): [${work.join(', ')}]\nAll processes marked as unfinished.`,
        work: [...work],
        finish: [...finish],
        sequence: [...seq],
        checkingProcess: null,
        action: 'Initializing algorithm with current available resources'
      });
    }

    // 🔁 MAIN ALGORITHM LOOP: Continue until no more processes can be executed
    while (progressed) {
      progressed = false;
      
      // Check each process to see if it can execute
      for (let i = 0; i < P; i++) {
        if (!finish[i]) {  // Only check unfinished processes
          // 📐 KEY CONDITION: Need[i] ≤ Work
          // Check if process i's remaining need can be satisfied with available resources
          const canRun = needM[i].every((needJ, j) => needJ <= work[j]);
          
          if (recordSteps) {
            steps.push({
              type: canRun ? 'check-pass' : 'check-fail',
              description: `🔍 Checking Process P${i}`,
              details: `Need: [${needM[i].join(', ')}]\nWork: [${work.join(', ')}]\n${canRun ? '✅ Need ≤ Work (Can execute)' : '❌ Need > Work (Cannot execute yet)'}`,
              work: [...work],
              finish: [...finish],
              sequence: [...seq],
              checkingProcess: i,
              action: canRun ? `P${i} can be satisfied with available resources` : `P${i} cannot run yet - insufficient resources`
            });
          }
          
          if (canRun) {
            // ✅ Process can execute!
            // 🔄 RESOURCE RELEASE FORMULA: Work[j] = Work[j] + Allocation[i][j]
            // Simulate process completion: add its allocated resources back to available pool
            for (let j = 0; j < R; j++) {
              work[j] += al[i][j];  // Release resources back to the system
            }
            finish[i] = true;  // Mark process as finished
            seq.push(i);       // Add to safe sequence
            progressed = true; // We made progress, continue searching
            
            if (recordSteps) {
              steps.push({
                type: 'execute',
                description: `✅ Executing Process P${i}`,
                details: `Allocation: [${al[i].join(', ')}]\nResources released after execution.\nNew Work: [${work.join(', ')}]`,
                work: [...work],
                finish: [...finish],
                sequence: [...seq],
                checkingProcess: i,
                action: `P${i} executed and released its resources back to the system`
              });
            }
          }
        }
      }
    }
    
    const safe = finish.every(Boolean);
    
    if (recordSteps) {
      steps.push({
        type: safe ? 'success' : 'failure',
        description: safe ? '🎉 System is in SAFE State!' : '⚠️ System is in UNSAFE State!',
        details: safe 
          ? `Safe sequence found: ${seq.map(i => `P${i}`).join(' → ')}\nAll processes can complete successfully.`
          : `Deadlock possible! Processes ${finish.map((f, i) => !f ? `P${i}` : null).filter(Boolean).join(', ')} cannot complete.`,
        work: [...work],
        finish: [...finish],
        sequence: [...seq],
        checkingProcess: null,
        action: safe ? 'All processes can safely complete execution' : 'System may enter deadlock'
      });
    }
    
    return { safe, sequence: seq, steps };
  }

  function handleCheckSafe() {
    setIsStepMode(false);
    setIsPlaying(false);
    const { safe, sequence } = bankersSafety(available, alloc, max, false);
    setSafeSeq(sequence);
    setMessage(safe ? `✔️ Safe state. Sequence: ${sequence.map((i) => `P${i}`).join(" → ")}` : "⚠️ Not in a safe state.");
  }

  function handleStepByStepCheck() {
    const { safe, sequence, steps } = bankersSafety(available, alloc, max, true);
    setAlgorithmSteps(steps);
    setCurrentStep(0);
    setIsStepMode(true);
    setIsPlaying(false);
    setSafeSeq(sequence);
    setMessage(safe ? `✔️ Safe state detected. Ready for step-by-step visualization.` : "⚠️ Unsafe state detected. View steps to understand why.");
  }

  // ============================================================
  // SECTION 5: REQUEST HANDLING (Resource Allocation Request)
  // ============================================================
  // 🔍 REQUEST ALGORITHM: Validates and processes resource requests
  //
  // Validation Steps:
  // 1. Check: Request[i] ≤ Need[i] (not exceeding maximum)
  // 2. Check: Request[i] ≤ Available (resources exist)
  // 3. Tentatively allocate and run safety check
  // 4. If safe: commit allocation; if unsafe: deny request
  
  function handleRequestTry() {
    const p = requestProc;  // Selected process making the request
    const req = clampVector(request);  // Requested resources vector

    // 📝 VALIDATION 1: Request must not exceed Need
    // Formula: Request[j] ≤ Need[p][j] for all resources j
    for (let j = 0; j < R; j++) {
      if (req[j] > need[p][j]) {
        setMessage(`❌ Request exceeds NEED for P${p} at R${j}.`);
        setIsStepMode(false);
        return;
      }
      // 📝 VALIDATION 2: Request must not exceed Available
      // Formula: Request[j] ≤ Available[j] for all resources j
      if (req[j] > available[j]) {
        setMessage(`⏳ Request cannot be granted immediately: R${j} available=${available[j]}, requested=${req[j]}.`);
        setIsStepMode(false);
        return;
      }
    }

    // 🧪 TENTATIVE ALLOCATION: Simulate granting the request
    // Create copies to test without affecting actual state
    const av2 = [...available];  // Copy of Available
    const al2 = alloc.map((row) => [...row]);  // Copy of Allocation matrix
    
    // Apply the request:
    // 🔄 ALLOCATION FORMULAS:
    //   Available[j] = Available[j] - Request[j]
    //   Allocation[p][j] = Allocation[p][j] + Request[j]
    for (let j = 0; j < R; j++) {
      av2[j] -= req[j];      // Decrease available resources
      al2[p][j] += req[j];   // Increase allocated resources to process
    }

    // 🔍 SAFETY CHECK: Run Banker's Algorithm with new state
    const { safe, sequence } = bankersSafety(av2, al2, max, false);
    
    if (safe) {
      // ✅ SAFE: Commit the allocation (update actual state)
      setAvailable(av2);
      setAlloc(al2);
      setSafeSeq(sequence);
      setMessage(`✅ Request granted. System remains SAFE. Sequence: ${sequence.map((i) => `P${i}`).join(" → ")}`);
      setIsStepMode(false);
    } else {
      // ❌ UNSAFE: Deny the request (revert to original state)
      setMessage("🚫 Request would lead to UNSAFE state. Denied.");
      setIsStepMode(false);
    }
  }

  // 🎲 RANDOMIZE FUNCTION: Generates random test scenarios
  // 📝 CHANGE HERE: Modify ranges for random values
  function handleRandomize() {
    const p = Math.max(2, Math.min(6, P));  // Random processes (2-6)
    const r = Math.max(2, Math.min(5, R));  // Random resources (2-5)
    const av = Array(r).fill(0).map(() => Math.floor(Math.random() * 5));  // Available: 0-4
    const mx = Array.from({ length: p }, () => Array(r).fill(0).map(() => 1 + Math.floor(Math.random() * 6)));  // Max: 1-6
    const al = Array.from({ length: p }, (_, i) => Array(r).fill(0).map((_, j) => Math.floor(Math.random() * (mx[i][j] + 1))));  // Allocation: 0 to Max
    setAvailable(av);
    setMax(mx);
    setAlloc(al);
    setMessage("🔀 Randomized a new scenario. Click 'Check Safety'.");
    setSafeSeq(null);
    setIsStepMode(false);
    setAlgorithmSteps([]);
  }

  // Get current step data for visualization
  const currentStepData = isStepMode && algorithmSteps[currentStep] ? algorithmSteps[currentStep] : null;

  // ============================================================
  // SECTION 6: GRAPH VISUALIZATION LAYOUT
  // ============================================================
  // 🎨 GRAPH LAYOUT: Position of nodes in the SVG canvas
  // 📝 CHANGE HERE: Modify x, y coordinates to adjust node positions
  
  // Process nodes (left side of graph)
  // Format: { id: "P0", x: horizontal position, y: vertical position }
  const procNodes = useMemo(() => 
    Array.from({ length: P }, (_, i) => ({ 
      id: `P${i}`, 
      x: 140,           // 📍 X-coordinate (left side)
      y: 80 + i * 90    // 📍 Y-coordinate (vertical spacing of 90px)
    })), 
  [P]);
  
  // Resource nodes (right side of graph)
  // Format: { id: "R0", x: horizontal position, y: vertical position }
  const resNodes = useMemo(() => 
    Array.from({ length: R }, (_, j) => ({ 
      id: `R${j}`, 
      x: 660,            // 📍 X-coordinate (right side)
      y: 80 + j * 120    // 📍 Y-coordinate (vertical spacing of 120px)
    })), 
  [R]);

  // ============================================================
  // SECTION 7: EDGE GENERATION (Arrows between nodes)
  // ============================================================
  // Generate edges (arrows) showing resource allocation and needs
  
  const allocEdges = [];  // Solid arrows: Resource → Process (allocated resources)
  const needEdges = [];   // Dashed arrows: Process → Resource (outstanding needs)

  // Loop through all processes and resources to create edges
  for (let i = 0; i < P; i++) {
    for (let j = 0; j < R; j++) {
      const a = alloc?.[i]?.[j] ?? 0;  // Allocated amount
      const n = need?.[i]?.[j] ?? 0;   // Needed amount
      
      // Create ALLOCATION edge (Resource → Process) if allocation > 0
      if (a > 0) allocEdges.push({ from: `R${j}`, to: `P${i}`, label: `${a}` });
      
      // Create NEED edge (Process → Resource) if need > 0
      if (n > 0) needEdges.push({ from: `P${i}`, to: `R${j}`, label: `${n}` });
    }
  }

  // ============================================================
  // SECTION 8: NODE COMPONENT (Process and Resource Visualization)
  // ============================================================
  // 🟦 NODE RENDERING: SVG component for process/resource nodes
  // 📝 CHANGE HERE: Modify colors, sizes, or styling
  
  function Node({ id, x, y, kind, subtitle, isHighlighted, isFinished }) {
    const isP = kind === "P";  // Is this a Process node?
    const processNum = isP ? parseInt(id.substring(1)) : null;
    const isCurrentlyChecking = currentStepData?.checkingProcess === processNum;
    const isInSequence = currentStepData?.sequence?.includes(processNum);
    
    // 🎨 COLOR SCHEME: Dynamic coloring based on node state
    let fillClass = isP ? "fill-blue-50" : "fill-emerald-50";      // Default fill color
    let strokeClass = isP ? "stroke-blue-400" : "stroke-emerald-400";  // Default border color
    let strokeWidth = 2;  // Default border width
    
    // 🜡 STATE-BASED COLORING:
    if (isCurrentlyChecking) {
      // 🟡 YELLOW: Process currently being checked by algorithm
      fillClass = "fill-yellow-100";
      strokeClass = "stroke-yellow-500";
      strokeWidth = 3;
    } else if (isInSequence && isStepMode) {
      // 🟢 GREEN: Process included in safe sequence
      fillClass = "fill-green-100";
      strokeClass = "stroke-green-500";
      strokeWidth = 2.5;
    } else if (isHighlighted) {
      // Highlighted for other reasons
      strokeWidth = 3;
    }
    
    return (
      <g transform={`translate(${x},${y})`} className={isCurrentlyChecking ? "animate-pulse" : ""}>
        {/* 🟦 Rectangle: Main node shape */}
        <rect 
          x={-60}   // 📍 CHANGE HERE: Node width (total = 120px)
          y={-30}   // 📍 CHANGE HERE: Node height (total = 60px)
          width={120} 
          height={60} 
          rx={15}   // 📍 CHANGE HERE: Corner radius for rounded edges
          className={`${fillClass} ${strokeClass} transition-all duration-300`} 
          strokeWidth={strokeWidth}
          filter={isCurrentlyChecking ? "url(#glow)" : undefined}  // Add glow effect when checking
        />
        {/* 🎭 Text: Node ID label (P0, R1, etc.) */}
        <text 
          textAnchor="middle" 
          dominantBaseline="middle" 
          className="font-bold text-lg"
        >
          {id}
        </text>
        {/* 📝 Subtitle: Additional info (Need values, Available count) */}
        {subtitle ? (
          <text 
            y={20} 
            textAnchor="middle" 
            className="text-xs opacity-80 font-medium"
          >
            {subtitle}
          </text>
        ) : null}
        {/* ✅ Checkmark indicator: Shows process is in safe sequence */}
        {isInSequence && isStepMode && (
          <circle 
            cx={45} 
            cy={-20} 
            r={8} 
            className="fill-green-500 stroke-white" 
            strokeWidth={2}
          />
        )}
      </g>
    );
  }

  // ============================================================
  // SECTION 9: ARROW COMPONENT (Edges between nodes)
  // ============================================================
  // ➡️ ARROW RENDERING: SVG component for edges
  // 📝 CHANGE HERE: Modify arrow styling or label positioning
  
  function Arrow({ from, to, label, dashed = false, isHighlighted = false }) {
    // Calculate arrow direction and position
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy);  // Distance between nodes
    const ux = dx / len;  // Unit vector x
    const uy = dy / len;  // Unit vector y
    
    // Start and end points (offset from node centers)
    const start = { x: from.x + ux * 65, y: from.y + uy * 30 };
    const end = { x: to.x - ux * 65, y: to.y - uy * 30 };
    const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };  // Midpoint for label

    // 🎨 Arrow styling based on type
    const strokeClass = isHighlighted 
      ? (dashed ? "stroke-orange-500" : "stroke-purple-600")  // Highlighted colors
      : (dashed ? "stroke-slate-400" : "stroke-slate-700");   // Normal colors
    const strokeWidth = isHighlighted ? 3 : 2;

    return (
      <g className="transition-all duration-300">
        <line 
          x1={start.x} 
          y1={start.y} 
          x2={end.x} 
          y2={end.y} 
          strokeWidth={strokeWidth} 
          className={strokeClass} 
          strokeDasharray={dashed ? "8,4" : undefined} 
          markerEnd="url(#arrow)" 
          opacity={isHighlighted ? 1 : 0.7}
        />
        <rect 
          x={mid.x - 16} 
          y={mid.y - 12} 
          width={32} 
          height={24} 
          rx={8} 
          className={isHighlighted ? "fill-yellow-100 stroke-yellow-400" : "fill-white stroke-slate-300"} 
          strokeWidth={isHighlighted ? 2 : 1}
        />
        <text 
          x={mid.x} 
          y={mid.y + 1} 
          textAnchor="middle" 
          dominantBaseline="middle"
          className={`text-sm font-semibold ${isHighlighted ? "fill-yellow-800" : "fill-slate-700"}`}
        >
          {label}
        </text>
      </g>
    );
  }

  const allNodes = [...procNodes, ...resNodes];
  const nodeById = Object.fromEntries(allNodes.map((n) => [n.id, { x: n.x, y: n.y }]));

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 text-slate-800">
      <div className="max-w-7xl mx-auto p-6">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-emerald-600 bg-clip-text text-transparent mb-2">
            Banker's Algorithm — Interactive Simulator
          </h1>
          <p className="text-slate-600 max-w-3xl mx-auto">
            Step-by-step visualization of deadlock avoidance. Solid arrows show allocations (R → P), dashed arrows show needs (P → R).
          </p>
        </div>

        {/* Controls */}
        <div className="grid md:grid-cols-3 gap-4 items-start mb-6">
          <div className="p-4 rounded-2xl border bg-white shadow-sm">
            <h2 className="font-semibold mb-2">System Size</h2>
            <label className="block text-sm mb-1">Processes (P)</label>
            <input type="number" min={1} max={8} value={P} onChange={(e) => { const p = Number(e.target.value); setP(p); setAlloc(clampMatrix(alloc, p, R)); setMax(clampMatrix(max, p, R)); }} className="w-full border rounded-lg px-3 py-2" />
            <label className="block text-sm mt-3 mb-1">Resources (R)</label>
            <input type="number" min={1} max={6} value={R} onChange={(e) => { const r = Number(e.target.value); setR(r); setAvailable(clampVector(available, r)); setAlloc(clampMatrix(alloc, P, r)); setMax(clampMatrix(max, P, r)); setRequest(Array(r).fill(0)); }} className="w-full border rounded-lg px-3 py-2" />

            <button onClick={handleRandomize} className="mt-4 w-full px-3 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800">Randomize</button>
          </div>

          <div className="p-4 rounded-2xl border bg-white shadow-sm">
            <h2 className="font-semibold mb-2">Available (vector)</h2>
            <textarea rows={2} value={formatCSVVector(available)} onChange={(e) => setAvailable(parseCSVVector(e.target.value, R))} className="w-full border rounded-lg px-3 py-2 font-mono text-sm" />
            <h2 className="font-semibold mt-4 mb-2">Max (P×R)</h2>
            <textarea rows={6} value={formatCSVMatrix(max)} onChange={(e) => setMax(parseCSVMatrix(e.target.value, P, R))} className="w-full border rounded-lg px-3 py-2 font-mono text-sm" />
          </div>

          <div className="p-4 rounded-2xl border bg-white shadow-sm">
            <h2 className="font-semibold mb-2">Allocation (P×R)</h2>
            <textarea rows={8} value={formatCSVMatrix(alloc)} onChange={(e) => setAlloc(parseCSVMatrix(e.target.value, P, R))} className="w-full border rounded-lg px-3 py-2 font-mono text-sm" />
            <div className="flex items-center gap-3 mt-3">
              <input id="needToggle" type="checkbox" checked={showNeed} onChange={(e) => setShowNeed(e.target.checked)} />
              <label htmlFor="needToggle" className="text-sm">Show Need edges</label>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3">
              <button onClick={handleCheckSafe} className="px-3 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 font-medium">
                Quick Check
              </button>
              <button onClick={handleStepByStepCheck} className="px-3 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 font-medium">
                Step-by-Step
              </button>
            </div>
          </div>
        </div>

        {/* Request Panel */}
        <div className="p-4 rounded-2xl border bg-white shadow-sm mb-4">
          <h2 className="font-semibold mb-3">Simulate a Request</h2>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <label className="text-sm">Process</label>
            <select value={requestProc} onChange={(e) => setRequestProc(Number(e.target.value))} className="border rounded-lg px-2 py-1">
              {Array.from({ length: P }, (_, i) => (
                <option key={i} value={i}>{`P${i}`}</option>
              ))}
            </select>
            <label className="text-sm">Request vector</label>
            <input value={formatCSVVector(request)} onChange={(e) => setRequest(parseCSVVector(e.target.value, R))} className="border rounded-lg px-3 py-1 font-mono text-sm w-64" />
            <button onClick={handleRequestTry} className="px-3 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-500">Try Request</button>
          </div>
          <p className="text-xs text-slate-600">Enter vectors/matrices as space-separated rows. Example 3-resource request: <code className="font-mono">1 0 2</code></p>
        </div>

        {/* Status */}
        {message && (
          <div className={`mb-4 p-4 rounded-xl border-2 ${message.includes("Safe") || message.startsWith("✔️") || message.startsWith("✅") ? "bg-emerald-50 border-emerald-400" : message.startsWith("🚫") ? "bg-rose-50 border-rose-400" : "bg-amber-50 border-amber-400"}`}>
            <p className="font-semibold text-lg">{message}</p>
            {safeSeq && !isStepMode && (
              <p className="text-sm mt-2 text-slate-700">Safe sequence: {safeSeq.map((i) => `P${i}`).join(" → ")}</p>
            )}
          </div>
        )}

        {/* Step-by-Step Control Panel */}
        {isStepMode && algorithmSteps.length > 0 && (
          <div className="mb-4 p-5 rounded-2xl border-2 border-indigo-300 bg-gradient-to-r from-indigo-50 to-purple-50 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-indigo-900">
                📊 Algorithm Step {currentStep + 1} of {algorithmSteps.length}
              </h2>
              <div className="flex items-center gap-2">
                <label className="text-sm text-slate-700">Speed:</label>
                <select 
                  value={playSpeed} 
                  onChange={(e) => setPlaySpeed(Number(e.target.value))}
                  className="border rounded-lg px-2 py-1 text-sm"
                >
                  <option value={3000}>Slow</option>
                  <option value={2000}>Normal</option>
                  <option value={1000}>Fast</option>
                </select>
              </div>
            </div>

            {/* Step Controls */}
            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={() => setCurrentStep(0)}
                disabled={currentStep === 0}
                className="px-4 py-2 rounded-lg bg-white border-2 border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                ⏮ First
              </button>
              <button
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
                className="px-4 py-2 rounded-lg bg-white border-2 border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                ◀ Previous
              </button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`px-6 py-2 rounded-lg font-medium text-white ${isPlaying ? 'bg-orange-600 hover:bg-orange-700' : 'bg-green-600 hover:bg-green-700'}`}
              >
                {isPlaying ? '⏸ Pause' : '▶ Play'}
              </button>
              <button
                onClick={() => setCurrentStep(Math.min(algorithmSteps.length - 1, currentStep + 1))}
                disabled={currentStep >= algorithmSteps.length - 1}
                className="px-4 py-2 rounded-lg bg-white border-2 border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Next ▶
              </button>
              <button
                onClick={() => setCurrentStep(algorithmSteps.length - 1)}
                disabled={currentStep >= algorithmSteps.length - 1}
                className="px-4 py-2 rounded-lg bg-white border-2 border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Last ⏭
              </button>
              <div className="flex-1"></div>
              <button
                onClick={() => {setIsStepMode(false); setIsPlaying(false);}}
                className="px-4 py-2 rounded-lg bg-red-100 border-2 border-red-300 hover:bg-red-200 font-medium text-red-800"
              >
                ✕ Exit
              </button>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${((currentStep + 1) / algorithmSteps.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Current Step Information */}
            {currentStepData && (
              <div className="space-y-3">
                <div className="p-4 bg-white rounded-xl border-2 border-indigo-200">
                  <h3 className="font-bold text-lg text-indigo-900 mb-2">{currentStepData.description}</h3>
                  <p className="text-slate-700 whitespace-pre-line">{currentStepData.details}</p>
                </div>
                
                <div className="grid md:grid-cols-2 gap-3">
                  <div className="p-3 bg-white rounded-lg border border-slate-200">
                    <h4 className="font-semibold text-sm text-slate-600 mb-1">💡 What's Happening:</h4>
                    <p className="text-sm text-slate-800">{currentStepData.action}</p>
                  </div>
                  
                  <div className="p-3 bg-white rounded-lg border border-slate-200">
                    <h4 className="font-semibold text-sm text-slate-600 mb-1">📋 Current Work (Available):</h4>
                    <p className="text-sm font-mono text-slate-800">[{currentStepData.work.join(', ')}]</p>
                  </div>
                </div>

                {currentStepData.sequence.length > 0 && (
                  <div className="p-3 bg-green-50 rounded-lg border-2 border-green-300">
                    <h4 className="font-semibold text-sm text-green-800 mb-1">✅ Safe Sequence So Far:</h4>
                    <p className="text-sm font-mono text-green-900">
                      {currentStepData.sequence.map(i => `P${i}`).join(' → ')}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap gap-6 items-center mb-4 bg-white p-4 rounded-xl border shadow-sm">
          <span className="inline-flex items-center gap-2 text-sm font-medium">
            <span className="inline-block w-6 h-1 bg-slate-700 rounded" /> Allocation (R → P)
          </span>
          <span className="inline-flex items-center gap-2 text-sm font-medium">
            <span className="inline-block w-6 h-0.5 border-t-2 border-dashed border-slate-400" /> Need (P → R)
          </span>
          <span className="inline-flex items-center gap-2 text-sm font-medium">
            <span className="inline-block w-6 h-6 bg-yellow-100 border-2 border-yellow-500 rounded" /> Currently Checking
          </span>
          <span className="inline-flex items-center gap-2 text-sm font-medium">
            <span className="inline-block w-6 h-6 bg-green-100 border-2 border-green-500 rounded" /> In Safe Sequence
          </span>
        </div>

        {/* Graph */}
        <div className="relative w-full overflow-x-auto rounded-2xl border-2 border-slate-200 bg-gradient-to-br from-white to-slate-50 shadow-xl">
          <svg viewBox="0 0 800 650" className="w-full h-[600px]">
            <defs>
              <marker id="arrow" markerWidth="10" markerHeight="10" refX="10" refY="3" orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L0,6 L9,3 z" className="fill-slate-700" />
              </marker>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            {/* Background grid for better visual reference */}
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f1f5f9" strokeWidth="0.5"/>
            </pattern>
            <rect width="800" height="650" fill="url(#grid)" />

            {/* Allocation edges (solid) - drawn first so they're behind */}
            {allocEdges.map((e, idx) => (
              <Arrow key={`a-${idx}`} from={nodeById[e.from]} to={nodeById[e.to]} label={e.label} />
            ))}

            {/* Need/Request edges (dashed) */}
            {showNeed && needEdges.map((e, idx) => (
              <Arrow key={`n-${idx}`} from={nodeById[e.from]} to={nodeById[e.to]} label={e.label} dashed />
            ))}

            {/* Resource nodes */}
            {resNodes.map((n, j) => (
              <Node key={n.id} id={n.id} x={n.x} y={n.y} kind="R" subtitle={`Available: ${currentStepData?.work?.[j] ?? available[j] ?? 0}`} />
            ))}
            
            {/* Process nodes */}
            {procNodes.map((n, i) => (
              <Node key={n.id} id={n.id} x={n.x} y={n.y} kind="P" subtitle={`Need: [${(need[i] || []).join(', ')}]`} />
            ))}
          </svg>
        </div>

        {/* Quick Help */}
        <div className="mt-6 p-5 rounded-2xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 to-blue-50 shadow-sm">
          <h3 className="font-bold text-xl text-indigo-900 mb-3">📖 How to Use This Simulator</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-indigo-800 mb-2">Basic Setup:</h4>
              <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-700">
                <li>Set the number of <strong>Processes (P)</strong> and <strong>Resource types (R)</strong></li>
                <li>Enter <strong>Available</strong> resources as space-separated values</li>
                <li>Fill in <strong>Max</strong> matrix (maximum resource needs per process)</li>
                <li>Fill in <strong>Allocation</strong> matrix (currently allocated resources)</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold text-indigo-800 mb-2">Running the Algorithm:</h4>
              <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-700">
                <li><strong>Quick Check:</strong> Instantly see if the system is in a safe state</li>
                <li><strong>Step-by-Step:</strong> Watch the algorithm execute one step at a time with detailed explanations</li>
                <li>Use <strong>Play/Pause</strong> controls to auto-advance through steps</li>
                <li>Toggle <strong>Need edges</strong> to visualize outstanding resource requirements</li>
              </ol>
            </div>
          </div>
          <div className="mt-4 p-3 bg-white rounded-lg border border-indigo-200">
            <h4 className="font-semibold text-indigo-800 mb-1">💡 Understanding the Graph:</h4>
            <ul className="space-y-1 text-sm text-slate-700">
              <li>• <strong>Blue boxes (P0, P1...):</strong> Processes requesting resources</li>
              <li>• <strong>Green boxes (R0, R1...):</strong> Resource types with available instances</li>
              <li>• <strong>Solid arrows:</strong> Currently allocated resources (from Resource to Process)</li>
              <li>• <strong>Dashed arrows:</strong> Outstanding needs (from Process to Resource)</li>
              <li>• <strong>Yellow highlight:</strong> Process being evaluated in current step</li>
              <li>• <strong>Green highlight:</strong> Process included in safe sequence</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
