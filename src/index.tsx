import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { renderer } from './renderer'

const app = new Hono()

app.use(renderer)
app.use('/api/*', cors())

// Fit Up calculation API
app.post('/api/calculate', async (c) => {
  try {
    const { shell1Perimeter, shell1Thickness, shell2Perimeter, shell2Thickness } = await c.req.json()
    
    // Validate inputs
    if (!shell1Perimeter || !shell1Thickness || !shell2Perimeter || !shell2Thickness) {
      return c.json({ error: 'All fields are required' }, 400)
    }

    const C4 = parseFloat(shell1Perimeter)
    const D4 = parseFloat(shell1Thickness)
    const K4 = parseFloat(shell2Perimeter)
    const L4 = parseFloat(shell2Thickness)

    if (isNaN(C4) || isNaN(D4) || isNaN(K4) || isNaN(L4)) {
      return c.json({ error: 'All inputs must be valid numbers' }, 400)
    }

    // Shell 1 calculations
    const E4 = C4 / 3.141592  // OUTER DIA
    const G4 = E4 / 2          // OUTER RADIUS
    const F4 = G4 - D4         // INNER DIA
    const H4 = E4 - D4         // CENTER DIA
    const I4 = H4 / 2          // CENTER RADIUS

    // Shell 2 calculations
    const M4 = K4 / 3.141592   // OUTER DIA
    const O4 = M4 / 2          // OUTER RADIUS
    const N4 = O4 - L4         // INNER DIA
    const P4 = M4 - L4         // CENTER DIA
    const Q4 = P4 / 2          // CENTER RADIUS

    // Tolerance calculations
    const R3 = ((D4 + L4) / 2) * 0.2  // Average Thickness*0.2
    const S3 = R3 > 3 ? 3 : R3        // Max Tolerance (max 3)

    // Misalignment calculations
    const A10 = Math.abs(I4 - Q4)     // CALCULATED NEUTRAL AXIS MISALIGNMENT

    // Center axis move
    const A14 = -(S3 - A10)           // EKSİ (negative)
    const D14 = S3 - A10              // ARTI (positive)

    // Inner surface difference
    const A17 = Math.abs(N4 - F4)     // IDEAL INNER SURFACE DIFFERENCE

    // Which shell is closer
    let whichShellCloser = ''
    if (F4 < N4) {
      whichShellCloser = 'SHELL1 IS ABOVE'
    } else if (N4 < F4) {
      whichShellCloser = 'SHELL 2 IS ABOVE'
    } else if (F4 === N4) {
      whichShellCloser = 'SHELLS ARE AT SAME LEVEL'
    } else {
      whichShellCloser = 'ERROR'
    }

    // Possible inner difference
    const A24 = A17 + A14              // MIN
    const D24 = A17 + D14              // MAX

    // Can it be fitted up?
    const canFitUp = A10 <= S3 ? 'YES' : 'NO'

    return c.json({
      canFitUp,
      possibleInnerDifference: {
        min: parseFloat(A24.toFixed(4)),
        max: parseFloat(D24.toFixed(4))
      },
      details: {
        shell1: {
          perimeter: C4,
          thickness: D4,
          outerDia: parseFloat(E4.toFixed(4)),
          innerDia: parseFloat(F4.toFixed(4)),
          outerRadius: parseFloat(G4.toFixed(4)),
          centerDia: parseFloat(H4.toFixed(4)),
          centerRadius: parseFloat(I4.toFixed(4))
        },
        shell2: {
          perimeter: K4,
          thickness: L4,
          outerDia: parseFloat(M4.toFixed(4)),
          innerDia: parseFloat(N4.toFixed(4)),
          outerRadius: parseFloat(O4.toFixed(4)),
          centerDia: parseFloat(P4.toFixed(4)),
          centerRadius: parseFloat(Q4.toFixed(4))
        },
        tolerance: {
          averageThickness: parseFloat(R3.toFixed(4)),
          maxTolerance: parseFloat(S3.toFixed(4))
        },
        misalignment: {
          neutralAxis: parseFloat(A10.toFixed(4)),
          centerAxisMoveMin: parseFloat(A14.toFixed(4)),
          centerAxisMoveMax: parseFloat(D14.toFixed(4))
        },
        innerSurfaceDifference: parseFloat(A17.toFixed(4)),
        whichShellCloser
      }
    })
  } catch (error) {
    return c.json({ error: 'Invalid request data' }, 400)
  }
})

app.get('/', (c) => {
  return c.render(
    <div>
      <div class="hero">
        <h1><i class="fas fa-tools"></i> Black Tower Fit Up Calculator</h1>
        <p>Enter Shell Thickness & Perimeter to check Fit Up availability</p>
      </div>

      <div class="card">
        <h2><i class="fas fa-layer-group"></i> Shell 1</h2>
        <div class="input-group">
          <label for="shell1Perimeter">
            <i class="fas fa-ruler-horizontal"></i> Perimeter (mm)
          </label>
          <input type="number" id="shell1Perimeter" step="0.01" placeholder="e.g., 1350" />
        </div>
        <div class="input-group">
          <label for="shell1Thickness">
            <i class="fas fa-arrows-alt-h"></i> Thickness (mm)
          </label>
          <input type="number" id="shell1Thickness" step="0.01" placeholder="e.g., 25" />
        </div>
      </div>

      <div class="card">
        <h2><i class="fas fa-layer-group"></i> Shell 2</h2>
        <div class="input-group">
          <label for="shell2Perimeter">
            <i class="fas fa-ruler-horizontal"></i> Perimeter (mm)
          </label>
          <input type="number" id="shell2Perimeter" step="0.01" placeholder="e.g., 1360" />
        </div>
        <div class="input-group">
          <label for="shell2Thickness">
            <i class="fas fa-arrows-alt-h"></i> Thickness (mm)
          </label>
          <input type="number" id="shell2Thickness" step="0.01" placeholder="e.g., 24.5" />
        </div>
      </div>

      <div class="button-container">
        <button onclick="calculate()" class="btn-primary">
          <i class="fas fa-calculator"></i> Calculate Fit Up
        </button>
        <button onclick="clearForm()" class="btn-secondary">
          <i class="fas fa-redo"></i> Reset
        </button>
      </div>

      <div id="result" style="display: none;"></div>

      <script src="/static/app.js"></script>
    </div>
  )
})

export default app
