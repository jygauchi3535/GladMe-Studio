import React from "react";

const phases = [
    "1. Goal Input",
    "2. Logic Input",
    "3. Plan Generation",
    "4. Code Generation",
    "5. Monitoring",
    "6. Evolution",
];

const PhaseIndicator = ({ currentPhase }) => {
    const getActiveIndex = () => {
        switch (currentPhase) {
            case "Goal":
                return 0;
            case "Logic":
                return 1;
            case "Plan":
                return 2;
            case "Code":
                return 3;
            case "Evolution":
                return 5;
            default:
                return 0;
        }
    };

    const activeIndex = getActiveIndex();

    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(6, 1fr)",
                gap: "10px",
            }}
        >
            {phases.map((phase, index) => (
                <div
                    key={phase}
                    style={{
                        padding: "14px 12px",
                        textAlign: "center",
                        borderRadius: "14px",
                        border: "1px solid #cbd5e1",
                        backgroundColor: index === activeIndex ? "#eef4ff" : "white",
                        color: index === activeIndex ? "#2563eb" : "#334155",
                        fontWeight: 600,
                        fontSize: "15px",
                    }}
                >
                    {phase}
                </div>
            ))}
        </div>
    );
};

export default PhaseIndicator;