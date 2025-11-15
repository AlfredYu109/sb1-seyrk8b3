import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Check, X, Send } from 'lucide-react';

interface Connection {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: string;
  message: string;
  created_at: string;
  sender_name?: string;
  receiver_name?: string;
}

export function Connections() {
  const { user } = useAuth();
  const [incomingRequests, setIncomingRequests] = useState<Connection[]>([]);
  const [sentRequests, setSentRequests] = useState<Connection[]>([]);
  const [acceptedConnections, setAcceptedConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConnections();
  }, [user]);

  const loadConnections = async () => {
    if (!user) return;

    setLoading(true);

    const { data: incoming } = await supabase
      .from('connections')
      .select('*')
      .eq('receiver_id', user.id)
      .eq('status', 'pending');

    const { data: sent } = await supabase
      .from('connections')
      .select('*')
      .eq('sender_id', user.id)
      .eq('status', 'pending');

    const { data: accepted } = await supabase
      .from('connections')
      .select('*')
      .eq('status', 'accepted')
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);

    const enrichedIncoming = await enrichWithNames(incoming || []);
    const enrichedSent = await enrichWithNames(sent || []);
    const enrichedAccepted = await enrichWithNames(accepted || []);

    setIncomingRequests(enrichedIncoming);
    setSentRequests(enrichedSent);
    setAcceptedConnections(enrichedAccepted);
    setLoading(false);
  };

  const enrichWithNames = async (connections: Connection[]) => {
    return Promise.all(
      connections.map(async (conn) => {
        const { data: sender } = await supabase
          .from('profiles')
          .select('name')
          .eq('id', conn.sender_id)
          .maybeSingle();

        const { data: receiver } = await supabase
          .from('profiles')
          .select('name')
          .eq('id', conn.receiver_id)
          .maybeSingle();

        return {
          ...conn,
          sender_name: sender?.name || 'Unknown',
          receiver_name: receiver?.name || 'Unknown',
        };
      })
    );
  };

  const handleAccept = async (connectionId: string) => {
    const { error } = await supabase
      .from('connections')
      .update({ status: 'accepted', updated_at: new Date().toISOString() })
      .eq('id', connectionId);

    if (!error) {
      loadConnections();
    }
  };

  const handleDecline = async (connectionId: string) => {
    const { error } = await supabase
      .from('connections')
      .update({ status: 'declined', updated_at: new Date().toISOString() })
      .eq('id', connectionId);

    if (!error) {
      loadConnections();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading connections...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Send size={20} />
          Incoming Requests
        </h2>
        {incomingRequests.length === 0 ? (
          <p className="text-gray-600">No incoming connection requests.</p>
        ) : (
          <div className="space-y-3">
            {incomingRequests.map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{request.sender_name}</p>
                  {request.message && (
                    <p className="text-sm text-gray-600 mt-1">{request.message}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(request.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAccept(request.id)}
                    className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    title="Accept"
                  >
                    <Check size={18} />
                  </button>
                  <button
                    onClick={() => handleDecline(request.id)}
                    className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    title="Decline"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Sent Requests</h2>
        {sentRequests.length === 0 ? (
          <p className="text-gray-600">No pending sent requests.</p>
        ) : (
          <div className="space-y-3">
            {sentRequests.map((request) => (
              <div
                key={request.id}
                className="p-4 border border-gray-200 rounded-lg"
              >
                <p className="font-medium text-gray-900">{request.receiver_name}</p>
                {request.message && (
                  <p className="text-sm text-gray-600 mt-1">{request.message}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Sent on {new Date(request.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">My Friends</h2>
        {acceptedConnections.length === 0 ? (
          <p className="text-gray-600">No friends yet. Start browsing profiles to connect!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {acceptedConnections.map((conn) => {
              const friendName = conn.sender_id === user?.id
                ? conn.receiver_name
                : conn.sender_name;

              return (
                <div
                  key={conn.id}
                  className="p-4 border border-green-200 bg-green-50 rounded-lg"
                >
                  <p className="font-medium text-gray-900">{friendName}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Connected since {new Date(conn.updated_at).toLocaleDateString()}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
