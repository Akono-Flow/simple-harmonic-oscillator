// DOM Elements
        const tabs = document.querySelectorAll('.tab');
        const tabContents = document.querySelectorAll('.tab-content');
        const learnNavItems = document.querySelectorAll('.learn-nav-item');
        const learnSections = document.querySelectorAll('.learn-section');
        const massSlider = document.getElementById('mass-slider');
        const massDisplay = document.getElementById('mass-display');
        const kSlider = document.getElementById('k-slider');
        const kDisplay = document.getElementById('k-display');
        const dampingSlider = document.getElementById('damping-slider');
        const dampingDisplay = document.getElementById('damping-display');
        const displacementSlider = document.getElementById('displacement-slider');
        const displacementDisplay = document.getElementById('displacement-display');
        const speedSlider = document.getElementById('speed-slider');
        const speedDisplay = document.getElementById('speed-display');
        const startBtn = document.getElementById('start-btn');
        const resetBtn = document.getElementById('reset-btn');
        const captureBtn = document.getElementById('capture-btn');
        const clearDataBtn = document.getElementById('clear-data-btn');
        const dataTableBody = document.getElementById('data-table-body');
        const mass = document.getElementById('mass');
        const spring = document.getElementById('spring');
        const equilibrium = document.getElementById('equilibrium');
        const massValue = document.getElementById('mass-value');
        const exportBtn = document.getElementById('export-btn');
        const importFile = document.getElementById('import-file');
        const toggles = {
            position: document.getElementById('toggle-position'),
            velocity: document.getElementById('toggle-velocity'),
            acceleration: document.getElementById('toggle-acceleration'),
            phase: document.getElementById('toggle-phase'),
            theme: document.getElementById('toggle-theme'),
            grid: document.getElementById('toggle-grid'),
            autoscale: document.getElementById('toggle-autoscale')
        };
        
        // Simulation variables
        let simulationRunning = false;
        let time = 0;
        let lastTime = 0;
        let animationFrameId;
        let capturedData = [];
        
        // Physics parameters
        let params = {
            mass: 1.0,
            k: 10.0,
            damping: 0.1,
            initialDisplacement: 0.5,
            speed: 1.0
        };
        
        // Derived parameters
        let omega;  // Angular frequency
        let position = 0;
        let velocity = 0;
        let acceleration = 0;
        
        // Animation & simulation timing variables
        let lastTimestamp = 0;
        const simulationView = document.querySelector('.simulation-view');
        const viewWidth = simulationView.clientWidth;
        const viewHeight = simulationView.clientHeight;
        const restPositionX = viewWidth * 0.5; // Equilibrium position
        const maxDisplacement = viewWidth * 0.3; // Maximum displacement in pixels
        
        // Set equilibrium line position
        equilibrium.style.left = `${restPositionX}px`;
        
        // Charts data
        const chartData = {
            position: {
                labels: [],
                datasets: [{
                    label: 'Position (m)',
                    data: [],
                    borderColor: '#ff7b00',
                    backgroundColor: 'rgba(255, 123, 0, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.4
                }]
            },
            velocity: {
                labels: [],
                datasets: [{
                    label: 'Velocity (m/s)',
                    data: [],
                    borderColor: '#4a9eff',
                    backgroundColor: 'rgba(74, 158, 255, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.4
                }]
            },
            acceleration: {
                labels: [],
                datasets: [{
                    label: 'Acceleration (m/s²)',
                    data: [],
                    borderColor: '#ff4a4a',
                    backgroundColor: 'rgba(255, 74, 74, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.4
                }]
            },
            phase: {
                datasets: [{
                    label: 'Phase Space',
                    data: [],
                    borderColor: '#4aff4a',
                    backgroundColor: 'rgba(74, 255, 74, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    showLine: true
                }]
            }
        };
        
        // Chart configuration
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 0
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)'
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)'
                    }
                }
            },
            plugins: {
                legend: {
                    labels: {
                        color: 'rgba(255, 255, 255, 0.7)'
                    }
                }
            }
        };
        
        // Create charts
        const positionChart = new Chart(
            document.getElementById('position-chart').getContext('2d'),
            {
                type: 'line',
                data: chartData.position,
                options: {
                    ...chartOptions,
                    scales: {
                        ...chartOptions.scales,
                        x: {
                            ...chartOptions.scales.x,
                            title: {
                                display: true,
                                text: 'Time (s)',
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        },
                        y: {
                            ...chartOptions.scales.y,
                            title: {
                                display: true,
                                text: 'Position (m)',
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        }
                    }
                }
            }
        );
        
        const velocityChart = new Chart(
            document.getElementById('velocity-chart').getContext('2d'),
            {
                type: 'line',
                data: chartData.velocity,
                options: {
                    ...chartOptions,
                    scales: {
                        ...chartOptions.scales,
                        x: {
                            ...chartOptions.scales.x,
                            title: {
                                display: true,
                                text: 'Time (s)',
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        },
                        y: {
                            ...chartOptions.scales.y,
                            title: {
                                display: true,
                                text: 'Velocity (m/s)',
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        }
                    }
                }
            }
        );
        
        const accelerationChart = new Chart(
            document.getElementById('acceleration-chart').getContext('2d'),
            {
                type: 'line',
                data: chartData.acceleration,
                options: {
                    ...chartOptions,
                    scales: {
                        ...chartOptions.scales,
                        x: {
                            ...chartOptions.scales.x,
                            title: {
                                display: true,
                                text: 'Time (s)',
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        },
                        y: {
                            ...chartOptions.scales.y,
                            title: {
                                display: true,
                                text: 'Acceleration (m/s²)',
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        }
                    }
                }
            }
        );
        
        const phaseChart = new Chart(
            document.getElementById('phase-chart').getContext('2d'),
            {
                type: 'scatter',
                data: chartData.phase,
                options: {
                    ...chartOptions,
                    scales: {
                        ...chartOptions.scales,
                        x: {
                            ...chartOptions.scales.x,
                            title: {
                                display: true,
                                text: 'Position (m)',
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        },
                        y: {
                            ...chartOptions.scales.y,
                            title: {
                                display: true,
                                text: 'Velocity (m/s)',
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        }
                    }
                }
            }
        );
        
        // Initialize the simulation
        function initSimulation() {
            // Calculate derived parameters
            omega = Math.sqrt(params.k / params.mass);
            
            // Set initial conditions
            position = params.initialDisplacement;
            velocity = 0;
            updateAcceleration();
            
            // Update UI
            updateMassPosition();
            updateSpring();
            
            // Update sliders and displays
            massSlider.value = params.mass;
            massDisplay.textContent = params.mass.toFixed(1);
            massValue.textContent = params.mass.toFixed(1);
            kSlider.value = params.k;
            kDisplay.textContent = params.k.toFixed(1);
            dampingSlider.value = params.damping;
            dampingDisplay.textContent = params.damping.toFixed(2);
            displacementSlider.value = params.initialDisplacement;
            displacementDisplay.textContent = params.initialDisplacement.toFixed(2);
            speedSlider.value = params.speed;
            speedDisplay.textContent = params.speed.toFixed(1) + '×';
            
            // Reset chart data
            chartData.position.labels = [];
            chartData.position.datasets[0].data = [];
            chartData.velocity.labels = [];
            chartData.velocity.datasets[0].data = [];
            chartData.acceleration.labels = [];
            chartData.acceleration.datasets[0].data = [];
            chartData.phase.datasets[0].data = [];
            
            time = 0;
            lastTime = 0;
            updateCharts();
        }
        
        // Update the acceleration based on current position and velocity
        function updateAcceleration() {
            // F = -kx - bv, a = F/m
            acceleration = (-params.k * position - params.damping * velocity) / params.mass;
        }
        
        // Update mass position based on simulation
        function updateMassPosition() {
            // Convert from simulation units to screen units
            const screenX = restPositionX + position * maxDisplacement;
            mass.style.left = `${screenX}px`;
        }
        
        // Update spring appearance
        function updateSpring() {
            const wallX = parseInt(document.querySelector('.wall').style.left) || 0.1 * viewWidth;
            const massX = parseFloat(mass.style.left) || restPositionX;
            const springLength = massX - wallX - 10; // 10px offset for wall width
            
            spring.style.width = `${springLength}px`;
        }
        
        // Update simulation state
        function updateSimulation(deltaTime) {
            // Scale deltaTime by simulation speed
            const dt = deltaTime * params.speed;
            
            // Use Velocity Verlet integration for more accurate physics
            // Update position using current velocity and half acceleration
            position += velocity * dt + 0.5 * acceleration * dt * dt;
            
            // Store current acceleration
            const oldAcceleration = acceleration;
            
            // Calculate new acceleration based on new position
            updateAcceleration();
            
            // Update velocity using average of old and new acceleration
            velocity += 0.5 * (oldAcceleration + acceleration) * dt;
            
            // Update visuals
            updateMassPosition();
            updateSpring();
            
            // Update time and data points for charts
            time += dt;
            
            // Only add data points at certain intervals to prevent chart overcrowding
            const dataInterval = 0.05; // seconds
            if (time - lastTime >= dataInterval) {
                lastTime = time;
                
                // Add data to charts
                chartData.position.labels.push(time.toFixed(2));
                chartData.position.datasets[0].data.push(position);
                
                chartData.velocity.labels.push(time.toFixed(2));
                chartData.velocity.datasets[0].data.push(velocity);
                
                chartData.acceleration.labels.push(time.toFixed(2));
                chartData.acceleration.datasets[0].data.push(acceleration);
                
                chartData.phase.datasets[0].data.push({
                    x: position,
                    y: velocity
                });
                
                // Limit data points to prevent performance issues
                const maxDataPoints = 100;
                if (chartData.position.labels.length > maxDataPoints) {
                    chartData.position.labels.shift();
                    chartData.position.datasets[0].data.shift();
                    chartData.velocity.labels.shift();
                    chartData.velocity.datasets[0].data.shift();
                    chartData.acceleration.labels.shift();
                    chartData.acceleration.datasets[0].data.shift();
                }
                
                // Keep phase space data more for better visualization
                if (chartData.phase.datasets[0].data.length > maxDataPoints * 2) {
                    chartData.phase.datasets[0].data.shift();
                }
                
                updateCharts();
            }
        }
        
        // Update all charts
        function updateCharts() {
            positionChart.update();
            velocityChart.update();
            accelerationChart.update();
            phaseChart.update();
        }
        
        // Animation loop
        function animate(timestamp) {
            if (!lastTimestamp) {
                lastTimestamp = timestamp;
                animationFrameId = requestAnimationFrame(animate);
                return;
            }
            
            const deltaTime = (timestamp - lastTimestamp) / 1000; // Convert to seconds
            lastTimestamp = timestamp;
            
            updateSimulation(deltaTime);
            
            if (simulationRunning) {
                animationFrameId = requestAnimationFrame(animate);
            }
        }
        
        // Start the simulation
        function startSimulation() {
            if (!simulationRunning) {
                simulationRunning = true;
                startBtn.textContent = 'Pause';
                lastTimestamp = 0;
                animationFrameId = requestAnimationFrame(animate);
            } else {
                simulationRunning = false;
                startBtn.textContent = 'Resume';
                cancelAnimationFrame(animationFrameId);
            }
        }
        
        // Reset the simulation
        function resetSimulation() {
            // Stop animation if running
            if (simulationRunning) {
                simulationRunning = false;
                startBtn.textContent = 'Start';
                cancelAnimationFrame(animationFrameId);
            }
            
            // Clear captured data
            capturedData = [];
            dataTableBody.innerHTML = '';
            
            // Reset simulation params
            initSimulation();
        }
        
        // Capture a data point
        function captureDataPoint() {
            const energy = 0.5 * params.k * position * position + 0.5 * params.mass * velocity * velocity;
            
            const dataPoint = {
                time: time.toFixed(2),
                position: position.toFixed(3),
                velocity: velocity.toFixed(3),
                acceleration: acceleration.toFixed(3),
                energy: energy.toFixed(3)
            };
            
            capturedData.push(dataPoint);
            
            // Add to table
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${dataPoint.time}</td>
                <td>${dataPoint.position}</td>
                <td>${dataPoint.velocity}</td>
                <td>${dataPoint.acceleration}</td>
                <td>${dataPoint.energy}</td>
            `;
            
            dataTableBody.appendChild(row);
            
            // Scroll to the bottom of the table
            const capturedDataContainer = document.querySelector('.captured-data');
            capturedDataContainer.scrollTop = capturedDataContainer.scrollHeight;
        }
        
        // Export data
        function exportData() {
            const exportData = {
                parameters: params,
                capturedData: capturedData
            };
            
            const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = 'shm_simulation_data.json';
            document.body.appendChild(a);
            a.click();
            
            // Clean up
            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 0);
        }
        
        // Import data
        function importData(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const importedData = JSON.parse(e.target.result);
                    
                    if (importedData.parameters) {
                        params = importedData.parameters;
                    }
                    
                    if (importedData.capturedData) {
                        capturedData = importedData.capturedData;
                        
                        // Update table
                        dataTableBody.innerHTML = '';
                        capturedData.forEach(dataPoint => {
                            const row = document.createElement('tr');
                            row.innerHTML = `
                                <td>${dataPoint.time}</td>
                                <td>${dataPoint.position}</td>
                                <td>${dataPoint.velocity}</td>
                                <td>${dataPoint.acceleration}</td>
                                <td>${dataPoint.energy}</td>
                            `;
                            dataTableBody.appendChild(row);
                        });
                    }
                    
                    resetSimulation();
                    alert('Data imported successfully!');
                } catch (error) {
                    alert('Error importing data: ' + error.message);
                }
            };
            reader.readAsText(file);
        }
        
        // Make the mass draggable
        let isDragging = false;
        
        mass.addEventListener('mousedown', (e) => {
            if (simulationRunning) return;
            isDragging = true;
            document.addEventListener('mousemove', handleDrag);
            document.addEventListener('mouseup', stopDrag);
            mass.style.cursor = 'grabbing';
        });
        
        function handleDrag(e) {
            if (!isDragging) return;
            
            // Get cursor position relative to simulation view
            const rect = simulationView.getBoundingClientRect();
            let x = e.clientX - rect.left;
            
            // Constrain to valid range
            const minX = restPositionX - maxDisplacement;
            const maxX = restPositionX + maxDisplacement;
            x = Math.min(Math.max(x, minX), maxX);
            
            // Update mass position
            mass.style.left = `${x}px`;
            
            // Update spring
            updateSpring();
            
            // Update simulation position
            position = (x - restPositionX) / maxDisplacement;
            displacementSlider.value = Math.abs(position);
            displacementDisplay.textContent = Math.abs(position).toFixed(2);
            params.initialDisplacement = Math.abs(position);
            
            // Update acceleration
            updateAcceleration();
            
            // Update charts
            chartData.position.datasets[0].data = [position];
            chartData.velocity.datasets[0].data = [0]; // Velocity is 0 when manually positioned
            chartData.acceleration.datasets[0].data = [acceleration];
            chartData.phase.datasets[0].data = [{x: position, y: 0}];
            chartData.position.labels = [0];
            chartData.velocity.labels = [0];
            chartData.acceleration.labels = [0];
            
            updateCharts();
        }
        
        function stopDrag() {
            isDragging = false;
            document.removeEventListener('mousemove', handleDrag);
            document.removeEventListener('mouseup', stopDrag);
            mass.style.cursor = 'grab';
            
            // Reset time and charts for new simulation
            time = 0;
            lastTime = 0;
            chartData.position.labels = [];
            chartData.position.datasets[0].data = [];
            chartData.velocity.labels = [];
            chartData.velocity.datasets[0].data = [];
            chartData.acceleration.labels = [];
            chartData.acceleration.datasets[0].data = [];
            chartData.phase.datasets[0].data = [];
        }
        
        // Tab navigation
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));
                
                tab.classList.add('active');
                document.getElementById(`${tab.dataset.tab}-tab`).classList.add('active');
            });
        });
        
        // Learn tab navigation
        learnNavItems.forEach(item => {
            item.addEventListener('click', () => {
                learnNavItems.forEach(i => i.classList.remove('active'));
                learnSections.forEach(section => section.classList.remove('active'));
                
                item.classList.add('active');
                const targetSection = document.getElementById(item.dataset.section);
                targetSection.classList.add('active');
                
                // Smooth scroll to the section
                targetSection.scrollIntoView({ behavior: 'smooth' });
            });
        });
        
        // Slider event handlers
        massSlider.addEventListener('input', (e) => {
            params.mass = parseFloat(e.target.value);
            massDisplay.textContent = params.mass.toFixed(1);
            massValue.textContent = params.mass.toFixed(1);
            omega = Math.sqrt(params.k / params.mass);
            updateAcceleration();
        });
        
        kSlider.addEventListener('input', (e) => {
            params.k = parseFloat(e.target.value);
            kDisplay.textContent = params.k.toFixed(1);
            omega = Math.sqrt(params.k / params.mass);
            updateAcceleration();
        });
        
        dampingSlider.addEventListener('input', (e) => {
            params.damping = parseFloat(e.target.value);
            dampingDisplay.textContent = params.damping.toFixed(2);
            updateAcceleration();
        });
        
        displacementSlider.addEventListener('input', (e) => {
            params.initialDisplacement = parseFloat(e.target.value);
            displacementDisplay.textContent = params.initialDisplacement.toFixed(2);
            
            if (!simulationRunning) {
                position = params.initialDisplacement;
                updateMassPosition();
                updateSpring();
                updateAcceleration();
            }
        });
        
        speedSlider.addEventListener('input', (e) => {
            params.speed = parseFloat(e.target.value);
            speedDisplay.textContent = params.speed.toFixed(1) + '×';
        });
        
        // Button event handlers
        startBtn.addEventListener('click', startSimulation);
        resetBtn.addEventListener('click', resetSimulation);
        captureBtn.addEventListener('click', captureDataPoint);
        clearDataBtn.addEventListener('click', () => {
            capturedData = [];
            dataTableBody.innerHTML = '';
        });
        exportBtn.addEventListener('click', exportData);
        importFile.addEventListener('change', importData);
        
        // Toggle chart visibility
        Object.entries(toggles).forEach(([key, toggle]) => {
            if (!toggle) return;
            
            toggle.addEventListener('change', (e) => {
                if (key === 'position') {
                    document.querySelector('.chart-card:nth-child(1)').style.display = e.target.checked ? 'block' : 'none';
                } else if (key === 'velocity') {
                    document.querySelector('.chart-card:nth-child(2)').style.display = e.target.checked ? 'block' : 'none';
                } else if (key === 'acceleration') {
                    document.querySelector('.chart-card:nth-child(3)').style.display = e.target.checked ? 'block' : 'none';
                } else if (key === 'phase') {
                    document.querySelector('.chart-card:nth-child(4)').style.display = e.target.checked ? 'block' : 'none';
                } else if (key === 'grid') {
                    const color = e.target.checked ? 'rgba(255, 255, 255, 0.1)' : 'transparent';
                    positionChart.options.scales.x.grid.color = color;
                    positionChart.options.scales.y.grid.color = color;
                    velocityChart.options.scales.x.grid.color = color;
                    velocityChart.options.scales.y.grid.color = color;
                    accelerationChart.options.scales.x.grid.color = color;
                    accelerationChart.options.scales.y.grid.color = color;
                    phaseChart.options.scales.x.grid.color = color;
                    phaseChart.options.scales.y.grid.color = color;
                    updateCharts();
                } else if (key === 'theme') {
                    // This would toggle light/dark theme - we're keeping dark theme only for now
                }
            });
        });
        
        // Initialize the simulation on page load
        initSimulation();
        
        // Adjusting the charts container layout when charts are toggled
        const updateChartsLayout = () => {
            const visibleCharts = Array.from(document.querySelectorAll('.chart-card')).filter(
                chart => chart.style.display !== 'none'
            );
            
            const chartsContainer = document.querySelector('.charts-container');
            
            if (visibleCharts.length === 1) {
                chartsContainer.style.gridTemplateColumns = '1fr';
            } else if (visibleCharts.length === 2) {
                chartsContainer.style.gridTemplateColumns = '1fr 1fr';
            } else if (visibleCharts.length === 3) {
                chartsContainer.style.gridTemplateColumns = '1fr 1fr 1fr';
            } else {
                chartsContainer.style.gridTemplateColumns = 'repeat(auto-fit, minmax(300px, 1fr))';
            }
        };
        
        // Add event listeners to update the chart layout when toggles change
        toggles.position?.addEventListener('change', updateChartsLayout);
        toggles.velocity?.addEventListener('change', updateChartsLayout);
        toggles.acceleration?.addEventListener('change', updateChartsLayout);
        toggles.phase?.addEventListener('change', updateChartsLayout);
