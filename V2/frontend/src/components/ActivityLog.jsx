import React from "react";

const ActivityLog = ({ logs }) => {
    return (
        <div style={{ marginTop: "20px" }}>
            <h2>Activity Log</h2>

            <table
                border="1"
                cellPadding="8"
                cellSpacing="0"
                style={{ width: "100%", borderCollapse: "collapse" }}
            >
                <thead>
                    <tr>
                        <th>Time</th>
                        <th>Action</th>
                        <th>Module</th>
                        <th>Result</th>
                    </tr>
                </thead>

                <tbody>
                    {logs.length === 0 ? (
                        <tr>
                            <td colSpan="4" style={{ textAlign: "center" }}>
                                No activity yet
                            </td>
                        </tr>
                    ) : (
                        logs.map((log, index) => (
                            <tr key={index}>
                                <td>{log.time}</td>
                                <td>{log.action}</td>
                                <td>{log.module}</td>
                                <td>{log.result}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default ActivityLog;