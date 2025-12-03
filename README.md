# 🏦 Banker's Algorithm - Interactive Visual Simulator

[![React](https://img.shields.io/badge/React-19.1.1-blue.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-7.1.7-purple.svg)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1.16-38B2AC.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-Educational-green.svg)](LICENSE)

An advanced, interactive **graph-based visualization tool** for understanding the **Banker's Algorithm** for deadlock avoidance in operating systems. Perfect for students, educators, and anyone learning about process synchronization and resource allocation.

![Banker's Algorithm Simulator](https://img.shields.io/badge/Status-Active-success)

---

## 📸 Screenshots

### Main Interface
*Graph-based visualization showing processes, resources, and allocation edges*

### Step-by-Step Mode
*Interactive controls for algorithm execution with detailed explanations*

### Request Simulation
*Testing resource allocation requests with safety validation*

> **Note:** Add actual screenshots to `/public/screenshots/` folder and update links above

---

## 🎥 Demo

**Live Demo:** [Coming Soon](#) *(Deploy to GitHub Pages or Vercel)*

**Quick Start Video:** [Watch Tutorial](#) *(Optional: Add YouTube link)*

---

## ✨ Features

### Step-by-Step Visualization
- **Interactive Controls**: Play, pause, next, previous, and jump to first/last step
- **Auto-play Mode**: Configurable speed (slow, normal, fast) for automated step progression
- **Detailed State Tracking**: See exactly what the algorithm is doing at each step
- **Progress Bar**: Visual indicator of how far through the algorithm you are

### Enhanced Graph Visualization
- **Color-Coded States**:
  - 🔵 Blue: Process nodes (P0, P1, P2...)
  - 🟢 Green: Resource nodes (R0, R1, R2...)
  - 🟡 Yellow: Currently being checked
  - ✅ Green highlight: In safe sequence
- **Animated Transitions**: Smooth animations when nodes change state
- **Dynamic Labels**: Real-time updates of available resources and needs
- **Grid Background**: Improved visual reference

### Interactive Learning
- **State Explanations**: Each step shows:
  - What's happening in the algorithm
  - Current work (available resources)
  - Safe sequence built so far
  - Detailed comparison of Need vs Work
- **Visual Feedback**: Immediate visual indicators for:
  - Safe states (✅ green)
  - Unsafe states (⚠️ red)
  - Processes that can run
  - Processes waiting for resources

### Core Functionality
- ✅ Safety check algorithm with detailed steps
- ✅ Request simulation (test resource allocation)
- ✅ Randomize scenarios for testing
- ✅ Toggle need/request edges
- ✅ Adjustable system size (processes & resources)
- ✅ Matrix input (Available, Max, Allocation)

## 🚀 Getting Started

### Prerequisites

Before running this project, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/abhinavteja123/bankers-simulator.git
   cd bankers-simulator
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   - Navigate to `http://localhost:5173/`
   - The simulator will load automatically!

### Available Scripts

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Run linter
npm run lint
```

## 📖 How to Use

### Basic Setup
1. **Set System Size**:
   - Choose number of Processes (P): 1-8
   - Choose number of Resource types (R): 1-6

2. **Configure Matrices**:
   - **Available**: Space-separated values (e.g., `3 3 2`)
   - **Max**: P×R matrix, one row per line (e.g., `7 5 3`)
   - **Allocation**: P×R matrix showing current allocations

3. **Run the Algorithm**:
   - **Quick Check**: Get instant safe/unsafe result
   - **Step-by-Step**: Watch the algorithm execute with explanations

### Step-by-Step Mode
1. Click **"Step-by-Step"** button
2. Use controls:
   - ⏮ **First**: Jump to initial state
   - ◀ **Previous**: Go back one step
   - ▶ **Play**: Auto-advance through steps
   - ⏸ **Pause**: Stop auto-play
   - **Next** ▶: Move forward one step
   - **Last** ⏭: Jump to final result
3. Adjust **Speed** dropdown for auto-play (Slow/Normal/Fast)
4. Watch the graph highlight:
   - Yellow pulsing = Currently checking
   - Green = Included in safe sequence

### Understanding the Graph

#### Nodes
- **Process Nodes (P0, P1, ...)**: Blue boxes on the left
  - Show remaining need for each resource
  - Turn yellow when being checked
  - Turn green when added to safe sequence

- **Resource Nodes (R0, R1, ...)**: Green boxes on the right
  - Show available instances
  - Update in real-time during step-by-step mode

#### Edges
- **Solid Arrows** (R → P): Allocated resources
  - Show how many instances are currently held
- **Dashed Arrows** (P → R): Outstanding needs
  - Show how many more instances needed
  - Can be toggled on/off

### Request Simulation

**Test "what if" scenarios for resource allocation requests:**

1. Select a **Process** (P0, P1, etc.) from the dropdown
2. Enter **Request vector** (space-separated values, e.g., `1 0 2`)
3. Click **"Try Request"** button
4. The system validates the request in two steps:
   - ✅ **Step 1:** Checks if Request ≤ Need (not exceeding maximum)
   - ✅ **Step 2:** Checks if Request ≤ Available (resources exist)
   - ✅ **Step 3:** Runs safety algorithm with tentative allocation
5. View the result:
   - ✅ **Request granted** - System remains safe
   - ❌ **Exceeds need** - Request is more than process declared
   - ⏳ **Resources unavailable** - Not enough resources currently available
   - 🚫 **Unsafe state** - Would lead to potential deadlock

**What "Simulate Request" does:**
> Think of it as a **"What If?" button** - it tests whether giving more resources to a process would keep the system safe or create a deadlock situation. The system only approves requests that maintain a safe state!

## 🎓 Educational Value

### What You'll Learn
1. **Deadlock Avoidance**: How Banker's Algorithm prevents deadlock before it occurs
2. **Safe States**: What makes a state "safe" and how to find safe sequences
3. **Resource Allocation**: How to validate resource requests
4. **Algorithm Mechanics**: Step-by-step understanding of:
   - Work vector maintenance
   - Finish array tracking
   - Process selection criteria
   - Resource release simulation

### Step Descriptions
Each step clearly explains:
- 🎬 **Initialization**: Setting up work and finish arrays
- 🔍 **Checking**: Comparing Need ≤ Work for each process
- ✅ **Execution**: Simulating process completion and resource release
- 🎉 **Success**: Finding a complete safe sequence
- ⚠️ **Failure**: Detecting potential deadlock

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 19.1.1 | UI Library - Component-based interface |
| **TypeScript** | 5.9.3 | Type-safe JavaScript for better code quality |
| **Vite** | 7.1.7 | Build tool with lightning-fast HMR |
| **Tailwind CSS** | 4.1.16 | Utility-first CSS framework for styling |
| **PostCSS** | 8.5.6 | CSS transformation and processing |
| **ESLint** | 9.36.0 | Code quality and linting |

### Key Features
- ⚡ **Vite** for instant hot module replacement (HMR)
- 🎨 **SVG-based rendering** for crisp, scalable graphics
- 🎯 **React Hooks** for efficient state management
- 📱 **Responsive design** works on desktop and tablets
- 🚀 **Zero dependencies** for the algorithm logic

### Algorithm Implementation

The simulator implements the classic **Banker's Algorithm** for deadlock avoidance:

#### **Pseudocode:**
```
1. Initialize:
   - Work = Available (copy of available resources)
   - Finish[i] = false for all processes i
   - Sequence = empty array

2. Loop until no progress:
   For each process i:
     If Finish[i] == false AND Need[i] ≤ Work:
       - Work = Work + Allocation[i]  (release resources)
       - Finish[i] = true
       - Add i to Sequence
       - Mark progress made

3. Result:
   - If all Finish[i] == true: System is SAFE
   - Else: System is UNSAFE (potential deadlock)
```

#### **Key Formulas:**
| Formula | Description | Line in Code |
|---------|-------------|--------------|
| `Need[i][j] = Max[i][j] - Allocation[i][j]` | Calculate remaining need | Line 66 |
| `Need[i] ≤ Work` | Safety condition check | Line 179 |
| `Work[j] += Allocation[i][j]` | Resource release | Lines 197-199 |
| `Request[j] ≤ Need[i][j]` | Request validation 1 | Lines 264-270 |
| `Request[j] ≤ Available[j]` | Request validation 2 | Lines 271-276 |

#### **Time Complexity:**
- **Best Case:** O(n) - when all processes can run in first pass
- **Average Case:** O(n²) - typical scenario with multiple passes
- **Worst Case:** O(n²) - where n is number of processes

### Project Structure

```
bankers-simulator/
├── src/
│   ├── main.tsx                                      # App entry point
│   ├── App.tsx                                       # Main component wrapper
│   ├── bankers_algorithm_visual_simulator_graph_based.jsx  # Core simulator
│   ├── index.css                                     # Global styles
│   └── assets/                                       # Static assets
├── public/                                           # Public files
├── index.html                                        # HTML template
├── package.json                                      # Dependencies
├── vite.config.ts                                    # Vite configuration
├── tailwind.config.js                                # Tailwind settings
├── tsconfig.json                                     # TypeScript config
└── README.md                                         # This file
```

## 🎨 Customization

### Configuration Options

The simulator is highly customizable. Look for `📝 CHANGE HERE` comments in the code:

#### **Default System Configuration** (Lines 11-38)
```javascript
// Modify these values to change the default scenario
P: 5,              // Number of processes
R: 3,              // Number of resource types
available: [3, 3, 2],
max: [[7,5,3], [3,2,2], ...],
alloc: [[0,1,0], [2,0,0], ...],
```

#### **Auto-Play Speed** (Line 47)
```javascript
const [playSpeed, setPlaySpeed] = useState(2000);  // Milliseconds (2000 = 2 seconds)
```

#### **Graph Layout** (Lines 321-333)
```javascript
// Process nodes position
x: 140,           // Horizontal position
y: 80 + i * 90    // Vertical spacing

// Resource nodes position  
x: 660,           // Horizontal position
y: 80 + j * 120   // Vertical spacing
```

#### **Node Styling** (Lines 456-462)
```javascript
width={120}   // Node width
height={60}   // Node height
rx={15}       // Corner radius
```

#### **Randomization Ranges** (Lines 307-309)
```javascript
Math.floor(Math.random() * 5)   // Available: 0-4
Math.floor(Math.random() * 6)   // Max: 1-6
```

### Supported Ranges
- **Processes (P):** 1-8
- **Resource Types (R):** 1-6
- **Auto-play Speed:** 1000ms (Fast), 2000ms (Normal), 3000ms (Slow)

## 📚 Example Scenarios

### Default Safe Example
```
Processes: 5
Resources: 3
Available: [3, 3, 2]

Max:
7 5 3
3 2 2
9 0 2
2 2 2
4 3 3

Allocation:
0 1 0
2 0 0
3 0 2
2 1 1
0 0 2

Result: Safe sequence - P1 → P3 → P4 → P0 → P2
```

### Try These Scenarios

#### **Scenario 1: Safe State**
```
P=3, R=2
Available: [3, 2]
Max:      [[5,3], [4,2], [3,3]]
Allocation: [[1,0], [2,1], [1,2]]
```
**Expected:** ✅ Safe - Sequence: P1 → P0 → P2

#### **Scenario 2: Unsafe State**  
```
P=3, R=2
Available: [1, 0]
Max:      [[5,3], [4,2], [3,3]]
Allocation: [[2,2], [1,1], [2,1]]
```
**Expected:** ❌ Unsafe - Insufficient resources for any process

#### **Scenario 3: Request Simulation**
```
Initial Safe State
Process P0 requests: [0, 1]
```
**Expected:** Test if granting maintains safety

## 🐛 Troubleshooting

### Common Issues

**Issue: `npm install` fails**
```bash
# Solution: Clear npm cache and retry
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**Issue: Port 5173 already in use**
```bash
# Solution: Kill the process or use different port
npm run dev -- --port 3000
```

**Issue: TypeScript errors**
```bash
# Solution: Ensure all dependencies are installed
npm install
```

**Issue: Styles not loading**
```bash
# Solution: Rebuild Tailwind
npm run build
npm run dev
```

## 🎯 Learning Outcomes

After using this simulator, you should understand:

- ✅ How deadlock differs from deadlock avoidance
- ✅ Why conservative resource allocation prevents deadlock
- ✅ The concept of "safe states" vs "unsafe states"
- ✅ How the Need matrix is calculated and used
- ✅ The Work vector's role in simulating resource availability
- ✅ Why request validation has multiple steps
- ✅ How to trace algorithm execution step-by-step

## 📚 Example Scenarios

Contributions are welcome! This is an educational tool, so **clarity and correctness** are top priorities.

### How to Contribute

1. **Fork the repository**
2. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes** and test thoroughly
4. **Commit with clear messages:**
   ```bash
   git commit -m "Add: Brief description of changes"
   ```
5. **Push to your fork:**
   ```bash
   git push origin feature/your-feature-name
   ```
6. **Open a Pull Request**

### Guidelines
- ✅ Add comments explaining complex logic
- ✅ Follow existing code style
- ✅ Test your changes with multiple scenarios
- ✅ Update README if adding new features
- ✅ Ensure educational value is maintained

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

**Educational Use:** Free to use for learning, teaching, and academic purposes.

## 👨‍💻 Authors

- **Abhinav Teja** - *Initial work* - [abhinavteja123](https://github.com/abhinavteja123)

## 🙏 Acknowledgments

- Inspired by classical Operating Systems textbooks
- Built for students learning about deadlock avoidance
- Thanks to the React and Vite communities

## 🔗 References

### Academic Resources
- Silberschatz, A., Galvin, P. B., & Gagne, G. (2018). *Operating System Concepts* (10th ed.)
- Tanenbaum, A. S., & Bos, H. (2014). *Modern Operating Systems* (4th ed.)
- Stallings, W. (2018). *Operating Systems: Internals and Design Principles* (9th ed.)

### Online Resources
- [Wikipedia: Banker's Algorithm](https://en.wikipedia.org/wiki/Banker%27s_algorithm)
- [GeeksforGeeks: Banker's Algorithm](https://www.geeksforgeeks.org/bankers-algorithm-in-operating-system-2/)

---

## 📞 Support

If you have questions or need help:

- 📧 **Email:** abhinavteja_mariyala@srmap.edu.in
- 💬 **Issues:** [GitHub Issues](https://github.com/abhinavteja123/bankers-simulator/issues)
- 📖 **Documentation:** See inline code comments for detailed explanations

---

## ⭐ Show Your Support

If this project helped you learn about the Banker's Algorithm, please give it a ⭐ on GitHub!

---

<div align="center">

**Made with ❤️ for learning Operating Systems concepts**

![Made for Education](https://img.shields.io/badge/Made_for-Education-blue.svg)
![OS Concepts](https://img.shields.io/badge/Topic-Operating_Systems-green.svg)

</div>
