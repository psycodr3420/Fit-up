async function calculate() {
  // Get input values
  const shell1Perimeter = document.getElementById('shell1Perimeter').value;
  const shell1Thickness = document.getElementById('shell1Thickness').value;
  const shell2Perimeter = document.getElementById('shell2Perimeter').value;
  const shell2Thickness = document.getElementById('shell2Thickness').value;

  // Validate inputs
  if (!shell1Perimeter || !shell1Thickness || !shell2Perimeter || !shell2Thickness) {
    alert('Please fill in all fields.');
    return;
  }

  try {
    // Call API
    const response = await fetch('/api/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        shell1Perimeter: parseFloat(shell1Perimeter),
        shell1Thickness: parseFloat(shell1Thickness),
        shell2Perimeter: parseFloat(shell2Perimeter),
        shell2Thickness: parseFloat(shell2Thickness),
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      alert('Error: ' + (error.error || 'Calculation failed.'));
      return;
    }

    const data = await response.json();
    displayResult(data);
  } catch (error) {
    alert('Server error occurred.');
    console.error(error);
  }
}

function displayResult(data) {
  const resultDiv = document.getElementById('result');
  
  const isSuccess = data.canFitUp === 'YES';
  const statusClass = isSuccess ? 'success' : 'failure';
  const statusIcon = isSuccess ? 'fa-check-circle' : 'fa-times-circle';
  const statusText = isSuccess ? 'Fit Up is Possible!' : 'Fit Up is Not Possible!';

  resultDiv.innerHTML = `
    <div class="result-card">
      <div class="result-header ${statusClass}">
        <h2>
          <i class="fas ${statusIcon}"></i>
          ${statusText}
        </h2>
        <p style="font-size: 1.1rem; margin-top: 0.5rem;">
          CAN IT BE FITTED UP? <strong>${data.canFitUp}</strong>
        </p>
      </div>

      <div class="highlight-box">
        <strong><i class="fas fa-arrows-alt-v"></i> POSSIBLE INNER DIFFERENCE</strong>
        <div class="range">
          <div class="range-item">
            <strong>Min.</strong>
            <span>${data.possibleInnerDifference.min}</span>
          </div>
          <div class="range-item">
            <strong>Max.</strong>
            <span>${data.possibleInnerDifference.max}</span>
          </div>
        </div>
      </div>

      <div class="result-section">
        <h3><i class="fas fa-info-circle"></i> Detailed Information</h3>
        
        <h4 style="color: #667eea; margin: 1rem 0 0.5rem 0;">
          <i class="fas fa-layer-group"></i> Shell 1
        </h4>
        <div class="result-grid">
          <div class="result-item">
            <strong>Perimeter</strong>
            <span>${data.details.shell1.perimeter}</span>
          </div>
          <div class="result-item">
            <strong>Thickness</strong>
            <span>${data.details.shell1.thickness}</span>
          </div>
          <div class="result-item">
            <strong>Outer Dia</strong>
            <span>${data.details.shell1.outerDia}</span>
          </div>
          <div class="result-item">
            <strong>Inner Dia</strong>
            <span>${data.details.shell1.innerDia}</span>
          </div>
          <div class="result-item">
            <strong>Outer Radius</strong>
            <span>${data.details.shell1.outerRadius}</span>
          </div>
          <div class="result-item">
            <strong>Center Radius</strong>
            <span>${data.details.shell1.centerRadius}</span>
          </div>
        </div>

        <h4 style="color: #667eea; margin: 1rem 0 0.5rem 0;">
          <i class="fas fa-layer-group"></i> Shell 2
        </h4>
        <div class="result-grid">
          <div class="result-item">
            <strong>Perimeter</strong>
            <span>${data.details.shell2.perimeter}</span>
          </div>
          <div class="result-item">
            <strong>Thickness</strong>
            <span>${data.details.shell2.thickness}</span>
          </div>
          <div class="result-item">
            <strong>Outer Dia</strong>
            <span>${data.details.shell2.outerDia}</span>
          </div>
          <div class="result-item">
            <strong>Inner Dia</strong>
            <span>${data.details.shell2.innerDia}</span>
          </div>
          <div class="result-item">
            <strong>Outer Radius</strong>
            <span>${data.details.shell2.outerRadius}</span>
          </div>
          <div class="result-item">
            <strong>Center Radius</strong>
            <span>${data.details.shell2.centerRadius}</span>
          </div>
        </div>

        <h4 style="color: #667eea; margin: 1rem 0 0.5rem 0;">
          <i class="fas fa-ruler"></i> Tolerance
        </h4>
        <div class="result-grid">
          <div class="result-item">
            <strong>Average Thickness × 0.2</strong>
            <span>${data.details.tolerance.averageThickness}</span>
          </div>
          <div class="result-item">
            <strong>Max Tolerance</strong>
            <span>${data.details.tolerance.maxTolerance}</span>
          </div>
        </div>

        <h4 style="color: #667eea; margin: 1rem 0 0.5rem 0;">
          <i class="fas fa-exchange-alt"></i> Misalignment
        </h4>
        <div class="result-grid">
          <div class="result-item">
            <strong>Neutral Axis Misalignment</strong>
            <span>${data.details.misalignment.neutralAxis}</span>
          </div>
          <div class="result-item">
            <strong>Center Axis Move (Min)</strong>
            <span>${data.details.misalignment.centerAxisMoveMin}</span>
          </div>
          <div class="result-item">
            <strong>Center Axis Move (Max)</strong>
            <span>${data.details.misalignment.centerAxisMoveMax}</span>
          </div>
        </div>

        <div style="background: #fff3cd; padding: 1rem; border-radius: 8px; margin-top: 1rem; border-left: 4px solid #ffc107;">
          <strong style="color: #856404;">
            <i class="fas fa-info-circle"></i> Inner Surface Difference:
          </strong>
          <span style="color: #856404; font-size: 1.1rem; font-weight: 600; margin-left: 0.5rem;">
            ${data.details.innerSurfaceDifference}
          </span>
        </div>

        <div style="background: #d1ecf1; padding: 1rem; border-radius: 8px; margin-top: 1rem; border-left: 4px solid #17a2b8;">
          <strong style="color: #0c5460;">
            <i class="fas fa-arrow-up"></i> Which Shell is Closer:
          </strong>
          <span style="color: #0c5460; font-size: 1.1rem; font-weight: 600; margin-left: 0.5rem;">
            ${data.details.whichShellCloser}
          </span>
        </div>
      </div>
    </div>
  `;

  resultDiv.style.display = 'block';
  resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearForm() {
  document.getElementById('shell1Perimeter').value = '';
  document.getElementById('shell1Thickness').value = '';
  document.getElementById('shell2Perimeter').value = '';
  document.getElementById('shell2Thickness').value = '';
  document.getElementById('result').style.display = 'none';
  document.getElementById('result').innerHTML = '';
}

// Allow Enter key to submit
document.addEventListener('DOMContentLoaded', () => {
  const inputs = document.querySelectorAll('input[type="number"]');
  inputs.forEach(input => {
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        calculate();
      }
    });
  });
});
