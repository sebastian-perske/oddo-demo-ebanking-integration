document.addEventListener('DOMContentLoaded', function() {
    // Display current date
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateString = now.toLocaleDateString('de-DE', options);
    const dateElement = document.getElementById('current-date');
    if (dateElement) {
        dateElement.textContent = dateString;
    }

    // Format currency values with proper formatting
    function formatCurrency(amount) {
        return new Intl.NumberFormat('de-DE', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(Math.abs(amount));
    }

    // Format all currency amounts on the page
    const balanceElement = document.querySelector('.balance-amount .amount');
    if (balanceElement) {
        const balanceText = balanceElement.textContent.replace(/\./g, '').replace(/,/g, '.');
        const balance = parseFloat(balanceText);
        balanceElement.textContent = formatCurrency(balance);
    }

    const transactionAmounts = document.querySelectorAll('.transaction-amount');
    // Animate balance number on load
    if (balanceElement) {
        const balanceText = balanceElement.textContent.replace(/\./g, '').replace(/,/g, '.');
        const finalBalance = parseFloat(balanceText);
        let currentBalance = 0;
        const duration = 2000; // 2 seconds
        const steps = 50;
        const increment = finalBalance / steps;
        const stepTime = duration / steps;
        
        balanceElement.textContent = formatCurrency(0);
        
        let step = 0;
        const timer = setInterval(() => {
            currentBalance += increment;
            step++;
            balanceElement.textContent = formatCurrency(currentBalance);
            
            if (step >= steps) {
                clearInterval(timer);
                balanceElement.textContent = formatCurrency(finalBalance);
            }
        }, stepTime);
    }

    transactionAmounts.forEach(element => {
        const amount = parseFloat(element.textContent.replace(/[^0-9.-]/g, ''));
        
        // Add negative class for negative amounts
        if (amount < 0) {
            element.classList.add('negative');
            element.textContent = `- ${formatCurrency(amount)}`;
        } else if (amount > 0) {
            element.textContent = `+ ${formatCurrency(amount)}`;
        } else {
            element.textContent = formatCurrency(amount);
        }
    });

    // Navigation functionality
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            navItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Add a subtle active state animation
            const ripple = document.createElement('span');
            
        });
    });

    // Add subtle hover effect to transaction items
    const transactionItems = document.querySelectorAll('.transaction-item');
    transactionItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(8px)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0)';
        });
    });

    // Simulate loading state for transactions
    const transactionsSection = document.querySelector('.transactions-section');
    if (transactionsSection) {
        transactionsSection.style.opacity = '0';
        setTimeout(() => {
            transactionsSection.style.transition = 'opacity 0.5s ease-in-out';
            transactionsSection.style.opacity = '1';
        }, 300);
    }

    // Add hover effect to balance card
    const balanceSection = document.querySelector('.balance-section');
    if (balanceSection) {
        balanceSection.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        balanceSection.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    }
});
