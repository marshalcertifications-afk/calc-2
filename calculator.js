class SimpleCalculator {
    constructor() {
        this.expressionDisplay = document.getElementById('expressionValue');
        this.resultDisplay = document.getElementById('resultValue');
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForNewInput = false;
        this.lastCalculationExpression = '';
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Number buttons
        document.querySelectorAll('[data-number]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.inputNumber(e.target.dataset.number);
            });
        });

        // Operator buttons
        document.querySelectorAll('[data-operator]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.inputOperator(e.target.dataset.operator);
            });
        });

        // Function buttons
        document.getElementById('decimalBtn').addEventListener('click', () => {
            this.inputDecimal();
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            this.clear();
        });

        document.getElementById('backspaceBtn').addEventListener('click', () => {
            this.backspace();
        });

        document.getElementById('equalsBtn').addEventListener('click', () => {
            this.calculate();
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });
    }

    inputNumber(number) {
        if (this.waitingForNewInput) {
            this.currentInput = number;
            this.waitingForNewInput = false;
        } else {
            this.currentInput = this.currentInput === '0' ? number : this.currentInput + number;
        }
        this.updateDisplay();
    }

    inputOperator(nextOperator) {
        const inputValue = parseFloat(this.currentInput);

        if (this.previousInput === '') {
            this.previousInput = inputValue;
        } else if (this.operator && !this.waitingForNewInput) {
            const result = this.performCalculation();
            if (result === null) return;
            
            this.currentInput = String(result);
            this.previousInput = result;
        }

        this.waitingForNewInput = true;
        this.operator = nextOperator;
        this.updateDisplay();
    }

    inputDecimal() {
        if (this.waitingForNewInput) {
            this.currentInput = '0.';
            this.waitingForNewInput = false;
        } else if (this.currentInput.indexOf('.') === -1) {
            this.currentInput += '.';
        }
        this.updateDisplay();
    }

    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForNewInput = false;
        this.lastCalculationExpression = '';
        this.updateDisplay();
    }

    backspace() {
        if (!this.waitingForNewInput) {
            this.currentInput = this.currentInput.length > 1 ? 
                this.currentInput.slice(0, -1) : '0';
            this.updateDisplay();
        }
    }

    calculate() {
        if (this.operator && this.previousInput !== '' && !this.waitingForNewInput) {
            const result = this.performCalculation();
            if (result === null) return;
            
            // Store the complete expression before clearing
            this.lastCalculationExpression = `${this.previousInput}${this.operator}${this.currentInput}`;
            
            this.currentInput = String(result);
            this.previousInput = '';
            this.operator = null;
            this.waitingForNewInput = true;
            this.updateDisplay();
        }
    }

    performCalculation() {
        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);
        let result;

        switch (this.operator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '×':
                result = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.showError('Cannot divide by zero');
                    return null;
                }
                result = prev / current;
                break;
            case '%':
                result = prev * (current / 100);
                break;
            default:
                return null;
        }

        // Round to prevent floating point errors
        result = Math.round((result + Number.EPSILON) * 100000000) / 100000000;
        
        // Check for invalid results
        if (!isFinite(result)) {
            this.showError('Invalid calculation');
            return null;
        }

        return result;
    }

    // Enhanced method for real-time calculation
    calculateRealTime() {
        // Only calculate if we have all components needed for calculation
        if (this.previousInput !== '' && this.operator && this.currentInput && 
            this.currentInput !== '0' && !this.waitingForNewInput) {
            
            const prev = parseFloat(this.previousInput);
            const current = parseFloat(this.currentInput);
            let result;

            // Prevent division by zero in real-time
            if (this.operator === '÷' && current === 0) {
                return null;
            }

            switch (this.operator) {
                case '+':
                    result = prev + current;
                    break;
                case '-':
                    result = prev - current;
                    break;
                case '×':
                    result = prev * current;
                    break;
                case '÷':
                    result = prev / current;
                    break;
                case '%':
                    result = prev * (current / 100);
                    break;
                default:
                    return null;
            }

            // Round to prevent floating point errors
            result = Math.round((result + Number.EPSILON) * 100000000) / 100000000;
            
            // Check for invalid results
            if (!isFinite(result)) {
                return null;
            }

            return result;
        }
        return null;
    }

    updateDisplay() {
        // Update expression display (top section)
        if (this.lastCalculationExpression && this.waitingForNewInput && !this.operator) {
            // Show the last calculated expression
            this.expressionDisplay.textContent = this.lastCalculationExpression;
        } else if (this.previousInput !== '' && this.operator && !this.waitingForNewInput) {
            // Show full expression: previousInput + operator + currentInput
            this.expressionDisplay.textContent = `${this.previousInput}${this.operator}${this.currentInput}`;
        } else if (this.previousInput !== '' && this.operator && this.waitingForNewInput) {
            // Show partial expression: previousInput + operator
            this.expressionDisplay.textContent = `${this.previousInput}${this.operator}`;
        } else {
            // Show current input only
            this.expressionDisplay.textContent = this.currentInput;
        }

        // Enhanced result display - ALWAYS shows output
        if (this.lastCalculationExpression && this.waitingForNewInput && !this.operator) {
            // Show result with equals sign after final calculation
            this.resultDisplay.textContent = `= ${this.currentInput}`;
            this.resultDisplay.style.color = '#374151'; // Full color for final results
            this.resultDisplay.style.fontSize = '2rem'; // Full size for final results
        } else {
            // Try to show real-time calculation result
            const realtimeResult = this.calculateRealTime();
            if (realtimeResult !== null) {
                // Show live result with subtle styling
                this.resultDisplay.textContent = `= ${realtimeResult}`;
                this.resultDisplay.style.color = '#6b7280'; // Lighter color for live results
                this.resultDisplay.style.fontSize = '1.75rem'; // Slightly smaller than final result
            } else {
                // ALWAYS show something - mirror the current input when no calculation is possible
                this.resultDisplay.textContent = this.currentInput;
                this.resultDisplay.style.color = '#94a3b8'; // Even lighter color for mirrored input
                this.resultDisplay.style.fontSize = '1.5rem'; // Smaller for mirrored input
            }
        }
    }

    showError(message) {
        this.expressionDisplay.textContent = message;
        this.resultDisplay.textContent = '';
        this.resultDisplay.style.color = '#374151'; // Reset color
        this.resultDisplay.style.fontSize = '2rem'; // Reset size
        setTimeout(() => {
            this.clear();
        }, 2000);
    }

    handleKeyboard(e) {
        // Numbers
        if (e.key >= '0' && e.key <= '9') {
            this.inputNumber(e.key);
        }
        
        // Operators
        switch (e.key) {
            case '+':
                this.inputOperator('+');
                break;
            case '-':
                this.inputOperator('-');
                break;
            case '*':
                this.inputOperator('×');
                break;
            case '/':
                e.preventDefault(); // Prevent page search
                this.inputOperator('÷');
                break;
            case '%':
                this.inputOperator('%');
                break;
            case '.':
                this.inputDecimal();
                break;
            case 'Enter':
            case '=':
                e.preventDefault();
                this.calculate();
                break;
            case 'Escape':
            case 'c':
            case 'C':
                this.clear();
                break;
            case 'Backspace':
                e.preventDefault();
                this.backspace();
                break;
        }
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SimpleCalculator();
});