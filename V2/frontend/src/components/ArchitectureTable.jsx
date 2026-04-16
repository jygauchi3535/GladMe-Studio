import React from "react";

const ArchitectureTable = ({ data }) => {
    return (
        <div style={{ marginTop: "20px" }}>
            <h2>Internal Architecture</h2>

            <table
                border="1"
                cellPadding="8"
                cellSpacing="0"
                style={{ width: "100%", borderCollapse: "collapse" }}
            >
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Layer</th>
                        <th>Module</th>
                        <th>File</th>
                        <th>Purpose</th>
                        <th>Status</th>
                        <th>Notes</th>
                    </tr>
                </thead>

                <tbody>
                    {data.map((item) => (
                        <tr key={item.id}>
                            <td>{item.id}</td>
                            <td>{item.layer}</td>
                            <td>{item.module}</td>
                            <td>{item.file}</td>
                            <td>{item.purpose}</td>
                            <td>{item.status}</td>
                            <td>{item.notes}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ArchitectureTable;