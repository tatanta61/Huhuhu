function ramp(n){var o={};[50,100,200,300,400,500,600,700,800,900].forEach(function(k){o[k]='rgb(var(--'+n+'-'+k+') / <alpha-value>)'});return o}
tailwind.config = {
    theme: {
        extend: {
            fontFamily: { sans: ['Instrument Sans', 'system-ui', 'sans-serif'], display: ['Bricolage Grotesque', 'Instrument Sans', 'sans-serif'], mono: ['JetBrains Mono', 'ui-monospace', 'monospace'] },
            colors: {
                brand: ramp('g'), slate: ramp('n'), gray: ramp('n'), blue: ramp('g'),
                sky: ramp('w'), cyan: ramp('w'), indigo: ramp('m'), violet: ramp('m'), purple: ramp('m'), fuchsia: ramp('m'), pink: ramp('m')
            },
            keyframes: {
                fadeIn: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
                popIn: { '0%': { opacity: '0', transform: 'translateY(10px) scale(.97)' }, '100%': { opacity: '1', transform: 'translateY(0) scale(1)' } },
                pulseSlow: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.6' } },
                slideIn: { '0%': { opacity: '0', transform: 'translateX(20px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
                floaty: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-3px)' } }
            },
            animation: {
                'fade-in': 'fadeIn 0.45s cubic-bezier(0.2,0,0,1) both',
                'pop-in': 'popIn 0.45s cubic-bezier(0.2,0,0,1) both',
                'pulse-slow': 'pulseSlow 2.4s ease-in-out infinite',
                'slide-in': 'slideIn 0.35s cubic-bezier(0.2,0,0,1) both',
                'floaty': 'floaty 3.4s ease-in-out infinite'
            }
        }
    }
};
    
