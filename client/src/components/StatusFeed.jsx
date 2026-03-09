import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const StatusFeed = () => {
    const [statuses, setStatuses] = useState([]);
    const [newStatus, setNewStatus] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchStatuses = async () => {
        try {
            const { data } = await api.get('/status');
            setStatuses(data);
        } catch (error) {
            console.error('Failed to load statuses', error);
        }
    };

    useEffect(() => {
        fetchStatuses();
        const interval = setInterval(fetchStatuses, 60000); // refresh every min
        return () => clearInterval(interval);
    }, []);

    const handlePostStatus = async (e) => {
        e.preventDefault();
        if (!newStatus.trim()) return;

        try {
            setIsSubmitting(true);
            await api.post('/status', { text: newStatus });
            setNewStatus('');
            await fetchStatuses();
            toast.success('Status updated');
        } catch (error) {
            toast.error('Failed to update status');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="status-feed-wrapper p-2" style={{ overflowX: 'auto', overflowY: 'hidden', whiteSpace: 'nowrap' }}>
            <div className="d-flex align-items-center gap-2 h-100">

                {/* Create Status Card */}
                <div
                    className="d-inline-flex flex-column align-items-center justify-content-center flex-shrink-0"
                    style={{ width: '70px', height: '80px', background: 'var(--bg-card)', borderRadius: '12px', cursor: 'pointer', border: '1px dashed var(--accent-primary)', position: 'relative' }}
                    data-bs-toggle="modal" data-bs-target="#statusModal"
                >
                    <div className="bg-accent text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '32px', height: '32px' }}>
                        <i className="bi bi-plus fw-bold fs-5"></i>
                    </div>
                    <span className="text-xs mt-1 text-light" style={{ fontSize: '10px' }}>Add Status</span>
                </div>

                {/* Status List */}
                {statuses.map((status) => (
                    <div
                        key={status._id}
                        className="d-inline-flex flex-column align-items-center justify-content-center flex-shrink-0 position-relative p-2"
                        style={{ width: '120px', height: '80px', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundImage: 'linear-gradient(to bottom right, rgba(6, 182, 212, 0.05), transparent)' }}
                        title={status.text}
                    >
                        <img src={status.userId?.avatar} className="rounded-circle position-absolute top-0 start-50 translate-middle border border-2" width="28" height="28" style={{ borderColor: 'var(--bg-card)' }} alt="" />
                        <p className="text-xs text-light align-self-center text-center mt-3 mb-0 fw-semibold text-wrap lh-sm" style={{ fontSize: '11px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {status.text}
                        </p>
                        <small className="text-muted-dark opacity-75 mt-auto" style={{ fontSize: '9px' }}>{status.userId?.name.split(' ')[0]}</small>
                    </div>
                ))}

                {/* Status Creation Modal */}
                <div className="modal fade" id="statusModal" tabIndex="-1" aria-hidden="true" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered modal-sm">
                        <div className="modal-content" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
                            <div className="modal-body">
                                <h6 className="text-light mb-3"><i className="bi bi-broadcast me-2 text-accent"></i> Broadcast Status</h6>
                                <form onSubmit={handlePostStatus}>
                                    <textarea
                                        className="form-control mb-3 text-sm bg-secondary text-light border-0"
                                        rows="3"
                                        maxLength="100"
                                        placeholder="What's on your mind? e.g. 🚀 Exploring the world..."
                                        value={newStatus}
                                        onChange={e => setNewStatus(e.target.value)}
                                        style={{ resize: 'none' }}
                                        autoFocus
                                    ></textarea>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <small className="text-muted-dark" style={{ fontSize: '10px' }}>Expires in 24h</small>
                                        <div>
                                            <button type="button" className="btn btn-sm btn-link text-muted-dark text-decoration-none me-2" data-bs-dismiss="modal">Cancel</button>
                                            <button type="submit" className="btn btn-sm btn-primary" disabled={isSubmitting || !newStatus.trim()} data-bs-dismiss="modal">
                                                Update
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatusFeed;
